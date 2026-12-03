// =====================================================================================
//  WILDFIRE: a torch set to anything of plant origin (a tree, a bush, grass, flowers, branches, fruit…) starts a fire.
//  After a moment each burning thing lights others: a tree, every plant thing within 1 (reference) cell; grass, bushes
//  and flowers, only the cells touching theirs; things lying on the ground (branches, fruit…) burn but do not spread it.
//  It burns out leaving charcoal (adult trees 5, young ones 2). A lit campfire or bonfire can set fire to a plant in a
//  cell touching it. Animals caught by the flames: 60% escape, the rest burn (bones remain, as do
//  the bones of carcasses lying there). Animals nearby run away from it.
// =====================================================================================
const WILDFIRE = {
  burn: { tree: 14, small: 5 },                     // game seconds a thing burns (trees / the rest)
  spread: 2.5,                                      // game seconds after catching fire, it lights the cells around it
  escape: 0.6,                                      // share of the animals caught by the flames that get away
  scare: 6,                                         // reference cells: animals this close run away from a new flame
  fromCampfire: 0.03,                               // chance per slow tick (0.5 s) that a lit fire sets a plant touching it on fire
  burnBuild: 12,                                    // game seconds a build burns (hut, chest, fence post…)
  heat: { on: 22, near: 9, reach: 1.1 },            // health per game second the character loses on a burning cell / within `reach` reference cells of one
  scorch: 0.55,                                     // a burnt cell's ground darkens to this share of its color…
  recover: 10,                                      // …and gets its color back little by little over these days (the charcoal stays)
};
// where a burning thing spreads the fire: trees within a reference cell, other plants to the touching cells, items nowhere
const spreadCells = o => TREES.has(o.type) ? cellsAround(o.i, cellsFor(1)) : isBuild(o) ? [...new Set((o.cells || [o.i]).flatMap(c => world.neighbors[c]))].filter(j => j !== undefined) : DEF[o.type]?.kind === "flora" ? world.neighbors[o.i].filter(j => j !== undefined) : [];
// anything of plant origin on land: plants (flora) and plant items (fuel, or `plant`: food of plant origin); the torch sets these on fire
const flammable = o => !!o && !o.removed && !o.onFire && (DEF[o.type]?.kind === "flora" || FUEL[o.type] > 0 || !!DEF[o.type]?.plant) && !isWater(terrain(o.i));
const flammableAt = i => objs(i).find(flammable) || null;
// what a spreading fire also reaches: wooden builds and things (`burns`: workbench, chest, hut, fence, tools…) and piles of
// anything that burns lying on the ground (a multi-cell build, through any of its cells)
const burnsType = t => DEF[t]?.kind === "flora" || FUEL[t] > 0 || !!DEF[t]?.plant || !!DEF[t]?.burns;
const catchesFire = o => !!o && !o.removed && !o.onFire && (burnsType(o.type) || o.type === "pile" && burnsType(o.stack?.type)) && !isWater(terrain(o.i));
const catchesFireAt = i => objs(i).find(catchesFire) || (catchesFire(world.houseAt?.get(i)) ? world.houseAt.get(i) : null);
const isBuild = o => DEF[o.type]?.kind === "structure";
const firePos = o => { const [cx, cy] = toPixel(...world.cells[o.i]); return [cx + (o.ox || 0), cy + (o.oy || 0)]; };
function ignite(o) {                                 // it catches fire; the animals there and around react
  o.onFire = { at: gameDay(), spread: false };
  (world.wildfire ||= []).push(o);
  if (player.inside === o || player.house === o) {    // the shelter the character is in catches fire: out, at its door
    if (player.sleeping) wakeUp();
    leaveHouse();
    const v = doorOf(o); if (v !== undefined) { [player.x, player.y] = toPixel(...world.cells[v]); player.i = v; }
    notify(`My ${DEF[o.type].name.toLowerCase()} is on fire! I have to get away`);
  }
  const [x, y] = firePos(o);
  for (const a of world.animals) {
    if (a.toRemove || SPECIES[a.type].flies || AQUATIC.has(a.type)) continue;
    const d = Math.hypot(...wrapDelta(a.x - x, a.y - y)), here = d < SQ3;   // within a cell of the flames: caught by them
    if (here && a.dead) { leaveBones(a); continue; }  // a carcass in the flames: only its bones remain
    if (a.dead || a.dyingSince) { if (here) burnAnimal(a); continue; }
    if (here && rnd() >= WILDFIRE.escape) { burnAnimal(a); continue; }
    if (here || d < WILDFIRE.scare * SQ3) runFromFire(a, x, y);
  }
}
function runFromFire(a, x, y) {
  const e = SPECIES[a.type], away = wrapDelta(a.x - x, a.y - y);
  a.stunnedUntil = 0; a.action = null; a.eating = 0;
  if (e.hunt) { a.chaseTarget = null; evadeFrom(a, x, y, (WILDFIRE.scare + 2) * SQ3, 2, 10); }
  else fleeFrom(a, e, away, { x, y });
}
function burnAnimal(a) {
  recordDeath(a, "burned");
  leaveBones(a);
}
function leaveBones(a) {                             // the animal is gone; its bones stay on the ground (as a pile to gather)
  a.toRemove = true;
  for (const d of ANIMAL_PARTS) {
    const { field, wildfireMinimum } = d.animalPart;
    if (!wildfireMinimum) continue;
    const amount = SPECIES[a.type][field] || wildfireMinimum;
    addAround(idxAt(a.x, a.y), "pile", { stack: { type: d.id, amount } }, 2);
  }
}
function burnOut(o) {                                // burnt: charcoal for trees, scorched ground
  const i = o.i, drop = DEF[o.type]?.accepts?.burn;
  if (isBuild(o)) burnDown(o); else removeObject(o);
  if (drop) addAround(i, "pile", { stack: { type: drop.gives, amount: drop.amount[+isAdult(o)] } }, 1);
  for (const c of o.cells || [i]) if (world.colors[c]) (world.scorched ||= new Map()).set(c, gameDay());   // scorched ground (updateScorched)
  updateScorched();
}
// a build burnt down: it is gone; what it held that does not burn (stones, bones…) is left on the ground, what burns is
// lost; the animals in it escape (src/player/durability.js has the same for builds worn out)
function burnDown(o) {
  if (o === openCageRef) closeCage();
  if (o === openChestRef) closeChest();
  const held = [...(o.storage || []), ...(o.prey ? [{ type: o.prey.type, living: [o.prey] }] : [])].filter(Boolean);
  removeObject(o);
  for (const r of held) {
    if (r.living) for (const v of r.living) freeIndividual(v, o.i);
    else if (!burnsType(r.type)) dropStack(o.i, r);
  }
  if (isPost(o)) world.fenceAt.delete(o.i);
  if (o.cells) for (const c of o.cells) world.houseAt.delete(c);
  if (DEF[o.type]?.shelter) world.houses = world.houses.filter(h => h !== o);
  for (const k of ["chests", "cages", "traps", "workbenches"]) if (world[k]) world[k] = world[k].filter(x => x !== o);
  renderWorkshop();                                   // a station may be gone
  if (Math.hypot(...wrapDelta(firePos(o)[0] - player.x, firePos(o)[1] - player.y)) < 12 * SQ3) notify(`The ${DEF[o.type].name.toLowerCase()} burned down`);
}
// the character near the flames: on a burning cell or within heat.reach reference cells of one it gets burned (health,
// per game second); it can die of it. A shelter that is not burning keeps it safe.
function heatOnPlayer(dtSec) {
  if (dtSec <= 0 || player.dead || player.i < 0 || player.inside || !world.wildfire?.length) return;
  let rate = 0;
  for (const o of world.wildfire) {
    if (o.removed) continue;
    const [x, y] = firePos(o), d = Math.hypot(...wrapDelta(x - player.x, y - player.y)), r = o.cells?.length > 1 ? 1.3 : 1;
    if (d < 0.5 * SQ3 * r) rate = Math.max(rate, WILDFIRE.heat.on);
    else if (d < WILDFIRE.heat.reach * SQ3 * r) rate = Math.max(rate, WILDFIRE.heat.near);
  }
  if (!rate) return;
  const left = hurtPlayer(rate * dtSec);
  if (left <= 0) { killPlayer("The fire burned you: you stayed too close to the flames."); return; }
  if (simulating) return;
  hurtFlash();
  const now = performance.now();
  if (now - (heatOnPlayer.said ?? -Infinity) > 2500) { heatOnPlayer.said = now; notify(left > 50 ? "It burns! I have to get away from the fire" : "The fire is burning me… I have to get out now!"); }
}
// scorched ground: dark when it burns, its own color again after WILDFIRE.recover days (colorOf: the ground it has now)
function updateScorched() {
  if (!world.scorched?.size) return;
  const now = gameDay();
  for (const [i, at] of world.scorched) {
    const t = Math.min(1, (now - at) / WILDFIRE.recover), k = WILDFIRE.scorch + (1 - WILDFIRE.scorch) * t;
    world.colors[i] = colorOf(i).map(v => Math.round(v * k));
    if (t >= 1) world.scorched.delete(i);
  }
}
function updateWildfire() {                          // with the slow systems (every 0.5 s) and while skipping time
  updateScorched();
  const nowHeat = gameDay(); heatOnPlayer(((nowHeat - (world.heatAt ?? nowHeat)) * DAY_DURATION)); world.heatAt = nowHeat;
  for (const f of world.fires || []) {                // campfires and bonfires: a plant touching them may catch fire
    if (!burning(f)) continue;
    const near = world.neighbors[f.i].map(j => j === undefined ? null : flammableAt(j)).filter(o => o && DEF[o.type].kind === "flora");
    if (near.length && rnd() < WILDFIRE.fromCampfire) { ignite(near[Math.floor(rnd() * near.length)]); if (!simulating) notify(SAY.fireSpread); }
  }
  const list = world.wildfire; if (!list?.length) return;
  const now = gameDay();
  for (const o of [...list]) {
    if (o.removed) continue;
    const age = (now - o.onFire.at) * DAY_DURATION;
    if (!o.onFire.spread && age >= WILDFIRE.spread) {
      o.onFire.spread = true;
      for (const j of spreadCells(o)) { const n = catchesFireAt(j); if (n) ignite(n); }
    }
    if (age >= (TREES.has(o.type) ? WILDFIRE.burn.tree : isBuild(o) ? WILDFIRE.burnBuild : WILDFIRE.burn.small)) burnOut(o);
  }
  world.wildfire = world.wildfire.filter(o => !o.removed);
}
function drawWildfire(items) {                       // flames over whatever is burning (after the scene, so they are on top)
  const t = performance.now() / 1000;
  for (const it of items) {
    const o = it.o; if (!o?.onFire || !it.p) continue;
    const [scl, tall] = sizes(it), tree = TREES.has(o.type) && o.fellAt === undefined || o.cells?.length > 1;   // a big build burns like a tree
    const k = Math.min(1, (gameDay() - o.onFire.at) * DAY_DURATION / 1.5);   // it flares up in a moment
    ctx.globalAlpha = 1 - (it.fog || 0);
    flames(it.p[0], it.p[1], scl * (tree ? 1.3 : 0.6) * k, tall * (tree ? 2.6 : 0.6) * k, t, o.sem || o.i);
    if (tree) flames(it.p[0] + scl * 0.12, it.p[1] - tall * 0.9, scl * 0.9 * k, tall * 1.6 * k, t + 1.7, (o.sem || o.i) + 3);   // in the crown too
  }
  ctx.globalAlpha = 1;
}
