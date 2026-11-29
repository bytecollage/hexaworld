// Torch: carried lit in the hand for one night.
defineItem({
  tool: { verbs: ["burn"] },
  id: "torch", name: "Torch",
  recipe: {
    group: "fire",
    text: "Lasts 1 night. Carried in the hand: gives little light, but it moves with you. Keeps predators away.",
    cost: { wood: 1, fiber: 1 },
    time: 2,
    order: 0,
  },
});
