// Pine nuts: cracked out of pine cones with stones or the hammer (Ctrl+click on the cones). Little food, but they never rot:
// a winter store within reach from the start.
defineItem({
  self: { uses: 1, food: 5, say: ["Crunchy", "Not much, but it helps", "Pine nuts: they taste of the forest"] },   // Enter: eaten, 5 food (src/player/body.js)
  plant: true,                                      // of plant origin: a wildfire burns it lying on the ground
  noFire: ["They are too small to roast on the fire", "Better to eat them as they are"],
  id: "pineNuts", name: "Pine nuts", icon: "🥜",
});
