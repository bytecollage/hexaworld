// Fennecs hunt jerboas at night.
defineFauna({
  ...CHASE_PREDATOR,
  id: "fennec", name: { one: "Fennec", many: "Fennecs" }, biomes: ["desert"],
  doc: { summary: "A small nocturnal predator of jerboas." },
  life: { min: 4.25 * YEAR_DAYS, max: 6.25 * YEAR_DAYS }, meat: 2, hide: 1, bones: 1,
  hunt: {
    preys: new Set(["jerboa", "lizard"]), cycle: 3, dies: 8, active: "night", mode: "chase",
    view: 8, attack: 1.6, huntSpeed: 3.2, success: 0.3, restTime: 0.3, chaseTime: 8, radius: 6,
  },
  breed: { seasons: [0], pct: 0.6, litter: [2, 3], food: true, cap: 1.5 },
  spawn: { phase: 50, run(ctx) { ctx.sow("fennec", 510); } },
  draw(it) { small(it, { torso: "#dcad70", dark: "#715238", head: "#eacd9a", len: 0.16, tall: 0.11, legs: 0.1 }); },
});
