// Meat: cut from dead animals with the knife.
defineItem({
  ingredient: "meat",                               // its kind in the kitchen (src/player/kitchen.js)
  spoils: 3,                                       // days until it is rotten (winter days count a quarter; src/player/spoilage.js)
  self: { uses: 1, food: 15, sick: 0.25, say: ["Tasty", "Mmm, good", "That was tasty", "Just what I needed"] },   // Enter with it in the hand: eaten, 15 food; raw: a 25% chance of a stomach ache (src/player/body.js)
  cooks: "roastedMeat",                            // clicking a lit fire with it in the hand roasts one (src/player/crafting.js)
  dries: { into: "driedMeat", days: 1.5 },         // on a drying rack: dried meat, which keeps (src/player/drying.js)
  id: "meat", name: "Meat", icon: "🥩" });
