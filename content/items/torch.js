// Torch: carried lit in the hand for one night.
defineItem({
  pointers: [   // clues in the character's voice (src/player/knowledge.js)
    { on: "get", leadsTo: "campfire", lines: ["I think I can do it better", "A torch is not much… a real fire would be better", "This little flame will not last. I want a proper fire"] },
    { on: "dusk", lines: ["It is getting dark… I need some light", "Soon I will not see a thing. A torch would help", "The light is going. I should make a torch"] },
  ],
  tool: { belt: true, verbs: ["burn"] },
  id: "torch", name: "Torch",
  recipe: {
    group: "fire",
    text: "Lasts 1 night. Carried in the hand: gives little light, but it moves with you. Keeps predators away.",
    cost: { wood: 1, fiber: 1 },
    time: 2,
    order: 0,
  },
});
