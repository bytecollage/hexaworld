// Workbench: a rough table over 2 cells. Next to it, with the knife and the hammer, the axe, the pickaxe, the shovel, the
// spear and the trap are made (recipes with station "workbench"); every job there wears the knife and the hammer.
defineStructure({
  accepts: { useWorkbench: true, dismantle: { time: 3 } },
  recover: { branches: 6, rope: 1 },
  id: "workbench",
  name: "Workbench",
  station: "workbench",
  workTools: ["knife", "hammer"],                   // carried to work at it; each job wears both once
  build: {
    placement: "workbench",
    requires: ["knife", "hammer"],
    text: "A rough table over 2 cells, built where you choose (you can have several). Next to it, carrying the knife and the hammer, you make the axe, the pickaxe, the shovel, the spear and the trap: click it to open its menu. Every job wears the knife and the hammer. Lasts 2 years; the hammer takes it apart.",
    label: "Workbench",
    cost: { wood: 8, rope: 2 },
    time: 6,
    order: 5,
  },
  hoverable: true,
  draw(it) {                     // a plank top on four round legs, along its 2 cells, with a stump and a few chips on it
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
    const s = P(-L * 0.55, 0, H + T);               // a stump used as a block, at one end
    if (s) { const top = P(-L * 0.55, 0, H + T + 0.1); if (top) { line(s, top, "#6b4a2a", Math.max(4, scl * 0.11)); circle(top[0], top[1], Math.max(2, scl * 0.055), "#c9a066"); } }
    for (let k = 0; k < 4; k++) {                   // wood chips
      const c = P(L * (0.1 + 0.15 * k) - 0.05, (hash(sem, 350 + k) - 0.5) * Wd * 1.4, H + T + 0.005);
      if (c) circle(c[0], c[1], Math.max(0.8, scl * 0.012), "#e3c48f");
    }
    wearCracks(it, o);
  },
});
