// Carrot: a root that keeps for weeks (20 days). Harvested from a ripe crop plant (content/flora/carrotPlant.js).
defineItem({
  ingredient: "vegetable",                               // its kind in the kitchen (src/player/kitchen.js)
  spoils: 20,                                       // days until it is rotten (winter days count a quarter; src/player/spoilage.js)
  self: { uses: 1, food: 8, say: ["Crunchy and sweet", "A good carrot", "Fresh from the ground"] },   // Enter: eaten, 8 food (src/player/body.js)
  plant: true,                                      // of plant origin: a wildfire burns it lying on the ground
  noFire: ["It would only burn on the fire", "A proper kitchen would cook it"],
  id: "carrot", name: "Carrots", icon: "🥕",
});
