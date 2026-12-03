// Tool belt: 2 slots at the character's side, one tool each, taken in hand with Z and X (src/player/belt.js).
defineItem({
  pointers: [   // clues in the character's voice (src/player/knowledge.js)
    { on: "get", leadsTo: "leatherBelt", lines: ["A belt of hide would hold one more tool", "With tanned hide I could make a better belt"] },
  ],
  id: "toolBelt", name: "Tool belt",
  recipe: {
    group: "containers",
    station: "bench",                               // made next to a workbench, carrying the knife and the hammer
    requires: "workbench",
    belt: 2,
    text: "A woven belt you wear: 2 slots right of the hand, one tool in each (knife, hammer, axe, pickaxe, shovel, spear, bow or torch). Z or X takes that tool in hand; what you held goes back to the belt if it is a tool, otherwise to the inventory. Lost if you die (its tools fall where you fell).",
    cost: { rope: 2, fiber: 4 },
    time: 4,
    order: 8.6,
  },
});
