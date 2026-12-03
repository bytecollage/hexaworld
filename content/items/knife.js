// Knife: cuts meat from dead animals and finishes off stunned ones.
defineItem({
  burns: true,                                     // wood, fiber or hide: a spreading fire burns it (lying on the ground)
  pointers: [   // clues in the character's voice (src/player/knowledge.js)
    { on: "get", leadsTo: "crackedCoconut", lines: ["This cuts well… but I need something to hit with. Maybe crack something open?", "A knife cuts, it does not crack. A stone would crack a coconut", "Good for cutting. For cracking things open I would need a stone… or a hammer"] },
  ],
  tool: { belt: true, verbs: ["cut", "strip", "finishOff", "strike", "harvestBoost"], wear: 0.03, strike: 35 },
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
