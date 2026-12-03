// Seeds (gotSeeds): learned the first time seeds are got (threshing, a ripe crop, picked up from the ground; the seeds item
// `teaches` it). With the shovel it opens the garden (milestone 1).
defineKnowledge({
  id: "gotSeeds",
  name: "Seeds",
  icon: "🌱",
  todo: "find some seeds",                        // for "first I have to …"
  hint: ["Seeds… I wonder what they would grow into", "If I sowed these, something would come up",
         "With a shovel I could dig a proper plot for them"],
  reachedBy: "seeds",
});
