// Grass: cut from tall grass; used in recipes and to stoke the bonfire.
defineItem({
  pointers: [   // clues in the character's voice (src/player/knowledge.js)
    { on: "get", leadsTo: "rope", lines: ["I could twist this into something", "These blades are strong… I could braid them", "Twisted together, these would hold anything"] },
  ],
  fuelPriority: 2,
  materials: ["fiber"],
  id: "grass", name: "Grass", icon: "🌾", fuel: 0.05 });
