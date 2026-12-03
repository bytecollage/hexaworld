const REGROW_DAYS = 2;                             // eaten or cut plants regrow after 2 days
const DEPLETIONS_TO_DIE = Math.round(0.4 * YEAR_DAYS);   // a tall grass tuft depleted 21 times in the same year dies (overgrazing)
// prob. per year: an adult pine sows next to it (autumn); a grass tuft spreads (spring); it dries (winter)
const ROT_DAYS = 5, SPROUT_PROB = 0.2;          // fruit on the ground rots after 5 days; 20% sprouts into a new plant
const WINTER_ROT = 0.25;                         // in winter the cold keeps it: it rots 4 times slower
// ---- Tree life cycle: they die in the winter in which they reach their age; they fall and stay down for 5 days,
//      with their fruits (fruit, coconuts or pine cones) beside them
const FALLEN_DAYS = 5, FALL_DURATION = 0.003;       // days lying down; how long it takes to fall (a bit over 1 s at ×1)
const MATURE_DAYS = 0.35 * YEAR_DAYS;              // drops fruit from about a third of a year after becoming adult
const GROW_PER_SPRING = 0.3;                   // from the 2nd spring on, 30% of the young trees grow each spring
// being born and growing are not instant: each process lasts a full game day and is drawn little by little
const GROW_DURATION = 1;                          // days
const progress = fromCell => Math.min(1, Math.max(0, (gameDay() - fromCell) / GROW_DURATION));
const lerp = (a, b, t) => a + (b - a) * t;
const growth = o => o.adultSince === Infinity ? 0 : progress(o.adultSince);   // 0 young … 1 adult
const birth = o => o.bornAt === undefined ? 1 : progress(o.bornAt);              // 0 just sprouted … 1 young
const SEEDLING_PART = 0.5;                        // the first half of that day it is drawn as a seedling (two leaves)
const regrow = o => o.regrowAt === undefined ? 1 : progress(o.regrowAt - GROW_DURATION);   // grass/flowers: the last day
const isAdult = o => growth(o) >= 1;
const fall = o => o.fellAt === undefined ? 0 : Math.min(1, (gameDay() - o.fellAt) / FALL_DURATION);
function fell(o) {                              // the tree dies: it falls and leaves its fruits beside it
  const nowDay = gameDay();
  o.fellAt = nowDay;
  const adult = isAdult(o);
  const c = DEF[o.type].tree.fallCount || { young: 0, adult: 1 };      // young palms and pines leave none
  const n = adult ? c.adult + (hash(o.sem, 320) < 0.5) : c.young;
  for (let k = 0; k < n; k++) {
    const f = addAround(o.i, FRUIT_ON_FALL[o.type], { mother: o.sem });   // beside the trunk
    if (f) { f.falls = nowDay; world.groundFruits.push(f); }
  }
}           // it is adult (wood 10, fruit…) when it finishes growing
function assignGrowth() {                    // when spring starts (except the first one): choose which young trees grow and when
  const year = gameYear();
  if (seasonIndex() !== 0 || year < 1 || world.springAssigned >= year) return;
  world.springAssigned = year;
  const start = year * YEAR_DAYS;
  const saplings = world.trees.filter(o => !o.removed && o.fellAt === undefined && o.adultSince === Infinity)
    .sort((a, b) => hash(a.sem, 240 + year) - hash(b.sem, 240 + year));
  for (const o of saplings.slice(0, Math.round(saplings.length * GROW_PER_SPRING)))
    o.adultSince = start + hash(o.sem, 250 + year) * (SEASON_DAYS - GROW_DURATION);   // starts growing at its moment and finishes within the spring
}
// ---- Bushes (the `berries` trait): each berry of the year ripens at its own moment, those of spring over its first days
// and those of summer over the first days of summer (fewer without bees nearby); in autumn they drop off one by one, the
// last ones at the start of winter. o.fruit is what it has now: animals eat it one by one, the character takes it all,
// and a bush planted late only gets the berries still to come. Times in seasons from the start of the year.
const BERRY_TIMES = { spring: [0, 0.6], summer: [1, 1.6], lost: [2, 3.15] };
function updateBerries() {
  const nowDay = gameDay(), year = gameYear(), yearStart = year * YEAR_DAYS, T = (nowDay - yearStart) / SEASON_DAYS;
  const at = (o, salt, [from, to]) => from + hash(o.sem, salt) * (to - from);
  for (const o of world.bushes) {
    if (o.removed) continue;
    const b = DEF[o.type].berries, since = o.cropAt === undefined ? -Infinity : (o.cropAt - yearStart) / SEASON_DAYS;
    const grows = pollinated(o.i) ? b.perSeason : b.withoutBees;
    let hanging = 0;
    [BERRY_TIMES.spring, BERRY_TIMES.summer].forEach((times, half) => {
      for (let k = 0; k < grows; k++) {
        const salt = 700 + year * 40 + half * 10 + k, ripe = at(o, salt, times), lost = at(o, salt + 20, BERRY_TIMES.lost);
        if (ripe > since && ripe <= T) o.fruit = (o.fruit || 0) + 1;     // a berry ripened since the last look
        if (ripe <= T && lost > T) hanging++;
      }
    });
    o.fruit = Math.min(o.fruit || 0, hanging);         // autumn: they drop off
    o.cropAt = nowDay;
  }
}
// ---- Trees with a `crop`: the fruit still on them falls through the winter one by one, as real fruit on the ground
function dropWinterFruit(o) {
  const nowDay = gameDay(), yearStart = gameYear() * YEAR_DAYS, T = (nowDay - yearStart) / SEASON_DAYS;
  const before = o.cropSeen === undefined ? T : Math.max(0, (o.cropSeen - yearStart) / SEASON_DAYS);
  o.cropSeen = nowDay;
  if (T < 3 || o.fellAt !== undefined) return;
  const crop = DEF[o.type].tree.crop, fell = crop(o, before).fruits.length - crop(o, T).fruits.length;
  for (let k = 0; k < fell; k++) {
    const f = addAround(o.i, FRUIT_OF[o.type], { mother: o.sem });   // at its foot, rotting like any fallen fruit
    if (f) { f.falls = nowDay; world.groundFruits.push(f); }
  }
}
// ---- Rotting: days a fallen fruit has been rotting between two moments, winter days counting WINTER_ROT
function rotDays(from, to) {
  let winter = 0;
  for (let y = Math.floor(from / YEAR_DAYS); y * YEAR_DAYS <= to; y++) {
    const start = y * YEAR_DAYS + 3 * SEASON_DAYS;
    winter += Math.max(0, Math.min(to, start + SEASON_DAYS) - Math.max(from, start));
  }
  return to - from - winter * (1 - WINTER_ROT);
}
// ---- Plants with `restsInWinter` (grass and flowers) do not grow in winter: a growth (regrowing after being eaten or cut,
// being born, being planted) that would happen in it waits for spring, and then they grow back over its first days
const SPRING_GROWTH = 0.3 * SEASON_DAYS;           // days of spring over which the waiting ones grow (its first 4)
const seasonOfDay = d => Math.floor((((d % YEAR_DAYS) + YEAR_DAYS) % YEAR_DAYS) / SEASON_DAYS);
function regrowLater(o, day) {                      // it will have grown by `day` (it grows during the day before)
  if (DEF[o.type]?.restsInWinter && (seasonOfDay(day - GROW_DURATION) === 3 || seasonOfDay(day) === 3))
    day = (Math.floor((day - GROW_DURATION) / YEAR_DAYS) + 1) * YEAR_DAYS + GROW_DURATION + hash(o.sem, 640) * SPRING_GROWTH;
  o.regrowAt = day;
  world.regrowths.push({ o, at: day });
}
// ---- Shade: a fallen fruit, coconut or pine cone does not sprout where more than SHADE_TREES trees stand within
// SHADE_RINGS cells (the tree it fell from is usually one): young trees need light, so woods stop growing denser on
// their own and spread mostly at their edges
const SHADE_RINGS = 3, SHADE_TREES = 2;
function shaded(i) {
  let trees = 0, layer = [i];
  const seen = new Set(layer);
  for (let r = 0; r <= SHADE_RINGS; r++) {
    const next = [];
    for (const c of layer) {
      for (const o of objs(c)) if (TREES.has(o.type) && o.fellAt === undefined && ++trees > SHADE_TREES) return true;
      if (r < SHADE_RINGS) for (const j of world.neighbors[c]) if (j !== undefined && !seen.has(j)) { seen.add(j); next.push(j); }
    }
    layer = next;
  }
  return false;
}
// what each tree would give when cut down (it cannot be cut yet)
function updateTrees() {                      // growth, bushes, rotten fruit and fruit drop in summer
  assignGrowth();
  const nowDay = gameDay(), year = gameYear(), summerStart = year * YEAR_DAYS + SEASON_DAYS;
  updateBerries();
  updateCrops();                                       // crop plants grow, and the ripe ones nobody harvests go to seed (crops.js)
  for (const o of world.trees) if (!o.removed && DEF[o.type].tree.crop) dropWinterFruit(o);
  const seasonKey = year * 4 + seasonIndex();
  if (world.seasonKey !== seasonKey) {
    world.seasonKey = seasonKey;
    const seasonIdx = seasonIndex();
    if (seasonIdx <= 1) updatePollination();                                       // bees near the bushes: their berries this season
    if (seasonIdx === 2) for (const o of world.trees)                                // autumn: some adult pines sow next to them
      if (DEF[o.type].tree.sows && o.fellAt === undefined && isAdult(o) && hash(o.sem, 600 + year) < DEF[o.type].tree.sows)
        world.sowings.push({ o, at: year * YEAR_DAYS + 2 * SEASON_DAYS + hash(o.sem, 601 + year) * (SEASON_DAYS - 0.5) });
    if (seasonIdx === 3) for (const l of world.objects) if (l) for (const o of [...l])   // winter: some grass tufts dry up
      if (hash(o.sem, 620 + year) < (DEF[o.type]?.driesInWinter || 0)) removeObject(o);   // and some flowers
    const seeder = Registry.flora.find(d => d.springSeeds);
    if (seasonIdx === 0 && seeder) for (let i = 0; i < world.objects.length; i++)        // spring: tall grass sprouts in empty meadows
      if (!objs(i).length && terrainHas(world.base[i], "fertile") && terrainHas(terrain(i), "fertile") && world.outcropAt[i] < 0 && hash(i, 630 + year) < seeder.springSeeds / CELL_AREA)
        world.sowings.push({ o: { type: seeder.id, i, sem: i }, at: year * YEAR_DAYS + hash(i, 631 + year) * (SEASON_DAYS - 0.5), here: true });
    if (seasonIdx === 0) for (const l of world.objects) if (l) for (const o of l)       // spring: some grass tufts spread
      if (DEF[o.type]?.spreads && hash(o.sem, 610 + year) < DEF[o.type].spreads)
        world.sowings.push({ o, at: year * YEAR_DAYS + hash(o.sem, 611 + year) * (SEASON_DAYS - 0.5) });
  }
  world.sowings = world.sowings.filter(sb => {      // the sown pines and the new grass tufts are born
    if (nowDay < sb.at) return true;
    const o = sb.o;
    if (o.removed) return false;
    const tree = !!DEF[o.type]?.tree;                     // a sowing tree (pine) or a spreading plant (tall grass)
    const j = sb.here ? o.i : [...world.neighbors[o.i]].sort(() => rnd() - 0.5).find(j => j !== undefined && terrainHas(terrain(j), "fertile") && world.outcropAt[j] < 0 &&
      objs(j).length < MAX_PER_CELL && (tree || !isGrove(j)));
    if (j === undefined) return false;
    if (tree) {
      const v = TREE_LIFE[o.type], n = addObject(j, o.type, { adultSince: Infinity, lastDrop: -1, bornAt: nowDay, born: nowDay, life: v[0] + rnd() * (v[1] - v[0]) });
      if (n) world.trees.push(n);
    } else {
      const n = addObject(j, o.type, { food: 0 });
      if (n) regrowLater(n, nowDay + GROW_DURATION);
    }
    return false;
  });
  // old trees: when winter starts, those reaching their age before it ends die (each at its moment)
  if (seasonIndex() === 3 && (world.winterDeaths ?? -1) < year) {
    world.winterDeaths = year;
    const start = year * YEAR_DAYS + 3 * SEASON_DAYS, end = start + SEASON_DAYS;
    for (const o of world.trees) if (!o.removed && o.fellAt === undefined && o.life && end - o.born >= o.life)
      o.diesAt = Math.max(nowDay, start + hash(o.sem, 330 + year) * (SEASON_DAYS - 0.2));
  }
  for (const o of world.trees) {
    if (o.removed) continue;
    if (o.fellAt === undefined && o.diesAt !== undefined && nowDay >= o.diesAt) fell(o);
    else if (o.fellAt !== undefined && nowDay - o.fellAt >= FALLEN_DAYS) removeObject(o);   // the trunk disappears
  }
  if (world.trees.some(o => o.removed)) world.trees = world.trees.filter(o => !o.removed);
  // fruit and coconuts on the ground: they rot after 5 days (slower in winter: rotDays); 20% sprout into a young plant if it fits in the cell and the
  // spot is not in the shade of other trees (see shaded)
  world.groundFruits = world.groundFruits.filter(f => {
    if (f.removed) return false;
    if (rotDays(f.falls, nowDay) < (DEF[f.type].rot ?? ROT_DAYS)) return true;   // its own rot time (coconuts 10 days)
    removeObject(f);
    const sp = DEF[f.type].sprouts, plant = sp?.plant;     // fruit → fruit tree, pine cone → pine, coconut → palm (on sand)
    const ground = sp && terrain(f.i) === sp.ground;
    if (sp?.crop) {                                         // seeds: a crop plant, chosen now (crops.js)
      if (sowsOn(f.i) && hash(f.sem, 400) < SPROUT_PROB * sp.chance && objs(f.i).length < MAX_PER_CELL) { const n = newCrop(f.i, "wild", hash(f.sem, 401)); if (n) { n.ox = f.ox; n.oy = f.oy; } }
      return false;
    }
    if (plant && DEF[plant] && hash(f.sem, 400) < SPROUT_PROB * sp.chance && ground && objs(f.i).length < MAX_PER_CELL && !(TREES.has(plant) && shaded(f.i))) {   // coconuts: 16%
      const v = TREE_LIFE[plant];
      const n = addObject(f.i, plant, { adultSince: Infinity, lastDrop: -1, bornAt: nowDay, born: nowDay,
                                            life: v[0] + hash(f.sem, 66) * (v[1] - v[0]) });
      if (n) { n.ox = f.ox; n.oy = f.oy; world.trees.push(n); world.sprouts++; }
    }
    return false;
  });
  if (seasonIndex() !== 1) return;
  for (const o of world.trees) {
    if (o.removed || o.fellAt !== undefined || !FRUIT_OF[o.type] || o.lastDrop >= year) continue;
    if (nowDay - o.adultSince - GROW_DURATION < MATURE_DAYS) continue;               // young, or adult only recently
    if (nowDay < summerStart + hash(o.sem, 200 + year) * (SEASON_DAYS - 0.5)) continue; // each tree has its moment
    o.lastDrop = year;
    const rule = DEF[o.type].pollinated;
    const [chance, below, above] = (pollinated(o.i) ? rule?.full : rule?.reduced) ?? [1, 0, 0];
    const howManyF = hash(o.sem, 220 + year) < chance ? below : above;
    for (let k = 0; k < howManyF; k++) {
      const f = addAround(o.i, FRUIT_OF[o.type], { mother: o.sem });                   // at the foot of the tree, in a cell beside it
      if (f) { f.falls = nowDay; world.groundFruits.push(f); }
    }
  }
}
