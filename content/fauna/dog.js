// Dog: a wolf tamed (in a cage, or tied to a post and fed by hand) becomes a dog (src/player/taming.js, `tames.becomes`).
// It never lives wild: one follows the character (a click with an empty hand: follow / stay), the rest guard where they
// were told to stay. Guarding, it keeps crows, rabbits and small mammals off; near the character it barks when a predator
// comes; following, it chases and holds an animal the character missed. It eats meat or dishes once a day, from the hand
// or a trough nearby; 4 days without food and it goes back to the wild (src/sim/dogs.js).
defineFauna({
  id: "dog",
  name: { one: "Dog", many: "Dogs" },
  tags: [],
  tames: { icon: "🐕" },                            // always tame: its badge is earned when a wolf becomes one
  live: { icon: "🐕", name: "Dog", diet: ["meat", "roastedMeat", "driedMeat"], needs: { thirst: 1, hunger: 1, dies: 6 } },   // in a cage
  meat: 2,
  hide: 1, bones: 2,                                // also given when its meat is cut
  zone: landZone, step: 2, speed: 2.4, walk: 1.0, wait: [2, 6],
  life: { min: 10 * YEAR_DAYS, max: 14 * YEAR_DAYS },
  immigrates: false,
  doc: { summary: "A tamed wolf: follows or guards, keeps small raiders off, barks at predators, helps to hunt." },
  bigCarcass: true,
  leavesCarcass: true,
  update: (a, dt) => updateDog(a, dt),
  draw(it) { small(it, { torso: "#b89a72", dark: "#6e5536", head: "#c4a77f", len: 0.21, tall: 0.16, legs: 0.14,
    tail: (x, y, s, scl, tall) => {                // a curled tail
      for (let k = 0; k < 3; k++) circle(x - s * scl * 0.05 * k, y - tall * 0.04 * k, scl * (0.04 - k * 0.006), "#a88a62");
    },
    face: (hx, hy, s, scl) => { ctx.fillStyle = "#c4a77f"; ctx.beginPath();
      ctx.moveTo(hx, hy - scl * 0.03); ctx.lineTo(hx + s * scl * 0.1, hy + scl * 0.015); ctx.lineTo(hx, hy + scl * 0.04); ctx.closePath(); ctx.fill();
      circle(hx + s * scl * 0.1, hy + scl * 0.015, scl * 0.014, "#1f1e1c");
      ctx.fillStyle = "#6e5536"; ctx.beginPath(); ctx.moveTo(hx - s * scl * 0.04, hy - scl * 0.02); ctx.lineTo(hx - s * scl * 0.05, hy - scl * 0.08);
      ctx.lineTo(hx + s * scl * 0.005, hy - scl * 0.025); ctx.closePath(); ctx.fill();   // floppy ear
      ctx.strokeStyle = "#c0392b"; ctx.lineWidth = Math.max(1.2, scl * 0.02); ctx.beginPath(); ctx.arc(hx - s * scl * 0.035, hy + scl * 0.02, scl * 0.035, 0.4, 2.8); ctx.stroke(); } }); },   // the collar
});
