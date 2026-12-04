// Raided garden (gardenRaided): learned the first time a rabbit or a small mammal eats a crop in a garden plot (they slip
// through a plain fence; src/sim/crops.js, cropBitten). With the basket (weaving) it opens the woven fence.
defineKnowledge({
  id: "gardenRaided",
  name: "Raided garden",
  icon: "🐇",
  todo: "lose a crop to small animals",          // for "first I have to …"
  hint: ["Small animals got into my garden!", "They slipped right between the posts…",
         "If I wove branches between the posts, nothing small could get through"],
  reachedBy: "seeds && shovel",
});
