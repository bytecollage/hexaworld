// Fresh water: learned the first time the character drinks at a lake (src/player/body.js, drinkByItself).
// Its hint leads to carrying water: the coconuts under the palms, whose shells make the jar.
defineKnowledge({
  id: "drankWater",
  name: "Fresh water",
  icon: "💧",
  todo: "drink at a lake",                        // for "first I have to …"
  hint: ["If only I could carry some water with me…", "A coconut shell could hold water",
         "The lakes are far apart… I need something to carry water in"],
});
