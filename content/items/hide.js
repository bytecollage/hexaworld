// Hide: cut from big animals with the knife (with the meat); tanned next to a fire, or dried on the rack first (2 tanned).
defineItem({
  burns: true,                                     // wood, fiber or hide: a spreading fire burns it (lying on the ground)
  pointers: [   // clues in the character's voice (src/player/knowledge.js)
    { on: "get", leadsTo: "tannedHide", lines: ["This hide would rot… unless I dry it by the fire", "Smoked by a fire, this hide would last"] },
  ],
  dries: { into: "driedHide", days: 2 },           // on a drying rack: a dried hide, which tans into 2 (src/player/drying.js)
  id: "hide", animalPart: { order: 1, field: "hide", singular: "hide" }, name: "Hide" });
