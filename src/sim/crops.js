// =====================================================================================
//  CROPS (milestone 1): flora with a `crop` trait (carrot, beet, pumpkin, bean, onion, eggplant, wheat). Seeds are one
//  generic item: the plant a seed becomes is chosen when it sprouts, at random among the crops of the biome, weighted by
//  `crop.weight`. A crop plant counts its growth in days (`o.grown`, since `o.growAt`) and grows only in its
//  `crop.seasons`, at the pace of how it was sown (`o.how`): "wild" (born by itself), "field" (sown by the character on
//  free grassland: slower, it gives less), "plot" (in a garden plot, src/player/garden.js: full pace, but only while the
//  plot is watered). Until it has grown RECOGNIZE of its days it is drawn as an unknown sprout;
//  the first time the character sees one grown enough it says what it is and earns its badge. When ripe it is harvested
//  (crop.amount, plus seeds); a ripe one nobody harvests goes to seed after SEED_DAYS: it is gone and drops seeds
//  around, which may sprout later (the wild crops keep themselves).
// =====================================================================================
const RECOGNIZE = 0.35, SEED_DAYS = 8;               // share of its growth when it is recognized; days ripe before it goes to seed
const CROP_PACE = { wild: 1, field: 0.6, plot: 1 };   // growth per day by how it was sown (field: free grassland, only the rain; plot: while watered)
const PLOT_WET_DAYS = 1;                              // a watered garden plot stays wet this long (the rain wets them all)
const sowsOn = i => terrainHas(terrain(i), "fertile") || terrainHas(terrain(i), "tilled");   // where seeds sprout: grassland or a garden plot
const howOn = i => terrainHas(terrain(i), "tilled") ? "plot" : null;   // a seed sprouting in a garden plot grows as the plot's
const plotWet = (i, now = gameDay()) => !!rainAt(now) || (world.plots?.get(i)?.wetUntil ?? -Infinity) > now;
const SAY_SOW = { seeds: ["I sowed some seeds: I wonder what will grow", "Seeds in the ground… let's see what comes up", "Sown. Something will sprout here"] };
const cropDef = o => DEF[o?.type]?.crop ?? null;
const cropShare = o => Math.min(1, (o.grown || 0) / cropDef(o).grows);
const cropRipe = o => !!cropDef(o) && cropShare(o) >= 1;
const cropKnown = o => cropShare(o) >= RECOGNIZE;     // grown enough to tell what it is
const cropList = () => world.crops ??= world.objects.flatMap(l => (l || []).filter(o => cropDef(o)));   // a game saved before crops: from the map
const WILD_CROPS = 0.0013;                            // wild crop plants when a world is made: chance per reference cell of meadow, × the crop's weight
const wildCropAt = (c, salt, weight) => c.meadow > 0.45 && hash(c.i, salt) < WILD_CROPS * weight / CELL_AREA;   // a crop's `place` rule
function pickCrop(r) {                                // a crop of this biome, at random by weight (r in 0..1)
  const all = Registry.flora.filter(d => d.crop && activeInBiome(d)), total = all.reduce((s, d) => s + d.crop.weight, 0);
  let x = r * total;
  for (const d of all) { x -= d.crop.weight; if (x < 0) return d.id; }
  return all[all.length - 1]?.id ?? null;
}
function newCrop(i, how, r) {                         // a seed sprouts in cell i: the crop is chosen now (in a garden plot it grows as the plot's)
  const type = pickCrop(r); if (!type) return null;
  const o = addObject(i, type, { grown: 0, growAt: gameDay(), how: howOn(i) ?? how });
  return o;
}
function cropAmount(o) {                              // what a ripe one gives: wild ones and fields less
  const [a, b] = cropDef(o).amount, n = a + Math.floor(hash(o.sem, 750) * (b - a + 1));
  return o.how === "wild" ? Math.max(1, a - 1) : o.how === "field" ? Math.max(1, n - 1) : n;
}
const cropSeeds = o => o.how === "wild" ? 1 : Math.floor(hash(o.sem, 751) * 3);   // seeds besides: a wild one 1, otherwise 0-2
// ---- slow systems (updateTrees, and simulate): growth, and the ripe ones nobody harvests go to seed
function updateCrops() {
  const now = gameDay(), s = seasonOfDay(now);
  world.crops = cropList().filter(o => {
    if (o.removed) return false;
    const c = cropDef(o);
    if (o.grown === undefined) { o.grown = hash(o.sem, 752) * c.grows; o.how = "wild"; o.growAt = now; }   // placed when the world was made: at any stage
    const dt = Math.max(0, now - (o.growAt ?? now)); o.growAt = now;
    if (!cropRipe(o) && c.seasons.includes(s) && (o.how !== "plot" || plotWet(o.i, now))) o.grown += dt * (CROP_PACE[o.how] ?? 1) * (o.how === "plot" && plotFertile(o.i, now) ? PLOT_FERTILE_PACE : 1);   // manure (products.js)
    if (!cropRipe(o)) return true;
    o.ripeAt ??= now;
    if (now - o.ripeAt < SEED_DAYS) return true;
    removeObject(o);                                  // gone to seed: a few seeds fall around it
    for (let k = 1 + Math.floor(hash(o.sem, 753) * 2); k > 0; k--) {
      const f = addAround(o.i, "seeds", {}, 1);
      if (f) { f.falls = now; world.groundFruits.push(f); }
    }
    return false;
  });
}
// ---- animals eat crops (`food: { crop: true }` and the plant in their diet, src/sim/food.js): a sprout is gone at the first
//      bite, a grown one after `crop.bites` (default 1; a pumpkin 3). A species with `raids` eating one in a garden plot
//      teaches that experience (rabbits and small mammals: gardenRaided, the woven fence; crows: crowsRaid, the scarecrow)
function cropBitten(o, a) {
  o.bites = (o.bites || 0) + 1;
  if (cropKnown(o) && o.bites < (cropDef(o).bites || 1)) return;
  removeObject(o);
  const k = a && SPECIES[a.type]?.raids;
  if (k && o.how === "plot" && player.i >= 0 && !world.testMap && !known.has(k)) learn(k);
}
// ---- the character recognizes the crops it comes near (slow systems): "A carrot!" and its badge
function watchCrops() {
  if (world.testMap || player.dead || player.i < 0) return;
  for (const i of cellsAround(player.i, cellsFor(2))) for (const o of objs(i)) {
    if (!cropDef(o) || known.has(o.type) || !cropKnown(o)) continue;
    learn(o.type);
    notifyHint(cropDef(o).found);
  }
}
// ---- drawing helpers for crop plants (content/flora/*Plant.js)
function cropSprout(it, share) {                     // not recognized yet: two or three small leaves on a stem
  const p = it.p, [scl, tall] = sizes(it), h = tall * (0.05 + 0.12 * share / RECOGNIZE);
  ctx.beginPath(); groundEllipse(it.x, it.y, 0.14, 0.1); ctx.fillStyle = "rgba(92,64,38,.45)"; ctx.fill();   // a little dug earth
  ctx.strokeStyle = "#4f8a34"; ctx.lineWidth = Math.max(1, scl * 0.018); ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0], p[1] - h); ctx.stroke();
  for (const sx of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(p[0] + sx * scl * 0.04, p[1] - h, scl * 0.045, scl * 0.02, sx * 0.5, 0, TAU); ctx.fillStyle = "#6fae45"; ctx.fill();
  }
}
function cropStems(it, n, len, color, spread = 0.5, width = 0.03) {   // stems rising from the ground; gives their tips (to hang leaves, fruit, heads)
  const p = it.p, [scl, tall] = sizes(it), wind = windBend(it) * scl * 0.03, tips = [];
  ctx.lineCap = "round";
  for (let k = 0; k < n; k++) {
    const a = (k / (n - 1 || 1) - 0.5) * 2 * spread, h = tall * len * (0.75 + 0.25 * hash(it.i, 760 + k));
    const tx = p[0] + a * scl * 0.22 + wind, ty = p[1] - h;
    ctx.strokeStyle = Array.isArray(color) ? color[k % color.length] : color; ctx.lineWidth = Math.max(1, scl * width);
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(p[0] + a * scl * 0.1, p[1] - h * 0.6, tx, ty); ctx.stroke();
    tips.push([tx, ty, a]);
  }
  return tips;
}
function blob(x, y, rx, ry, rot, color, stroke) {      // a leaf, a pod, a fruit
  ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.8, rx), Math.max(0.6, ry), rot, 0, TAU); ctx.fillStyle = color; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = Math.max(0.5, rx * 0.12); ctx.stroke(); }
}
function cropGround(it) { ctx.beginPath(); groundEllipse(it.x, it.y, 0.16, 0.11); ctx.fillStyle = "rgba(92,64,38,.4)"; ctx.fill(); }
function cropLeaves(it, n, len, color, spread = 0.5) {   // a rosette of leaves rising from the ground (carrot tops, beet, onion)
  const p = it.p, [scl, tall] = sizes(it), wind = windBend(it) * scl * 0.03;
  ctx.lineCap = "round";
  for (let k = 0; k < n; k++) {
    const a = (k / (n - 1 || 1) - 0.5) * 2 * spread, h = tall * len * (0.75 + 0.25 * hash(it.i, 760 + k));
    ctx.strokeStyle = Array.isArray(color) ? color[k % color.length] : color; ctx.lineWidth = Math.max(1, scl * 0.03);
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(p[0] + a * scl * 0.1, p[1] - h * 0.6, p[0] + a * scl * 0.22 + wind, p[1] - h); ctx.stroke();
  }
}
