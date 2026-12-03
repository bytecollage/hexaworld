// Hunting: learned the first time an animal is hit with a thrown weapon (the spear: src/player/capture.js, shoot). It opens
// the bow and arrows at the workbench (its requires names it).
defineKnowledge({
  id: "hunting",
  name: "Hunting",
  icon: "🎯",
  todo: "hunt an animal with the spear",           // for "first I have to …"
  hint: ["Got it with the spear… from farther away it would be easier", "A bow would let me hunt from a safe distance",
         "With bones, wood, hide and rope I could make a bow at the workbench"],
  reachedBy: "spear",                              // what makes it possible (for the validator and the element map)
});
