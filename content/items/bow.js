// Bow: learned from hunting with the spear (the `hunting` experience), made at the workbench. It shoots arrows (`ammo`: each
// shot spends one, the best carried: content/items/arrow.js, plainArrow.js) at land animals and birds on the ground, from
// farther than the spear; its reach and hit chance are the arrow's (the tool's own: the best arrows').
// Later, with metals (milestone #22), the tools and weapons get better versions.
defineItem({
  tool: { belt: true, verbs: ["shoot"], wear: 0.015, reach: 9, hit: 0.75, length: 0.3, shot: "arrow", ammo: true },
  id: "bow", name: "Bow",
  recipe: {
    group: "tools",
    station: "bench",                               // made next to a workbench, carrying the knife and the hammer
    requires: "hunting",
    text: "A bow; it shoots arrows, one per shot (make plain arrows at the workbench; with feathers, fletched ones). With it in your hand: click a land animal or a bird on the ground to shoot it: fletched arrows reach 9 cells (the spear 7), up to 75% hit chance; plain ones 6 cells, 50%. Less from afar or if hidden. It does not fish.",
    cost: { sharpBone: 2, wood: 3, tannedHide: 1, rope: 2 },
    time: 6,
    order: 14,
  },
});
