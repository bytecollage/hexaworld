// Scarecrow: a cross of branch poles with a straw head, an old hat and a tattered shirt, built anywhere in one cell. Crows do
// not land within 4 reference cells of it (`scares`, content/fauna/crow.js); they do not get used to it, so it never needs
// moving. It lasts 3 years, like a fence post. Learned when crows have eaten from the garden.
defineStructure({
  burns: true,                                     // a spreading fire burns it down (src/sim/wildfire.js)
  accepts: { dismantle: { time: 1 } },
  recover: { branches: 2, rope: 1 },
  scares: { birds: 4 },                             // reference cells around it where crows do not land
  id: "scarecrow",
  name: "Scarecrow",
  build: {
    placement: "chest",
    requires: "crowsRaid",                          // after crows ate from the garden
    text: "A scarecrow of branches, straw and rope, in the cell you choose: crows do not land within 4 reference cells of it (about 10 cells), and they never get used to it. It lasts 3 years. With the hammer, take it apart.",
    label: "Scarecrow",
    cost: { wood: 3, grass: 4, rope: 1 },
    time: 3,
    order: 5,
  },
  draw(it) {                     // facing the camera: a pole with a crossbar for arms, a shirt hanging from it, a straw head and a hat
    const x = it.x, y = it.y, [scl] = sizes(it), lw = Math.max(1.4, scl * 0.04), sway = windBend(it) * scl * 0.02;
    shadow(x, y, 0.2);
    const base = it.p, top = projectUp(x, y, 0.9), arm = projectUp(x, y, 0.62), hem = projectUp(x, y, 0.32), head = projectUp(x, y, 0.8);
    if (!top || !arm || !hem || !head) return;
    const line = (a, b, color, width) => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke(); };
    ctx.lineCap = "round";
    line(base, top, "#6b4626", lw);                                       // the pole
    const lA = [arm[0] - scl * 0.3, arm[1] + sway], rA = [arm[0] + scl * 0.3, arm[1] - sway];
    line(lA, rA, "#7a5230", lw);                                          // the arms
    const W = scl * 0.24, H = hem[1] - arm[1], shirt = [[-W, 0], [W, 0], [W * 0.7, H], [W * 0.25, H * 0.88], [-W * 0.15, H * 1.04], [-W * 0.65, H * 0.9]];
    ctx.beginPath(); shirt.forEach(([u, v], k) => k ? ctx.lineTo(arm[0] + u, arm[1] + v + sway * u / W) : ctx.moveTo(arm[0] + u, arm[1] + v + sway * u / W)); ctx.closePath();   // a tattered shirt, its hem in rags
    ctx.fillStyle = ["#8a3a2a", "#3a5a8a", "#6a7a3a"][Math.floor(hash(it.i, 331) * 3)]; ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = Math.max(0.6, scl * 0.008); ctx.stroke();
    for (const a of [lA, rA]) for (let k = -1; k <= 1; k++) line(a, [a[0] + k * scl * 0.02, a[1] + scl * 0.05], "#d8b85a", Math.max(0.8, scl * 0.012));   // straw at the hands
    circle(head[0], head[1], scl * 0.085, "#d8b85a"); circle(head[0] - scl * 0.03, head[1] - scl * 0.01, scl * 0.012, "#3a2a14"); circle(head[0] + scl * 0.03, head[1] - scl * 0.01, scl * 0.012, "#3a2a14");   // straw head, button eyes
    ctx.beginPath(); ctx.ellipse(head[0], head[1] - scl * 0.07, scl * 0.13, scl * 0.03, 0, 0, TAU); ctx.fillStyle = "#5a4024"; ctx.fill();   // the hat's brim
    ctx.beginPath(); ctx.ellipse(head[0], head[1] - scl * 0.11, scl * 0.065, scl * 0.05, 0, 0, TAU); ctx.fill();
    wearCracks(it, it.o);
  },
});
