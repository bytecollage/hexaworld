// Succulent leaves provide forage and fiber.
defineFlora({
  id: "agave", name: "Agave", biomes: ["desert"], movedByHouse: true,
  doc: { summary: "A dune plant that provides forage and fiber." },
  place: [{ terrain: "dune", order: 10, match: c => c.r < (c.toWater <= 4 ? 1.2 : 0.45) / CELL_AREA }],
  food: { units: 5, preference: 4 },
  harvest: {
    gives: "agaveFiber", time: 1.5,
    ready: o => o.food > 0, amount: o => o.food,
    take(o) { o.food = 0; o.regrowAt = gameDay() + REGROW_DAYS; world.regrowths.push({ o, at: o.regrowAt }); },
  },
  draw(it) {
    const [width, height] = sizes(it);
    const { p } = it;
    const growth = it.o.food ? 1 : regrow(it.o);
    ctx.lineWidth = Math.max(1, width * 0.045);
    for (let k = -3; k <= 3; k++) {
      ctx.strokeStyle = k % 2 ? "#649573" : "#3d705c";
      ctx.beginPath();
      ctx.moveTo(p[0], p[1]);
      ctx.quadraticCurveTo(p[0] + k * width * 0.05, p[1] - height * 0.2 * growth,
        p[0] + k * width * 0.13 * growth, p[1] - height * (0.42 - Math.abs(k) * 0.08) * growth);
      ctx.stroke();
    }
  },
});
