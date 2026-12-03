// Bow and arrows: learned from hunting with the spear (the `hunting` experience), made at the workbench. A single object
// (the arrows are not used up): shoots land animals and birds on the ground from farther than the spear.
// Later, with metals (milestone #22), the tools and weapons get better versions.
defineItem({
  tool: { belt: true, verbs: ["shoot"], wear: 0.025, reach: 9, hit: 0.75, length: 0.3, shot: "arrow" },
  id: "bow", name: "Bow and arrows",
  recipe: {
    group: "tools",
    station: "bench",                               // made next to a workbench, carrying the knife and the hammer
    requires: "hunting",
    text: "Bow with its arrows (a single object, the arrows are not used up). With it in your hand: click a land animal or a bird on the ground less than 9 cells away to shoot it (the spear reaches 7): up to 75% hit chance, less from afar or if hidden. It does not fish.",
    cost: { sharpBone: 2, wood: 3, tannedHide: 1, rope: 2 },
    time: 6,
    order: 14,
  },
});
