// Meat broth: a dish of the kitchen (src/player/kitchen.js): water and meat. Its food is twice what its ingredients give raw.
defineItem({
  dish: { needs: ["water", "meat"], allows: [], priority: 90, doc: "Water and meat" },
  spoils: 2,                                       // days until it is rotten (winter days count a quarter; src/player/spoilage.js)
  self: { uses: 1, cooked: true, say: ["A hot broth", "That warms me up", "Good, hot broth"] },   // Enter: eaten (its food is on the stack; src/player/body.js)
  noFire: ["It is cooked already", "No need to put it on the fire"],
  id: "meatBroth", name: "Meat broth", icon: "🍜",
});
