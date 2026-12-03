// the grid of a world of radius N: its cells, their index and neighbors (also used when loading a save: src/world/save.js)
function buildGrid(N) {
  world.mirrors = computeMirrors(N);
  world.cells = []; world.index.clear();
  for (let q = -N; q <= N; q++) for (let r = -N; r <= N; r++) if (dist(q, r) <= N) {
    world.index.set(q * 100000 + r, world.cells.length);
    world.cells.push([q, r]);
  }
  world.neighbors = world.cells.map(([q, r]) => DIRS.map(([dq, dr]) => idx(q + dq, r + dr)));
  world.nbFlat = null;
}
function generate() {
  const N = world.N, ground = biome().terrains;
  buildGrid(N);
  const n = world.cells.length;

  // --- shape: a big continent (about half to two thirds of the map), the sea as a ring around it (it never reaches the
  //     map's edge, so the sea stays one body of water around the wrapping world) and two islands out in that ring, each
  //     joined to the continent by a shelf of shallow water that can be waded across
  const coarse = smoothNoise(1, 10), fine = smoothNoise(2, 3), edge = smoothNoise(7, 6);
  const center = idx(0, 0);
  const a1 = hash(1, 70) * TAU, a2 = a1 + Math.PI * (0.55 + 0.9 * hash(2, 70));
  const angleOf = i => { const [x, y] = toPixel(...world.cells[i]); return Math.atan2(y, x); };
  const turn = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  const ring = []; for (let i = 0; i < n; i++) { const d = wrapDistance(i, center); if (d >= N * 0.9 && d <= N * 0.94) ring.push(i); }
  const nearest = (cells, a) => cells.reduce((b, i) => turn(angleOf(i), a) < turn(angleOf(b), a) ? i : b, cells[0]);
  const first = nearest(ring, a1), far = Math.max(...ring.map(i => wrapDistance(i, first)));
  const islands = [first, nearest(ring.filter(i => wrapDistance(i, first) >= far * 0.8), a2)];   // the world wraps: keep them apart both ways
  const size = 0.9 + 0.1 * hash(3, 70);               // each world its own: the land covers about half to two thirds of the map
  const Rc = N * 0.8 * size, Ri = Math.max(cellsFor(4), N * 0.07), strait = cellsFor(3);   // in grid steps, like wrapDistance
  const val = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const [x, y] = toPixel(...world.cells[i]), d = Math.hypot(x, y) / (SQ3 * CELL_R);   // round, not hexagonal (in grid steps)
    let vc = 1 - d / Rc + (coarse[i] - 0.5) * 0.6 + (fine[i] - 0.5) * 0.3;
    vc = Math.min(vc, (N * (0.64 + 0.16 * edge[i]) * size - d) / (N * 0.05));          // short of the map's edge (0.87 N at its nearest)
    for (const c of islands) vc = Math.min(vc, (wrapDistance(i, c) - Ri * 1.3 - strait) / strait);   // a strait before each island
    const vi = Math.max(...islands.map(c => 1 - wrapDistance(i, c) / Ri + (fine[i] - 0.5) * 0.6));
    val[i] = Math.max(vc, vi);
  }
  // keep only the continent and the two islands (drop loose islets)
  let land = i => val[i] > 0;
  const comp = components(land);
  const keep = new Set([comp[center], ...islands.map(c => comp[c])]);
  const isLand = Uint8Array.from({ length: n }, (_, i) => land(i) && keep.has(comp[i]) ? 1 : 0);

  // --- classification: beaches next to water, shallow water along the coast (and lakes)
  const toWater = distances(i => !isLand[i]), toLand = distances(i => isLand[i]);
  const sea = components(i => !isLand[i]);
  const seaId = (() => { const c = {}; for (let i = 0; i < n; i++) if (!isLand[i]) c[sea[i]] = (c[sea[i]] || 0) + 1;
                         return +Object.entries(c).sort((a, b) => b[1] - a[1])[0][0]; })();
  // distance bands on a hex grid come out as hexagons (long straight edges): a wobble noise bends them
  const wobble = smoothNoise(6, 0.6), seaSteps = stepDistances(i => isLand[i]);
  // the shelf to each island: sea cells whose way continent → cell → island is at most a little longer than the shortest
  // crossing (the shortest crossing itself always is, so there is always a wadeable path)
  const toContinent = stepDistances(i => isLand[i] && comp[i] === comp[center]);
  const shelf = new Uint8Array(n);
  for (const c of islands) {
    if (comp[c] === comp[center]) continue;
    const toIsland = stepDistances(i => isLand[i] && comp[i] === comp[c]);
    let shortest = Infinity; for (let i = 0; i < n; i++) if (!isLand[i]) shortest = Math.min(shortest, toContinent[i] + toIsland[i]);
    for (let i = 0; i < n; i++) if (!isLand[i] && toContinent[i] + toIsland[i] <= shortest + cellsFor(1.5) + wobble[i] * cellsFor(2.5)) shelf[i] = 1;
  }
  world.base = Array.from({ length: n }, (_, i) => {
    if (isLand[i]) return toWater[i] === 1 || (toWater[i] === 2 && fine[i] > 0.6) ? ground.shore : ground.inland;
    const d = seaSteps[i] / CELL_SCALE + (wobble[i] - 0.5) * 3;         // distance to land, in reference cells, bent
    if (sea[i] !== seaId || toLand[i] <= 1 || d <= 2 || shelf[i]) return ground.shallow;   // lakes, the strip along the coast, the shelves
    return d <= 5 + fine[i] * 3 ? ground.medium : ground.deep;                     // then medium depth and, further out to sea, ocean
  });
  world.wetlands = [];
  if (!world.testMap) shapeFreshWater({ n, ground, center, Rc, isLand, sea, seaId, fine, wobble });   // lakes inland and wetlands, by the land's size
  if (world.testMap) {                              // test map: a guaranteed lake near the center
    const l = idx(cellsFor(5), cellsFor(-3)), [lq, lr] = world.cells[l];
    for (let i = 0; i < n; i++) if (dist(...canon(world.cells[i][0] - lq, world.cells[i][1] - lr)) <= cellsFor(1)) world.base[i] = ground.shallow;
  }
  world.fine = fine;
  world.painted.clear();
  resetClock();
  world.outcropAt = new Int32Array(n).fill(-1);  // cell -> outcrop occupying it (-1: none)
  world.outcrops = [];
  recomputeDistances();
  const waterSources = biome().waterSources ?? 1;
  const existingSources = world.freshWater.some(Boolean) ? 1 : 0;
  for (let source = existingSources; source < waterSources; source++) {                   // always a lake (land animals need one to drink, or none are placed):
    let c = -1;                                      // dug at the land cell farthest from the water
    for (let i = 0; i < n; i++) if (terrainHas(terrain(i), "inland") && !terrainHas(terrain(i), "floods") && (c < 0 || world.toWater[i] > world.toWater[c])) c = i;
    if (c >= 0 && world.toWater[c] >= 3) {
      const r = Math.min(cellsFor(2), cellsFor(world.toWater[c] - 2));
      for (const i of cellsAround(c, r)) world.base[i] = ground.shallow;
      recomputeDistances();
    } else break;
  }

  showWorldInfo();
  placeElements();
  world.colors = world.cells.map((_, i) => colorOf(i));   // rocky ground under the outcrops
  placeAnimals();
  placeCharacter();
  if (world.testMap && typeof learnEverything === "function") learnEverything();   // the test map knows everything
  view.follow = true;                                  // a new world starts with the camera following the character
  renderMinimapBase();
}

