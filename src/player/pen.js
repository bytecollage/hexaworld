// =====================================================================================
//  PENS (milestone 2): a trough (a structure whose `storage.trough` is set) inside a closed fence. The pen is the land
//  reached from the trough's cell without crossing a fence post or gate, water, rock or a house: if that flood fill stops
//  within PEN.max cells, it is closed. Land under a flood (a wetland or a risen lake after the rains) is not a wall: the fill
//  goes through it and it belongs to the pen, so the pen keeps its shape with water or without (animals drink at its edge). It is recomputed at most every PEN.every real ms (fences change by hand).
//  An animal released in a pen (led with the lasso, or carried alive) gets `a.pen` = the trough: zoneOf keeps it inside
//  (src/sim/species.js). A pen whose fence has a plain post does not hold rabbits and small mammals (`throughFences`); an
//  open pen holds nothing. An animal that is no longer inside its pen loses it.
//  Penned animals live their usual life inside (graze, drink at water inside) with hunger and thirst at CAGE_NEEDS of the
//  pace; when nothing inside feeds them or quenches them they go to the trough: one unit of what they eat in a cage
//  (captiveDiet), one water from a jar.
// =====================================================================================
const PEN = { max: 400, every: 500 };
const SAY_PEN = {
  refuse: ["The trough is for food and jars of water", "Animals would not eat that"],
  inPen: ["In you go", "There: your new home", "Stay in the pen"],
  open: ["This pen is not closed: it would walk out", "The fence has a gap: it would get out"],
};
const isTrough = o => !!DEF[o?.type]?.storage?.trough;
const PEN_CELLS = new WeakMap();                      // trough → { at, cells (Set, or null: open), leaky } (not saved)
function penOf(t) {
  const c = PEN_CELLS.get(t), now = performance.now();
  if (c && now - c.at < PEN.every) return c;
  const r = fillPen(t.i); r.at = now; PEN_CELLS.set(t, r);
  return r;
}
const floodedLand = i => isWater(terrain(i)) && !isWater(world.base[i]);   // water from the rains, over land that dries again
function fillPen(start) {                            // the cells enclosed with the trough (null: not closed), its dry cells, whether a plain post leaks
  const cells = new Set([start]), queue = [start];
  let leaky = false, fenced = false, land = 1;
  while (queue.length) {
    const i = queue.pop();
    for (const j of world.neighbors[i]) {
      if (j === undefined || cells.has(j)) continue;
      const post = world.fenceAt?.get(j);
      if (post) { fenced = true; if (post.type === "fence" && !post.woven) leaky = true; continue; }
      const flooded = floodedLand(j);
      if (blocked(j) && !flooded) continue;          // lasting water, rock, a house
      cells.add(j); queue.push(j); if (!flooded) land++;
      if (cells.size > PEN.max) return { cells: null, leaky, fenced, land };
    }
  }
  return { cells, leaky, fenced, land };
}
const troughs = () => (world.chests || []).filter(o => isTrough(o) && !o.removed);
const penAt = i => troughs().find(t => penOf(t).cells?.has(i)) ?? null;   // the trough of the closed pen around that cell
function penZone(a, z) {                             // zoneOf: a penned animal's zone stops at its fence
  const t = a.pen; if (!t || t.removed) return z;
  const p = penOf(t);
  if (!p.cells || (p.leaky && SPECIES[a.type].throughFences)) return z;   // open, or a plain post it slips through
  return i => z(i) && p.cells.has(i);
}
function troughTakes(r) {                            // food some animal eats in a cage, or a jar
  return !r.living && (isVessel(r.type) || Object.values(CAPTIVE_DIET).some(d => d.includes(r.type)) || ["fruit", "berries", "flowers", "openCoconut"].includes(r.type));
}
function troughFeeds(t, a, drink) {                  // what the trough has for it: the slot index, or -1
  const st = t?.storage || [], diet = captiveDiet(a.type);
  return drink ? st.findIndex(r => isVessel(r?.type) && r.water > 0) : st.findIndex(r => r && diet.includes(r.type) && r.amount > 0 && !isRotten(r));
}
function troughUse(t, a, drink) {                    // it eats or drinks one unit there; returns whether it could
  const k = troughFeeds(t, a, drink); if (k < 0) return false;
  const r = t.storage[k];
  if (drink) r.water--; else if (--r.amount <= 0) t.storage[k] = null;
  if (openChestRef === t && !simulating) renderContainers();
  return true;
}
function penAnimal(a, t) {                           // released in the pen of trough t
  Object.assign(a, { pen: t, led: false, tether: null, struggleUntil: 0, goal: null, action: null, moving: false, fleeing: false, wait: 1 });
  if (player.led === a) player.led = null;
}
function releaseIntoPen(i) {                         // the led animal, at cell i inside a pen
  const a = ledAnimal(), t = penAt(i);
  if (!a || !t) return;
  [a.x, a.y] = toPixel(...world.cells[i]); wrapAnimal(a);
  penAnimal(a, t);
  notify(SAY_PEN.inPen);
}
// ---- slow systems (and simulate): animals that left their pen (or whose trough is gone) are wild again, and tameable ones
//      found inside a closed pen (fenced in there, or cut off from it a while) belong to it
function updatePens() {
  const now = gameDay(), dt = Math.max(0, now - (world.pensAt ?? now)); world.pensAt = now;
  if (dt) dropManure(dt);                            // products.js
  const closed = troughs().filter(t => penOf(t).cells);
  for (const a of world.animals) {
    if (!a.pen) {                                    // inside a closed pen (fenced in, or cut off from it and back) it belongs to it
      if (a.dead || a.led || a.tether || a.following || !DEF[a.type]?.tames || DEF[a.type].update) continue;   // tameable ones with no life of their own (not wolves, dogs)
      const i = closed.length ? idxAt(a.x, a.y) : -1, t = closed.find(t => penOf(t).cells.has(i));
      if (t && !(penOf(t).leaky && SPECIES[a.type].throughFences)) a.pen = t;
      continue;
    }
    if (a.pen.removed || a.dead) { a.pen = null; continue; }
    const p = penOf(a.pen);
    if (p.cells && !p.cells.has(idxAt(a.x, a.y))) a.pen = null;
  }
}
// what a storage does not take (dragging, Shift+click, giving): a drying rack only what dries, a trough food and jars
function storageRefusal(o, r) {
  if (!o || !r) return null;
  if (isRack(o) && !driesInto(r.type)) return SAY_RACK.refuse;
  if (isTrough(o) && !troughTakes(r)) return SAY_PEN.refuse;
  return null;
}
