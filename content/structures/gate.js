// Gate: a fence post the character can pass through (animals cannot).
defineStructure({
  burns: true,                                     // a spreading fire burns it down (src/sim/wildfire.js)
  accepts: { dismantle: { time: 1.5 } },
  recover: {branches: 2,rope: 1},
 
  id: "gate",
  name: "Gate",
  build: {
    placement: "gate",
    requires: ["fence"],
    tools: ["knife"],
    text: "A fence post only the character can pass through. Costs 2 wood + 1 rope; you need a knife with you.",
    label: "Gate (post)",
    cost: { wood: 2, rope: 1 },
    time: 2,
    order: 4,
  },
  draw(it) { drawPost(it, true); },
});
