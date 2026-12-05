// Fruit: falls from fruit trees; rots after 5 days and may sprout.
defineItem({
  ingredient: "fruit",                               // its kind in the kitchen (src/player/kitchen.js)
  spoils: 5,                                       // days until it is rotten (winter days count a quarter; src/player/spoilage.js)
  self: { uses: 1, food: 10, say: ["Tasty", "Mmm, good", "That was tasty", "Just what I needed"] },   // Enter with it in the hand: eaten, 10 food (src/player/body.js)
  baitPriority: 1,
  id: "fruit",
  name: "Fruit",
  icon: "🍎",
  groundName: "Fallen fruit",
  plant: true,                                      // of plant origin: a wildfire burns it lying on the ground (it is not fuel any more)
  cooks: "roastedFruit",                            // clicking a lit fire with it in the hand roasts one (src/player/crafting.js)
  layer: "low",
  movedByHouse: true,
  harvest: { gives: "fruit", time: 0, amount: () => 1, remove: true },
  food: { whole: true, preference: 1 },             // eaten whole
  sprouts: { plant: "fruitTree", ground: "grass", chance: 1 },   // when it rots it may sprout (× the base 20%)
  draw(it) {                      // fruit fallen on the ground (food for deer)
    const p = it.p, scl = cam.zoom * p[2], tall = scl * Math.max(Math.sin(cam.tilt * Math.PI / 180), 0.45);
    ctx.beginPath(); groundEllipse(it.x, it.y, 0.11, 0.08); ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.fill();
    circle(p[0], p[1] - tall * 0.07, scl * 0.08, FRUIT_RIPE);              // fallen fruit is ripe: red
    circle(p[0] - scl * 0.025, p[1] - tall * 0.07 - scl * 0.03, scl * 0.025, "rgba(255,255,255,.45)");
    ctx.strokeStyle = "#5a3a1a"; ctx.lineWidth = Math.max(1, scl * 0.015);
    ctx.beginPath(); ctx.moveTo(p[0], p[1] - tall * 0.07 - scl * 0.07); ctx.lineTo(p[0] + scl * 0.02, p[1] - tall * 0.07 - scl * 0.12); ctx.stroke();
  },
});
