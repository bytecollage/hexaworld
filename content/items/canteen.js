// Canteen: a waterskin of tanned hide sealed with resin; carries twice the jar's water (10), about a day away from a lake.
defineItem({
  self: { water: 1, quench: 10, say: ["Fresh water", "That was refreshing", "Ahh, much better"], empty: ["The canteen is empty"] },   // Enter: a drink (+10 water); below 85 the character also drinks from it by itself (src/player/body.js)
  burns: true,                                     // hide: a spreading fire burns it (lying on the ground)
  tool: { verbs: ["fill"], fill: { amount: 10, resource: "water" }, wear: 0.03 },   // it does not scoop mud (only the jar)
  id: "canteen", name: "Canteen",
  recipe: {
    group: "containers",
    requires: "jar && tannedHide",                  // made anywhere
    text: "A waterskin to carry water: 10 water, twice the jar, about a day away from a lake. With it in your hand, click a lake to fill it. When you are thirsty you drink from it by yourself.",
    cost: { tannedHide: 2, rope: 1, resin: 1 },
    time: 4,
    order: 16,
  },
});
