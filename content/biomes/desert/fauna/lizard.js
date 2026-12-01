// Lizards forage on the dunes and are prey for fennecs.
defineFauna({
  ...SMALL_GRAZER,
  tags: [...SMALL_GRAZER.tags, "catchable"],
  live: { icon: "🦎", name: "Live lizard", diet: ["cactusSap"] },
  id: "lizard", name: { one: "Lizard", many: "Lizards" }, biomes: ["desert"],
  doc: { summary: "A small desert animal that provides prey for fennecs." },
  life: { min: 1.75 * YEAR_DAYS, max: 3.75 * YEAR_DAYS }, grows: { min: 0.55, days: 0.4 * YEAR_DAYS }, alert: 2.5,
  needs: { shelter: false, thirst: 2, hunger: 1, dies: 4, diet: new Set(["cactus"]), fleeing: 2.5 },
  breed: { seasons: [0, 1], pct: 0.65, litter: [2, 4], cap: 2 },
  spawn: { phase: 25, run(ctx) { ctx.sow("lizard", 80, i => landZone(i) && ctx.withLake.has(ctx.compD[i])); } },
  draw(it) {
    small(it, { torso: "#648154", dark: "#46583c", head: "#77925a", len: 0.16, tall: 0.05, legs: 0.04,
      tail(x, y, s, width) { circle(x - s * width * 0.11, y, width * 0.021, "#46583c"); },
    });
  },
});
