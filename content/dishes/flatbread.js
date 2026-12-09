// Flatbread: a dish of the kitchen (src/player/kitchen.js): flour and water: it keeps well. Its food is twice what its ingredients give raw.
defineItem({
  dish: { needs: ["flour", "water"], allows: ["egg"], priority: 82, doc: "Flour and water: it keeps well" },
  spoils: 15,                                       // days until it is rotten (winter days count a quarter; src/player/spoilage.js)
  self: { uses: 1, say: ["Flatbread, crisp and warm", "Bread… almost", "It keeps well"] },   // Enter: eaten (its food is on the stack; src/player/body.js)
  noFire: ["It is cooked already", "No need to put it on the fire"],
  id: "flatbread", name: "Flatbread", icon: "🫓",
});
