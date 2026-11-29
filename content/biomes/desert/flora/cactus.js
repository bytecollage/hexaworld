// Cacti offer forage and collectable sap.
defineFlora({
  id: "cactus", name: "Cactus", biomes: ["desert"], movedByHouse: true,
  doc: { summary: "A dune plant that yields sap for making resin at a fire." },
  place: [{ terrain: "dune", order: 20, match: c => c.r2 < 0.16 / CELL_AREA }],
  food: { units: 4, preference: 3 },
  harvest: {
    gives: "cactusSap", time: 1.5,
    ready: o => o.food > 0, amount: o => o.food,
    take(o) { o.food = 0; o.regrowAt = gameDay() + REGROW_DAYS; world.regrowths.push({ o, at: o.regrowAt }); },
  },
  draw(it) {
    const [width, height] = sizes(it);
    const { p } = it;
    ctx.strokeStyle = "#43774b";
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(1, width * 0.075);
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    ctx.lineTo(p[0], p[1] - height * 0.56);
    for (const side of [-1, 1]) {
      ctx.moveTo(p[0], p[1] - height * 0.24);
      ctx.quadraticCurveTo(p[0] + side * width * 0.16, p[1] - height * 0.25,
        p[0] + side * width * 0.16, p[1] - height * 0.42);
    }
    ctx.stroke();
  },
});
