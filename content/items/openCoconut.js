// Open coconut: a coconut cracked open (its water drunk); food (bait, captives) and the jar's material.
defineItem({
  self: { uses: 1, say: ["Tasty", "Mmm, good", "That was tasty", "Just what I needed"] },   // Enter with it in the hand: eaten (hunger comes with milestone 1)
  baitPriority: 3, id: "openCoconut", name: "Open coconut", icon: "🥥", fuel: 0.04 });
