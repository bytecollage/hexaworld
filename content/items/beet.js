// Beet: a red root that keeps 20 days (a winter food). Harvested from a ripe crop plant (content/flora/beetPlant.js).
defineItem({
  ingredient: "vegetable",                               // its kind in the kitchen (src/player/kitchen.js)
  spoils: 20,                                      // days until it is rotten (winter days count a quarter; src/player/spoilage.js)
  self: { uses: 1, food: 8, say: ["Earthy and sweet", "It stains my hands red", "Not bad at all"] },   // Enter: eaten, 8 food (src/player/body.js)
  plant: true,                                      // of plant origin: a wildfire burns it lying on the ground
  noFire: ["It would only burn on the fire", "A proper kitchen would cook it"],
  id: "beet", name: "Beets",
  icon: `<svg viewBox="0 0 24 24"><path d="M12 9 C7 9 5 12.5 5.6 15.6 C6.4 19.4 10 21 12 23 C14 21 17.6 19.4 18.4 15.6 C19 12.5 17 9 12 9 Z" fill="#9c1f45" stroke="#5e0f28" stroke-width=".9"/><path d="M9 13 C10 12 11 11.6 12 11.6" stroke="#d65a7e" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M12 9.5 C11 6 8 4 5.5 3.5 C7.5 6 9.5 7.5 11 9.6 Z" fill="#4f9a3a"/><path d="M12 9.5 C13 5.5 16 3 19 2.8 C17 5.6 14.6 7.4 13 9.8 Z" fill="#5fae45"/><path d="M12 9.5 L12 4" stroke="#a8325a" stroke-width="1.2" stroke-linecap="round"/></svg>`,
});
