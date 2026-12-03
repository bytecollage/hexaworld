// Leather belt: the tool belt made of tanned hide, 3 slots (Z, X, C); it replaces the tool belt, keeping its tools.
defineItem({
  id: "leatherBelt", name: "Leather belt",
  recipe: {
    group: "containers",
    station: "bench",
    requires: "toolBelt && tannedHide",
    belt: 3,
    text: "A tanned hide belt: 3 slots right of the hand, one tool in each, taken in hand with Z, X and C. It replaces the tool belt, keeping its tools. Lost if you die (its tools fall where you fell).",
    cost: { tannedHide: 1, rope: 1 },
    time: 5,
    order: 8.7,
  },
});
