// Hide: cut from big animals with the knife (with the meat); tanned next to a fire.
defineItem({
  pointers: [   // clues in the character's voice (src/player/knowledge.js)
    { on: "get", leadsTo: "tannedHide", lines: ["This hide would rot… unless I dry it by the fire", "Smoked by a fire, this hide would last"] },
  ],
  id: "hide", animalPart: { order: 1, field: "hide", singular: "hide" }, name: "Hide" });
