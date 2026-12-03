// Jar: carries fresh water from lakes.
defineItem({
  self: { water: 1, quench: 10, say: ["Fresh water", "That was refreshing", "Ahh, much better"], empty: ["The jar is empty"] },   // Enter: a drink (+10 water); below 85 it also drinks by itself (src/player/body.js)
  burns: true,                                     // wood, fiber or hide: a spreading fire burns it (lying on the ground)
  tool: { verbs: ["fill"], fill: { amount: 5, resource: "water" }, scoops: true, wear: 0.03 },   // scoops: it also takes mud
  id: "jar", name: "Jar",
  recipe: {
    group: "containers",
    requires: "crackedCoconut",                     // learned by cracking a coconut; shown once 2 open coconuts are at hand
    text: "Stores and carries water: with it in your hand, click a lake to fill it (5 water). Used for the cage's trough. Made from 2 open coconuts (crack whole ones with stones, or later the hammer: Ctrl+click on them).",
    cost: { openCoconut: 2 },
    time: 3,
    order: 15,
  },
});
