// Sharpened bone: a bone ground with a stone; arrow points.
defineItem({
  id: "sharpBone", name: "Sharpened bone",
  recipe: {
    group: "crafts",
    requires: ["knife"],
    text: "A bone ground to a point with a stone. Arrow points for the bow. Bones come with the meat of dead animals.",
    cost: { bones: 1, stone: 1 },
    time: 3,
    order: 5,
  },
});
