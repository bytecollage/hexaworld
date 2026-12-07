// Boiled egg: a turtle egg cooked on a lit fire (a click on the fire with it in the hand). Keeps longer, no stomach ache.
defineItem({
  ingredient: "egg",                                // its kind in the kitchen (src/player/kitchen.js)
  spoils: 10,                                       // days until it is rotten (src/player/spoilage.js)
  self: { uses: 1, food: 18, cooked: true, say: ["A good boiled egg", "Warm and filling"] },   // Enter: eaten, 18 food
  id: "boiledEgg", name: "Boiled egg",
  icon: `<svg viewBox="0 0 24 24"><ellipse cx="12" cy="20" rx="7" ry="1.8" fill="#9a8a6a"/><path d="M5.8 13 C5.8 8 8.6 6.2 12 6.2 C15.4 6.2 18.2 8 18.2 13 C18.2 17 15.4 19.4 12 19.4 C8.6 19.4 5.8 17 5.8 13 Z" fill="#fbf8ee" stroke="#b8ab8c" stroke-width=".9"/><path d="M5.9 12.6 L8 11.2 L10 12.8 L12 11.2 L14 12.8 L16 11.2 L18.1 12.6 L18.2 13 C18.2 17 15.4 19.4 12 19.4 C8.6 19.4 5.8 17 5.8 13 Z" fill="#ffffff"/><circle cx="12" cy="15" r="2.8" fill="#f2c230"/></svg>`,
});
