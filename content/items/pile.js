// Pile: something left on the ground (dropped, fallen out of a broken container, left by a fire…), drawn with its inventory
// icon; gathering it gives the whole stack back.
defineItem({
  id: "pile",
  name: "Pile",
  groundName: "Things on the ground",
  layer: "low",
  harvest: { time: 0, stack: o => o.stack },
  draw(it) {                 // the same icon as in the inventory, lying on the ground (no shadow)
    const p = it.p, scl = cam.zoom * p[2], tall = scl * Math.max(Math.sin(cam.tilt * Math.PI / 180), 0.45);
    const rotten = isRotten(it.o.stack);            // rotten food: dull and dark, until it decays (src/player/spoilage.js)
    if (rotten) { ctx.save(); ctx.filter = "grayscale(0.7) brightness(0.55) sepia(0.4)"; }
    drawItemIcon(it.o.stack?.type, p[0], p[1] - tall * 0.12, Math.max(12, scl * 0.36));
    if (rotten) ctx.restore();
  },

});
