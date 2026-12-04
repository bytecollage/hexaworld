// Roasted fruit: fruit cooked on a lit campfire or bonfire (a click on the fire with fruit in the hand).
defineItem({
  ingredient: "fruit",                               // its kind in the kitchen (src/player/kitchen.js)
  spoils: 4,                                       // days until it is rotten (winter days count a quarter; src/player/spoilage.js)
  self: { uses: 1, food: 15, cooked: true, say: ["Sweet and warm", "Roasted fruit: delicious", "Much better cooked"] },   // Enter: eaten, 15 food (src/player/body.js)
  plant: true,                                      // of plant origin: a wildfire burns it lying on the ground
  id: "roastedFruit", name: "Roasted fruit", icon: "🍠",
});
