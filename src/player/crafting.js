// =====================================================================================
//  CRAFTING (workshop), HAND, FIRE, NIGHT LIGHT AND TOOLS
// =====================================================================================
const FIRE = {                                       // light and protection radius (cells)
  torch: { light: 2.2, protects: 2 },
  campfire:   { light: 3.5, protects: 3 },
  bonfire:  { light: 5.5, protects: 4 },
};
const TORCH_DURATION = 0.55;                           // days of flame of a torch (a night and a bit)
const hand = { item: null, torchLeft: 0 };        // the hand slot: { type, amount } or null (outside the inventory)
const inHand = () => hand.item?.type ?? null;
const amountOf = t => inventory.reduce((s, r) => s + (r && r.type === t ? r.amount : 0), 0) + (inHand() === t ? hand.item.amount : 0)
  + beltSlots().reduce((s, r) => s + (r && r.type === t ? r.amount : 0), 0);   // every slot of that type, plus the hand and the belt (belt.js)
// materials for crafting and building: what you carry plus what is in an open chest or the house you are in (no need to move it)
const nearbyStores = () => [openChestRef?.storage, player.inside?.storage].filter(Boolean);
const inStores = t => nearbyStores().reduce((s, l) => s + l.reduce((m, r) => m + (r && r.type === t && !r.living ? r.amount : 0), 0), 0);
const available = t => amountOf(t) + inStores(t);
// Exact ingredients reserve their units before material categories are allocated.
function materialPayment(r) {
  const payment = Object.create(null);
  const costs = Object.entries(r.cost);
  for (const [type, amount] of costs) {
    if (DEF[type] || !MATERIAL_TYPES[type]) {
      if (available(type) < amount) return null;
      payment[type] = amount;
    }
  }
  for (const [category, amount] of costs) {
    if (DEF[category] || !MATERIAL_TYPES[category]) continue;
    let left = amount;
    for (const type of MATERIAL_TYPES[category]) {
      const reserved = payment[type] || 0;
      const take = Math.min(left, Math.max(0, available(type) - reserved));
      if (take > 0) payment[type] = reserved + take;
      left -= take;
      if (!left) break;
    }
    if (left) return null;
  }
  return payment;
}
// `alt: { cost, gives }`: another way to make it (a dried hide: 2 tanned hides), used first when its materials are there
const hasMaterials = r => materialPayment(r) !== null || (!!r.alt && materialPayment(r.alt) !== null);
function payMaterials(r) {                          // returns what was paid with (r or its alt), or false
  const use = r.alt && materialPayment(r.alt) ? r.alt : r, payment = materialPayment(use);
  if (!payment) return false;
  for (const [type, amount] of Object.entries(payment)) spendMaterial(type, amount);
  return use;
}
function spendMaterial(t, n) {                       // from the inventory and the hand first, then from the open chest or the house
  const own = Math.min(n, amountOf(t)); if (own) spend(t, own);
  let left = n - own;
  for (const l of nearbyStores()) l.forEach((r, k) => {
    if (left <= 0 || !r || r.type !== t || r.living) return;
    const m = Math.min(left, r.amount); r.amount -= m; left -= m; if (!r.amount) l[k] = null;
  });
  if (nearbyStores().length) renderContainers();
}
// ---- stations, by traits: a structure with `station: { traits, reach, name, workTools, lit, hiddenAway }` is a place where
//      recipes and builds asking for one of its traits (`station: "fire"`, `station: "bench"`) are made. Any station sharing
//      the trait serves: reach in reference cells from any of its cells; `lit`: only while it burns; `workTools`: carried,
//      each job wears them; `hiddenAway`: its recipes leave the menu away from it; `name`: for the character's lines.
const stationOf = o => DEF[o.type]?.station;
const stationsWith = trait => Registry.structures.filter(d => d.station?.traits.includes(trait));
const stationName = trait => stationsWith(trait)[0]?.station.name ?? trait;   // "a workbench", "a lit fire"
function stationNear(trait) {                        // a working station with that trait within its reach of the character, or null
  if (player.i < 0 || player.inside) return null;
  for (const o of world.stations || []) {
    const s = stationOf(o);
    if (o.removed || !s?.traits.includes(trait) || (s.lit && !burning(o))) continue;
    if ((o.cells || [o.i]).some(c => wrapDistance(c, player.i) <= cellsFor(s.reach))) return o;
  }
  return null;
}
const atStation = r => !r.station || !!stationNear(r.station);
const workToolsOf = r => !r.station ? [] : ((stationNear(r.station) && stationOf(stationNear(r.station))) || stationsWith(r.station)[0]?.station)?.workTools || [];
const missingWorkTools = r => workToolsOf(r).filter(t => amountOf(t) === 0);
// working at a station needs light: by day always; at dusk and at night inside the light of a fire or with the torch in the hand
const stationLit = () => currentPhase().name === "Day" || characterLit() || (inHand() === "torch" && !player.inside);
const litFor = r => !r.station || stationLit();
const upgrades = new Set();                          // carried containers made (basket, backpack): only one at a time
let basket = null, basketMadeAt = 0, basketType = null;   // the carried container: how many slots it adds (null until one is made), when, and which one
const carriedFits = r => !r.container || !basket || r.container > basket;   // a container is made only if it is bigger than the one carried
const known = new Set();                             // recipes and builds made at least once: they stay in the workshop
// learning something new: a recipe or build made once, or an experience (KNOWLEDGE: its hint is said); it stays known
function learn(id) {
  if (known.has(id)) return;
  known.add(id);
  if (KNOWLEDGE[id]?.hint) notifyHint(KNOWLEDGE[id].hint);   // on the right of the screen (notice.js)
  if (typeof badgeEarned === "function") badgeEarned(id);   // the badge and the menu rungs that changed (badges.js)
  renderWorkshop();
}
const nameOf = id => (RECIPES.find(r => r.id === id) || BUILDS[id] || KNOWLEDGE[id])?.name.toLowerCase() || id;
const knows = id => known.has(id);
const toLearn = r => missingRequires(r.need, knows);  // what is still missing to know how (a requirement tree, or null)
const learned = r => meetsRequires(r.need, knows);
const learnWords = r => describeRequires(toLearn(r), id => KNOWLEDGE[id]?.todo || "make " + an(nameOf(id)));   // "make a knife and crack a coconut open"
const hasTool = r => !r.tools || r.tools.some(t => amountOf(t) > 0);
const orList = l => l.map(t => an(nameOf(t))).join(" or ");
const andList = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1];
const canMake = r => workshopProduct(r.id) && !r.hidden && learned(r) && hasTool(r) && hasMaterials(r) && atStation(r) && !missingWorkTools(r).length && litFor(r) && carriedFits(r) && beltFits(r);
const cannotMake = r => !learned(r) ? `I do not know how yet: first I have to ${learnWords(r)}`
  : !hasTool(r) ? `I need ${orList(r.tools)} with me for that`
  : !hasMaterials(r) ? `For ${an(r.name.toLowerCase())} I need ${recipeText(r)}`
  : !atStation(r) ? `I have to be next to ${stationName(r.station)} for that`
  : missingWorkTools(r).length ? `To work at ${stationName(r.station)} I need my ${andList(missingWorkTools(r).map(nameOf))}`
  : !litFor(r) ? sayText(SAY.tooDark, [])
  : !carriedFits(r) ? `I already carry a ${nameOf(basketType)}`
  : !beltFits(r) ? `I already wear a ${nameOf(hand.beltType)}`
  : `I cannot make that now`;
