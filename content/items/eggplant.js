// Eggplant: a summer vegetable that rots fast (4 days). Harvested from a ripe crop plant (content/flora/eggplantPlant.js).
defineItem({
  ingredient: "vegetable",                               // its kind in the kitchen (src/player/kitchen.js)
  spoils: 4,                                       // days until it is rotten (winter days count a quarter; src/player/spoilage.js)
  self: { uses: 1, food: 8, say: ["Soft and a bit bitter", "Better cooked, surely", "Food is food"] },   // Enter: eaten, 8 food (src/player/body.js)
  plant: true,                                      // of plant origin: a wildfire burns it lying on the ground
  noFire: ["It would only burn on the fire", "A proper kitchen would cook it"],
  id: "eggplant", name: "Eggplants", icon: "🍆",
});