function showWorldInfo() { $("worldInfo").textContent = `Seed ${world.seed}, Radius ${world.N}, ${world.cells.length.toLocaleString("en")} cells`; }

// ---- fresh water on a normal map: the lake is well inland, of a useful size and near the middle of the continent, and
//      a low meadow (wetland) floods with the rains (src/sim/weather.js). Sizes in reference cells.
const LAKE = { radius: 2.5, minRadius: 1.5, seaGap: 4.5, central: [0.4, 0.6, 0.8, 1], salt: 955 };
const WETLAND = { radius: 2, fromLake: [8, 30], central: 0.8, salt: 965 };
// how much fresh water a map gets: one lake per LAND_PER_LAKE land cells and one wetland per LAND_PER_WETLAND (at least
// one of each). A radius-100 map has 15,000-19,000 land cells: always exactly one lake and one wetland, as before.
const LAND_PER_LAKE = 17000, LAND_PER_WETLAND = LAND_PER_LAKE * 2.25;
// the pieces of a budget, as shares of a normal piece's area: whole pieces, then a remainder of 0.5 or more is one
// smaller piece and a smaller remainder is shared among the others (never with a single piece: it keeps its normal
// size). With two or more, each piece gets a size factor of 0.8-1.2 from the seed, scaled back to the same total.
function waterPieces(budget, salt) {
  const whole = Math.max(1, Math.floor(budget)), rest = Math.max(0, budget - whole);
  let pieces = Array(whole).fill(1);
  if (rest >= 0.5) pieces.push(rest); else if (whole > 1) pieces = pieces.map(p => p + rest / whole);
  if (pieces.length < 2) return pieces;
  const total = pieces.reduce((s, p) => s + p, 0), varied = pieces.map((p, k) => p * (0.8 + 0.4 * hash(k, salt)));
  const sum = varied.reduce((s, p) => s + p, 0);
  return varied.map(p => p * total / sum);
}
// a patch dug with the grid distance comes out as a hexagon: blobReach measures in the plane (round) and divides by a
// slow wave around the center (2, 3 and 5 lobes with phases from the cell), so the outline is irregular. A patch of
// radius r holds the cells with blobReach <= r; it reaches at most BLOB_STRETCH * r grid steps from its center.
const BLOB_STRETCH = 1.45;
function blobReach(i, c, salt) {
  const [q1, r1] = world.cells[c], [q2, r2] = world.cells[i];
  const [x, y] = toPixel(...canon(q2 - q1, r2 - r1)), d = Math.hypot(x, y) / (SQ3 * CELL_R);   // in grid steps
  const a = Math.atan2(y, x), ph = k => hash(c * 8 + k, salt) * TAU;
  return d / (1 + 0.22 * Math.sin(2 * a + ph(1)) + 0.14 * Math.sin(3 * a + ph(2)) + 0.07 * Math.sin(5 * a + ph(3)));
}
function shapeFreshWater({ n, ground, center, Rc, isLand, sea, seaId, fine, wobble }) {
  const base = world.base, water = i => isWater(base[i]);
  const toSea = stepDistances(i => !isLand[i] && sea[i] === seaId), gap = cellsFor(LAKE.seaGap);
  const minCells = cellsAround(center, cellsFor(LAKE.minRadius)).length;
  const dig = (c, r, t, salt) => { for (const i of cellsAround(c, Math.ceil(r * BLOB_STRETCH) + 1)) if (isLand[i] && !water(i) && blobReach(i, c, salt) <= r - 0.5 + wobble[i] * 1.5) base[i] = t; };
  // fresh water left by the noise: kept only if big enough and far from the sea; otherwise it is land again
  const comp = components(i => water(i) && sea[i] !== seaId), groups = {};
  for (let i = 0; i < n; i++) if (comp[i] >= 0) (groups[comp[i]] ||= []).push(i);
  let lake = 0;
  for (const cells of Object.values(groups)) {
    if (cells.length >= minCells && cells.every(i => toSea[i] >= gap)) { lake = Math.max(lake, cells.length); continue; }
    for (const i of cells) base[i] = ground.inland;
  }
  // the lakes the budget asks for: the kept noise lakes count as whole pieces; the first dug one goes in the middle of the
  // continent (widening the area if it does not fit), as far from the sea as it can; the next ones as far from all the
  // water as they can (so they spread over the continent). Each piece's radius grows with the square root of its area.
  let land = 0; for (let i = 0; i < n; i++) if (isLand[i]) land++;
  const lakes = waterPieces(land / LAND_PER_LAKE, 951).slice(lake >= minCells ? Object.values(groups).filter(c => water(c[0])).length : 0);
  for (const [k, share] of lakes.entries()) {
    const wanted = cellsFor(LAKE.radius) * Math.sqrt(share);
    if (k === 0 && lake < minCells) {
      for (const frac of LAKE.central) {
        let best = -1;
        for (let i = 0; i < n; i++) if (isLand[i] && !water(i) && wrapDistance(i, center) <= frac * Rc && toSea[i] >= gap + cellsFor(LAKE.minRadius) &&
          (best < 0 || toSea[i] > toSea[best] || (toSea[i] === toSea[best] && hash(i, 950) > hash(best, 950)))) best = i;
        if (best < 0) continue;
        dig(best, Math.min(wanted, toSea[best] - gap), ground.shallow, LAKE.salt);
        break;
      }
      continue;
    }
    const toAny = stepDistances(i => water(i));      // the sea and the fresh water placed so far
    let best = -1;
    for (let i = 0; i < n; i++) if (isLand[i] && !water(i) && toSea[i] >= gap + cellsFor(LAKE.minRadius) &&
      (best < 0 || toAny[i] > toAny[best] || (toAny[i] === toAny[best] && hash(i, 952) > hash(best, 952)))) best = i;
    if (best >= 0) dig(best, Math.min(wanted, toSea[best] - gap, toAny[best] - cellsFor(LAKE.minRadius)), ground.shallow, LAKE.salt + k);
  }
  // the wetlands: patches of low meadow in open land (where the forests are thinnest), away from the sea, some way from
  // the nearest lake and from each other
  const low = ground.lowland, toFresh = stepDistances(i => water(i) && toSea[i] > 0);
  world.wetlands = [];
  if (low) {
    const forest = smoothNoise(...biome().noise.forest), open = i => forest[i] + hash(i, 960) * 0.05;   // the same noise the forests are placed with
    for (const [k, share] of waterPieces(land / LAND_PER_WETLAND, 961).entries()) {
      const R = cellsFor(WETLAND.radius) * Math.sqrt(share), apart = cellsFor(WETLAND.fromLake[0]);
      let best = -1;
      for (let i = 0; i < n; i++) if (isLand[i] && !water(i) && toSea[i] >= gap + R && toFresh[i] >= cellsFor(WETLAND.fromLake[0]) && toFresh[i] <= cellsFor(WETLAND.fromLake[1]) &&
        wrapDistance(i, center) <= WETLAND.central * Rc && world.wetlands.every(w => wrapDistance(i, w.center) >= w.radius + R + apart) &&
        (best < 0 || open(i) < open(best))) best = i;
      if (best >= 0) { dig(best, R, low, WETLAND.salt + k); world.wetlands.push({ center: best, radius: R, salt: WETLAND.salt + k }); }
    }
  }
  // the sand around the water follows the water as it is now (filled holes lose theirs, the dug lake gets its own)
  const toW = distances(water);
  for (let i = 0; i < n; i++) if (!water(i) && base[i] !== low) base[i] = toW[i] === 1 || (toW[i] === 2 && fine[i] > 0.6) ? ground.shore : ground.inland;
}

