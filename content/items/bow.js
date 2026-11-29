// Bow and arrows: shoots land animals up to 9 cells away.
defineItem({
  tool: { verbs: ["shoot"], wear: 0.025, reach: 9 },
  id: "bow", name: "Bow and arrows",
  recipe: {
    group: "tools",
    requires: ["axe", "tannedHide", "sharpBone", "resin"],
    text: "Bow with its arrows (a single object). With it in your hand: click a land animal less than 9 cells away to shoot it (the axe only reaches 4.5). It also works against the jaguar.",
    cost: { wood: 3, rope: 2, tannedHide: 1, sharpBone: 1, resin: 1 },
    time: 6,
    order: 14,
  },
});
