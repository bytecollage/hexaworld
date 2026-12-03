// Spear: thrown at land animals and birds on the ground up to 7 cells away, and at fish in the sea.
defineItem({
  burns: true,                                     // wood, fiber or hide: a spreading fire burns it (lying on the ground)
  tool: { belt: true, shot: "spear", verbs: ["shoot", "fish"], wear: 0.025, reach: 7, hit: 0.65, length: 0.55 },
  id: "spear", name: "Spear",
  recipe: {
    group: "tools",
    station: "bench",                           // made only next to a workbench, carrying the knife and the hammer
    requires: ["sharpStone", "rope"],
    text: "A pole with a sharp stone tied to its tip. With it in your hand: click a land animal or a bird on the ground less than 7 cells away to throw it (the axe only reaches 4.5), or a fish or a school in the sea to catch one (its meat goes straight to the inventory). It also works against the jaguar.",
    cost: { wood: 2, rope: 1, sharpStone: 1 },
    time: 4,
    order: 14,
  },
});
