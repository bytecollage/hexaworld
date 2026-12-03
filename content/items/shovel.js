// Shovel: digs up small plants as saplings.
defineItem({
  burns: true,                                     // wood, fiber or hide: a spreading fire burns it (lying on the ground)
  tool: { belt: true, verbs: ["dig"], wear: 0.06 },
  id: "shovel", name: "Shovel",
  recipe: {
    group: "tools",
    station: "bench",                           // made only next to a workbench, carrying the knife and the hammer
    requires: ["axe"],
    text: "With it in your hand: click a fruit bush, tall grass or flowers to dig it up and carry it; then, with the sapling in your hand, click where you want to replant it.",
    cost: { wood: 3, stone: 2 },
    time: 4,
    order: 13,
  },
});
