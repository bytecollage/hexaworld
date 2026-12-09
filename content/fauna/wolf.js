// Wolves: they do not live in the map. Every 3 full moons, from the 3rd one of the game, a pack (3-5) comes at dusk and leave
// at dawn (src/sim/wolves.js). They hunt the character in the open, raid its pens, cages, tame animals and meat, then wild
// prey; fire keeps them away; fence posts give way to them. Two hits of the spear or arrows kill one: after the
// first it is wounded (down for a moment, then limping), and only a wounded one can be caught with the lasso.
defineFauna({
  id: "wolf",
  name: { one: "Wolf", many: "Wolves" },
  tags: ["huntable", "lassoable"],
  toughness: 2,                                     // hits of the spear, an arrow or the axe to kill it; the first wounds it
  lassoWounded: true,                               // the lasso only holds it once it is wounded (src/player/lasso.js)
  fitsCage: true,                                   // led on the lasso, a click on a cage puts it in (src/sim/dogs.js)
  tames: { becomes: "dog", cage: 10, byHand: true },   // in a cage (+10 a day), or tied and fed by hand: tame, it is a dog (src/player/taming.js)
  live: { icon: "🐺", name: "Wolf", diet: ["meat", "roastedMeat", "driedMeat"], needs: { thirst: 1, hunger: 1, dies: 6 } },   // in a cage
  meat: 2,
  hide: 1, bones: 2,                                // also given when its meat is cut
  zone: landZone, step: 3, speed: 2.4, walk: 1.0, wait: [2, 5],
  life: { min: 8 * YEAR_DAYS, max: 12 * YEAR_DAYS },
  immigrates: false,
  doc: { summary: "Comes in packs every 3 full moons, from the 3rd; hunts the character in the open, raids pens, cages and meat, flees fire and the dawn." },
  bigCarcass: true,
  leavesCarcass: true,
  update: (a, dt) => updateWolf(a, dt),
  draw(it) { small(it, { torso: "#8b8e92", dark: "#45484c", head: "#9da0a4", len: 0.23, tall: 0.17, legs: 0.15,
    tail: (x, y, s, scl, tall) => {                // a bushy grey tail, darker at the tip
      for (let k = 0; k < 4; k++) circle(x - s * scl * 0.055 * k, y + tall * 0.03 * k, scl * (0.05 - k * 0.005), k === 3 ? "#3a3c40" : "#7a7d81");
    },
    face: (hx, hy, s, scl) => { ctx.fillStyle = "#9da0a4"; ctx.beginPath();
      ctx.moveTo(hx, hy - scl * 0.035); ctx.lineTo(hx + s * scl * 0.12, hy + scl * 0.015); ctx.lineTo(hx, hy + scl * 0.04); ctx.closePath(); ctx.fill();
      circle(hx + s * scl * 0.12, hy + scl * 0.015, scl * 0.015, "#1f1e1c");
      ctx.fillStyle = "#45484c"; ctx.beginPath(); ctx.moveTo(hx - s * scl * 0.045, hy - scl * 0.03); ctx.lineTo(hx - s * scl * 0.02, hy - scl * 0.11);
      ctx.lineTo(hx + s * scl * 0.012, hy - scl * 0.03); ctx.closePath(); ctx.fill(); } }); },
});
