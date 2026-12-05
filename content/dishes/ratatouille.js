// Ratatouille: a dish of the kitchen (src/player/kitchen.js): two different vegetables or more. Its food is twice what its ingredients give raw.
defineItem({
  dish: { needs: ["vegetable*2"], allows: [], priority: 55, doc: "Two different vegetables or more" },
  spoils: 4,                                       // days until it is rotten (winter days count a quarter; src/player/spoilage.js)
  self: { uses: 1, cooked: true, say: ["Vegetables, stewed together", "Ratatouille!", "Soft and tasty"] },   // Enter: eaten (its food is on the stack; src/player/body.js)
  noFire: ["It is cooked already", "No need to put it on the fire"],
  id: "ratatouille", name: "Ratatouille", icon: "🥘",
});
