// Tanned hide: a hide smoked next to a fire; for the bow and the house.
defineItem({
  id: "tannedHide", name: "Tanned hide",
  recipe: {
    group: "crafts",
    requires: ["knife", "campfire"],
    text: "A hide smoked over grass: only next to a lit campfire or bonfire. For the bow and the house. Hides come with the meat of big animals.",
    cost: { hide: 1, fiber: 2 },
    time: 5,
    order: 6,
    station: "fire",
  },
});
