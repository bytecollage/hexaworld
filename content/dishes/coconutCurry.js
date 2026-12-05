// Coconut curry: a dish of the kitchen (src/player/kitchen.js): an open coconut with meat or a vegetable (water too). Its food is twice what its ingredients give raw.
defineItem({
  dish: { needs: ["coconut", "meat|vegetable"], allows: ["water"], priority: 95, doc: "An open coconut with meat or a vegetable (water too)" },
  spoils: 4,                                       // days until it is rotten (winter days count a quarter; src/player/spoilage.js)
  self: { uses: 1, cooked: true, say: ["Creamy and rich", "Coconut curry… wonderful", "Spicy and warm"] },   // Enter: eaten (its food is on the stack; src/player/body.js)
  noFire: ["It is cooked already", "No need to put it on the fire"],
  id: "coconutCurry", name: "Coconut curry", icon: "🍛",
});
