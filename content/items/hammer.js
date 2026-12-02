// Hammer: dismantles what was built and recovers its materials.
defineItem({
  tool: { verbs: ["dismantle"], wear: 0.05 },
  id: "hammer", name: "Hammer",
  recipe: {
    group: "tools",
    requires: "crackedCoconut",                     // learned by cracking a coconut open with stones
    text: "With it in your hand: click something built (fence post, gate, workbench, chest, hut, cage, trap, bonfire, campfire) to dismantle it and recover its materials.",
    cost: { stone: 2, wood: 2 },
    time: 3,
    order: 11,
  },
});
