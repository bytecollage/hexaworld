// Berries: gathered from fruit bushes; bait for traps and food for captives.
defineItem({
  self: { uses: 1, say: ["Tasty", "Mmm, good", "That was tasty", "Just what I needed"] },   // Enter with it in the hand: eaten (hunger comes with milestone 1)
  baitPriority: 2, id: "berries", name: "Berries", icon: "🫐", fuel: 0.01, sprouts: { plant: "bush", ground: "grass", chance: 1 } });
