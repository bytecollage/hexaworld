// Open coconut: a coconut cracked open (its water drunk); food (bait, captives) and the jar's material.
defineItem({
  ingredient: "coconut",                               // its kind in the kitchen (src/player/kitchen.js)
  spoils: 2,                                       // days until it is rotten (winter days count a quarter; src/player/spoilage.js)
  self: { uses: 1, food: 10, say: ["Tasty", "Mmm, good", "That was tasty", "Just what I needed"] },   // Enter with it in the hand: eaten, 10 food (src/player/body.js)
  baitPriority: 3, id: "openCoconut", name: "Open coconut", icon: "🥥", plant: true, noFire: ["That would only burn on the fire", "I cannot cook that on the fire"] });
