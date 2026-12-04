// Tall grass: 5 units of plant food per tuft; regrows, spreads in spring and dies if overgrazed. From the middle of summer
// to the end of autumn an uncut tuft has gone to seed (golden heads bending on top, each tuft from its own day): cut with
// the knife then, it also gives 1-2 grain heads (milestone 1: drying rack → threshing → grain).
const SEED_HEADS_FROM = 1.5, SEED_HEADS_TO = 3;     // in seasons from the start of the year: the middle of summer … the end of autumn
const seedHeadsOn = o => {
  const y = (gameDay() % YEAR_DAYS) / SEASON_DAYS;
  return o.food > 0 && y >= SEED_HEADS_FROM + 0.3 * hash(o.i, 710) && y < SEED_HEADS_TO && !(gameDay() - (o.pecked ?? -Infinity) < SEASON_DAYS);   // crows peck them off
};
defineFlora({
  restsInWinter: true,                              // it does not grow in winter: it waits for spring
  testPlacement: { replace: { ground: "grass", minWater: 4, maxWater: 6 } },
  place: [
    { order: 60, terrain: "grass", match: c => c.meadow > 0.6 && c.r2 < 0.7 * (c.meadow > 0.7 ? 2.3 : 1) / CELL_AREA },
  ],
  id: "tallGrass",
  name: "Tall grass",
  chart: "Tall grass tufts",
  plantable: true,
  movedByHouse: true,
  sapling: { icon: "🌱", name: "Tall grass sapling", fuel: 0.03 },
  harvest: { gives: "grass", time: 1.5,
              knife: { more: 2, faster: 0.5,             // with the knife in the hand: double the grass, in half the time
                       also: { gives: "grainHeads", amount: [1, 2], when: o => seedHeadsOn(o) } },   // gone to seed: grain heads too
              ready: o => o.food > 0, amount: o => o.food, take: o => { o.food = 0; regrowLater(o, gameDay() + REGROW_DAYS); } },   // cut; it regrows (in winter, in spring)
  pointers: [   // clues in the character's voice (src/player/knowledge.js), until threshing is learned
    { on: "near", reach: 3, wait: 30, when: seedHeadsOn, leadsTo: "threshing", lines: ["These heads are full of little seeds…", "The grass has gone to seed",
      "Those golden heads… there must be grain in them", "If I cut those heads with a knife…", "Little seeds… could I eat them?"] },
  ],
  food: { units: 5, preference: 4, overgrazing: true },   // dies if eaten down to 0 eight times in a year
  driesInWinter: 0.05,                              // share of tufts that dry up each winter
  spreads: 0.06,                                    // share of tufts that sprout in a neighboring meadow cell each spring
  springSeeds: 0.01,                                // share of empty meadow cells where it sprouts each spring
  draw(it) {                      // tuft of tall grass swaying in the wind
    const [scl, tall] = sizes(it), { p } = it, t = performance.now() / 1000;
    const grows = it.o.food === 0 ? regrow(it.o) : 1;   // on the last day before regrowing, the leaves grow back
    if (grows < 1) {                         // trimmed: straw-colored patch with short stems
      ctx.save(); ctx.globalAlpha *= 1 - grows * 0.8;
      ctx.beginPath(); groundEllipse(it.x, it.y, 0.3, 0.24); ctx.fillStyle = "rgba(196,178,96,.55)"; ctx.fill();
      ctx.lineCap = "round"; ctx.lineWidth = Math.max(1, scl * 0.03);
      for (let k = 0; k < 16; k++) {
        const a = hash(it.i, 100 + k) * TAU, d = Math.sqrt(hash(it.i, 120 + k)) * 0.25;
        const q = project(it.x + Math.cos(a) * d, it.y + Math.sin(a) * d * 0.8);
        if (!q) continue;
        const h = tall * (0.06 + 0.06 * hash(it.i, 140 + k));
        ctx.strokeStyle = ["#a49a52", "#bdb06a", "#8f8a48", "#7fa046"][k % 4];
        ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0] + (hash(it.i, 160 + k) - 0.5) * scl * 0.03, q[1] - h); ctx.stroke();
      }
      ctx.restore();
      if (grows <= 0) return;
    }
    const wind = windBend(it) * scl * 0.13 + Math.sin(t * 2.2 + it.x * 0.7) * scl * 0.012;   // bent by the wind, with a slight flutter
    ctx.lineCap = "round";
    const heads = grows >= 1 && seedHeadsOn(it.o);
    for (let k = 0; k < 9; k++) {
      const bx = p[0] + (k - 4) * scl * 0.06, h = tall * (0.42 + 0.2 * hash(it.i, 90 + k)) * grows, inc = ((k - 4) * scl * 0.025 + wind) * grows;
      ctx.strokeStyle = ["#7fae45", "#93bd52", "#6c9c3b", "#a8c75e"][k % 4]; ctx.lineWidth = Math.max(1, scl * 0.035);
      ctx.beginPath(); ctx.moveTo(bx, p[1]); ctx.quadraticCurveTo(bx + inc * 0.3, p[1] - h * 0.6, bx + inc, p[1] - h); ctx.stroke();
      if (heads && k % 2 === 0) {                     // gone to seed: a golden head bending from the tip, with the wind
        const tx = bx + inc, ty = p[1] - h, lean = (inc >= 0 ? 1 : -1) * scl * 0.035;
        ctx.strokeStyle = "#b8963e"; ctx.lineWidth = Math.max(0.8, scl * 0.02);
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + lean, ty - tall * 0.04, tx + lean * 1.8, ty + tall * 0.03); ctx.stroke();
        for (let g = 0; g < 4; g++) {
          const u = (g + 1) / 4, gx = tx + lean * 1.8 * u, gy = ty - tall * 0.04 * Math.sin(Math.PI * u) + tall * 0.03 * u * u;
          ctx.beginPath(); ctx.ellipse(gx, gy, Math.max(1, scl * 0.022), Math.max(0.7, scl * 0.013), Math.atan2(tall * 0.03, lean * 1.8) + 0.6, 0, TAU);
          ctx.fillStyle = ["#e0bd57", "#d4a843", "#e8c96a", "#c99a35"][(g + k) % 4]; ctx.fill();
        }
      }
    }
  },
});
