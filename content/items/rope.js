// Rope: twisted grass; for the axe, spear, trap, cage, fence, gate, basket and more.
defineItem({
  pointers: [   // clues in the character's voice (src/player/knowledge.js)
    { on: "get", leadsTo: "basket || fence", lines: ["Now I can tie things together", "With rope I could weave a basket, or tie posts together", "Rope… a basket would help me carry more"] },
  ],
  id: "rope", name: "Rope",
  recipe: {
    group: "crafts",
    text: "Grass twisted into rope. Needed for the basket, fences and gates, and at a workbench for the axe, the spear, traps, cages and the chest.",
    cost: { fiber: 3 },
    time: 2,
    order: 3,
  }, fuel: 0.03 });
