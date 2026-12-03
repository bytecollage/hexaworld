// Cooking: learned the first time food is roasted on a fire (src/player/crafting.js, cookOnFire). With the workbench and
// the jar it opens the kitchen (milestone 1).
defineKnowledge({
  id: "cooking",
  name: "Cooking",
  icon: "🍖",
  todo: "cook something on a fire",               // for "first I have to …"
  hint: ["Cooked food is so much better… and it smells wonderful", "Roasted on the fire it tastes much better",
         "With a proper hearth I could cook real meals"],
  reachedBy: "campfire && (meat || fruit)",
});
