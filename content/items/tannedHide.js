// Tanned hide: a hide smoked next to a fire; for the backpack.
defineItem({
  burns: true,                                     // wood, fiber or hide: a spreading fire burns it (lying on the ground)
  id: "tannedHide", name: "Tanned hide",
  recipe: {
    group: "crafts",
    requires: ["knife", "campfire"],
    text: "A hide smoked over grass: only next to a lit campfire or bonfire. For the backpack. Hides come with the meat of big animals.",
    cost: { hide: 1, fiber: 2 },
    time: 5,
    order: 6,
    station: "fire",
  },
});
