// Bean plant (a crop, src/sim/crops.js): a small leafy bush; ripe, green pods hang from it; spring, summer and autumn (5 days). Wild ones are rare in the meadows; seeds may become one when
// they sprout. Until it is grown enough to tell, it is an unknown sprout. Ripe, it gives 4-6 (wild ones less) and some seeds.
defineFlora({
  place: [{ order: 64.3, terrain: "grass", match: c => wildCropAt(c, 784, 2.5) }],
  id: "beanPlant",
  name: "Bean plant",
  layer: "low",
  food: { crop: true, preference: 1 },               // animals eat it before wild food (their diets name it; src/sim/crops.js, cropBitten)
  movedByHouse: true,
  crop: { gives: "bean", amount: [4, 6], grows: 5, seasons: [0, 1, 2], weight: 2.5,   // days of growth, in those seasons
          found: ["Beans!", "A bean plant, full of pods", "Those are beans"] },
  harvest: { gives: "bean", time: 1.5, ready: o => cropRipe(o), amount: o => cropAmount(o), remove: true,
             also: { gives: "seeds", amount: o => cropSeeds(o) } },   // and some seeds
  draw(it) {
    const s = cropShare(it.o), ripe = s >= 1;
    if (!cropKnown(it.o)) { cropSprout(it, s); return; }
    cropGround(it);
    const [scl] = sizes(it);
    const tips = cropStems(it, 7, 0.3 * (0.4 + 0.6 * s), "#3f7a2c", 0.65, 0.016);
    for (const [x, y, a] of tips) blob(x, y, scl * 0.035, scl * 0.024, a, "#5fae45", "#3a7a2a");
    if (ripe) tips.forEach(([x, y], k) => { if (k % 2) blob(x + scl * 0.01, y + scl * 0.06, scl * 0.012, scl * 0.045, 0.2, "#7cbf4a", "#4f8a30"); });
  },
});
