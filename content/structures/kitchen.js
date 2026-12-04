// Kitchen: a hearth of mud on a wooden frame over 2 cells, built where you choose. Clicking it opens its slots like a chest:
// 4 ingredient slots (one unit each) and 2 fuel slots (wood or charcoal, up to 10). Cook makes one dish from the kinds of
// ingredients put in (src/player/kitchen.js; the dishes are content/dishes/*.js). While it cooks it is a lit fire for the
// fire recipes. Learned from the workbench, cooking on a fire and the jar; the hammer takes it apart when it is empty.
defineStructure({
  accepts: { openChest: true, dismantle: { time: 3 } },
  recover: { branches: 3, mud: 5 },
  storage: { slots: 6, kitchen: true, say: ["The kitchen is ready: now to cook something", "A proper hearth at last"] },
  station: { traits: ["fire"], reach: 2, name: "a lit fire", lit: true },   // while it cooks (burnsUntil): resin, tanned hide…
  id: "kitchen",
  name: "Kitchen",
  build: {
    placement: "workbench",
    requires: "workbench && cooking && jar",
    text: "A hearth of mud on a wooden frame over 2 cells, built where you choose. Click it to open its slots: put up to 4 ingredients (one of each: meat, vegetables, fruit, grain, flour, a coconut, flowers, a jar of water) and wood or charcoal for the fire, then press Cook. The dish depends on the kinds of ingredients, feeds twice what they give raw, and is ready in a few seconds, in the kitchen, even if you walk away. Each Cook burns 2 wood or 1 charcoal. Lasts 3 years; the hammer takes it apart when it is empty.",
    label: "Kitchen",
    cost: { wood: 6, mud: 10 },
    time: 8,
    order: 6,
  },
  hoverable: true,
  draw(it) {                     // a long mud hearth on a wooden frame, a fire mouth in front (glowing while it cooks), a clay pot on top and smoke
    const o = it.o, d = Math.atan2(o.axis?.[1] ?? 0, o.axis?.[0] ?? 1), x = it.x, y = it.y, L = 0.6, Wd = 0.24, H = 0.34;
    const [scl] = sizes(it), lw = Math.max(0.8, scl * 0.01), lit = !!o.cooking, t = performance.now() / 1000;
    shadow(x, y, 0.6);
    const P = (u, v, z) => bodyPoint(x, y, d, u, v, z);
    const quad = (q, fill, stroke) => {
      if (q.some(p => !p)) return;
      ctx.beginPath(); q.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
      ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
    };
    const sides = [[[L, -Wd], [L, Wd], 1, 0], [[-L, Wd], [-L, -Wd], -1, 0], [[-L, Wd], [L, Wd], 0, 1], [[L, -Wd], [-L, -Wd], 0, -1]];
    for (const [a, b, nu, nw] of sides) {          // the mud walls that face the camera, with a dark wooden base
      if (!sideSeen(d, nu, nw)) continue;
      quad([P(a[0], a[1], 0), P(b[0], b[1], 0), P(b[0], b[1], H), P(a[0], a[1], H)], nw ? "#9a6a44" : "#87593a", "rgba(60,36,20,.6)");
      quad([P(a[0], a[1], 0), P(b[0], b[1], 0), P(b[0], b[1], 0.05), P(a[0], a[1], 0.05)], "#5a3a1c");
      if (nw) {                                    // the fire mouth on the long side
        const m = [P(-0.1, a[1], 0.05), P(0.1, a[1], 0.05), P(0.1, a[1], 0.17), P(0, a[1], 0.21), P(-0.1, a[1], 0.17)];
        if (m.every(Boolean)) {
          ctx.beginPath(); m.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
          ctx.fillStyle = lit ? `rgba(255,${150 + 40 * Math.sin(t * 9)},60,.95)` : "#2a1a10"; ctx.fill();
        }
      }
    }
    quad([P(L, -Wd, H), P(L, Wd, H), P(-L, Wd, H), P(-L, -Wd, H)], "#b07a50", "rgba(60,36,20,.6)");   // the top
    const pot = P(-0.25, 0, H + 0.08); if (!pot) return;
    ctx.beginPath(); ctx.ellipse(pot[0], pot[1], scl * 0.1, scl * 0.075, 0, 0, TAU); ctx.fillStyle = "#7a4a2a"; ctx.fill();   // a clay pot
    ctx.beginPath(); ctx.ellipse(pot[0], pot[1] - scl * 0.05, scl * 0.08, scl * 0.025, 0, 0, TAU); ctx.fillStyle = "#3a2414"; ctx.fill();
    if (lit) for (let k = 0; k < 3; k++) {          // steam rising while it cooks
      const ph = (t * 0.6 + k / 3) % 1, sx = pot[0] + Math.sin(t * 1.5 + k * 2) * scl * 0.04, sy = pot[1] - scl * (0.06 + 0.4 * ph);
      ctx.beginPath(); ctx.arc(sx, sy, scl * (0.03 + 0.05 * ph), 0, TAU); ctx.fillStyle = `rgba(240,240,240,${0.45 * (1 - ph)})`; ctx.fill();
    }
    wearCracks(it, o);
  },
});
