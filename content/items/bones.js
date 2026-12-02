// Bones: cut from dead animals with the knife; sharpened with a stone.
defineItem({
  pointers: [   // clues in the character's voice (src/player/knowledge.js)
    { on: "get", leadsTo: "sharpBone", lines: ["I could grind this bone to a point", "Rubbed on a stone, this bone would get a sharp point"] },
  ],
  id: "bones", animalPart: { order: 2, field: "bones", singular: "bone", wildfireMinimum: 1 }, name: "Bones", icon: "🦴" });
