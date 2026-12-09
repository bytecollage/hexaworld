// Tamed an animal (tamedAnimal): learned the first time an animal becomes tame, in a pen or a cage (src/player/taming.js).
// Each species tamed is a badge of its own too (group "Tamed animals", src/ui/badges.js). It opens the stable later.
defineKnowledge({
  id: "tamedAnimal",
  name: "Tamed an animal",
  icon: "🤝",
  todo: "tame an animal in a pen or a cage",      // for "first I have to …"
  hint: ["It trusts me now", "Fed every day, even a wild one gets used to me",
         "Tame animals follow me and do not run away"],
  reachedBy: "cage",
});