function recomputeDistances() {        // after generating or painting: distances to water/land and colors
  world.toWater = distances(i => isWater(terrain(i)));
  world.toLand = distances(i => !isWater(terrain(i)));
  computeLakes();
  world.colors = world.cells.map((_, i) => colorOf(i));
}
function computeLakes() {               // lake = water not connected to the sea (the largest body of water)
  const n = world.cells.length, water = i => isWater(terrain(i)), comp = components(water), sz = {};
  for (let i = 0; i < n; i++) if (water(i)) sz[comp[i]] = (sz[comp[i]] || 0) + 1;
  const sea = Object.keys(sz).length ? +Object.entries(sz).sort((a, b) => b[1] - a[1])[0][0] : -2;
  world.lake = new Uint8Array(n); world.lakeShore = new Uint8Array(n); world.lakeEdge = new Uint8Array(n);
  world.drinkEdge = world.lakeEdge;
  world.freshWater = world.lake;
  for (let i = 0; i < n; i++) if (water(i) && comp[i] !== sea) world.lake[i] = 1;
  // shore: the land strip next to a lake (as wide as the beach around it, 2 steps); edge: the cells touching the water (to drink)
  const toLake = stepDistances(i => world.lake[i] === 1);
  for (let i = 0; i < n; i++) {
    if (water(i) || (world.outcropAt && world.outcropAt[i] >= 0)) continue;
    if (toLake[i] >= 1 && toLake[i] <= 2) world.lakeShore[i] = 1;
    if (toLake[i] === 1) world.lakeEdge[i] = 1;
  }
}

function colorOf(i) {
  if (world.outcropAt[i] >= 0) {                                                 // rocky ground of an outcrop
    const v = (hash(i, 9) - 0.5) * 14;
    return [128 + v, 120 + v, 104 + v].map(x => Math.round(x));
  }
  const def = TERRAIN[terrain(i)], [r, g, b] = def.color;
  let v = def.shade?.({ toLand: world.toLand[i], toWater: world.toWater[i], fine: world.fine[i] }) ?? 0;
  v += (hash(i, 9) - 0.5) * 8;
  return [r + v, g + v, b + v].map(x => Math.max(0, Math.min(255, Math.round(x))));
}
