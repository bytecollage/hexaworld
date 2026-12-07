// Trough: a hollowed log on two short legs, in one cell. Placed inside a closed fence it makes a pen (src/player/pen.js):
// animals released there stay inside, graze what grows there and, when there is nothing else, eat the food left in its
// 6 slots (what each one eats in a cage) and drink from its jars. Learned from the cage and the fence.
defineStructure({
  burns: true,                                     // a spreading fire burns it down (src/sim/wildfire.js)
  accepts: { burn: { gives: "charcoal", amount: [1, 1] }, openChest: true, dismantle: { time: 2 } },
  recover: { branches: 3, rope: 1 },
  storage: { slots: 6, trough: true, say: ["The trough is ready: inside a closed fence it makes a pen", "A trough: now to fence it in"] },
  id: "trough",
  name: "Trough",
  build: {
    placement: "chest",
    requires: "cage && fence",                      // keeping animals in a cage, and fencing land
    text: "A hollowed log for food and water, in the cell you choose. Inside a closed fence (posts and gates all around, up to 400 cells) it makes a pen: animals led there with the lasso or released there stay inside, graze what grows there and eat from its 6 slots (food) and drink from its jars when there is nothing else. Rabbits and small mammals slip through a plain fence: weave it. With the hammer, take it apart when it is empty.",
    label: "Trough",
    cost: { wood: 4, rope: 1 },
    time: 4,
    order: 6,
  },
  hoverable: true,                                  // lit up under the mouse, like the chest
  draw(it) {                     // a log split lengthwise and hollowed, on two crossed-stick legs; food or water shows inside
    const d = hash(it.i, 330) * TAU, x = it.x, y = it.y, L = 0.34, W = 0.11, H = 0.16;
    const [scl] = sizes(it), lw = Math.max(1, scl * 0.03);
    shadow(x, y, 0.3);
    const P = (u, v, z) => bodyPoint(x, y, d, u, v, z);
    const line = (a, b, color, width) => { if (!a || !b) return; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke(); };
    ctx.lineCap = "round";
    for (const u of [-L * 0.7, L * 0.7]) { line(P(u, -W, 0), P(u, W * 0.4, H), "#5a3a1c", lw); line(P(u, W, 0), P(u, -W * 0.4, H), "#6b4626", lw); }
    const rim = [], N = 10;
    for (let k = 0; k <= N; k++) { const u = -L + 2 * L * k / N; rim.push(P(u, -W, H + 0.06)); }
    for (let k = N; k >= 0; k--) { const u = -L + 2 * L * k / N; rim.push(P(u, W, H + 0.06)); }
    if (rim.some(p => !p)) return;
    const belly = [];
    for (let k = 0; k <= N; k++) { const u = -L + 2 * L * k / N; belly.push(P(u, 0, H - 0.03)); }
    ctx.beginPath(); rim.slice(0, N + 1).forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); belly.slice().reverse().forEach(p => p && ctx.lineTo(p[0], p[1]));
    ctx.closePath(); ctx.fillStyle = "#7a5230"; ctx.fill();
    ctx.beginPath(); rim.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
    const st = (it.o.storage || []).filter(Boolean), water = st.some(r => isVessel(r.type) && r.water > 0), food = st.some(r => !isVessel(r.type));
    ctx.fillStyle = water && !food ? "#4f86b8" : food ? "#8a9a3a" : "#3a2412"; ctx.fill();
    ctx.strokeStyle = "#5a3a1c"; ctx.lineWidth = Math.max(1, scl * 0.02); ctx.stroke();
    wearCracks(it, it.o);
  },
});
