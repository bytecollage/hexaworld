// Onion plant (a crop, src/sim/crops.js): upright hollow leaves over a white bulb; spring, summer and autumn (6 days). Wild ones are rare in the meadows; seeds may become one when
// they sprout. Until it is grown enough to tell, it is an unknown sprout. Ripe, it gives 2-3 (wild ones less) and some seeds.
defineFlora({
  place: [{ order: 64.4, terrain: "grass", match: c => wildCropAt(c, 785, 2) }],
  id: "onionPlant",
  name: "Onion plant",
  layer: "low",
  food: { crop: true, preference: 1 },               // animals eat it before wild food (their diets name it; src/sim/crops.js, cropBitten)
  movedByHouse: true,
  crop: { gives: "onion", amount: [2, 3], grows: 6, seasons: [0, 1, 2], weight: 2,   // days of growth, in those seasons
          found: ["An onion!", "Onions! I can smell them", "Those hollow leaves… an onion"] },
  harvest: { gives: "onion", time: 1.5, ready: o => cropRipe(o), amount: o => cropAmount(o), remove: true,
             also: { gives: "seeds", amount: o => cropSeeds(o) } },   // and some seeds
  draw(it) {
    const s = cropShare(it.o), ripe = s >= 1;
    if (!cropKnown(it.o)) { cropSprout(it, s); return; }
    cropGround(it);
    const [scl, tall] = sizes(it), p = it.p;
    if (s > 0.6) blob(p[0], p[1] - tall * 0.02, scl * (0.03 + 0.04 * s), scl * (0.025 + 0.03 * s), 0, "#efe6d0", "#b8a88a");
    cropStems(it, 5, 0.34 * (0.4 + 0.6 * s), ["#6fae55", "#5f9e48", "#7fbe62"], 0.22, 0.03);
  },
});
