// Roast: a dish of the kitchen (src/player/kitchen.js): meat alone: better than at the fire. Its food is twice what its ingredients give raw.
defineItem({
  dish: { needs: ["meat"], allows: [], priority: 60, doc: "Meat alone: better than at the fire" },
  spoils: 8,                                       // days until it is rotten (winter days count a quarter; src/player/spoilage.js)
  self: { uses: 1, cooked: true, say: ["A fine roast", "Roasted just right", "Juicy and hot"] },   // Enter: eaten (its food is on the stack; src/player/body.js)
  noFire: ["It is cooked already", "No need to put it on the fire"],
  id: "roast", name: "Roast", icon: "🍗",
});
