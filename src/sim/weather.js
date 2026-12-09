// =====================================================================================
//  WEATHER AND THE MOON: sunny, cloudy or rainy days; rain in spring and summer that makes frogs breed, plants grow and
//  the lakes rise, turning the sand of their shores into mud (also where the water was, when it goes back); the moon's phase at night (for now it only changes how
//  dark the night looks). Every rain and cloudy day comes from the world's seed, so a world always has the same weather.
// =====================================================================================
const MOON_DAYS = 4;                                  // a lunar month: 4 game days (a day stands for a week): new, waxing, full, waning
const MOON_PHASES = [
  { name: "New moon", light: 0 },
  { name: "Waxing moon", light: 0.5 },
  { name: "Full moon", light: 1 },
  { name: "Waning moon", light: 0.5 },
];
const WEATHERS = {
  sunny: { name: "Sunny", night: "Clear night", bg: "#e9b949" },
  cloudy: { name: "Cloudy", night: "Cloudy night", bg: "#93a1ae" },
  rainy: { name: "Rainy", night: "Rainy night", bg: "#5d7690" },
};
const CLOUDY_CHANCE = [0.25, 0.15, 0.35, 0.4];       // share of days that are cloudy, by season (spring … winter)
const WINDY_CHANCE = [0, 0, 0.35, 0.45];              // share of windy days: autumn and winter (only drawn: plants bend more)
const CLOUDS_AROUND_RAIN = [0.5, 0.3];                // days cloudy before and after a rain
const RAIN_SPREAD = 0.5;                              // a rain makes this share of the spring spreading happen again (tall grass)
const FLOOD_RISE = [0.25, 0.65];                      // parts of a rain when the first and the second ring of shore go under
const FLOOD_BACK = [1, 2];                            // days after the rain until the water is back (second ring first)
const WETLAND_DAYS = [3, 5];                          // days after the rain the wetland keeps its water: its edges dry first, its middle last
const MUD_DAYS = 6;                                   // mud nobody scooped dries back into its ground (sand, grass) these days after the water went back

// the rains of a year: one in the first days of spring, then 2 or 3 more spread until the end of summer; each lasts
// less than a day and raises the lakes 1 or 2 rings of cells
function rainsOfYear(year) {
  const w = world.weather, known = w.years[year];
  if (known) return known;
  const y0 = year * YEAR_DAYS, h = k => hash(year * 13 + k, 900);
  const rains = [{ start: y0 + 0.3 + h(1) * 1.7 }];
  const more = 2 + (h(2) < 0.5 ? 1 : 0), from = y0 + 3, to = y0 + 2 * SEASON_DAYS - 1.5, slot = (to - from) / more;
  for (let k = 0; k < more; k++) rains.push({ start: from + slot * k + h(10 + k) * (slot - 1) });
  rains.forEach((r, k) => { r.end = r.start + 0.35 + 0.6 * h(50 + k); r.rings = 1 + (h(30 + k) < 0.5 ? 1 : 0); r.key = `${year}:${k}`; });
  return (w.years[year] = rains);
}
const rainAt = d => rainsOfYear(Math.floor(d / YEAR_DAYS)).find(r => d >= r.start && d < r.end) ?? null;
function weatherAt(d) {                               // "sunny" | "cloudy" | "rainy" at moment d (game days)
  if (rainAt(d)) return "rainy";
  const year = Math.floor(d / YEAR_DAYS), near = [...rainsOfYear(year - 1), ...rainsOfYear(year)];
  if (near.some(r => d >= r.start - CLOUDS_AROUND_RAIN[0] && d < r.end + CLOUDS_AROUND_RAIN[1])) return "cloudy";
  return hash(Math.floor(d), 940) < CLOUDY_CHANCE[seasonOfDay(d)] ? "cloudy" : "sunny";
}
const weatherNow = () => weatherAt(gameDay());
const windyAt = d => hash(Math.floor(d), 945) < WINDY_CHANCE[seasonOfDay(d)];
const windyNow = () => windyAt(gameDay());
const moonPhase = (day = clock.day) => MOON_PHASES[((day - 1) % MOON_DAYS + MOON_DAYS) % MOON_DAYS];
const isNightTime = () => currentPhase().name !== "Day";
// how light the night looks: the moon helps on a clear night; clouds and rain hide it (only what is drawn: the game's
// darkness, which predators and the character's danger use, does not change)
const nightLight = () => weatherNow() === "sunny" ? moonPhase().light : 0;

