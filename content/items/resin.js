// Inventory item.
defineItem({
  id: "resin", name: "Resin",
  recipe: {
    group: "crafts",
    requires: ["campfire"],
    text: "Plant resin extracted over heat: only next to a lit campfire or bonfire. It burns well.",
    cost: { resinSource: 2 },
    time: 3,
    order: 7,
    station: "fire",
  }, fuel: 0.1 });
