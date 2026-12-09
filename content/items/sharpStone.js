// Sharp stone: knapped from 3 stones; the edge of the knife, the axe and the spear.
defineItem({
  pointers: [   // clues in the character's voice (src/player/knowledge.js)
    { on: "get", leadsTo: "knife", lines: ["With a handle this would cut much better", "Tied to a stick, this edge would make a knife", "A good edge. It needs a grip"] },
  ],
  materials: ["arrowhead"],                        // the point of the fletched arrows
  id: "sharpStone", name: "Sharp stone",
  recipe: {
    group: "crafts",
    text: "A stone knapped into an edge with two others. The blade of the knife, the axe and the spear.",
    cost: { stone: 3 },
    time: 3,
    order: 4,
  },
});
