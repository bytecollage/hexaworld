// Pumpkin plant (a crop, src/sim/crops.js): a vine of big leaves on the ground with one big pumpkin; summer and autumn (8 days). Wild ones are rare in the meadows; seeds may become one when
// they sprout. Until it is grown enough to tell, it is an unknown sprout. Ripe, it gives 1 (wild ones less) and some seeds.
defineFlora({
  place: [{ order: 64.2, terrain: "grass", match: c => wildCropAt(c, 783, 1.5) }],
  id: "pumpkinPlant",
  name: "Pumpkin plant",
  layer: "low",
  food: { crop: true, preference: 1 },               // animals eat it before wild food (their diets name it; src/sim/crops.js, cropBitten)
  movedByHouse: true,
  crop: { gives: "pumpkin", amount: [1, 1], grows: 8, seasons: [1, 2], weight: 1.5, bites: 3,   // days of growth (a grown pumpkin takes 3 bites to eat), in those seasons
          found: ["A pumpkin!", "A pumpkin vine!", "That is a pumpkin growing there"] },
  harvest: { gives: "pumpkin", time: 1.5, ready: o => cropRipe(o), amount: o => cropAmount(o), remove: true,
             also: { gives: "seeds", amount: o => cropSeeds(o) } },   // and some seeds
  draw(it) {
    const s = cropShare(it.o), ripe = s >= 1;
    if (!cropKnown(it.o)) { cropSprout(it, s); return; }
    cropGround(it);
    const [scl, tall] = sizes(it);
    for (let k = 0; k < 5; k++) {                     // big round leaves lying around
      const a = hash(it.i, 790 + k) * TAU, d = (0.1 + 0.12 * hash(it.i, 795 + k)) * (0.5 + 0.5 * s), q = project(it.x + Math.cos(a) * d, it.y + Math.sin(a) * d * 0.8);
      if (q) blob(q[0], q[1] - tall * 0.03, scl * 0.07 * (0.5 + 0.5 * s), scl * 0.05 * (0.5 + 0.5 * s), a, ["#3f8a30", "#4f9a3a", "#5fae45"][k % 3], "#2f6a24");
    }
    if (s > 0.55) {                                   // the pumpkin swells, green turning orange
      const f = (s - 0.55) / 0.45, q = project(it.x + 0.05, it.y + 0.03); if (!q) return;
      const r = scl * (0.05 + 0.08 * f), col = ripe ? "#e57d1f" : f > 0.6 ? "#d1a23a" : "#7aa040";
      blob(q[0], q[1] - r * 0.7, r, r * 0.75, 0, col, ripe ? "#9a4a0c" : "#4f6a24");
      ctx.strokeStyle = ripe ? "#b85a12" : "rgba(60,80,30,.6)"; ctx.lineWidth = Math.max(0.6, scl * 0.008);
      for (const dx of [-0.45, 0, 0.45]) { ctx.beginPath(); ctx.ellipse(q[0] + dx * r * 0.5, q[1] - r * 0.7, r * 0.3, r * 0.74, 0, 0, TAU); ctx.stroke(); }
    }
  },
});
