// Cutting grain (cutGrain): learned the first time grain heads are cut (tall grass gone to seed, with the knife; the grainHeads item
// `teaches` it). With the workbench it opens the drying rack.
defineKnowledge({
  id: "cutGrain",
  name: "Grain heads",
  icon: "🌾",
  todo: "cut grass gone to seed with the knife",  // for "first I have to …"
  hint: ["If I dried these heads, the seeds might come out", "A rack in the sun would dry them",
         "With what I learned at the workbench, I could build something to hang them on"],
  reachedBy: "knife && grainHeads",
});
