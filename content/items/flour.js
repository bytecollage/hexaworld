// Flour: grain ground with stones or the hammer. An ingredient of the kitchen (porridge, flatbread); eaten as it is it is
// little and dry. It never rots.
defineItem({
  ingredient: "flour",                               // its kind in the kitchen (src/player/kitchen.js)
  self: { uses: 1, food: 4, say: ["Dry… it sticks to my mouth", "Flour on its own is not much of a meal", "Better than nothing"] },   // Enter: eaten, 4 food (src/player/body.js)
  plant: true,                                      // of plant origin: a wildfire burns it lying on the ground
  noFire: ["It would only burn", "Flour needs a proper kitchen"],
  id: "flour", name: "Flour",
  icon: `<svg viewBox="0 0 24 24"><path d="M6.5 8 C5 12 4.6 18 6 21 L18 21 C19.4 18 19 12 17.5 8 Z" fill="#e9dcc0" stroke="#9c845a" stroke-width="1"/><path d="M6.6 8 C8 6.4 9 5.6 12 5.6 C15 5.6 16 6.4 17.4 8 C15 9 9 9 6.6 8 Z" fill="#f6efe0" stroke="#9c845a" stroke-width=".9"/><path d="M8.6 6.4 L7.4 3.2 M12 5.6 L12 2.6 M15.4 6.4 L16.6 3.2" stroke="#b49a6a" stroke-width="1" stroke-linecap="round"/><path d="M8 13.5 C10.5 14.6 13.5 14.6 16 13.5" fill="none" stroke="#b39b70" stroke-width=".9"/></svg>`,
});
