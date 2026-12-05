// Pumpkin: one big pumpkin per plant, 20 food, and it keeps 40 days: the winter food par excellence. Harvested from a ripe
// crop plant (content/flora/pumpkinPlant.js).
defineItem({
  ingredient: "vegetable",                               // its kind in the kitchen (src/player/kitchen.js)
  spoils: 40,                                      // days until it is rotten (winter days count a quarter; src/player/spoilage.js)
  self: { uses: 1, food: 20, say: ["A whole pumpkin… I am full", "Sweet and filling", "That will keep me going"] },   // Enter: eaten, 20 food (src/player/body.js)
  plant: true,                                      // of plant origin: a wildfire burns it lying on the ground
  noFire: ["It is too big for the fire", "A proper kitchen would cook it"],
  id: "pumpkin", name: "Pumpkins",
  icon: `<svg viewBox="0 0 24 24"><ellipse cx="12" cy="14.6" rx="9.6" ry="7.2" fill="#e57d1f" stroke="#9a4a0c" stroke-width=".9"/><path d="M12 7.6 C9.6 9.6 9.6 19.6 12 21.6 M12 7.6 C14.4 9.6 14.4 19.6 12 21.6 M7 8.6 C4.2 11 4.4 18.6 7.2 20.6 M17 8.6 C19.8 11 19.6 18.6 16.8 20.6" fill="none" stroke="#b85a12" stroke-width=".9"/><path d="M12 8 C12 6 12.6 4.4 14.2 3.4" stroke="#5a7a2a" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>`,
});
