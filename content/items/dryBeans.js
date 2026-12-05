// Dry beans: beans dried on a drying rack. They keep 40 days (in winter a day counts a quarter): food for the winter.
defineItem({
  ingredient: "vegetable",                               // its kind in the kitchen (src/player/kitchen.js)
  spoils: 40,                                      // days until it is rotten (winter days count a quarter; src/player/spoilage.js)
  self: { uses: 1, food: 6, say: ["Hard, but they fill me up", "Dry beans: they keep", "Chewy little beans"] },   // Enter: eaten, 6 food (src/player/body.js)
  plant: true,                                      // of plant origin: a wildfire burns it lying on the ground
  noFire: ["Too small for the fire", "A proper kitchen would cook them"],
  id: "dryBeans", name: "Dry beans", icon: "🫘",
});