// ---- the weather medal's icon (SVG): the sun by day or the moon by night (white, in its phase), with a cloud when
// cloudy, and a cloud and rain when rainy (windy days are not shown: the wind is seen in the plants)
const NIGHT_SKY = "#26304f";                          // the night medal's middle color (the moon's shadow is painted with it)
function weatherIcon(w, night, moon) {
  const covered = w !== "sunny";
  const [cx, cy, r] = covered ? [9.5, 9.5, 4.6] : [12, 12, 5.2];   // behind a cloud: smaller, up to the left
  let body;
  if (!night) {
    const rays = [...Array(8)].map((_, k) => {
      const a = k * Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
      return `M${(cx + c * (r + 1.4)).toFixed(2)} ${(cy + s * (r + 1.4)).toFixed(2)} L${(cx + c * (r + 3)).toFixed(2)} ${(cy + s * (r + 3)).toFixed(2)}`;
    }).join(" ");
    body = `<path d="${rays}" stroke="#ffd23f" stroke-width="1.5" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffd23f" stroke="#e8a317" stroke-width=".9"/>`;
  } else {
    const lit = moon.light;                            // 0 new · 0.5 waxing or waning · 1 full
    const disk = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${lit === 0 ? "#3a456b" : "#f7f7f2"}" stroke="${lit === 0 ? "#8d97b8" : "#d8dbe2"}" stroke-width=".8"/>`;
    const side = moon.name.startsWith("Waxing") ? -1 : 1;   // waxing: lit on the right (the shadow on the left); waning: the other way
    const shade = lit === 0.5 ? `<circle cx="${cx + side * r * 0.55}" cy="${cy - r * 0.08}" r="${r * 0.92}" fill="${NIGHT_SKY}"/>` : "";
    const marks = lit === 1 ? `<circle cx="${cx - r * 0.3}" cy="${cy - r * 0.2}" r="${r * 0.18}" fill="#dfe1e6"/><circle cx="${cx + r * 0.25}" cy="${cy + r * 0.3}" r="${r * 0.13}" fill="#dfe1e6"/>` : "";
    body = disk + shade + marks;
  }
  const cloud = covered ? `<path d="M7.5 19 C4.8 19 4.3 15.4 6.9 14.8 C7 12.4 10.3 11.5 11.8 13.3 C12.8 10.8 17.1 11 17.5 14 C20.1 14.1 20.3 19 17.5 19 Z" fill="${w === "rainy" ? "#c3cbd4" : "#eef2f5"}" stroke="#7d8a98" stroke-width=".9"/>` : "";
  const rain = w === "rainy" ? `<path d="M9 20.6 L8.2 22.6 M12.3 20.6 L11.5 22.6 M15.6 20.6 L14.8 22.6" stroke="#6fb3ff" stroke-width="1.3" stroke-linecap="round"/>` : "";
  return `<svg viewBox="-1 -1 26 26" width="24" height="24">${body}${cloud}${rain}</svg>`;   // a margin: nothing reaches the medal's rim
}
function resetWeather() { world.weather = { years: {}, done: {}, floods: [] }; }
// ---- every slow tick: what each rain does when it starts, the lakes rising and going back, and the mud drying
function updateWeather() {
  const w = world.weather ||= { years: {}, done: {}, floods: [] }, d = gameDay(), year = Math.floor(d / YEAR_DAYS);
  for (const r of [...rainsOfYear(year - 1), ...rainsOfYear(year)]) {
    if (d < r.start) continue;
    const state = w.done[r.key] ??= (d >= r.end + FLOOD_BACK[1] + 0.5 ? "over" : "new");   // a world made after it: nothing to do
    if (state === "new") { rainStarts(r); w.done[r.key] = 0; }
    for (let ring = w.done[r.key]; typeof ring === "number" && ring < r.rings && d >= r.start + (r.end - r.start) * FLOOD_RISE[ring]; ring = w.done[r.key]) {
      floodRing(r); w.done[r.key] = ring + 1;
    }
    const wk = r.key + ":wetland";                       // the wetland fills during the rain: its middle first, then all of it
    if (typeof w.done[r.key] === "number") w.done[wk] ??= 0;
    for (let step = w.done[wk]; typeof step === "number" && step < 2 && d >= r.start + (r.end - r.start) * FLOOD_RISE[step]; step = w.done[wk]) {
      floodWetland(r, step); w.done[wk] = step + 1;
    }
  }
  const changed = [];
  w.floods = w.floods.filter(f => {
    if (f.mudUntil === undefined) {                   // under water: it goes back at its moment and leaves mud
      if (d < f.backAt) return true;
      setGround(f.i, "mud"); f.mudUntil = d + MUD_DAYS; changed.push(f.i); return true;
    }
    if (terrain(f.i) !== "mud") return false;         // scooped (or painted over)
    if (d < f.mudUntil) return true;
    setGround(f.i, f.was); changed.push(f.i); return false;   // it dried
  });
  if (changed.length) groundChanged(changed);
  rescueStranded();                                  // src/player/building.js
}
function rainStarts(r) {                              // frogs breed, plants grow and some tall grass spreads
  rainBreeding();
  const nowDay = gameDay();
  for (const g of world.regrowths) if (DEF[g.o.type]?.restsInWinter && seasonOfDay(nowDay) !== 3) g.at = Math.min(g.at, nowDay + (r.end - r.start));   // they grow back during the rain
  const year = gameYear();
  for (const l of world.objects) if (l) for (const o of l)
    if (DEF[o.type]?.spreads && hash(o.sem, 660 + year * 7 + Math.round(r.start)) < DEF[o.type].spreads * RAIN_SPREAD)
      world.sowings.push({ o, at: nowDay + hash(o.sem, 661) * (r.end - r.start) });
}
// the lake rises one ring of cells: free land cells next to the lake (no plant, item or build on them) go under water
function floodRing(r) {
  const cells = [], wet = new Set(world.weather.floods.filter(f => f.wetland && f.mudUntil === undefined).map(f => f.i));
  for (let i = 0; i < world.cells.length; i++) {
    if (world.lakeEdge[i] && world.neighbors[i].every(j => j === undefined || !world.lake[j] || wet.has(j))) continue;   // the wetland's water does not rise beyond it
    if (!world.lakeEdge[i] || isWater(terrain(i)) || world.outcropAt[i] >= 0 || world.houseAt.has(i) || world.fenceAt?.has(i) || objs(i).length) continue;
    if (world.neighbors[i].some(j => j !== undefined && isWater(terrain(j)) && !world.lake[j])) continue;   // never into the sea: the lake would turn salty
    cells.push(i);
  }
  const floods = world.weather.floods, ring = floods.some(f => f.rain === r.key && f.mudUntil === undefined) ? 1 : 0;
  for (const i of cells) {
    const mud = floods.findIndex(f => f.i === i);       // mud left by an earlier rain: it remembers the ground under it
    const was = mud >= 0 ? floods[mud].was : terrain(i);
    if (mud >= 0) floods.splice(mud, 1);
    floods.push({ i, was, rain: r.key, backAt: r.end + FLOOD_BACK[1 - ring] * (0.75 + 0.25 * hash(i, 670)) });
  }
  for (const i of cells) world.painted.set(i, biome().terrains.shallow);
  groundChanged(cells);
  for (const i of cells) { if (player.i === i && !player.inside) continue; pushOut(i); }   // land animals step out of the water
  muddyShore(r);
}
// the wetlands (world.wetlands: low meadows, src/world/generator.js) fill with water during the rain and keep it some
// days; each dries from its edges inward, leaving mud that dries back into low meadow
function floodWetland(r, step) {
  const floods = world.weather.floods, low = biome().terrains.lowland, cells = [];
  for (const wl of world.wetlands || []) for (const i of cellsAround(wl.center, Math.ceil(wl.radius * BLOB_STRETCH) + 3)) {
    const mud = floods.findIndex(f => f.i === i && f.mudUntil !== undefined), was = mud >= 0 ? floods[mud].was : terrain(i);
    if (was !== low || isWater(terrain(i)) || objs(i).length || world.houseAt.has(i) || world.fenceAt?.has(i)) continue;
    const k = Math.min(1, blobReach(i, wl.center, wl.salt) / (wl.radius + 1));   // 0 in the middle … 1 at the edge
    if (step === 0 && k > 0.6) continue;
    if (mud >= 0) floods.splice(mud, 1);
    floods.push({ i, was, rain: r.key, wetland: true, backAt: r.end + WETLAND_DAYS[0] + (WETLAND_DAYS[1] - WETLAND_DAYS[0]) * (1 - k) * (0.85 + 0.15 * hash(i, 671)) });
    world.painted.set(i, biome().terrains.shallow); cells.push(i);
  }
  if (!cells.length) return;
  groundChanged(cells);
  for (const i of cells) { if (player.i === i && !player.inside) continue; pushOut(i); }
}
// while it rains the sand of the lake's shore (its 2 cells next to the water) turns into mud, with whatever lies on it;
// the mud stays after the rain and dries back into sand MUD_DAYS after the water has gone back
function muddyShore(r) {
  const floods = world.weather.floods, until = r.end + FLOOD_BACK[1] + MUD_DAYS, cells = [];
  for (let i = 0; i < world.cells.length; i++) {
    if (!world.lakeShore[i] || !terrainHas(terrain(i), "beach") || world.outcropAt[i] >= 0 || world.houseAt.has(i) || world.fenceAt?.has(i)) continue;   // what lies on it stays
    floods.push({ i, was: terrain(i), rain: r.key, mudUntil: until });
    world.painted.set(i, "mud"); cells.push(i);
  }
  if (cells.length) groundChanged(cells);
}
function setGround(i, t) { if (t === world.base[i]) world.painted.delete(i); else world.painted.set(i, t); }
function groundChanged(cells = []) {                  // distances to water, the lakes, colors and the minimap follow the new ground
  recomputeDistances();
  const changed = new Set(cells);                     // animals going through those cells, or to drink at a shore that moved, choose again
  for (const a of world.animals) {
    const m = a.goal; if (!m?.route) continue;
    if (m.route.some(c => changed.has(c)) || (m.type === "drink" && !world.drinkEdge[m.route[m.route.length - 1]])) { a.goal = null; a.retry = 0; }
  }
  if (typeof renderMinimapBase === "function" && world.cells.length) renderMinimapBase();
}
// ---- the jar on a mud cell: 5 mud (the cell goes back to its ground)
function scoopMud(i) {
  const s = TERRAIN[terrain(i)]?.scoop; if (!s) return;
  if (!hasRoom(s.gives)) { notify(SAY.full); return; }
  const f = world.weather?.floods.find(f => f.i === i);
  setGround(i, f?.was ?? biome().terrains.inland);
  if (f) world.weather.floods.splice(world.weather.floods.indexOf(f), 1);
  groundChanged([i]);
  store(s.gives, s.amount); wearTool(inHand());
  notify(`I scooped up ${s.amount} ${(RESOURCE_NAME[s.gives] || s.gives).toLowerCase()}`);
  renderInventory();
}
