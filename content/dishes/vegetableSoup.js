// Vegetable soup: a dish of the kitchen (src/player/kitchen.js): water and a vegetable (flour or grain too). Its food is twice what its ingredients give raw.
defineItem({
  dish: { needs: ["water", "vegetable"], allows: ["flour", "grain"], priority: 85, doc: "Water and a vegetable (flour or grain too)" },
  spoils: 2,                                       // days until it is rotten (winter days count a quarter; src/player/spoilage.js)
  self: { uses: 1, cooked: true, say: ["A hot soup", "Warm vegetable soup", "That feels good"] },   // Enter: eaten (its food is on the stack; src/player/body.js)
  noFire: ["It is cooked already", "No need to put it on the fire"],
  id: "vegetableSoup", name: "Vegetable soup", icon: "🥣",
});
