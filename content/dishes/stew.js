// Stew: a dish of the kitchen (src/player/kitchen.js): meat and a vegetable (water, flour or grain too): the best dish. Its food is twice what its ingredients give raw.
defineItem({
  dish: { needs: ["meat", "vegetable"], allows: ["water", "flour", "grain"], priority: 100, doc: "Meat and a vegetable (water, flour or grain too): the best dish" },
  spoils: 4,                                       // days until it is rotten (winter days count a quarter; src/player/spoilage.js)
  self: { uses: 1, cooked: true, say: ["A real stew!", "Warm and filling", "That is a proper meal"] },   // Enter: eaten (its food is on the stack; src/player/body.js)
  noFire: ["It is cooked already", "No need to put it on the fire"],
  id: "stew", name: "Stew", icon: "🍲",
});
