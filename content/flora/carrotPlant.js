// Carrot plant (a crop, src/sim/crops.js): a root with feathery leaves; it grows in spring, summer and autumn (4 days). Wild ones are rare in the meadows; seeds may become one when
// they sprout. Until it is grown enough to tell, it is an unknown sprout. Ripe, it gives 2-3 (wild ones less) and some seeds.
defineFlora({
  place: [{ order: 64.0, terrain: "grass", match: c => wildCropAt(c, 781, 3) }],
  id: "carrotPlant",
  name: "Carrot plant",
  layer: "low",
  food: { crop: true, preference: 1 },               // animals eat it before wild food (their diets name it; src/sim/crops.js, cropBitten)
  movedByHouse: true,
  crop: { gives: "carrot", amount: [2, 3], grows: 4, seasons: [0, 1, 2], weight: 3,   // days of growth, in those seasons
          found: ["A carrot!", "Carrots! I know those feathery leaves", "Those are carrot tops!"] },
  harvest: { gives: "carrot", time: 1.5, ready: o => cropRipe(o), amount: o => cropAmount(o), remove: true,
             also: { gives: "seeds", amount: o => cropSeeds(o) } },   // and some seeds
  draw(it) {
    const s = cropShare(it.o), ripe = s >= 1;
    if (!cropKnown(it.o)) { cropSprout(it, s); return; }
    cropGround(it);
    const [scl, tall] = sizes(it), p = it.p;
    if (ripe) blob(p[0], p[1] - tall * 0.01, scl * 0.07, scl * 0.045, 0, "#e8761e", "#a8500f");   // its orange shoulder shows
    for (const [x, y] of cropStems(it, 7, 0.3 * (0.4 + 0.6 * s), ["#4f9a3a", "#62ad45", "#3f8a30"], 0.6, 0.018))
      for (let q = 0; q < 3; q++) blob(x + (q - 1) * scl * 0.018, y + q * scl * 0.01, scl * 0.02, scl * 0.012, q - 1, "#5fae45");
  },
});
