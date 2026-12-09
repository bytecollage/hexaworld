// Turtle egg: taken by hand from a turtle nest on the beach (one a click: each egg taken is a turtle less hatching).
// Food raw, better boiled on the fire; an egg in the kitchen (flatbread, roasted vegetables, the messy hash).
defineItem({
  ingredient: "egg",                                // its kind in the kitchen (src/player/kitchen.js)
  spoils: 6,                                        // days until it is rotten (src/player/spoilage.js)
  self: { uses: 1, food: 10, sick: 0.15, say: ["Raw egg… it fills", "Slippery, but it is food"] },   // Enter: eaten raw
  cooks: "boiledEgg",                               // a click on a lit fire with it in the hand (src/player/crafting.js)
  id: "turtleEgg", name: "Turtle egg",
  icon: `<svg viewBox="0 0 24 24"><ellipse cx="12" cy="20" rx="7" ry="1.8" fill="#c9ad6a"/><ellipse cx="12" cy="13" rx="6.2" ry="6.8" fill="#f6f1e4" stroke="#b8ab8c" stroke-width=".9"/><ellipse cx="9.8" cy="10.4" rx="1.6" ry="2.2" fill="#ffffff" opacity=".8"/></svg>`,
});
