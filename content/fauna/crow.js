// Crows: small flocks that roost in adult trees at the edge of the woods, near meadows. By day they fly out to peck at
// what lies near their tree: seeds and fallen fruit on the ground, the grain heads of tall grass gone to seed, crop
// sprouts and ripe crops (wild ones and the garden's). Leaving, now and then they drop seeds far away. They do not land
// within `scared` of a scarecrow (any structure with `scares`), and fly off when the character comes close. A trap baited
// with grain or seeds (`birdBait`) near their tree draws them: the crow that pecks it is caught alive.
const CROW = { reach: 12, eat: 0.03, perch: [0.03, 0.1], seeds: { fruit: "seeds", distance: [5, 15], attempts: 8 }, drops: 0.15 };   // cells around its tree; days pecking; days perched; seed dispersal
defineFauna({
  id: "crow",
  tags: ["bird", "catchable"],                    // caught alive in a trap baited with grain or seeds
  takesOff: 3,                                  // flies off when the character comes closer than 3 cells
  feathers: 2,                                    // cut with the knife, with its meat, when it is hunted
  moults: true,                                   // drops a feather now and then where it roosts (src/sim/moult.js)
  raids: "crowsRaid",                             // eating a crop in a garden plot: the experience that opens the scarecrow (src/sim/crops.js)
  doc: { summary: "Pecks seeds, grain and crops near its tree, drops seeds far away; kept off by scarecrows." },
  name: { one: "Crow", many: "Crows" },
  flies: true, zone: () => true, step: 6, speed: 2.6, wait: [1, 2],
  life: { min: 6 * YEAR_DAYS, max: 10 * YEAR_DAYS },
  breed: { seasons: [0], pct: 0.5, litter: [2, 4], cap: 1.6 },
  spawn: {                                          // flocks of 2-4 in adult trees at the edge of the woods, by the meadows
    phase: 135, normalOnly: true,
    run(ctx) {
      const edge = world.trees.filter(o => isAdult(o) && o.fellAt === undefined && cellsAround(o.i, 4).some(j => objs(j).some(x => x.type === "tallGrass")));
      for (let k = 0; k < Math.max(2, Math.round(edge.length / 60)) && edge.length; k++) {
        const t = ctx.pick(edge);
        for (let n = 2 + Math.floor(rnd() * 3); n > 0; n--) Object.assign(ctx.add("crow", t.i, 0.3), { house: t, alt: 0.75 });
      }
    },
  },
  update: (a, dt) => updateCrow(a, dt),
  onBorn: (c, m) => { if (m) c.house = m.house; },  // the young share the mother's tree
  live: { icon: "🐦‍⬛", name: "Live crow", diet: ["seeds", "grain", "fruit", "berries"], needs: { thirst: 1, hunger: 1, dies: 5 } },
  draw(it) { bird(it, { wings: "#1b1b20", torso: "#26262e", head: "#141418", wingspan: 0.34, altitude: 2.4, flap: 9 }); },
});

// ---- what a crow pecks at in a cell (null: nothing): seeds or fallen fruit, a crop sprout or a ripe crop, tall grass gone to seed
function crowFood(i) {
  for (const o of objs(i)) {
    if (o.type === "trap" && !o.prey && DEF[o.baitItem]?.birdBait) return o;   // grain or seeds as bait
    if (o.type === "seeds" || (o.type === "fruit" && o.falls !== undefined)) return o;
    if (cropDef(o) && (!cropKnown(o) || cropRipe(o))) return o;
    if (DEF[o.type]?.harvest?.knife?.also?.when?.(o)) return o;   // grain heads on a tuft (tall grass)
  }
  return null;
}
const CROW_CELLS = new WeakMap();                    // its tree → the cells around it (not saved: rebuilt after loading)
const scaredAt = i => (world.scarers || []).some(s => !s.removed && wrapDistance(s.i, i) <= cellsFor(DEF[s.type].scares.birds)) || dogScares(i);   // a scarecrow, or a dog guarding (src/sim/dogs.js)
function updateCrow(a, dt) {
  const nowDay = gameDay();
  if (!a.house || a.house.removed || a.house.fellAt !== undefined) {           // its tree is gone: another one nearby
    a.house = world.trees.find(o => isAdult(o) && o.fellAt === undefined && wrapDistance(o.i, idxAt(a.x, a.y)) < cellsFor(15));
    if (!a.house) { a.noFood ??= nowDay; if (nowDay - a.noFood > 4) { a.toRemove = true; recordDeath(a, "hunger"); } return; }
    a.noFood = undefined;
  }
  const pos = (i, ox = 0, oy = 0) => { const [x, y] = toPixel(...world.cells[i]); const [dx, dy] = wrapDelta(x + ox - a.x, y + oy - a.y); return [a.x + dx, a.y + dy]; };
  if (currentPhase().name !== "Day") { a.peck = null; const [x, y] = pos(a.house.i, a.house.ox || 0, a.house.oy || 0); flyTo(a, x, y, SPECIES.crow.speed * SQ3, dt, 0.75); if (!a.moving) a.alt = 0.75; return; }
  if (a.eating > 0) {                                                         // on the ground, pecking
    a.moving = false; a.alt = 0; a.eating -= dt / DAY_DURATION;
    if (a.eating > 0) return;
    const o = a.peck?.o; a.peck = null;
    if (o && !o.removed) {
      if (o.type === "trap") { if (!o.prey && o.baitItem) capture(a, o); return; }   // caught (src/player/capture.js)
      if (cropDef(o)) cropBitten(o, a);
      else if (DEF[o.type]?.kind === "flora") o.pecked = nowDay;             // the tuft's grain heads are gone
      else removeObject(o);
      if (rnd() < CROW.drops) disperseSeed(a, CROW.seeds);                    // a seed carried off and dropped far away
    }
    a.perchedUntil = 0;
  }
  if (a.peck) {                                                               // flying to what it saw
    if (a.peck.o.removed || scaredAt(a.peck.i)) { a.peck = null; return; }
    const [x, y] = pos(a.peck.i, a.peck.o.ox || 0, a.peck.o.oy || 0);
    if (flyTo(a, x, y, SPECIES.crow.speed * SQ3, dt, a.alt > 0.2 ? 1.1 : 0) === "arrived" || Math.hypot(...wrapDelta(x - a.x, y - a.y)) < 0.15) { a.alt = 0; a.eating = CROW.eat; }
    return;
  }
  if (a.perchedUntil && nowDay < a.perchedUntil) { a.moving = false; return; }
  if (!(nowDay < (a.searchAt ?? -Infinity))) {                                // look around its tree for something to peck at
    if (!CROW_CELLS.has(a.house)) CROW_CELLS.set(a.house, cellsAround(a.house.i, cellsFor(CROW.reach)));
    const near = CROW_CELLS.get(a.house);
    for (let k = 0; k < 6; k++) {
      const i = near[Math.floor(rnd() * near.length)], o = i !== undefined && crowFood(i);
      if (o && !scaredAt(i)) { a.peck = { i, o }; return; }
    }
    a.searchAt = nowDay + CROW.perch[0];
  }
  const [x, y] = pos(a.house.i, a.house.ox || 0, a.house.oy || 0);           // nothing: back to its tree for a while
  if (flyTo(a, x, y, SPECIES.crow.speed * SQ3, dt, 0.75) === "arrived") a.perchedUntil = nowDay + CROW.perch[0] + rnd() * (CROW.perch[1] - CROW.perch[0]);
}
