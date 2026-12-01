// Frogs: Lives in lakes and on their shore; still at night.
defineFauna({
  id: "frog",
  tags: ["catchable"],
  name: { one: "Frog", many: "Frogs" },
  zone: i => world.lake[i] === 1 || (world.lakeShore[i] === 1 && !blocked(i)),   // lake and 1 cell of shore
  step: 0.8, speed: 3, wait: [8, 30],
  life: { min: 1.5 * YEAR_DAYS, max: 2.5 * YEAR_DAYS },
  alert: 1.2,
  breed: { seasons: [0], pct: 0.8, litter: [3, 6], cap: 1.6, rain: 1 },   // and with every rain (a full round); rain brings frogs back to the lakes
  spawn: {                                          // only in lakes, near their shore
    phase: 40,
    run(ctx) {
      const shore = ctx.of(i => world.lake[i] && world.toLand[i] <= 2);
      for (let k = 0; k < Math.round(shore.length / (5 * CELL_AREA)); k++) ctx.add("frog", shore[Math.floor(rnd() * shore.length)]);
    },
  },
  nightRest: "lake",                                // goes back into the lake and stays still at night
  grab: { amount: [1, 1], meat: () => 1 },                          // caught by hand: alive, or as meat with the knife in the hand
  live: { icon: "🐸", name: "Live frog", diet: ["flowers", "berries"], needs: { thirst: 1, hunger: 1.5, dies: 6 } },
  draw(it) {                       // green body with eyes; hops when moving
    const [scl, tall] = sizes(it), a = it.a;
    const jump = a.moving ? Math.abs(Math.sin(a.phase * 10)) * tall * 0.25 : 0;
    const x = it.p[0], y = it.p[1] - jump;
    if (jump) { ctx.beginPath(); groundEllipse(it.x, it.y, 0.12, 0.1); ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(x, y - scl * 0.06, scl * 0.13, scl * 0.09, 0, 0, TAU); ctx.fillStyle = "#4caf50"; ctx.fill();
    ctx.strokeStyle = "#1e5e22"; ctx.lineWidth = 1; ctx.stroke();
    for (const s of [-1, 1]) { circle(x + s * scl * 0.07, y - scl * 0.14, scl * 0.04, "#7ed47f"); circle(x + s * scl * 0.07, y - scl * 0.14, scl * 0.018, "#111"); }
  },
});
