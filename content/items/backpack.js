// Backpack: a carried inventory upgrade made of tanned hide, replacing the basket.
defineItem({
  id: "backpack", name: "Backpack",
  recipe: {
    group: "containers",
    requires: "basket && tannedHide",               // made anywhere
    container: 10,
    lasts: 1,                                       // years it lasts (twice the basket), then it breaks
    text: "A tanned hide backpack you carry with you: 10 more inventory slots, right after the other 10 (it replaces the basket, keeping what it held). Lasts a year (52 days): then it breaks and what it held falls beside you. Lost if you die.",
    cost: { tannedHide: 2, rope: 2 },
    time: 8,
    order: 8.5,
  },
});
