// Tanned hide: a hide smoked next to a fire; for the backpack.
defineItem({
  burns: true,                                     // wood, fiber or hide: a spreading fire burns it (lying on the ground)
  id: "tannedHide", name: "Tanned hide",
  recipe: {
    group: "crafts",
    requires: ["knife", "campfire"],
    text: "A hide smoked over grass: only next to a lit campfire or bonfire. For the backpack. Hides come with the meat of big animals. A hide dried on the drying rack first gives 2 tanned hides (it is used first when you have one).",
    cost: { hide: 1, fiber: 2 },
    alt: { cost: { driedHide: 1, fiber: 2 }, gives: 2 },   // a dried hide (the drying rack) gives 2: used first when there is one
    time: 5,
    order: 6,
    station: "fire",
  },
});
