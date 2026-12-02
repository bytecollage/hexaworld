// Workbench: a rough table over 2 cells. Next to it, with the knife and the hammer, the axe, the shovel, the spear, the
// trap and the cage are made (recipes with station "bench"); every job there wears the knife and the hammer.
defineStructure({
  burns: true,                                     // a spreading fire burns it down (src/sim/wildfire.js)
  pointers: [   // clues in the character's voice (src/player/knowledge.js)
    { on: "carry", carrying: "knife && hammer", lines: ["With a good table I could make better tools", "A knife and a hammer… I need a proper place to work with them", "If I had a workbench, I could make real tools"] },
  ],
  accepts: { burn: { gives: "charcoal", amount: [1, 1] }, useWorkbench: true, dismantle: { time: 3 } },
  recover: { branches: 6, rope: 1 },
  id: "workbench",
  name: "Workbench",
  station: { traits: ["bench"], reach: 1, name: "a workbench", workTools: ["knife", "hammer"], hiddenAway: true },   // work tools: carried, each job wears both once; hiddenAway: its recipes leave the menu away from it
  build: {
    placement: "workbench",
    requires: ["knife", "hammer"],
    text: "A rough table over 2 cells, built where you choose (you can have several). Next to it, carrying the knife and the hammer, you make the axe, the shovel, the spear, the trap and the cage (in their own menus). Every job wears the knife and the hammer. Lasts 2 years; the hammer takes it apart.",
    label: "Workbench",
    cost: { wood: 8, rope: 2 },
    time: 6,
    order: 5,
  },
  hoverable: true,
  draw(it) {                     // a plank top on four round legs, along its 2 cells, with a coiled rope, a stone hammer and a branch on it
    const o = it.o, d = Math.atan2(o.axis?.[1] ?? 0, o.axis?.[0] ?? 1), x = it.x, y = it.y, L = 0.6, Wd = 0.2, H = 0.36, sem = o.sem ?? it.i;
    const [scl] = sizes(it), lw = Math.max(0.8, scl * 0.008);
    shadow(x, y, 0.55);
    const P = (u, v, z) => bodyPoint(x, y, d, u, v, z);
    const line = (a, b, color, width) => { if (!a || !b) return; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.stroke(); };
    const quad = (q, fill, stroke) => {
      if (q.some(p => !p)) return;
      ctx.beginPath(); q.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
      ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
    };
    const legs = [[L * 0.82, Wd * 0.7], [L * 0.82, -Wd * 0.7], [-L * 0.82, Wd * 0.7], [-L * 0.82, -Wd * 0.7]];
    for (const [u, v] of legs) { line(P(u, v, 0), P(u, v, H), "#5a3a1c", Math.max(2, scl * 0.05)); line(P(u, v, 0), P(u, v, H), "rgba(170,120,70,.45)", Math.max(0.7, scl * 0.013)); }
    line(P(L * 0.82, 0, H * 0.35), P(-L * 0.82, 0, H * 0.35), "#5e3d1e", Math.max(1.6, scl * 0.035));   // a stretcher between the legs
    const T = 0.04;                                 // the top: 3 planks along it, with their front edge
    if (sideSeen(d, 0, 1)) quad([P(-L, Wd, H), P(L, Wd, H), P(L, Wd, H + T), P(-L, Wd, H + T)], "#6e4828", "rgba(40,24,10,.7)");
    if (sideSeen(d, 0, -1)) quad([P(L, -Wd, H), P(-L, -Wd, H), P(-L, -Wd, H + T), P(L, -Wd, H + T)], "#6e4828", "rgba(40,24,10,.7)");
    for (const nu of [1, -1]) if (sideSeen(d, nu, 0)) quad([P(nu * L, -Wd, H), P(nu * L, Wd, H), P(nu * L, Wd, H + T), P(nu * L, -Wd, H + T)], "#5e3d1e", "rgba(40,24,10,.7)");
    for (let k = 0; k < 3; k++) {
      const v0 = -Wd + 2 * Wd * k / 3 + 0.006, v1 = -Wd + 2 * Wd * (k + 1) / 3 - 0.006;
      quad([P(L, v0, H + T), P(L, v1, H + T), P(-L, v1, H + T), P(-L, v0, H + T)], ["#a0703f", "#946636", "#a8794a"][(k + sem) % 3], "rgba(60,36,16,.7)");
    }
    const z = H + T + 0.004;                        // on the top: a coiled rope, a stone hammer and a branch
    const ring = (u0, v0, r, k) => {                 // a flat ring of rope lying on the planks
      const pts = []; for (let a = 0; a <= 24; a++) pts.push(P(u0 + Math.cos(a / 24 * TAU) * r, v0 + Math.sin(a / 24 * TAU) * r * 0.9, z + k * 0.012));
      if (pts.some(p => !p)) return;
      ctx.beginPath(); pts.forEach((p, m) => m ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
      ctx.strokeStyle = "#8a6a3a"; ctx.lineWidth = Math.max(2.2, scl * 0.03); ctx.stroke();
      ctx.strokeStyle = "#c9a66b"; ctx.lineWidth = Math.max(1.2, scl * 0.017); ctx.stroke();
    };
    ring(-L * 0.62, Wd * 0.05, 0.1, 0); ring(-L * 0.62, Wd * 0.05, 0.065, 1);
    line(P(-L * 0.62 + 0.1, Wd * 0.1, z), P(-L * 0.3, Wd * 0.55, z), "#c9a66b", Math.max(1.2, scl * 0.017));   // its loose end
    const h0 = P(-L * 0.12, -Wd * 0.45, z + 0.012), h1 = P(L * 0.22, Wd * 0.2, z + 0.012);   // the hammer: a wooden handle…
    line(h0, h1, "#5e3d1e", Math.max(2.4, scl * 0.034)); line(h0, h1, "#9a6a38", Math.max(1.3, scl * 0.018));
    const head = P(L * 0.24, Wd * 0.22, z + 0.035);   // …and a rounded stone head lashed across its end
    if (head) {
      ctx.beginPath(); ctx.ellipse(head[0], head[1], Math.max(3, scl * 0.06), Math.max(2.2, scl * 0.042), -0.5, 0, TAU);
      ctx.fillStyle = "#8f8b84"; ctx.fill(); ctx.strokeStyle = "#4f4c47"; ctx.lineWidth = lw; ctx.stroke();
      circle(head[0] - scl * 0.018, head[1] - scl * 0.014, Math.max(0.9, scl * 0.016), "rgba(220,216,208,.6)");
      line([head[0] - scl * 0.012, head[1] + scl * 0.03], [head[0] + scl * 0.02, head[1] - scl * 0.03], "#c9a66b", Math.max(1.1, scl * 0.015));
    }
    const b0 = P(L * 0.38, Wd * 0.6, z + 0.01), b1 = P(L * 0.95, -Wd * 0.35, z + 0.01), bm = P(L * 0.66, Wd * 0.13, z + 0.01);   // a branch with a twig
    line(b0, b1, "#5a3a1c", Math.max(2.2, scl * 0.03)); line(b0, b1, "#8a5e36", Math.max(1.1, scl * 0.014));
    line(bm, P(L * 0.78, Wd * 0.75, z + 0.01), "#6b4a2a", Math.max(1.2, scl * 0.016));
    const leaf = P(L * 0.8, Wd * 0.82, z + 0.012); if (leaf) circle(leaf[0], leaf[1], Math.max(1.4, scl * 0.02), "#5f9a4a");
    wearCracks(it, o);
  },
});
