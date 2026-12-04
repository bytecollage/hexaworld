// Compote: a dish of the kitchen (src/player/kitchen.js): fruit and water (a coconut too): the sugar keeps it. Its food is twice what its ingredients give raw.
defineItem({
  dish: { needs: ["fruit", "water"], allows: ["coconut"], priority: 75, doc: "Fruit and water (a coconut too): the sugar keeps it" },
  spoils: 10,                                       // days until it is rotten (winter days count a quarter; src/player/spoilage.js)
  self: { uses: 1, say: ["Sweet compote", "Like honey", "Fruit, cooked down: delicious"] },   // Enter: eaten (its food is on the stack; src/player/body.js)
  noFire: ["It is cooked already", "No need to put it on the fire"],
  id: "compote", name: "Compote", icon: "🍯",
});
