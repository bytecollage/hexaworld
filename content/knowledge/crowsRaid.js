// Crows in the garden (crowsRaid): learned the first time a crow eats a crop in a garden plot (src/sim/crops.js, cropBitten).
// It opens the scarecrow.
defineKnowledge({
  id: "crowsRaid",
  name: "Crows in the garden",
  icon: "🐦‍⬛",
  todo: "lose a crop to the crows",               // for "first I have to …"
  hint: ["The crows are eating my garden!", "Those crows… something that looks like me would scare them off",
         "A figure of straw and old clothes might keep them away"],
  reachedBy: "seeds && shovel",
});
