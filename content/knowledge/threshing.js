// Threshing: learned the first time dry grain heads are threshed (with stones or the hammer; the combine rule's `learns`).
// It opens the garden's way (seeds, milestone 1).
defineKnowledge({
  id: "threshing",
  name: "Threshing",
  icon: "🥣",
  todo: "thresh dry grain heads",                 // for "first I have to …"
  hint: ["Grain… it keeps, and ground it would make flour", "Hitting the grain again would grind it into flour",
         "With more grain I could even grow my own"],
  reachedBy: "dryGrainHeads && (stones || hammer)",
});
