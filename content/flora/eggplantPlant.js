// Eggplant plant (a crop, src/sim/crops.js): a bush with broad leaves; ripe, purple fruits hang from it; only in summer (6 days). Wild ones are rare in the meadows; seeds may become one when
// they sprout. Until it is grown enough to tell, it is an unknown sprout. Ripe, it gives 2 (wild ones less) and some seeds.
defineFlora({
  place: [{ order: 64.5, terrain: "grass", match: c => wildCropAt(c, 786, 1.5) }],
  id: "eggplantPlant",
  name: "Eggplant plant",
  layer: "low",
  food: { crop: true, preference: 1 },               // animals eat it before wild food (their diets name it; src/sim/crops.js, cropBitten)
  movedByHouse: true,
  crop: { gives: "eggplant", amount: [2, 2], grows: 6, seasons: [1], weight: 1.5,   // days of growth, in those seasons
          found: ["An eggplant!", "Eggplants! Look at that purple", "That is an eggplant"] },
  harvest: { gives: "eggplant", time: 1.5, ready: o => cropRipe(o), amount: o => cropAmount(o), remove: true,
             also: { gives: "seeds", amount: o => cropSeeds(o) } },   // and some seeds
  draw(it) {
    const s = cropShare(it.o), ripe = s >= 1;
    if (!cropKnown(it.o)) { cropSprout(it, s); return; }
    cropGround(it);
    const [scl] = sizes(it);
    const tips = cropStems(it, 6, 0.32 * (0.4 + 0.6 * s), "#4a6a34", 0.6, 0.02);
    for (const [x, y, a] of tips) blob(x, y, scl * 0.05, scl * 0.03, a - 0.3, "#4f8a3a", "#355f28");
    if (s > 0.7) [tips[1], tips[4]].forEach(([x, y]) => blob(x, y + scl * 0.07, scl * 0.025 * (ripe ? 1.3 : 0.8), scl * 0.05 * (ripe ? 1.3 : 0.8), 0.15, ripe ? "#5a2a6e" : "#7a5a8a", "#3a1848"));
  },
});
