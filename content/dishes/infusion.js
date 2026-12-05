// Medicinal infusion: a dish of the kitchen (src/player/kitchen.js): water and flowers: drunk, it heals 25 and cures a stomach ache. Its food is twice what its ingredients give raw.
defineItem({
  dish: { needs: ["water", "flowers"], allows: [], priority: 70, doc: "Water and flowers: drunk, it heals 25 and cures a stomach ache" },
  spoils: 3,                                       // days until it is rotten (winter days count a quarter; src/player/spoilage.js)
  self: { uses: 1, heal: 25, quench: 30, cures: true, say: ["I feel better already", "A bitter brew… but it works", "My stomach is calm again"] },   // Enter: eaten (its food is on the stack; src/player/body.js)
  noFire: ["It is cooked already", "No need to put it on the fire"],
  id: "infusion", name: "Medicinal infusion", icon: "🍵",
});
