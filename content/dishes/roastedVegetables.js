// Roasted vegetables: a dish of the kitchen (src/player/kitchen.js): one kind of vegetable. Its food is twice what its ingredients give raw.
defineItem({
  dish: { needs: ["vegetable"], allows: ["egg"], priority: 50, doc: "One kind of vegetable" },
  spoils: 4,                                       // days until it is rotten (winter days count a quarter; src/player/spoilage.js)
  self: { uses: 1, cooked: true, say: ["Roasted vegetables", "Sweet from the fire", "Good and warm"] },   // Enter: eaten (its food is on the stack; src/player/body.js)
  noFire: ["It is cooked already", "No need to put it on the fire"],
  id: "roastedVegetables", name: "Roasted vegetables", icon: "🍢",
});
