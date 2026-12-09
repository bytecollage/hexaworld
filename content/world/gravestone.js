// Gravestone: marks where the character last died (src/player/crafting.js, killPlayer): only one on the map, it moves to
// each new death. A click on it, with anything in the hand, makes the character say a `remark` (src/player/verbs.js).
defineFeature({
  id: "gravestone",
  name: "Gravestone",
  remark: ["This place gives me the chills", "Looks like someone died around here", "Someone rests here… I'd rather not stay",
           "A grave. It feels oddly familiar", "Rest in peace, whoever you were"],
  draw(it) {                       // a grey slab with a pointed top, facing the camera, with its side showing, cracks, RIP and grass at its foot
    const x = it.x, y = it.y, [scl] = sizes(it), lw = Math.max(1, scl * 0.03);
    shadow(x, y, 0.32);
    const base = it.p, top = projectUp(x, y, 0.84);
    if (!top) return;
    const H = base[1] - top[1], W = scl * 0.26, D = scl * 0.07;        // half width, side depth
    const at = (u, v) => [base[0] + u * W, base[1] - v * H];
    const front = [at(-1, 0), at(-1, 0.72), at(-0.55, 0.95), at(0.05, 1), at(1, 0.74), at(1, 0)];
    const path = pts => { ctx.beginPath(); pts.forEach(([px, py], k) => k ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.closePath(); };
    path([at(-1, 0), at(-1, 0.72), at(-0.55, 0.95), [at(-0.55, 0.95)[0] - D, at(-0.55, 0.95)[1] + D * 0.4], [at(-1, 0.72)[0] - D, at(-1, 0.72)[1] + D * 0.4], [at(-1, 0)[0] - D, at(-1, 0)[1]]]);
    ctx.fillStyle = "#6f716d"; ctx.fill(); ctx.strokeStyle = "#2b2b2a"; ctx.lineWidth = lw; ctx.stroke();   // the side
    path(front);
    const g = ctx.createLinearGradient(0, top[1], 0, base[1]);
    g.addColorStop(0, "#c9cbc6"); g.addColorStop(1, "#9c9f99");
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = "#2b2b2a"; ctx.lineWidth = lw * 1.3; ctx.stroke();      // the face
    ctx.strokeStyle = "rgba(40,40,38,.7)"; ctx.lineWidth = Math.max(0.6, lw * 0.6); ctx.beginPath();          // cracks
    const crack = pts => pts.forEach(([u, v], k) => { const [px, py] = at(u, v); k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
    crack([[0.86, 0.8], [0.74, 0.68], [0.84, 0.56], [0.72, 0.44]]); crack([[0.2, 0.22], [0.32, 0.12], [0.24, 0.02]]);
    ctx.stroke();
    const [tx, ty] = at(0, 0.6);                                                                                // RIP
    ctx.fillStyle = "#4a4b48"; ctx.font = `bold ${Math.max(5, W * 0.62)}px Georgia, serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("RIP", tx, ty); ctx.textAlign = "start"; ctx.textBaseline = "alphabetic";
    ctx.strokeStyle = "rgba(70,72,68,.55)"; ctx.lineWidth = Math.max(0.6, lw * 0.8); ctx.beginPath();          // two worn lines under it
    for (const v of [0.4, 0.3]) { const [a0, a1] = at(-0.6, v), [b0, b1] = at(0.6, v); ctx.moveTo(a0, a1); ctx.lineTo(b0, b1); }
    ctx.stroke();
    ctx.strokeStyle = "#2f4a22"; ctx.lineWidth = Math.max(0.8, lw * 0.8); ctx.beginPath();                     // grass at its foot
    for (let k = 0; k < 9; k++) { const u = -1.25 + k * 0.31, [gx, gy] = at(u, 0), h = scl * (0.06 + hash(it.i + k, 617) * 0.07); ctx.moveTo(gx, gy + scl * 0.02); ctx.lineTo(gx + (hash(it.i + k, 618) - 0.5) * scl * 0.06, gy - h); }
    ctx.stroke();
  },
});
