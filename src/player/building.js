// =====================================================================================
//  MAJOR BUILDINGS: HOUSE (SLEEP) AND FENCE BY POSTS (WITH GATE). Choosing where things go (also fires).
// =====================================================================================
const PLACED_FIRES = ["campfire", "bonfire"];
const placementOf = type => DEF[type]?.build?.placement || DEF[type]?.recipe?.placement;
let buildMode = null;                                  // "house" | "fence" | "gate" | "campfire" | "bonfire" | null: the next click chooses where
let mouseWorld = null;                                // ground point under the mouse (to preview where things go)
const FENCE_JOIN = 8;                                 // grid steps: a new post joins the nearest post this close
const isPost = o => o.type === "fence" || o.type === "gate";
const postAt = i => world.fenceAt?.get(i) ?? null;
function chooseBuild(id) {
  const def = BUILDS[id] || RECIPES.find(r => r.id === id);
  if (buildMode !== id && (!learned(def) || !hasTool(def))) { notify(cannotMake(def)); return; }   // skills and tools first
  buildMode = buildMode === id ? null : id;
  const what = PLACED_FIRES.includes(id) ? RECIPES.find(r => r.id === id).name.toLowerCase() : id;
  notify(!buildMode ? "Better not build that now"
    : id === "house" ? "Where should I build my house? (Esc: never mind)"
    : id === "hut" ? "Where should I build my hut? (Esc: never mind)"
    : id === "fence" || id === "gate" ? `Where do the posts go? (${recipeText({ cost: BUILDS[id].cost })} each; they join the nearest one. Esc: done)`
    : `Where should the ${what} go? (Esc: never mind)`);
  renderWorkshop();
}
// can a small thing (fire, trap, cage, post, sapling) go in cell i?
const canPlaceAt = i => i !== undefined && i >= 0 && freeCell(i) && !blocked(i) && i !== player.i;
// cell from which the character works on `cells` (it stays outside them)
function approachOf(cells) {
  if (cells.some(c => world.neighbors[player.i]?.includes(c)) && !cells.includes(player.i)) return player.i;
  return aroundOf(cells)[0];
}
// the posts a click on cell i would plant: i plus the cells on the straight line to the nearest post (if close enough)
function fencePlan(i) {
  if (!canPlaceAt(i)) return { cells: i >= 0 && i !== undefined ? [i] : [], ok: false };
  let near = null, nd = Infinity;
  for (const j of world.fenceAt.keys()) { const d = wrapDistance(i, j); if (d < nd) { nd = d; near = j; } }
  if (near === null || nd > FENCE_JOIN || nd <= 1) return { cells: [i], ok: true };
  const [ax, ay] = toPixel(...world.cells[near]), [bx, by] = toPixel(...world.cells[i]), [dx, dy] = wrapDelta(bx - ax, by - ay);
  const cells = [];
  for (let k = 1; k <= nd; k++) { const c = idxAt(ax + dx * k / nd, ay + dy * k / nd); if (!cells.includes(c)) cells.push(c); }
  if (!cells.every(canPlaceAt)) return { cells: [i], ok: true };       // something in between: a loose post
  return { cells, ok: true };
}
function plantPosts(cells, type) {
  learn(type);
  let n = 0;
  for (const c of cells) {
    if (!canPlaceAt(c)) continue;
    if (!canBuild(type)) { notify(hasMaterials(BUILDS[type]) ? cannotMake(BUILDS[type]) : `I need ${recipeText({ cost: BUILDS[type].cost })} for each post`); buildMode = null; renderWorkshop(); break; }
    payBuild(type);
    const o = addObject(c, type, { builtAt: gameDay(), wear: 0, ...(type === "fence" && BUILDS.fence.upgraded ? { woven: true } : {}) });   // woven once learned (garden.js)
    world.fenceAt.set(c, o); n++;
    pushOut(c);
  }
  if (n && buildMode && !canBuild(buildMode)) { notify("Fence up. I have nothing left for another post"); buildMode = null; renderWorkshop(); }
}
function nearestDry(c, ok = j => !blocked(j)) {     // the nearest free cell: a neighbor, or across water (a whole patch flooded at once), never past a post
  for (let ring = [c], seen = new Set(ring), k = 0; ring.length && k < 30; k++) {
    const next = [];
    for (const i of ring) for (const j of world.neighbors[i]) {
      if (j === undefined || seen.has(j)) continue; seen.add(j);
      if (!blocked(j) && ok(j)) return j;
      if (isWater(terrain(j))) next.push(j);
    }
    ring = next;
  }
}
function moveAnimalTo(a, i) { const [x, y] = toPixel(...world.cells[i]), [dx, dy] = wrapDelta(x - a.x, y - a.y); a.x += dx; a.y += dy; a.moving = false; a.goal = null; }
function pushOut(c) {                                 // animals standing on a cell that becomes blocked step to the nearest free cell
  const out = nearestDry(c); if (out === undefined) return;
  for (const a of world.animals) if (!SPECIES[a.type].flies && idxAt(a.x, a.y) === c) moveAnimalTo(a, out);
}
function rescueStranded() {                           // a land animal left standing in water (an old save, a flood it could not leave) wades out
  for (const a of world.animals) {
    if (a.dead || SPECIES[a.type].flies) continue;
    const c = idxAt(a.x, a.y); if (!isWater(terrain(c))) continue;
    const z = zoneOf(a); if (z(c)) continue;          // swimmers and waders belong there
    const out = nearestDry(c, z) ?? nearestDry(c); if (out !== undefined) moveAnimalTo(a, out);
  }
}
const canBuild = id => learned(BUILDS[id]) && hasTool(BUILDS[id]) && hasMaterials(BUILDS[id]) && atStation(BUILDS[id]) && !missingWorkTools(BUILDS[id]).length && litFor(BUILDS[id]);
function payBuild(id) {                                // materials, and the work tools of its station (the chest at a workbench)
  if (!payMaterials(BUILDS[id])) return false;
  for (const t of workToolsOf(BUILDS[id])) wearTool(t);
  renderInventory(); return true;
}
// the house is a rectangle of HOUSE_HALF world units around the anchor cell, along one of 6 directions (30° + 60°·k).
// It takes every cell whose center falls under it. Small things on the ground are moved aside; trees, bushes or builds prevent it
const HOUSE_HALF = [1.45, 0.9];
function houseCells(a, k) {
  const ang = Math.PI / 6 + k * Math.PI / 3, ux = Math.cos(ang), uy = Math.sin(ang), [ax, ay] = toPixel(...world.cells[a]);
  const cells = cellsAround(a, 5).filter(c => {
    const [x, y] = toPixel(...world.cells[c]), [dx, dy] = wrapDelta(x - ax, y - ay);
    return Math.abs(dx * ux + dy * uy) <= HOUSE_HALF[0] && Math.abs(-dx * uy + dy * ux) <= HOUSE_HALF[1];
  });
  return { cells, k, axis: [ux, uy] };
}
function hutCells(a, k) {                             // the hut: a triangle of 3 cells (the anchor and two neighbors next to each other)
  const n = world.neighbors[a], cells = [a, n[k % 6], n[(k + 1) % 6]].filter(c => c !== undefined);
  return { cells, k, axis: [Math.cos(Math.PI / 6 + k * Math.PI / 3), Math.sin(Math.PI / 6 + k * Math.PI / 3)] };
}
const shelterCells = (type, a, k) => type === "hut" ? hutCells(a, k) : houseCells(a, k);
function shelterFootprint(type, a) {                   // the cells it would take at a, turned the first way that fits (null if none)
  if (a === undefined) return null;
  const free = i => i !== undefined && terrainHas(terrain(i), "buildable") && world.outcropAt[i] < 0 && !world.houseAt.has(i) && !world.fenceAt?.has(i) &&
                    objs(i).every(o => HOUSE_REMOVABLE.has(o.type));
  for (let k = 0; k < 6; k++) {
    const h = shelterCells(type, a, (k + (houseTurn || 0)) % 6);
    if (h.cells.length === (type === "hut" ? 3 : h.cells.length) && h.cells.every(free)) return h;
  }
  return null;
}
let houseTurn = 0;                                    // preferred direction while choosing (the wheel… keeps the first that fits)
const aroundOf = cells => [...new Set(cells.flatMap(c => world.neighbors[c]))].filter(j => j !== undefined && !cells.includes(j) && !blockedForPlayer(j))
  .sort((a, b) => wrapDistance(a, player.i) - wrapDistance(b, player.i));
