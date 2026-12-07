// =====================================================================================
//  WHAT TAME ANIMALS GIVE (milestone 2): breeding in a pen, manure, turtle eggs.
//  - Breeding (breedRound, src/sim/population.js): penned animals do not breed with the wild ones; in its breeding season
//    a pen breeds its TAME adult pairs of each species (`pct` × pairs, a litter each), while the pen holds fewer than one
//    animal per PEN_BREED.cellsEach cells. The young are born in the pen with tameness PEN_BREED.tameness.
//  - Manure: a penned species with `manure` (days) drops one now and then where it stands (at most PEN_MANURE.cap lying
//    in a pen); a click with it on a garden plot fertilizes it for PLOT_FERTILE_DAYS: its crops grow PLOT_FERTILE_PACE
//    times as fast (src/sim/crops.js).
//  - Turtle eggs: a click on a turtle nest with an empty hand takes one egg (the nest hatches one turtle less; the last
//    one taken, the nest is gone). A nest inside a closed fence (fillPen, src/player/pen.js) is safe from foxes.
// =====================================================================================
const PEN_BREED = { cellsEach: 15, tameness: 60 };
const PEN_MANURE = { cap: 4 };
const PLOT_FERTILE_DAYS = 8, PLOT_FERTILE_PACE = 1.5;
const SAY_PRODUCTS = {
  egg: ["A turtle egg", "Got an egg", "Carefully… an egg"],
  lastEgg: ["That was the last egg of the nest", "The nest is empty now"],
  fertilized: ["Manure on the plot: it will grow faster", "That will feed the soil"],
  notPlot: ["Manure goes on a garden plot", "I should spread it on a garden plot"],
};
function penBreed(type, e, weight, start, length, expecting) {   // breedRound: the tame pairs of each pen
  for (const t of troughs()) {
    const p = penOf(t); if (!p.cells) continue;
    const inPen = world.animals.filter(a => a.pen === t && !a.dead && !a.toRemove);
    const room = Math.floor(p.cells.size / PEN_BREED.cellsEach) - inPen.length;
    if (room <= 0) continue;                                         // a full pen: no more young
    const adults = inPen.filter(a => a.type === type && a.tame && isAdultAnimal(a) && !a.dyingSince && !expecting.has(a));
    const expected = Math.floor(adults.length / 2) * e.breed.pct * weight;
    const young = Math.floor(expected) + (rnd() < expected % 1 ? 1 : 0);
    let left = room;
    for (const m of adults.sort(() => rnd() - 0.5).slice(0, young)) {
      if (left <= 0) break;
      const [lo, hi] = e.breed.litter, n = Math.min(left, lo + Math.floor(rnd() * (hi - lo + 1)));
      world.pendingBirths.push({ mother: m, at: start + rnd() * Math.max(0.5, length - 0.5), n });
      left -= n;
    }
  }
}
function bornInPen(c, m) {                            // giveBirth: a young one of a penned mother
  if (!m.pen) return;
  Object.assign(c, { pen: m.pen, tameness: PEN_BREED.tameness, tameDay: Math.floor(gameDay()) });
}
function dropManure(dtDays) {                         // updatePens: penned animals with `manure` leave some now and then
  for (const a of world.animals) {
    const every = SPECIES[a.type]?.manure;
    if (!every || !a.pen || a.dead || a.toRemove || a.following || rnd() >= dtDays / every) continue;
    const p = penOf(a.pen); if (!p.cells) continue;
    let lying = 0; for (const i of p.cells) for (const o of objs(i)) if (o.type === "pile" && o.stack?.type === "manure") lying += o.stack.amount;
    if (lying < PEN_MANURE.cap) dropStack(idxAt(a.x, a.y), { type: "manure", amount: 1 });
  }
}
const plotFertile = (i, now = gameDay()) => (world.plots?.get(i)?.fertileUntil ?? -Infinity) > now;
function fertilizePlot(i) {                          // manure from the hand on a garden plot
  if (inHand() !== "manure") return;
  if (!terrainHas(terrain(i), "tilled")) { notify(SAY_PRODUCTS.notPlot); return; }
  spendHand(1);
  const p = (world.plots ||= new Map()).get(i) ?? { dugAt: gameDay(), wetUntil: -Infinity };
  p.fertileUntil = gameDay() + PLOT_FERTILE_DAYS; world.plots.set(i, p);
  renderInventory(); notify(SAY_PRODUCTS.fertilized);
}
function takeEgg(n) {                                // one egg from a turtle nest
  if (n.removed || !(n.eggs > 0)) return;
  if (!hasRoom("turtleEgg")) { notify(SAY.full); return; }
  n.eggs--; store("turtleEgg", 1);
  if (n.eggs <= 0) { removeObject(n); notify(SAY_PRODUCTS.lastEgg); } else notify(SAY_PRODUCTS.egg);
  renderInventory();
}
function nestFenced(n) {                             // inside a closed fence (checked once a day): foxes cannot get it
  const day = Math.floor(gameDay());
  if (n.fencedDay !== day) { const f = fillPen(n.i); n.fencedDay = day; n.fenced = !!f.cells && f.fenced; }   // closed, and by a fence (not a cove)
  return n.fenced;
}
