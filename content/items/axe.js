// Axe: chops trees and can be thrown at animals.
defineItem({
  burns: true,                                     // wood, fiber or hide: a spreading fire burns it (lying on the ground)
  tool: { belt: true, verbs: ["chop", "throw", "strike"], wear: 0.04, reach: 4.5, strike: 50, dropped: "groundAxe" },
  id: "axe", name: "Axe",
  recipe: {
    group: "tools",
    station: "bench",                           // made only next to a workbench, carrying the knife and the hammer
    requires: ["knife", "rope"],
    text: "With it in your hand: click a tree to chop it down (gives wood); click a nearby animal to throw it and hunt it. Takes one inventory slot.",
    cost: { sharpStone: 1, wood: 2, rope: 1 },
    time: 5,
    order: 10,
  },
});
