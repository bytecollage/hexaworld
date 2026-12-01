// Small fish: Shallow and medium sea water; flees from the character; spawns in shallow water.
defineFauna({
  id: "fish",
  name: { one: "Small fish", many: "Small fish" },
  tags: ["fish", "underwater", "drawnInWater"],
  zone: i => (terrain(i) === "water" && !world.lake[i]) || terrain(i) === "medium",   // no fish in lakes
  step: 1.5, speed: 1.3, walk: 0.7, wait: [1.5, 6], fleeing: 1,
  life: { min: 1.5 * YEAR_DAYS, max: 2.5 * YEAR_DAYS },
  alert: 1.5,
  asTarget: { hit: 0.8 },                           // small and quick: harder to spear than a school
  breed: { seasons: [0, 1, 2], pct: 0.9, litter: [8, 14], cap: 3, capFills: true, spawning: true },   // they spawn in spring, summer and autumn, many at a time
  immigration: { minimum: 0.4, winter: true },     // fish swim in from the open sea every season, up to 40% of the start
  spawn: { phase: 50, run: ctx => ctx.sow("fish", 30) },
  nightRest: "water",                               // still at night wherever it is
  draw(it) {                        // small fish: light silhouette under the water
    const a = it.a, still = a.sleeping ? 0.2 : 1;
    fishSilhouette(it.x, it.y, a.dir, Math.sin(a.phase * (a.fleeing ? 16 : 8)) * 0.25 * still, 0.75, "#e8eef4", 0.55);
  },
});
