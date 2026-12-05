// Fruit salad: a dish of the kitchen (src/player/kitchen.js): two different fruits or more (a coconut counts). Its food is twice what its ingredients give raw.
defineItem({
  dish: { needs: ["fruit|coconut*2"], allows: [], priority: 45, doc: "Two different fruits or more (a coconut counts)" },
  spoils: 1,                                       // days until it is rotten (winter days count a quarter; src/player/spoilage.js)
  self: { uses: 1, say: ["Fresh fruit salad", "Sweet and fresh", "A treat"] },   // Enter: eaten (its food is on the stack; src/player/body.js)
  noFire: ["It is cooked already", "No need to put it on the fire"],
  id: "fruitSalad", name: "Fruit salad", icon: "🥗",
});
