// Wheat plant (a crop, src/sim/crops.js): tall stalks with grain heads, green turning golden; spring and summer (6 days). It gives grain heads, like tall grass gone to seed. Wild ones are rare in the meadows; seeds may become one when
// they sprout. Until it is grown enough to tell, it is an unknown sprout. Ripe, it gives 2-3 (wild ones less) and some seeds.
defineFlora({
  place: [{ order: 64.6, terrain: "grass", match: c => wildCropAt(c, 787, 2) }],
  id: "wheatPlant",
  name: "Wheat plant",
  layer: "low",
  food: { crop: true, preference: 1 },               // animals eat it before wild food (their diets name it; src/sim/crops.js, cropBitten)
  movedByHouse: true,
  crop: { gives: "grainHeads", amount: [2, 3], grows: 6, seasons: [0, 1], weight: 2,   // days of growth, in those seasons
          found: ["Wheat!", "This is wheat: grain heads", "Wheat growing wild"] },
  harvest: { gives: "grainHeads", time: 1.5, ready: o => cropRipe(o), amount: o => cropAmount(o), remove: true,
             also: { gives: "seeds", amount: o => cropSeeds(o) } },   // and some seeds
  draw(it) {
    const s = cropShare(it.o), ripe = s >= 1;
    if (!cropKnown(it.o)) { cropSprout(it, s); return; }
    cropGround(it);
    const [scl] = sizes(it), gold = ripe ? "#d8b04a" : s > 0.7 ? "#a8b84a" : "#6fae45";
    for (const [x, y] of cropStems(it, 7, 0.45 * (0.4 + 0.6 * s), ripe ? ["#c9a04a", "#d8b04a"] : ["#6fae45", "#5f9e3a"], 0.35, 0.016))
      if (s > 0.6) blob(x, y - scl * 0.02, scl * 0.014, scl * 0.04, 0.1, gold, ripe ? "#9a7228" : null);
  },
});
