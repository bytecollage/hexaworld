// Sharpened bone: a bone ground with a stone; the bow and the point of the fletched arrows.
defineItem({
  materials: ["arrowhead"],                        // the point of the fletched arrows
  id: "sharpBone", name: "Sharpened bone",
  recipe: {
    group: "crafts",
    requires: ["knife"],
    text: "A bone ground to a point with a stone. Bones come with the meat of dead animals.",
    cost: { bones: 1, stone: 1 },
    time: 3,
    order: 5,
  },
});
