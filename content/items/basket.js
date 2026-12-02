// Basket: a carried inventory upgrade.
defineItem({
  pointers: [   // clues in the character's voice (src/player/knowledge.js)
    { on: "get", leadsTo: "chest || backpack", lines: ["Now I know how to keep things… a box would hold more", "A basket is handy. A box by a workbench, or a bag of hide, would hold more"] },
  ],
  id: "basket", name: "Basket",
  recipe: {
    group: "containers",
    requires: ["rope"],
    container: 5,
    lasts: 0.5,                                     // years it lasts (then it breaks)
    text: "A woven basket you carry with you: 5 more inventory slots, right after the other 10 (its icon at the right of the bar shows how long it lasts). Lasts half a year (26 days): then it breaks and what it held falls beside you. Lost if you die.",
    cost: { fiber: 6, rope: 2 },
    time: 6,
    order: 8,
  },
});
