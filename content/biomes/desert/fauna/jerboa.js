// Jerboas eat agave and provide prey for fennecs.
defineFauna({
  ...SMALL_GRAZER,
  tags: [...SMALL_GRAZER.tags, "catchable"],
  live: { icon: "🐁", name: "Live jerboa", diet: ["agaveFiber"] },
  id: "jerboa", name: { one: "Jerboa", many: "Jerboas" }, biomes: ["desert"],
  doc: { summary: "A small desert rodent that forages for agave." },
  life: { min: 1.75 * YEAR_DAYS, max: 3.25 * YEAR_DAYS }, grows: { min: 0.55, days: 0.45 * YEAR_DAYS }, alert: 3,
  needs: { shelter: false, thirst: 1.5, hunger: 1, dies: 4, diet: new Set(["agave"]), fleeing: 3 },
  breed: { seasons: [0, 1], pct: 0.6, litter: [2, 4], cap: 2 },
  spawn: { phase: 20, run(ctx) { ctx.sow("jerboa", 55, i => landZone(i) && ctx.withLake.has(ctx.compD[i])); } },
  draw(it) { small(it, { torso: "#ae865a", dark: "#775f44", head: "#c29e76", len: 0.12, tall: 0.09, legs: 0.11 }); },
});
