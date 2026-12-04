// Dried meat: raw meat dried on a drying rack (a day and a half, not while it rains). Less food than roasted meat, but it keeps
// 40 days (in winter a day counts a quarter): food for the winter.
defineItem({
  ingredient: "meat",                               // its kind in the kitchen (src/player/kitchen.js)
  spoils: 40,                                      // days until it is rotten (winter days count a quarter; src/player/spoilage.js)
  self: { uses: 1, food: 25, say: ["Chewy, but good", "Dried meat: it keeps well", "Salty and tough… still food"] },   // Enter: eaten, 25 food (src/player/body.js)
  noFire: ["It is dry already: I can eat it as it is", "No need to cook it"],
  id: "driedMeat", name: "Dried meat", icon: "🥓",
});
