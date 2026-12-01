// Camels forage on the dunes and drink at oases.
defineFauna({
  ...GRAZER,
  id: "camel", name: { one: "Camel", many: "Camels" }, biomes: ["desert"],
  doc: { summary: "A desert browser that gets thirsty less often than other grazers." },
  meat: 4, hide: 1, bones: 2, bigCarcass: true,
  life: { min: 7 * YEAR_DAYS, max: 11 * YEAR_DAYS }, grows: { min: 0.55, days: 1.25 * YEAR_DAYS }, alert: 3,
  needs: { shelter: false, thirst: 2.5, hunger: 0.7, dies: 5, diet: new Set(["agave", "cactus"]), fleeing: 3 },
  breed: { seasons: [0], pct: 0.5, litter: [1, 2], food: true, cap: 1.5 },
  spawn: { phase: 10, run(ctx) { ctx.sow("camel", 220, i => landZone(i) && ctx.withLake.has(ctx.compD[i])); } },
  draw(it) {
    small(it, { torso: "#bc8a54", dark: "#795537", head: "#d0a06a", len: 0.31, tall: 0.28, legs: 0.23,
      tail(x, y, s, width) { circle(x - s * width * 0.13, y, width * 0.027, "#795537"); },
      face(x, y, s, width) { circle(x + s * width * 0.04, y - width * 0.015, width * 0.015, "#31251c"); },
    });
  },
});
