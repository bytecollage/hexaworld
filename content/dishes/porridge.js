// Porridge: a dish of the kitchen (src/player/kitchen.js): grain or flour with water (fruit too: sweet porridge). Its food is twice what its ingredients give raw.
defineItem({
  dish: { needs: ["water", "grain|flour"], allows: ["fruit"], priority: 80, doc: "Grain or flour with water (fruit too: sweet porridge)" },
  spoils: 2,                                       // days until it is rotten (winter days count a quarter; src/player/spoilage.js)
  self: { uses: 1, cooked: true, say: ["Warm porridge", "A good breakfast", "Soft and warm"] },   // Enter: eaten (its food is on the stack; src/player/body.js)
  noFire: ["It is cooked already", "No need to put it on the fire"],
  id: "porridge", name: "Porridge", icon: "🍚",
});
