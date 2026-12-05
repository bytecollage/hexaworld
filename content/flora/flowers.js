// Flowers: 1 unit of food for small animals and bees; regrow after being eaten.
defineFlora({
  restsInWinter: true,                              // it does not grow in winter: it waits for spring
  testPlacement: { keep: 0.15 },
  place: [
    { order: 70, terrain: "grass", fallback: true, match: c => c.forest <= 0.63 && c.r3 < (c.floral > 0.62 ? 0.45 : 0.03) / CELL_AREA },
  ],
  self: { uses: 1, food: 2, heal: 5, say: ["A bit bitter… but I feel better", "Not much food, but it does me good", "These flowers taste of honey"] },   // Enter: eaten, 2 food and +5 health (src/player/body.js)
  ingredient: "flowers",                            // its kind in the kitchen (the infusion; src/player/kitchen.js)
  id: "flowers",
  name: "Flowers",
  icon: "🌼",                                       // also an inventory resource
  noFire: ["That would only burn on the fire", "I cannot cook that on the fire"],   // not fuel any more (a wildfire still burns them: they are a plant)
  chart: "Flower tufts",
  layer: "low",
  plantable: true,
  fromRot: 0.5,                                     // rotten food left on fertile ground: half the time a tuft grows there (src/player/spoilage.js)
  movedByHouse: true,
  sapling: { icon: "🌸", name: "Flower sapling", fuel: 0.01 },
  harvest: { gives: "flowers", time: 0.5, ready: o => o.food > 0, amount: () => 1, take: o => { o.food = 0; regrowLater(o, gameDay() + REGROW_DAYS); } },   // cut; they regrow (in winter, in spring)
  food: { units: 1, preference: 3 },
  driesInWinter: 0.02,
  draw(it) {                     // small tuft of little flowers
    const color = ["#f7d046", "#ffffff", "#f29ac0", "#b48cf2", "#ff8a5c"][Math.floor(hash(it.i, 76) * 5)];
    const n = 3 + Math.floor(hash(it.i, 77) * 3);
    for (let k = 0; k < n; k++) {
      const a = hash(it.i, 78 + k) * TAU, d = hash(it.i, 84 + k) * 0.3;
      const x = it.x + Math.cos(a) * d, y = it.y + Math.sin(a) * d, p = project(x, y);
      if (!p) continue;
      const scl = cam.zoom * p[2], tall = scl * Math.max(Math.sin(cam.tilt * Math.PI / 180), 0.45), h = tall * 0.18;
      ctx.strokeStyle = "#3d7a33"; ctx.lineWidth = Math.max(1, scl * 0.015);
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0], p[1] - h); ctx.stroke();
      const f = it.o.food === 0 ? regrow(it.o) : 1;   // eaten: only stems; on the last day the flowers open up
      if (f <= 0) continue;
      for (let q = 0; q < 4; q++) circle(p[0] + Math.cos(q * 1.57) * scl * 0.025 * f, p[1] - h + Math.sin(q * 1.57) * scl * 0.02 * f, scl * 0.022 * f, color);
      circle(p[0], p[1] - h, scl * 0.015 * f, "#f5c518");
    }
  },
});
