// Knife: cuts meat from dead animals and finishes off stunned ones.
defineItem({
  tool: { verbs: ["cut", "strip", "finishOff", "strike", "harvestBoost"], wear: 0.03, strike: 35 },
  id: "knife", name: "Knife",
  recipe: {
    group: "tools",
    requires: ["sharpStone"],
    text: "With it in your hand, click a dead animal to cut its meat. Takes one inventory slot.",
    cost: { sharpStone: 1, fiber: 1 },
    time: 3,
    order: 9,
  },
});
