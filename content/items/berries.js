// Berries: gathered from fruit bushes; bait for traps and food for captives.
defineItem({
  ingredient: "fruit",                               // its kind in the kitchen (src/player/kitchen.js)
  spoils: 5,                                       // days until it is rotten (winter days count a quarter; src/player/spoilage.js)
  self: { uses: 1, food: 5, say: ["Tasty", "Mmm, good", "That was tasty", "Just what I needed"] },   // Enter with it in the hand: eaten, 5 food (src/player/body.js)
  baitPriority: 2, id: "berries", name: "Berries", icon: "🫐", plant: true, noFire: ["That would only burn on the fire", "I cannot cook that on the fire"], sprouts: { plant: "bush", ground: "grass", chance: 1 } });
