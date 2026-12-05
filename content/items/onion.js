// Onion: little food raw, it keeps 20 days; it makes stews better (the kitchen). Harvested from a ripe crop plant (content/flora/onionPlant.js).
defineItem({
  ingredient: "vegetable",                               // its kind in the kitchen (src/player/kitchen.js)
  spoils: 20,                                       // days until it is rotten (winter days count a quarter; src/player/spoilage.js)
  self: { uses: 1, food: 4, say: ["Strong… my eyes water", "Raw onion: not much of a meal", "It would be better in a stew"] },   // Enter: eaten, 4 food (src/player/body.js)
  plant: true,                                      // of plant origin: a wildfire burns it lying on the ground
  noFire: ["It would only burn on the fire", "A proper kitchen would cook it"],
  id: "onion", name: "Onions", icon: "🧅",
});
