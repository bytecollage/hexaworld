// Fruit tree: scattered on grassland; drops fruit in summer (more with bees nearby).
defineFlora({
  place: [
    { order: 40, terrain: "grass", match: c => c.r > 1 - 0.015 / CELL_AREA },
  ],
  id: "fruitTree",
  pollinated: { full: [0.5, 1, 2], reduced: [0.4, 1, 0] },
  name: "Fruit tree",
  chart: "Fruit trees",
  strip: { gives: "branches", amount: 2, adultAmount: 3, time: 2, rest: 1 },   // knife: branches cut without felling it (again after a day)
  accepts: { burn: { gives: "charcoal", amount: [2, 5] }, chop: { time: [3, 5], material: "branches", wood: [5, 10], fruit: "fruit", amount: [5, 10] } },
  hosts: ["beehive"],
  tree: {
    sway: 0.03,                          // how much it bends with the wind (the grass bends far more)
    life: [8 * YEAR_DAYS, 14 * YEAR_DAYS],          // 8-14 years
    fruit: "fruit",                                 // dropped in summer
    fallFruit: "fruit", fallCount: { young: 1, adult: 2 },   // left when it dies (adults: 2-3)
    knock: { max: 4, chance: 0.7 },                 // stones thrown at it knock down its ripe fruit, one at a time (4 a year)
    crop: (o, T) => fruitTreeCrop(o, T),            // the flowers and fruit it shows now, or at moment T of the year (below); the fruit that falls in winter lands on the ground
  },
  sapling: { icon: "🌳", name: "Fruit tree sapling", fuel: 0.06 },
  draw(it) {                     // round crown with fruits; the adult is twice as tall as the character
    const [scl0, tall0] = sizes(it), { p } = it, g = growth(it.o), b = Math.max(0.08, birth(it.o));
    const scl = scl0 * lerp(0.95, 1.5, g) * b, tall = tall0 * lerp(0.95, 2, g) * b;
    shadow(it.x, it.y, 0.45 * lerp(1, 1.5, g) * b);
    ctx.fillStyle = "#74512f"; ctx.fillRect(p[0] - scl * 0.07, p[1] - tall * 0.6, scl * 0.14, tall * 0.6);
    const cy = p[1] - tall * 0.78;
    circle(p[0] - scl * 0.2, cy + scl * 0.05, scl * 0.32, "#3f8a3a");
    circle(p[0] + scl * 0.2, cy + scl * 0.05, scl * 0.32, "#3f8a3a");
    circle(p[0], cy - scl * 0.15, scl * 0.36, "#4a9a42");
    const crop = fruitTreeCrop(it.o);                // its flowers and its yellow and red fruit at this moment of the year
    const at = k => [p[0] + Math.cos(k * 2.4 + it.i) * scl * 0.3, cy + Math.sin(k * 2.4 + it.i) * scl * 0.22 - scl * 0.05];
    for (const k of crop.flowers) { const [x, y] = at(k * 0.73); circle(x, y, scl * 0.035, BLOSSOM); }
    for (const f of crop.fruits) { const [x, y] = at(f.k); circle(x, y, scl * 0.055, f.ripe ? FRUIT_RIPE : FRUIT_UNRIPE); }
  },
});
// What a fruit tree shows through the year, each flower and each fruit at its own moment (so they come and go little by
// little), counted in seasons from the start of the year (0 spring … 3 winter):
//   - flowers open during the first days of spring (0-0.3) and fade at the end of it (0.5-0.75), white and all alike;
//     young trees, and adults not yet mature enough to bear fruit, have flowers too, but no fruit;
//   - each fruit sets yellow (unripe) at the end of spring (0.5-0.75), turns red (ripe) around the change to summer
//     (0.8-1.2), stays through summer and autumn, and falls little by little through the winter (3-3.9), landing as fruit
//     on the ground (dropWinterFruit, src/sim/flora.js), food for the animals while nothing grows;
//   - stones knock fruit down (`knock`): fewer fruits shown, the first ones go first; its own summer drop does not empty it.
const FRUIT_TREE_FLOWERS = 11, FRUIT_TREE_FRUITS = 8;
function fruitTreeCrop(o, T = seasonIndex() + (gameDay() % SEASON_DAYS) / SEASON_DAYS) {   // T: moment of the year (default now)
  const crop = { flowers: [], fruits: [] };
  if (o.fellAt !== undefined || birth(o) < 1) return crop;           // fallen, or just sprouting
  const h = (k, salt, from, to) => from + hash(o.sem, salt + k) * (to - from);
  for (let k = 0; k < FRUIT_TREE_FLOWERS; k++) if (T >= h(k, 500, 0, 0.3) && T < h(k, 520, 0.5, 0.75)) crop.flowers.push(k);
  if (!isAdult(o) || gameDay() - o.adultSince - GROW_DURATION < MATURE_DAYS) return crop;   // flowers but no fruit
  const knocked = o.knocked?.year === gameYear() ? Math.round(FRUIT_TREE_FRUITS * o.knocked.n / DEF[o.type].tree.knock.max) : 0;
  for (let k = knocked; k < FRUIT_TREE_FRUITS; k++) {
    if (T < h(k, 540, 0.5, 0.75) || T >= h(k, 560, 3, 3.9)) continue;   // not set yet, or fallen in winter
    crop.fruits.push({ k, ripe: T >= h(k, 580, 0.8, 1.2) });
  }
  return crop;
}
