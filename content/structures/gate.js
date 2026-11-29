// Gate: a fence post the character can pass through (animals cannot).
defineStructure({
  accepts: { dismantle: { time: 1.5 } },
  recover: {branches: 2,rope: 1},
 
  id: "gate",
  name: "Gate",
  build: {
    placement: "gate",
    requires: ["fence"],
    tools: ["axe", "knife"],
    text: "A fence post only the character can pass through. Costs 2 wood + 1 rope; you need an axe or a knife with you.",
    label: "Gate (post)",
    cost: { wood: 2, rope: 1 },
    time: 2,
    order: 4,
  },
  draw(it) { drawPost(it, true); },
});
