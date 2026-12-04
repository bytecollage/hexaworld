// Beans: many per plant, 6 food each, fresh they keep 6 days; hung on a drying rack they become dry beans (40 days).
// Harvested from a ripe crop plant (content/flora/beanPlant.js).
defineItem({
  ingredient: "vegetable",                               // its kind in the kitchen (src/player/kitchen.js)
  spoils: 6,                                       // days until it is rotten (winter days count a quarter; src/player/spoilage.js)
  dries: { into: "dryBeans", days: 1 },            // on a drying rack (src/player/drying.js)
  self: { uses: 1, food: 6, say: ["Green and crisp", "Fresh beans", "A handful of beans"] },   // Enter: eaten, 6 food (src/player/body.js)
  plant: true,                                      // of plant origin: a wildfire burns it lying on the ground
  noFire: ["Too small for the fire", "A proper kitchen would cook them"],
  id: "bean", name: "Beans", icon: "🫛",
});
