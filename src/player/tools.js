// ---- tools in the world
function animalAt(x, y, cond, radius = 0.9) {          // animal closest to a ground point that meets cond
  let best = null, md = radius;
  for (const a of world.animals) {
    if (a.toRemove || !cond(a)) continue;
    const d = Math.hypot(...wrapDelta(a.x - x, a.y - y));
    if (d < md) { md = d; best = a; }
  }
  return best;
}
const treeAt = i => objs(i).find(o => acceptsVerb(o.type, "chop") && o.fellAt === undefined);
// strip: { gives, amount, adultAmount, time, rest }: with the knife, branches cut from a plant without felling it (an adult
// tree gives `adultAmount`); again after `rest` days
const stripTarget = i => objs(i).find(o => !!DEF[o.type]?.strip && o.fellAt === undefined);
const stripRested = o => gameDay() >= (o.strippedAt ?? -Infinity) + DEF[o.type].strip.rest;
function stripNow(i) {
  const o = stripTarget(i); if (!o) return;
  const s = DEF[o.type].strip, name = (DEF[o.type].name || o.type).toLowerCase();
  if (!stripRested(o)) { notify(`I already cut branches from this ${name}: it has to grow back`); return; }
  if (!hasRoom(s.gives)) { notify(SAY.full); return; }
  const n = TREES.has(o.type) && isAdult(o) ? s.adultAmount ?? s.amount : s.amount;
  store(s.gives, n); o.strippedAt = gameDay(); wearTool("knife");
  notify(`I cut ${n} ${n === 1 ? "branch" : "branches"} from the ${name}`);
}
function chopNow(i) {                                   // the tree falls; when it finishes falling its wood and fruits are left on the ground, and it disappears
  const o = treeAt(i);
  if (!o) return;
  const adult = isAdult(o);
  o.fellAt = gameDay(); o.felledByPlayer = true;
  wearTool(inHand());
  const rule = DEF[o.type].accepts.chop, bonus = rule.adultBonus;
  const extra = adult && bonus && hash(o.sem, bonus.salt) < bonus.chance ? 1 : 0;
  world.fellings.push({ o, at: gameDay() + FALL_DURATION, material: rule.material, wood: rule.wood[+adult],
    fruits: [rule.fruit, (rule.amount?.[+adult] ?? 0) + extra] });
}
function updateFellings() {
  const nowDay = gameDay();
  world.fellings = (world.fellings || []).filter(t => {
    if (nowDay < t.at) return true;
    removeObject(t.o);                                  // nothing is gathered by itself: the wood and the fruits stay on the ground, around the trunk
    if (t.wood > 0) dropStack(t.o.i, { type: t.material, amount: t.wood });
    const [type, n] = t.fruits;
    for (let k = 0; k < n; k++) {                       // pine cones, fruit: lying there like fallen ones (they rot and may sprout); no room: a pile
      const f = addAround(t.o.i, type, { mother: t.o.sem }, 2);
      if (f) { f.falls = nowDay; world.groundFruits.push(f); } else dropStack(t.o.i, { type, amount: 1 });
    }
    notify("Timber!");
    return false;
  });
}
function dropThrownTool(x, y, wear, tool) {                          // the axe stays on the ground: you have to go and pick it up
  const i0 = idxAt(x, y);
  for (const i of [i0, ...world.neighbors[i0]]) {
    if (i === undefined || isWater(terrain(i)) || objs(i).length >= MAX_PER_CELL) continue;
    const o = DEF[tool].tool.dropped
      ? addObject(i, DEF[tool].tool.dropped, { wear })
      : dropStack(i, { type: tool, amount: 1, wear });
    if (!o) continue;
    return;
  }
  store(tool, 1);                                // nowhere to fall: back to the inventory
}
function throwAxe(a, tool = inHand()) {                             // the axe leaves the hand and lands on the ground next to the animal
  const d = Math.hypot(...wrapDelta(a.x - player.x, a.y - player.y));
  const [dx, dy] = wrapDelta(a.x - player.x, a.y - player.y);
  world.flyingAxe = { x: player.x, y: player.y, tx: player.x + dx, ty: player.y + dy, t: 0 };
  const wear = takeWear(tool) + (WEAR_PER_USE[tool] || 0);      // the axe in the hand leaves with its wear (and a throw wears it)
  spend(tool, 1);                                 // the one in the hand
  if (!inHand() && amountOf(tool) === 0) renderInventory();
  const prob = Math.min(0.9, 0.55 * (weak(a) ? 1.5 : 1) * (still(a) ? 1.3 : 1) * (d > 3 * SQ3 ? 0.7 : 1) * (SPECIES[a.type].asTarget?.hit ?? 1));
  const hit = rnd() < prob;
  if (hit && woundOrKill(a)) dropThrownTool(a.x, a.y, wear, tool);   // a wolf: only wounded by the first hit (src/sim/wolves.js)
  else if (hit) {
    Object.assign(a, { dead: true, deadAt: gameDay(), moving: false, fleeing: false, goal: null, action: null, cause: "hunted" });
    if (SPECIES[a.type].needs) a.inShelter = false;
    recordDeath(a, "hunted by the character");
    dropThrownTool(a.x, a.y, wear, tool);
    notify(`Got it! ${an(SINGULAR[a.type].toLowerCase(), "A")}. Now I need my axe back; for the meat you need the knife`);
  } else {
    dropThrownTool(player.x + dx, player.y + dy, wear, tool);                // miss: the axe falls where the animal was
    chooseDestination(a, wrapDelta(a.x - player.x, a.y - player.y));
    notify("Missed! It ran off. I need my axe back");
    if (SPECIES[a.type].provoke) annoy(a, SPECIES[a.type]);   // a missed throw bothers it
  }
  renderInventory();
}
function cutMeatNow(a) {
  const n = MEAT[a.type] ?? 1;
  a.toRemove = true;                                    // no carcass left
  store("meat", n); wearTool("knife");
  partsOf(a);                                           // hide and bones too (not said: the inventory shows it)
  recoverArrows(a);                                     // the arrows it was hit with (capture.js)
}
const animalParts = species => ANIMAL_PARTS.map(d => [d.id, species[d.animalPart.field]]);
function partsOf(a) {                                   // hide and bones (the `hide`, `bones` traits) go with the meat
  const e = SPECIES[a.type], got = [];
  for (const [t, n] of animalParts(e)) if (n && hasRoom(t)) { store(t, n); got.push(`${n} ${n === 1 ? DEF[t].animalPart.singular : RESOURCE_NAME[t].toLowerCase()}`); }
  return got.length ? ", " + got.join(", ") : "";
}
// click on the world: decides what to do based on what is there and what is carried in the hand
// small mammals: 1 stone stuns them for a while; then they are killed with the knife or put in the inventory (alive)
const STUN_DAYS = 0.08;                           // ~30 s at ×1
const stunned = a => (a.stunnedUntil || 0) > gameDay();
function throwStone(a, tool = inHand()) {
  const d = Math.hypot(...wrapDelta(a.x - player.x, a.y - player.y)), [dx, dy] = wrapDelta(a.x - player.x, a.y - player.y);
  world.flyingAxe = { x: player.x, y: player.y, tx: player.x + dx, ty: player.y + dy, icon: "🪨" };
  spend(tool, 1);
  landThrownStone(idxAt(player.x + dx, player.y + dy), tool);   // it lands near where the animal was
  const prob = Math.min(0.9, 0.6 * (still(a) && !a.inShelter ? 1.3 : 1) * (a.inShelter ? 0.6 : 1) * (d > 3 * SQ3 ? 0.7 : 1));
  if (rnd() < prob) {
    Object.assign(a, { stunnedUntil: gameDay() + STUN_DAYS, moving: false, fleeing: false, goal: null, action: null, inShelter: false });
    notify(`I stunned ${an(SINGULAR[a.type].toLowerCase())}! Quick, before it wakes up`);
  } else { fleeFrom(a, SPECIES[a.type], [dx, dy], player); notify(SAY.missed); }
  renderInventory();
}
// ---- stones at a fruit tree (its `tree.knock` trait): while it shows ripe fruit (its `tree.crop`), each hit knocks one down
const objectSpot = o => { const [x, y] = toPixel(...world.cells[o.i]); return [x + (o.ox || 0), y + (o.oy || 0)]; };
function noFruitToKnock(o) {                             // why nothing would fall (null: it has fruit)
  const k = DEF[o.type].tree.knock, year = gameYear();
  if (!isAdult(o) || gameDay() - o.adultSince - GROW_DURATION < MATURE_DAYS) return "This tree is too young to bear fruit";
  const fruits = DEF[o.type].tree.crop?.(o).fruits ?? [];
  if (o.knocked?.year === year && o.knocked.n >= k.max) return "There is no fruit left on this tree";
  if (fruits.some(f => f.ripe)) return null;
  if (fruits.length || seasonIndex() === 0) return "Its fruit is not ripe: it ripens in summer";
  return "There is no fruit left on this tree";
}
function knockFruit(o, tool = inHand()) {
  const [x, y] = objectSpot(o), [dx, dy] = wrapDelta(x - player.x, y - player.y), d = Math.hypot(dx, dy);
  world.flyingAxe = { x: player.x, y: player.y, tx: player.x + dx, ty: player.y + dy, icon: "🪨" };
  spend(tool, 1);
  const k = DEF[o.type].tree.knock, year = gameYear();
  if (rnd() < k.chance * (d > 3 * SQ3 ? 0.7 : 1)) {
    if (o.knocked?.year !== year) o.knocked = { year, n: 0 };
    o.knocked.n++;
    if (o.knocked.n >= k.max) o.lastDrop = year;          // bare: it has nothing left to drop this summer
    const f = addAround(o.i, FRUIT_OF[o.type], { mother: o.sem });
    if (f) { f.falls = gameDay(); world.groundFruits.push(f); }
    notify(!f ? "The fruit fell where I cannot reach it" : o.knocked.n >= k.max ? "Down it comes! That was the last one" : "Down it comes! I can pick it up");
  } else notify("Missed: no fruit fell");
  landThrownStone(o.i, tool);
  renderInventory();
}
// a stone thrown (at a tree or an animal) is not lost: once its flight is drawn (drawFlyingAxe, 350 ms) it lands 2-5 cells
// from where it was aimed, each one in a cell of its own (free walkable ground, one element per cell), to pick up again
// (Math.random: a player action, never the world's seeded rnd)
const THROWN_STONE_LANDS = [2, 5], THROWN_STONE_FLIGHT_MS = 380;   // grid cells from the target; after the throw is drawn
const pendingStones = [];                            // stones in flight ({ at, type }): saved, and landed at once on loading (src/world/save.js)
function landThrownStone(at, type) {
  const stone = { at, type }; pendingStones.push(stone);
  setTimeout(() => {
    const k = pendingStones.indexOf(stone); if (k < 0) return;   // a game loaded meanwhile: not this one's stone any more
    pendingStones.splice(k, 1); landThrownStoneNow(at, type);
  }, THROWN_STONE_FLIGHT_MS);
}
function landThrownStoneNow(at, type) {
  if (at === undefined || at < 0) return;
  const [near, far] = THROWN_STONE_LANDS;
  const free = cellsAround(at, far).filter(c => { const d = wrapDistance(c, at); return d >= near && d <= far && freeCell(c) && !blocked(c) && !isWater(terrain(c)); });
  if (free.length) dropStack(free[Math.floor(Math.random() * free.length)], { type, amount: 1 });
}
function takeAliveNow(a) {                               // into the inventory, alive (with its hunger and its thirst)
  if (!hasRoom(a.type)) { notify(SAY.full); return; }
  a.toRemove = true;
  storeIndividual(individualOf(a));
  notify(`I carry the ${SINGULAR[a.type].toLowerCase()} with me`);
}
function killWithKnifeNow(a) {
  a.toRemove = true;
  recordDeath(a, "hunted by the character");
  store("meat", MEAT[a.type] ?? 1); wearTool("knife");
  partsOf(a);
}
function grabNow(a) {                                 // frogs and turtles (the `grab` trait): by hand, alive; with the knife in the hand, meat
  if (inHand() !== "knife") { takeAliveNow(a); return; }
  const n = SPECIES[a.type].grab.meat(a);
  a.toRemove = true;
  recordDeath(a, "hunted by the character");
  store("meat", n); wearTool("knife");
  notify(`I caught ${an(SINGULAR[a.type].toLowerCase())}: ${n} meat`);
}