function buildShelter(type, i) {                       // house or hut over its cells
  const name = BUILDS[type].name.toLowerCase();
  if (!canBuild(type)) { notify(cannotMake(BUILDS[type])); return; }
  const h = shelterFootprint(type, i);
  if (!h) { notify(`My ${name} will not fit there (no trees, bushes, water or builds under it)`); return; }
  payBuild(type);
  for (const c of h.cells) for (const o of [...objs(c)]) removeObject(o);   // small things are moved aside
  const o = addObject(i, type, { cells: h.cells, axis: h.axis, storage: Array(DEF[type].shelter.storage).fill(null), builtAt: gameDay() });
  const [ax, ay] = toPixel(...world.cells[i]), mid = h.cells.map(c => wrapDelta(...toPixel(...world.cells[c]).map((v, k) => v - (k ? ay : ax))));
  o.ox = type === "hut" ? mid.reduce((s, d) => s + d[0], 0) / mid.length : 0;   // the hut stands in the middle of its 3 cells; the house on the anchor
  o.oy = type === "hut" ? mid.reduce((s, d) => s + d[1], 0) / mid.length : 0;
  for (const c of h.cells) world.houseAt.set(c, o);
  world.houses.push(o);
  const outside = aroundOf(h.cells);                   // whoever was underneath moves to one side
  const moveAside = (obj, isPlayer) => { const c = idxAt(obj.x, obj.y); if (!h.cells.includes(c) || !outside.length) return;
    const v = outside[0], [vx, vy] = toPixel(...world.cells[v]); obj.x = vx; obj.y = vy; if (isPlayer) obj.i = v; else { obj.moving = false; obj.goal = null; } };
  moveAside(player, true);
  for (const a of world.animals) if (!SPECIES[a.type].flies) moveAside(a, false);
  learn(type);
  notify(type === "hut" ? SAY.hutDone : SAY.houseDone);
  buildMode = null; renderWorkshop();
}
const buildHouse = i => buildShelter("house", i);
const adjacent = house => house.cells.some(c => c === player.i || world.neighbors[player.i]?.includes(c));
const doorOf = house => aroundOf(house.cells)[0];
// ---- inside the house: safe, with the storage
const entersAtNightOnly = o => !!DEF[o.type]?.shelter?.nightOnly;
function enterHouse(house) {                           // its storage shows as rows above the inventory (containers.js); the hut has none
  if (entersAtNightOnly(house) && currentPhase().name === "Day") { notify("The hut is for the night: I can shelter in it from dusk"); return; }
  player.inside = house; player.route = []; player.task = null; closeChest(); closeCage();
  renderContainers(); renderWorkshop();                // what the house stores counts for crafting
  notify(house.type === "hut" ? SAY.enterHut : SAY.enterHouse);
}
function leaveHouse() {
  if (!player.inside) return;
  player.inside = null;
  renderContainers(); renderWorkshop();
}
// ---- chest: built in a cell like a fire; its storage shows as a row above the inventory while it is open
function placeChest(i, type = "chest") {
  if (!canBuild(type)) { notify(cannotMake(BUILDS[type])); return; }
  if (!canPlaceAt(i)) { notify("It will not fit there: I need a free spot"); return; }
  if (!payBuild(type)) return;
  const opens = !!DEF[type].accepts?.openChest;         // a chest or a drying rack; otherwise just a thing standing there (the scarecrow)
  const o = addObject(i, type, { ...(opens ? { storage: Array(DEF[type].storage?.slots ?? CHEST_SLOTS).fill(null) } : {}), builtAt: gameDay(), wear: 0 });
  if (buildMode === type) buildMode = null;
  renderInventory();
  if (o && opens) world.chests.push(o);                 // it wears out in 2 years (durability.js)
  if (o) { learn(type); notify(DEF[type].storage?.say ?? (opens ? SAY.chestDone : `The ${DEF[type].name.toLowerCase()} is up`)); if (opens) openChest(o); }
}
// ---- workbench: a table over 2 cells (the chosen one and a free neighbor, turned the first way that fits)
function workbenchFootprint(a) {
  if (!canPlaceAt(a)) return null;
  for (let k = 0; k < 6; k++) {
    const d = (k + (houseTurn || 0)) % 6, b = world.neighbors[a][d];
    if (canPlaceAt(b)) return { cells: [a, b], axis: wrapDelta(...toPixel(...world.cells[b]).map((v, m) => v - toPixel(...world.cells[a])[m])) };
  }
  return null;
}
function placeWorkbench(i, type = "workbench") {
  if (!canBuild(type)) { notify(cannotMake(BUILDS[type])); return; }
  const f = workbenchFootprint(i);
  if (!f) { notify("It will not fit there: a workbench needs 2 free cells side by side"); return; }
  if (!payBuild(type)) return;
  const opens = !!DEF[type].accepts?.openChest;        // the kitchen: slots like a chest (src/player/kitchen.js)
  const o = addObject(i, type, { cells: f.cells, axis: f.axis, builtAt: gameDay(), wear: 0, ...(opens ? { storage: Array(DEF[type].storage?.slots ?? CHEST_SLOTS).fill(null) } : {}) });
  if (buildMode === type) buildMode = null;
  if (o) {
    o.ox = f.axis[0] / 2; o.oy = f.axis[1] / 2;        // drawn in the middle of its 2 cells
    for (const c of f.cells) world.houseAt.set(c, o);   // its cells are taken (nothing walks through or grows there)
    for (const c of f.cells) pushOut(c);
    if (opens) world.chests.push(o); else (world.workbenches ||= []).push(o);   // they wear out (durability.js)
    learn(type); notify(DEF[type].storage?.say ?? SAY.workbenchDone);
  }
  renderInventory(); renderWorkshop();
}
// ---- hammer: dismantle what was built and recover its materials
function allFit(types) {                          // is there room for one more of each of these at once? (roughly: a slot per new type)
  const newOnes = types.filter(t => !hasRoomWithoutSlot(t));
  return newOnes.length <= inventory.filter(r => !r).length + (hand.item ? 0 : 1);
}
const hasRoomWithoutSlot = t => (inHand() === t && !single(hand.item) && hand.item.amount < STACK_LIMIT.inventory) || inventory.some(r => r && r.type === t && !single(r) && r.amount < STACK_LIMIT.inventory);
function recover(materials) {
  const done = Object.entries(materials).filter(([, n]) => n > 0);
  for (const [t, n] of done) store(t, n);
  return done.map(([t, n]) => `${n} ${(RESOURCE_NAME[t] || t).toLowerCase()}`).join(", ");
}
function dismantle(o) {
  if (o.removed) return;
  if (o.type === "house" && o.storage.some(Boolean)) { notify("I should empty the house first"); return; }
  if (DEF[o.type]?.shelter && (player.inside === o || player.house === o)) { notify("I have to get out first"); return; }
  if ((DEF[o.type]?.accepts?.openChest || o.type === "cage") && o.storage?.some(Boolean)) { notify(`I should empty the ${ELEMENT_NAME(o.type).toLowerCase()} first`); return; }
  const mat = { ...DEF[o.type].recover };
  if (o.type === "trap" && o.baitItem) mat[o.baitItem] = (mat[o.baitItem] || 0) + 1;
  const living = o.type === "trap" && o.prey ? [o.prey] : [];   // (a cage has to be emptied first)
  if (!allFit([...Object.keys(mat), ...living.map(v => v.type)])) { notify("I cannot carry what is inside"); return; }
  for (const v of living) storeIndividual(v);          // animals that were inside go to the inventory (alive)
  wearTool("hammer");
  if (o === openCageRef) closeCage();
  if (o === openChestRef) closeChest();
  removeObject(o);
  if (DEF[o.type]?.shelter) world.houses = world.houses.filter(c => c !== o);
  if (o.cells) for (const c of o.cells) world.houseAt.delete(c);   // house, hut, workbench
  if (o.type === "workbench") renderWorkshop();
  if (isPost(o)) world.fenceAt.delete(o.i);
  const text = recover(mat);
  notify(`I took the ${ELEMENT_NAME(o.type).toLowerCase()} apart${text ? ": " + text : " (nothing usable left)"}` + (living.length ? ` · I carry ${living.length} animal(s)` : ""));
}
const ELEMENT_NAME = t => DEF[t]?.name;
// ---- sleeping in the house
let speedBeforeSleep = 1;
function sleep(house) {
  if (currentPhase().name === "Day") { notify(SAY.notSleepy); return; }
  if (wolvesAround()) { notify(SAY_WOLF.sleepless); return; }   // howling at the door (src/sim/wolves.js)
  player.sleeping = true; player.house = house; player.inside = house; player.route = []; player.task = null;
  speedBeforeSleep = clock.speed; clock.speed = 60;       // the night goes by quickly while you sleep
  $("sleeping").classList.add("visible"); curtain(true);
  notify(SAY.sleep);
  autoSave("sleep");                                     // src/world/save.js
}
function wakeUp() {
  if (!player.sleeping) return;
  player.sleeping = false; clock.speed = speedBeforeSleep;
  $("sleeping").classList.remove("visible"); curtain(false);
  player.inside = null; renderContainers();
  sleptWell();                                           // the mind goes up and the days without sleeping start again (src/player/body.js)
  if (!adjacent(player.house)) { const v = doorOf(player.house); if (v !== undefined) { const [x, y] = toPixel(...world.cells[v]); player.x = x; player.y = y; player.i = v; } }
  notify(SAY.wakeUp);
}
function watchSleep() { if (player.sleeping && currentPhase().name === "Day" && clock.t < 0.3) wakeUp(); }
// ---- release a live animal from the inventory (for example, inside a fence)
function releaseAnimal(type, i) {
  const ind = takeIndividual(type); if (!ind) return;
  const [cx, cy] = toPixel(...world.cells[i]);
  const a = createAnimal(type, cx + (Math.random() - 0.5) * 0.5, cy + (Math.random() - 0.5) * 0.5,
                        { born: gameDay() - 15, lastMeal: ind.lastMeal, thirst: Math.min(1.5, (gameDay() - ind.lastDrink) / SPECIES[type].needs.thirst) });
  a.hunger = Math.min(1.5, (gameDay() - ind.lastMeal) / SPECIES[type].needs.hunger);
  a.released = true;
  notify(`Off you go, little ${SINGULAR[type].toLowerCase()}`);
}
