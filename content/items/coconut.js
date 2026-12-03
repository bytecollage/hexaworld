// Coconut: falls from palms whole; rots after 10 days (twice the fruit: usable longer) and may sprout on sand then. Cracked open with stones in the hand (later the
// hammer; Ctrl+click on it) the character drinks its water and keeps an open coconut: food, and the material of the jar.
// The first crack teaches how (the crackedCoconut knowledge: the hammer and the jar).
const OPEN_COCONUT = { take: 1, gives: "openCoconut", amount: 1, time: 1.5, learns: "crackedCoconut", quench: 20, doc: "cracks one open and drinks its water",
  say: ["This water tastes good", "Fresh water, at last", "That was refreshing", "Sweet coconut water… delicious"] };
defineItem({
  self: { refuse: ["I need to crack it open first", "I cannot eat it whole: a stone would crack it"] },   // Enter: not like this
  pointers: [   // clues in the character's voice (src/player/knowledge.js)
    { on: "near", reach: 3, once: true, wait: 90, leadsTo: "crackedCoconut", lines: ["Coconuts under that palm… I wonder what is inside", "Those coconuts on the sand… they could be worth picking up", "A coconut over there. I could take it and crack it open"] },
    { on: "get", carrying: "stones", leadsTo: "crackedCoconut", lines: ["I have stones: I can crack this one open now", "With a stone I could open it right away"] },
    { on: "get", leadsTo: "crackedCoconut", lines: ["Looks like this has some water inside", "I can hear water inside this", "Maybe I can open this… with a stone?"] },
  ],
  id: "coconut",
  rot: 10,                                          // days on the ground before it rots (and may sprout); fruit: 5
  name: "Coconuts",
  groundName: "Coconuts",
  plant: true,                                      // of plant origin: a wildfire burns it lying on the ground (it is not fuel any more)
  noFire: ["It would only burn: better crack it open", "Not on the fire: I should crack it open"],   // clicking a fire with it in the hand
  layer: "low",
  movedByHouse: true,
  harvest: { gives: "coconut", time: 0.5, amount: () => 1, remove: true },
  sprouts: { plant: "palm", ground: "sand", chance: 0.8 },
  accepts: { combine: { stones: OPEN_COCONUT, hammer: OPEN_COCONUT } },
  draw(it) {                       // coconut fallen at the foot of the palm
    const p = it.p, scl = cam.zoom * p[2], tall = scl * Math.max(Math.sin(cam.tilt * Math.PI / 180), 0.45);
    ctx.beginPath(); groundEllipse(it.x, it.y, 0.12, 0.09); ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.fill();
    circle(p[0], p[1] - tall * 0.08, scl * 0.09, "#6b4423");
    circle(p[0] - scl * 0.03, p[1] - tall * 0.08 - scl * 0.03, scl * 0.03, "rgba(255,255,255,.25)");
  },
});
