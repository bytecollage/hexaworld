// Drying rack: two crossed pairs of branch poles holding a crossbar, built at the workbench in one cell. It opens like a chest
// (6 slots of 20) but only takes what dries (`dries`: grain heads, meat): hung there it dries over time, not while it rains
// (src/player/drying.js). What hangs from it shows on the bar. Learned from having cut grain heads; the hammer takes it apart
// when it is empty.
defineStructure({
  burns: true,                                     // a spreading fire burns it down (src/sim/wildfire.js)
  accepts: { burn: { gives: "charcoal", amount: [1, 1] }, openChest: true, dismantle: { time: 2 } },
  recover: { branches: 3, rope: 1 },
  storage: { slots: 6, cap: 20, dries: true, say: ["The rack is ready: what I hang here will dry", "A drying rack: now to hang something on it"] },
  id: "dryingRack",
  name: "Drying rack",
  build: {
    placement: "chest",
    group: "crafts",
    requires: "cutGrain",                           // having cut grain heads (the workbench is its station)
    station: "bench",                               // built next to a workbench, carrying the knife and the hammer (each wears)
    text: "A rack of branch poles built next to a workbench, in the cell you choose: it stays there. Click it to open its 6 slots and hang grain heads or meat on it: they dry over time (not while it rains). Dry grain heads are threshed with stones or the hammer; dried meat keeps 40 days. With the hammer, take it apart when it is empty.",
    label: "Drying rack",
    cost: { wood: 4, rope: 2 },
    time: 4,
    order: 4,
  },
  hoverable: true,                                  // lit up under the mouse, like the chest
  draw(it) {                     // two A-frames of branch poles tied at the top, a crossbar between them and bundles hanging from it
    const d = hash(it.i, 330) * TAU, x = it.x, y = it.y, L = 0.34, H = 0.62, S = 0.16;
    const [scl] = sizes(it), lw = Math.max(1.2, scl * 0.035);
    shadow(x, y, 0.28);
    const P = (u, v, z) => bodyPoint(x, y, d, u, v, z);
    const line = (a, b, color, width) => { if (!a || !b) return; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke(); };
    ctx.lineCap = "round";
    for (const u of [-L, L]) {                      // each end: two poles leaning together, crossed at the top
      line(P(u, -S, 0), P(u, S * 0.25, H + 0.05), "#5a3a1c", lw);
      line(P(u, S, 0), P(u, -S * 0.25, H + 0.05), "#6b4626", lw);
      const k = P(u, 0, H); if (k) circle(k[0], k[1], Math.max(1.2, scl * 0.022), "#c9a66b");   // the rope tying them
    }
    const a = P(-L * 1.12, 0, H), b = P(L * 1.12, 0, H);
    line(a, b, "#7a5230", lw * 1.1); line(a, b, "rgba(190,140,90,.45)", Math.max(0.6, lw * 0.3));
    const items = (it.o.storage || []).filter(Boolean);
    items.slice(0, 6).forEach((r, k) => {           // what hangs: a bundle per slot, colored by what it is
      const u = -L * 0.8 + (L * 1.6) * (k + 0.5) / 6, top = P(u, 0, H), bot = P(u, 0, H - 0.2 - 0.04 * hash(it.i, 340 + k));
      if (!top || !bot) return;
      const grain = r.type === "grainHeads" || r.type === "dryGrainHeads", meat = r.type === "meat" || r.type === "driedMeat";
      const color = r.type === "grainHeads" ? "#c9b552" : r.type === "dryGrainHeads" ? "#d8ac4a" : r.type === "meat" ? "#b8433a" : r.type === "driedMeat" ? "#7a3a26" : "#8a7a5a";
      line(top, bot, "#c9a66b", Math.max(0.6, scl * 0.008));
      if (grain) for (let g = -1; g <= 1; g++) line(top, [bot[0] + g * scl * 0.025, bot[1]], color, Math.max(1.2, scl * 0.025));
      else if (meat) line([top[0], top[1] + (bot[1] - top[1]) * 0.25], bot, color, Math.max(2, scl * 0.05));
      else circle(bot[0], bot[1], Math.max(1.5, scl * 0.03), color);
    });
    wearCracks(it, it.o);
  },
});
