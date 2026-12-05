// Messy hash: what the kitchen makes when the ingredients match no dish (src/player/kitchen.js): still food, twice what
// they give raw, but it keeps only 2 days and has no badge.
defineItem({
  dish: { fallback: true, needs: [], priority: 0 },
  spoils: 2,                                       // days until it is rotten (winter days count a quarter; src/player/spoilage.js)
  self: { uses: 1, say: ["It looks odd… but it is food", "A messy hash", "Not pretty, but filling"] },   // Enter: eaten (its food is on the stack)
  noFire: ["It is cooked already", "No need to put it on the fire"],
  id: "messyHash", name: "Messy hash", icon: "🫕",
});