function spend(type, n) {                            // takes n out of the inventory slots of that type, in order (and if it is not enough, from the hand); frees what becomes empty
  for (let k = 0; k < inventory.length && n > 0; k++) {
    const r = inventory[k];
    if (!r || r.type !== type) continue;
    const m = Math.min(n, r.amount); r.amount -= m; n -= m; if (!r.amount) inventory[k] = null;
  }
  if (n > 0 && inHand() === type) { hand.item.amount -= n; if (hand.item.amount <= 0) hand.item = null; }
}
function spendHand(n = 1) {                          // takes n out of the stack in the hand itself (eating it, cooking it: that one, with its freshness)
  if (!hand.item) return;
  hand.item.amount -= n; if (hand.item.amount <= 0) hand.item = null;
}
function swapSlot(k) {                            // key 1-0 or click: slot k goes to the hand and what was in the hand goes to that slot
  cancelWork(player.job ? "I stopped what I was doing" : null);
  const toBelt = toBeltFromHand();                    // a used tool goes to the belt instead (what it pushes off takes the slot)
  if (toBelt) { hand.item = inventory[k]; inventory[k] = toBelt.out; }
  else [inventory[k], hand.item] = [hand.item, inventory[k]];
  if (inHand() === "torch" && hand.torchLeft <= 0) hand.torchLeft = TORCH_DURATION;
  renderInventory();
}
function storeHand() {                              // click on the hand: into the inventory (piling up with its type, or a free slot)
  if (!hand.item) return;
  cancelWork(player.job ? "I stopped what I was doing" : null);
  const toBelt = toBeltFromHand();                    // a used tool goes to the belt instead (what it pushes off, to the inventory)
  if (toBelt) { if (toBelt.out && addStack(inventory, toBelt.out)) { hand.item = toBelt.out; notify(SAY.full); } renderInventory(); return; }
  if (addStack(inventory, hand.item)) notify(SAY.full); else hand.item = null;   // what does not fit stays in the hand
  renderInventory();
}
function toHand(type) {                              // puts a freshly made object in the hand; whatever was there goes to the inventory
  obtained(type);
  if (inHand() === type && !single(hand.item) && hand.item.amount < STACK_LIMIT.inventory) { hand.item.amount++; return; }
  if (hand.item) storeHand();
  if (hand.item) { store(type, 1); return; }        // what is in the hand does not fit: the new item goes to the inventory
  hand.item = { type, amount: 1 };
}
const nextDawn = () => Math.floor(gameDay()) + 1;   // the day starts at dawn
function craftNow(id) {                              // tools, capture items and the torch (fires are placed with lightFireAt)
  const r = RECIPES.find(r => r.id === id);
  if (!canMake(r)) { notify(cannotMake(r)); return; }
  if (!r.container && !r.belt && amountOf(id) === 0 && !inventory.includes(null) && hand.item) { notify(SAY.full); return; }
  const paid = payMaterials(r); if (!paid) return;
  learn(id);
  for (const t of workToolsOf(r)) wearTool(t);   // working at a station wears its work tools (the workbench: the knife and the hammer)
  if (r.container) {                                 // a carried container instead of an item: it adds slots to the inventory
    inventory.push(...Array(r.container - (basket || 0)).fill(null));   // a bigger one replaces the one carried, keeping what it held
    if (basketType) upgrades.delete(basketType);
    basket = r.container; basketMadeAt = gameDay(); basketType = id;
    upgrades.add(id); notify(id === "basket" ? SAY.basketDone : SAY.backpackDone); obtained(id); renderInventory(); renderWorkshop(); return;
  }
  if (r.belt) { makeBelt(r); return; }               // a belt: slots for tools right of the hand (belt.js)
  if (id === "torch") { toHand("torch"); if (hand.torchLeft <= 0) hand.torchLeft = TORCH_DURATION; }
  else store(id, paid.gives || r.gives || 1);
  id === "torch" ? notify(SAY.torchLit) : notify(SAY.crafted, r.name.toLowerCase());
  renderInventory();
}
function lightFireAt(id, i) {                          // campfire or bonfire in the chosen cell
  const r = RECIPES.find(r => r.id === id);
  if (!canMake(r)) { notify(cannotMake(r)); return; }
  if (!canPlaceAt(i)) { notify("It will not fit there: I need a free spot"); return; }
  if (!payMaterials(r)) return;
  const o = addObject(i, id, { burnsUntil: nextDawn(), builtAt: gameDay() });
  world.fires.push(o); learn(id);
  const plantsNext = world.neighbors[i].some(j => j !== undefined && DEF[flammableAt(j)?.type]?.kind === "flora");   // they may catch fire (wildfire.js)
  notify(plantsNext ? `The ${r.name.toLowerCase()} is lit… careful, the plants next to it could catch fire` : `The ${r.name.toLowerCase()} is lit: it feels warmer`);
  if (buildMode === id) { buildMode = null; renderWorkshop(); }
  renderInventory();
}
const burning = o => !o.removed && gameDay() < o.burnsUntil;
function updateFires() {                         // extinguished campfires → ashes (1 day); extinguished bonfires: the stones remain
  const nowDay = gameDay();
  for (const o of world.fires) if (o.type === "campfire" && !o.removed && nowDay > o.burnsUntil + 1) removeObject(o);
  world.fires = world.fires.filter(o => !o.removed);
  if (world.stations?.some(o => o.removed)) world.stations = world.stations.filter(o => !o.removed);
  if (inHand() === "torch" && darkness() > 0.05) { // the torch only burns in the dark (it does not wear out by day)
    hand.torchLeft -= (nowDay - (hand.last ?? nowDay));
    if (hand.torchLeft <= 0) {
      hand.item.amount--;
      if (hand.item.amount > 0) hand.torchLeft = TORCH_DURATION; else { hand.item = null; notify(SAY.torchOut); }
      renderInventory();
    }
  }
  hand.last = nowDay;
}
function activeLights() {                             // [x, y, lightRadius, protectionRadius]
  const l = [];
  for (const o of world.fires) if (burning(o)) {
    const [cx, cy] = toPixel(...world.cells[o.i]);
    l.push([cx + o.ox, cy + o.oy, FIRE[o.type].light, FIRE[o.type].protects]);
  }
  if (inHand() === "torch" && player.i >= 0 && !player.dead && !player.inside) l.push([player.x, player.y, FIRE.torch.light, FIRE.torch.protects]);
  for (const o of (world.wildfire || []).slice(0, 40)) if (!o.removed) { const [x, y] = firePos(o); l.push([x, y, 2.5, 1.5]); }   // a wildfire lights up the night
  const home = player.inside;                          // the occupied house glows through its windows (it does not scare predators)
  if (home && !home.removed) { const [hx, hy] = toPixel(...world.cells[home.i]); l.push([hx, hy, 2.2, 0, true]); }
  return l;
}
function characterLit() {                      // is the character inside the light of some fire (or holding the torch)?
  for (const [lx, ly, light] of world.lightsCache || []) if (Math.hypot(...wrapDelta(player.x - lx, player.y - ly)) < light * SQ3 * 0.8) return true;
  return false;
}
const playerInDanger = () => player.i >= 0 && !player.dead && !player.sleeping && !player.inside && darkness() >= 0.45 && !characterLit();
// ---- dying: the world stays. What you carried (inventory, hand, the basket's slots) is left as piles where you fell
//      (live animals run off; the basket is lost); you wake up the next morning somewhere safe on the same map.
function killPlayer(text) {
  if (player.dead) return;
  player.dead = true; player.route = []; player.task = null; player.job = null; player.repeat = null; clearCraftQueue();
  closeChest(); closeCage(); buildMode = null;
  markGrave(player.i);
  dropBelongings(player.i);
  $("deathText").textContent = text;
  $("death").classList.add("visible");
}
function markGrave(at) {                              // the gravestone of the last death: only one on the map (content/world/gravestone.js)
  if (world.gravestone && !world.gravestone.removed) removeObject(world.gravestone);
  world.gravestone = at >= 0 ? addAround(at, "gravestone", {}, 12) : null;
}
function dropBelongings(at) {
  for (const r of [...inventory, hand.item].filter(Boolean)) {
    if (r.living) { for (const v of r.living) freeIndividual(v, at); continue; }
    dropStack(at, r);
  }
  dropBelt(at);
  inventory.length = SLOTS; inventory.fill(null); hand.item = null; hand.torchLeft = 0;
  if (basket) { upgrades.delete(basketType); basket = null; basketType = null; }
  renderInventory(); renderWorkshop();
}
function safeSpot(awayFrom) {                          // a meadow away from where you fell, with no predator around and water not far
  const danger = i => { const [x, y] = toPixel(...world.cells[i]); return world.animals.some(a => SPECIES[a.type].hunt && !a.dead && !SPECIES[a.type].flies && Math.hypot(...wrapDelta(a.x - x, a.y - y)) < 12 * SQ3); };
  const ok = (i, far) => terrainHas(terrain(i), "inland") && !terrainHas(terrain(i), "floods") && !blockedForPlayer(i) && !objs(i).length && world.toWater[i] >= 3 && world.toWater[i] <= 12 &&
                          (awayFrom < 0 || wrapDistance(i, awayFrom) > cellsFor(far)) && !danger(i);
  for (const far of [15, 5, 0]) for (let t = 0; t < 400; t++) { const i = Math.floor(Math.random() * world.cells.length); if (ok(i, far)) return i; }
  return player.i;
}
async function wakeAfterDeath() {                      // the button on the death screen
  if (!player.dead) return;
  const fell = player.i;
  $("death").classList.remove("visible"); curtain(true);
  await new Promise(r => setTimeout(r, 900));
  await simulate(nextDawn() + 0.002 - gameDay(), 1, true, () => drawClock());
  const i = safeSpot(fell); player.i = i; [player.x, player.y] = toPixel(...world.cells[i]); player.route = [];
  cam.tx = player.x; cam.ty = player.y; view.follow = true;
  player.dead = false; reviveBody(); curtain(false);   // mind 50, health 50, food 25 (src/player/body.js)
  notify("I woke up somewhere else… my things must still be where I fell");
}
function threatenPlayer(a, e, dt) {                       // returns true if the predator is going after the character
  if (e.hunt.threatensPlayer === "water") {              // shark: it sees the character in the water as it sees its preys (hunt.view), by day too
    if (player.i < 0 || player.dead || player.inside || !isWater(terrain(player.i)) || sizeOf(a) < 0.8) { a.stalksPlayer = false; return false; }
    const d = Math.hypot(...wrapDelta(player.x - a.x, player.y - a.y));
    if (d > e.hunt.view * SQ3) { a.stalksPlayer = false; return false; }
    const c = idxAt(a.x, a.y);
    if (c === player.i || world.neighbors[c]?.includes(player.i)) { a.stalksPlayer = false; startAttack(a, "water"); return true;   // next to it: it bites (half the health), backs off and comes again
    }
    if (!a.stalksPlayer) { a.stalksPlayer = true; notify("A fin is coming toward me in the water…"); }
    // through its own water to a cell next to the character (around the shallows), or as close as it gets
    const near = new Set([player.i, ...world.neighbors[player.i]].filter(j => j !== undefined && e.zone(j)));
    if (!a.toPlayer || a.toPlayer.from !== player.i || a.toPlayer.route[a.toPlayer.k] !== c && a.toPlayer.route[a.toPlayer.k + 1] !== c)
      a.toPlayer = { from: player.i, k: 0, route: near.size ? findRoute(c, i => near.has(i), e.zone, e.hunt.view + 3) ?? [] : [] };
    const t = a.toPlayer; if (t.route[t.k + 1] === c) t.k++;
    const next = t.route[t.k + 1], [tx, ty] = next !== undefined ? toPixel(...world.cells[next]) : [player.x, player.y];
    if (moveToward(a, tx, ty, e.speed * SQ3 * e.hunt.huntSpeed, dt) === "blocked") a.moving = false;   // no way closer: it circles at the edge of the shallows
    return true;
  }
  if (!playerInDanger() || sizeOf(a) < 0.8) { a.stalksPlayer = false; return false; }
  const d = Math.hypot(...wrapDelta(player.x - a.x, player.y - a.y));
  if (e.hunt.threatensPlayer === "shore") {            // caiman: on the lake shore or wading in it, next to it
    if (d > 1.3 * SQ3 || !(world.lake[player.i] || world.lakeShore[player.i])) return false;
    if ((a.lastPlayerAttack || 0) > gameDay() - 0.03) return true;
    a.lastPlayerAttack = gameDay();
    if (rnd() < 0.4) startAttack(a, "shore");          // it lunges and bites: the struggle begins (struggle.js)
    else notify("Something moved in the water! I should get away from the lake");
    return true;
  }
  if (d > 9 * SQ3 || a.hunger < 0.4) { a.stalksPlayer = false; return false; }
  if (!a.stalksPlayer) { a.stalksPlayer = true; notify("Something is following me in the dark… I need a fire"); }
  const sprint = d < 2.5 * SQ3;
  moveToward(a, player.x, player.y, e.speed * SQ3 * (sprint ? e.hunt.huntSpeed : 0.8), dt);
  if (Math.hypot(...wrapDelta(player.x - a.x, player.y - a.y)) < 0.5) startAttack(a, "dark");   // it reaches the character: it bites, and keeps on
  return true;
}
// provoke: { radius, times, charge, reach, warn, attacks, kills }: each time the character walks within `radius` reference
// cells of it counts as an approach (it has to move away again before the next one counts). The approach before the
// last gets a warning; the last one in the same day makes it charge at `charge` × speed for 10 s, by day too, and kill
// the character if it reaches it (within `reach` reference cells: the caiman bites from the edge of the water). A fire,
// the house or keeping out of its reach (the caiman cannot leave its shore) saves you.
const PROVOKED_SECONDS = 10, APPROACH_GAP = 5;       // game seconds of the charge; and between two approaches that count
function provoked(a, e, dt) {                          // true while it is attacking the character
  const pv = e.provoke;
  if (a.provokedUntil > gameDay()) {
    if (!playerAround()) { a.provokedUntil = 0; return false; }
    if (moveToward(a, player.x, player.y, e.speed * pv.charge * SQ3, dt) === "blocked") a.moving = false;   // at the edge of its terrain: it waits there
    if (Math.hypot(...wrapDelta(player.x - a.x, player.y - a.y)) < Math.max(0.5, (pv.reach || 0) * SQ3)) startAttack(a, "provoked");
    return true;
  }
  if (!playerAround() || sizeOf(a) < 0.8) { a.playerClose = false; return false; }
  const d = Math.hypot(...wrapDelta(player.x - a.x, player.y - a.y));
  if (d > pv.radius * SQ3 * 1.3) { a.playerClose = false; return false; }   // far enough: the next approach counts again
  if (d >= pv.radius * SQ3 || a.playerClose) return false;
  a.playerClose = true;
  const next = player.route[player.route.length - 1];   // where the character is going: it has to be heading for the animal
  if (!next || Math.hypot(...wrapDelta(next.x - a.x, next.y - a.y)) >= d) return false;   // passing by, or it came to the character
  if (gameDay() - (a.annoyedAt || -1) < APPROACH_GAP / DAY_DURATION) return false;          // the same visit, wandering in and out
  a.annoyedAt = gameDay();
  return annoy(a, e);
}
function provokeNow(a, e) {                           // it charges at the character (by day too); on reaching it, the attack begins
  a.annoyed = 0; a.evade = null; a.charge = null; a.chaseTarget = null; a.eating = 0;
  a.provokedUntil = gameDay() + PROVOKED_SECONDS / DAY_DURATION;
  notify(e.provoke.attacks);
}
function annoy(a, e) {                                // one more bother today (an approach, a missed shot): the last one makes it attack
  const pv = e.provoke; if (!pv || a.dead) return false;
  if (a.annoyedDay !== clock.day) { a.annoyedDay = clock.day; a.annoyed = 0; }
  a.annoyed++;
  if (a.annoyed >= pv.times) { provokeNow(a, e); return true; }
  if (a.annoyed === pv.times - 1) notify(pv.warn);
  return false;
}
function fireNear(x, y, margin = 0) {               // fire that protects that point (for predators)
  for (const [lx, ly, , pr] of world.lightsCache || []) {
    const d = Math.hypot(...wrapDelta(x - lx, y - ly));
    if (d < (pr + margin) * SQ3) return [lx, ly, d];
  }
  return null;
}
// what goes on the fire: the plant-origin thing in the hand; otherwise wood, then grass, from the inventory
const fuelToThrow = () => FUEL[inHand()] ? inHand() : AUTOMATIC_FUELS.find(type => amountOf(type) > 0) ?? null;
const SAY_COOK = { done: ["It smells so good", "Nicely roasted", "Cooked over the fire"] };
function cookOnFire(o) {                               // food with `cooks` in the hand: one unit roasted on a lit fire
  const t = inHand(), into = DEF[t]?.cooks;
  if (!into) return;
  if (!burning(o)) { notify("The fire went out"); player.repeat = null; return; }
  const f = freshness(hand.item);
  if (f <= 0) { notify("This is rotten: not even the fire can save it"); player.repeat = null; return; }
  spendHand(1); store(into, 1, { fresh: 0.8 + 0.2 * f });   // the one in the hand, not another stack of the same food   // cooking saves food that was going bad, but not all the way
  if (!known.has("cooking")) learn("cooking"); else notify(SAY_COOK.done);   // the first time: the experience and its hint
}
function stokeNow(o) {                                  // throw one unit on a campfire or bonfire: it burns longer
  const t = fuelToThrow();
  if (!t) { notify(`I need something that burns (wood, grass…) for the ${o.type}`); return; }
  const was = burning(o);
  spend(t, 1);
  o.burnsUntil = Math.max(gameDay(), o.burnsUntil) + FUEL[t];
  if (!world.fires.includes(o)) world.fires.push(o);
  notify(`I ${was ? "fed" : "lit"} the ${(RESOURCE_NAME[o.type] || o.type).toLowerCase()} with ${ICONS[t] || ""} ${(RESOURCE_NAME[t] || t).toLowerCase()} (+${Math.round(FUEL[t] * 24 * 10) / 10} h)`);
  renderInventory();
}
