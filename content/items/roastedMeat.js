// Roasted meat: raw meat cooked on a lit campfire or bonfire (a click on the fire with meat in the hand).
defineItem({
  spoils: 8,                                       // days until it is rotten (winter days count a quarter; src/player/spoilage.js)
  self: { uses: 1, food: 35, cooked: true, say: ["Much better cooked", "Warm food, finally", "That was a good meal"] },   // Enter: eaten, 35 food (src/player/body.js)
  id: "roastedMeat", name: "Roasted meat", icon: "🍖",
});
