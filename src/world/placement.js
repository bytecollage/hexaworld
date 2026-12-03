const PLACEMENT_RULES = Object.create(null);
const GROVE_PLACEMENT = [], OUTCROP_PLACEMENT = [], TEST_PLACEMENT = [];

function indexPlacement(def) {
  for (const rule of def.place || []) {
    const group = PLACEMENT_RULES[rule.terrain] ||= { primary: [], fallback: [] };
    group[rule.fallback ? "fallback" : "primary"].push({ type: def.id, ...rule });
  }
  if (def.grovePlacement) GROVE_PLACEMENT.push({ type: def.id, ...def.grovePlacement });
  if (def.outcropPlacement) OUTCROP_PLACEMENT.push({ type: def.id, ...def.outcropPlacement });
  if (def.testPlacement?.replace) TEST_PLACEMENT.push({ type: def.id, ...def.testPlacement.replace });
}

function applyPlacement(rules, context) {
  for (const rule of rules) {
    if (!rule.match(context)) continue;
    if (!rule.chance || rule.chance(context)) addObject(context.i, rule.type);
    return;
  }
}

// a tree with `tree.minimum` (adults per land cell): if the world got fewer adults, more are planted, spread along the cells
// its first placement rule accepts (palms: beach sand by the water), in order around the middle of the map
function forcePalms(nowDay) {
  let land = 0; for (let i = 0; i < world.cells.length; i++) if (terrainHas(world.base[i], "land")) land++;
  for (const d of Registry.flora.filter(d => d.tree?.minimum && d.place?.length && activeInBiome(d))) {
    const missing = Math.round(land * d.tree.minimum) - world.trees.filter(o => o.type === d.id && isAdult(o)).length;
    if (missing <= 0) continue;
    const rule = d.place[0], [cx, cy] = toPixel(...world.cells[idx(0, 0)]);
    const spots = world.cells.map((_, i) => i).filter(i => world.base[i] === rule.terrain && world.toWater[i] === 1 && world.outcropAt[i] < 0 && freeCell(i))
      .map(i => { const [x, y] = toPixel(...world.cells[i]); return [Math.atan2(...wrapDelta(y - cy, x - cx)), i]; }).sort((a, b) => a[0] - b[0]);
    for (let k = 0; k < missing && spots.length; k++) {
      const i = spots[Math.floor((k + hash(missing, 340)) * spots.length / missing) % spots.length][1];   // evenly around the coast
      if (!freeCell(i)) continue;
      const o = addObject(i, d.id); if (!o) continue;
      o.life = d.tree.life[0] + hash(o.sem, 66) * (d.tree.life[1] - d.tree.life[0]);
      o.adultSince = nowDay - (GROW_DURATION + MATURE_DAYS + hash(o.sem, 65) * YEAR_DAYS); o.lastDrop = -1;
      o.born = nowDay - (YEAR_DAYS + hash(o.sem, 67) * (o.life - YEAR_DAYS));
      world.trees.push(o);
    }
  }
}
// a tree with `tree.startFruit: [min, max]`: a new world starts with that many of its fruit under each adult (coconuts)
function startFruit(nowDay) {
  for (const o of [...world.trees]) {
    const sf = DEF[o.type].tree?.startFruit; if (!sf || !isAdult(o)) continue;
    const n = sf[0] + Math.floor(hash(o.sem, 330) * (sf[1] - sf[0] + 1));
    for (let k = 0; k < n; k++) {
      const f = addAround(o.i, FRUIT_ON_FALL[o.type] || FRUIT_OF[o.type], { mother: o.sem }, 1);
      if (f) { f.falls = nowDay; world.groundFruits.push(f); }
    }
  }
}
function placeElements() {
  const n = world.cells.length, noise = biome().noise;
  const forest = smoothNoise(...noise.forest), meadow = smoothNoise(...noise.meadow), floral = smoothNoise(...noise.floral);
  world.objects = new Array(n).fill(null);
  world.objSeed = 1;
  placeOutcrops();
  const activeRules = Object.fromEntries(Object.entries(PLACEMENT_RULES).map(([terrain, rules]) => [terrain, {
    primary: rules.primary.filter(rule => activeInBiome(DEF[rule.type])),
    fallback: rules.fallback.filter(rule => activeInBiome(DEF[rule.type])),
  }]));
  for (let i = 0; i < n; i++) {
    if (world.outcropAt[i] >= 0) continue;
    const rules = activeRules[world.base[i]];
    if (!rules) continue;
    const context = { i, forest: forest[i], meadow: meadow[i], floral: floral[i], lake: world.lake[i],
      toWater: world.toWater[i], toLand: world.toLand[i], r: hash(i, 60), r2: hash(i, 67), r3: hash(i, 69) };
    applyPlacement(rules.primary, context);
    if (!objs(i).length) applyPlacement(rules.fallback, context);
  }
  const toForest = distances(isGrove);
  for (const rule of GROVE_PLACEMENT) for (let i = 0; i < n; i++) {
    if (!activeInBiome(DEF[rule.type]) || world.base[i] !== rule.terrain || world.outcropAt[i] >= 0 || !freeCell(i)) continue;
    const probability = rule.byDistance[toForest[i]] ?? rule.elsewhere;
    if (hash(i, 700) < probability / CELL_AREA) addObject(i, rule.type);
  }
  for (const rule of OUTCROP_PLACEMENT) for (const y of world.outcrops) {
    if (!activeInBiome(DEF[rule.type])) continue;
    const own = new Set(y.cells);
    const ring = [...new Set(y.cells.flatMap(c => world.neighbors[c]))]
      .filter(j => !own.has(j) && world.outcropAt[j] < 0 && !isWater(world.base[j]) && freeCell(j))
      .sort((a, b) => hash(a, 95 + y.id) - hash(b, 95 + y.id));
    for (const j of ring.slice(0, rule.count)) addObject(j, rule.type);
  }
  if (world.testMap) {
    for (let i = 0; i < n; i++) for (const o of [...objs(i)]) {
      const rule = DEF[o.type].testPlacement;
      if (rule && (rule.replace || hash(o.sem, 500) > rule.keep)) removeObject(o);
    }
    testTallGrass = null;
    for (const rule of TEST_PLACEMENT) {
      if (!activeInBiome(DEF[rule.type])) continue;
      const spot = world.cells.map((_, i) => i)
        .filter(i => world.base[i] === rule.ground && world.outcropAt[i] < 0 && freeCell(i) &&
          world.toWater[i] >= rule.minWater && world.toWater[i] <= rule.maxWater)
        .sort((a, b) => wrapDistance(a, idx(0, 0)) - wrapDistance(b, idx(0, 0)))[0];
      if (spot !== undefined) addObject(spot, rule.type);
      testTallGrass ??= spot ?? null;
    }
  }
  // trees: half young (they do not grow until the 2nd spring) and half adult and mature
  const nowDay = gameDay();
  world.trees = []; world.springAssigned = 0; world.regrowths = []; world.bushes = []; world.groundFruits = []; world.sprouts = 0;
  world.sowings = []; world.foodPiles = []; world.crops = []; world.scarers = []; world.plots = new Map(); world.pollination = []; world.winterDeaths = undefined; world.fires = []; world.fellings = []; world.wildfire = [];
  world.traps = []; world.cages = []; world.chests = []; world.workbenches = []; world.stations = []; world.scorched = new Map(); resetWeather(); world.fenceAt = new Map(); world.houses = []; world.houseAt = new Map(); if (typeof closeCage === "function") closeCage();
  for (let i = 0; i < n; i++) for (const o of objs(i)) {
    if (TREES.has(o.type)) {
      o.adultSince = hash(o.sem, 64) < 0.5 ? Infinity : nowDay - (GROW_DURATION + MATURE_DAYS + hash(o.sem, 65) * YEAR_DAYS);
      o.lastDrop = -1;
      const v = TREE_LIFE[o.type];
      o.life = v[0] + hash(o.sem, 66) * (v[1] - v[0]);                       // days it will live
      o.born = o.adultSince === Infinity ? nowDay - hash(o.sem, 67) * 15       // young: less than a year old
                                          : nowDay - (YEAR_DAYS + hash(o.sem, 67) * (o.life - YEAR_DAYS));   // adults: from 1 year to almost their lifespan
      world.trees.push(o);
    }
    const d = DEF[o.type];
    if (d.food?.units) o.food = d.food.units;           // plant food units (tall grass 5, flowers 1)
    if (d.berries) { o.fruit = 0; world.bushes.push(o); }   // its berries ripen little by little from the start of spring
    if (d.crop) world.crops.push(o);                     // a wild crop plant, at any stage (src/sim/crops.js)
  }
  if (!world.testMap) { forcePalms(nowDay); startFruit(nowDay); }
  world.seasonKey = 0;                                 // spring of year 1
}
