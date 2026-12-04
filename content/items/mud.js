// Mud: a raw material scooped with the jar from the mud a lake leaves on its shore after a rain (5 per cell).
defineItem({
  pointers: [   // clues in the character's voice (src/player/knowledge.js)
    { on: "get", leadsTo: "kitchen", lines: ["Maybe I can make something with this mud", "This mud could be shaped into something", "Wet mud… one day it could be useful"] },
  ],
  id: "mud", name: "Mud", icon: "🟤" });
