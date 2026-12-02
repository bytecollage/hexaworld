// A night outside: learned when the character is awake outdoors at midnight (not in a shelter, not sleeping).
// It opens the hut (its requires names it); the engine fires it from the night check (src/player/knowledge.js).
defineKnowledge({
  id: "nightOutside",
  name: "A night outdoors",
  icon: "🌙",
  todo: "spend a night outdoors",                 // for "first I have to …"
  hint: ["I need a place to hide at night", "I cannot spend another night out here like this",
         "Out in the open, in the dark… I should build myself a shelter"],
});
