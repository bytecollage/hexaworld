// Pickaxe: breaks stones off outcrops.
defineItem({
  tool: { verbs: ["mine"], wear: 0.06 },
  id: "pickaxe", name: "Pickaxe",
  recipe: {
    group: "tools",
    station: "workbench",                           // made only next to a workbench, carrying the knife and the hammer
    requires: ["hammer"],
    hidden: true,                                   // out of the menu until later in the game
    text: "With it in your hand: click an outcrop to break off rock; the stones fall around it and must be picked up. The outcrop never runs out.",
    cost: { stone: 4, wood: 2 },
    time: 5,
    order: 12,
  },
});
