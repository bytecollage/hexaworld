// Beet plant (a crop, src/sim/crops.js): broad leaves on red stems over a red root; spring, summer and autumn (5 days). Wild ones are rare in the meadows; seeds may become one when
// they sprout. Until it is grown enough to tell, it is an unknown sprout. Ripe, it gives 2 (wild ones less) and some seeds.
defineFlora({
  place: [{ order: 64.1, terrain: "grass", match: c => wildCropAt(c, 782, 3) }],
  id: "beetPlant",
  name: "Beet plant",
  layer: "low",
  food: { crop: true, preference: 1 },               // animals eat it before wild food (their diets name it; src/sim/crops.js, cropBitten)
  movedByHouse: true,
  crop: { gives: "beet", amount: [2, 2], grows: 5, seasons: [0, 1, 2], weight: 3,   // days of growth, in those seasons
          found: ["A beet!", "Beets! Those red stems", "That is a beet"] },
  harvest: { gives: "beet", time: 1.5, ready: o => cropRipe(o), amount: o => cropAmount(o), remove: true,
             also: { gives: "seeds", amount: o => cropSeeds(o) } },   // and some seeds
  draw(it) {
    const s = cropShare(it.o), ripe = s >= 1;
    if (!cropKnown(it.o)) { cropSprout(it, s); return; }
    cropGround(it);
    const [scl, tall] = sizes(it), p = it.p;
    if (ripe) blob(p[0], p[1] - tall * 0.01, scl * 0.065, scl * 0.05, 0, "#9c1f45", "#5e0f28");
    for (const [x, y, a] of cropStems(it, 5, 0.24 * (0.4 + 0.6 * s), "#a8325a", 0.7, 0.02))
      blob(x, y, scl * 0.05, scl * 0.028, a * 0.9 - 0.2, ["#4f9a3a", "#5fae45"][Math.round(Math.abs(a) * 3) % 2], "#3a7a2a");
  },
});
