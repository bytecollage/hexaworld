// =====================================================================================
//  SAVING THE GAME in the browser (localStorage): see BEHAVIOR.md, "Saving", and ARCHITECTURE.md, "Saving the game".
//  - When: at dawn (loop.js: the day goes up, once a simulation such as Next day has ended), when the character goes to
//    sleep, when the tab is hidden or closed, and before another map is played or started. Never on the test map, while dead, during a simulation, before the
//    world is ready, twice within SAVE_GAP_MS, or once another tab has taken over the save.
//  - What: `world` whole except WORLD_REBUILT (the grid and what is derived from the ground: rebuilt on loading), plus
//    the globals listed in gameRoots(). New world state is saved by itself; new state outside `world` must be added to
//    gameRoots() and restored in applyGame(). The round-trip fingerprint cases (tools/fingerprint.js) fail if anything
//    that affects the simulation is missing.
//  - How: encodeGraph (shared references kept) → packText (synchronous, so a save on closing the tab finishes), with a
//    header { version, savedAt, length, check } to notice a damaged save. Up to MAX_MAPS maps are kept (the pause
//    window, src/ui/pause.js, plays, deletes and starts them); each write first keeps that map's save before it
//    (".prev"); a damaged save falls back to it; a save from an unknown version is kept aside ("hexaworld.map.old").
//  - Only reads the game when saving: never the seeded random numbers, so saving does not change what happens next.
// =====================================================================================
const SAVE_VERSION = 2;
const SAVE_GAP_MS = 2000;
// MIGRATIONS[n](data): turns the decoded data of a version-n save into version n+1 (add one when the format changes)
const MIGRATIONS = {
  1: data => {                                      // milestone 2: the bow spends arrows; a bow already made comes with 8 fletched ones
    if (known.has("bow")) (data.misc.gifts ||= []).push({ type: "arrow", amount: 8 });
    return data;
  },
};
// parts of `world` that are not saved: rebuilt on loading (rebuildWorld) or only for drawing
const WORLD_REBUILT = ["cells", "index", "mirrors", "neighbors", "nbFlat", "colors", "toWater", "toLand", "lake", "lakeShore", "lakeEdge",
                       "drinkEdge", "freshWater", "fine", "lightsCache", "predatorsNow", "flyingAxe"];
// the character's orders in progress: dropped on saving (a craft being made goes back to the front of the queue)
const PLAYER_DROPPED = ["route", "destination", "step", "destPoint", "gather", "task", "job", "repeat"];
const PLAYER_START = { ...player, route: [] };       // the character before any world (a new game starts from it)
const saveState = { ready: false, lastAt: -Infinity, lastDay: 0, tab: Math.random().toString(36).slice(2), otherTab: false };

let saveTokenMap = null;                            // registered definitions → a name (they are never written whole)
function saveTokens() {
  if (saveTokenMap) return saveTokenMap;
  saveTokenMap = new Map();
  const add = (o, name) => { if (o && typeof o === "object" && !saveTokenMap.has(o)) saveTokenMap.set(o, name); };
  for (const id of Object.keys(DEF)) add(DEF[id], "def:" + id);
  for (const r of RECIPES) add(r, "recipe:" + r.id);
  for (const id of Object.keys(BUILDS)) add(BUILDS[id], "build:" + id);
  for (const id of Object.keys(KNOWLEDGE)) add(KNOWLEDGE[id], "knowledge:" + id);
  for (const id of Object.keys(BIOMES)) add(BIOMES[id], "biome:" + id);
  return saveTokenMap;
}

// ---- the game as data
function gameRoots() {                              // the order matters: objects that others point to come first
  return {
    player, inventory, hand, upgrades, known, craftQueue, everShown, pendingStones,
    misc: {
      version: SAVE_VERSION, clock: { t: clock.t, day: clock.day }, animSeed,
      basket: { basket, basketMadeAt, basketType }, jobRecipe: player.job?.recipe ?? null,
      camera: { tx: cam.tx, ty: cam.ty, rot: cam.rot, tilt: cam.tilt, zoom: cam.zoom, follow: view.follow },
      knowledge: { duskSaidDay, nightClock, pointers: pointerList().map(p => ({ key: p.key, last: p.last, was: p.was, unsaid: p.unsaid })) },
      speedBeforeSleep,
    },
    world,
  };
}
function gameText() {                               // the whole game as JSON text
  const skip = new Map([[world, WORLD_REBUILT], [player, PLAYER_DROPPED]]);
  return encodeGraph(gameRoots(), saveTokens(), skip);
}
function loadGameText(text) {                       // the opposite: replaces the game in play with the one in the text
  const targets = { player, inventory, hand, upgrades, known, craftQueue, everShown, pendingStones };
  let data = decodeGraph(text, targets, saveTokens());
  for (let v = data.misc.version; v < SAVE_VERSION; v++) data = MIGRATIONS[v](data);
  applyGame(data);
}
function applyGame(data) {
  const m = data.misc;
  for (const k of Object.keys(world)) if (k !== "index") delete world[k];
  Object.assign(world, data.world);
  dropUnregistered();
  rebuildWorld();
  clock.t = m.clock.t; clock.day = m.clock.day; clock.speed = 1; clock.drawnAt = -1;
  animSeed = m.animSeed;
  for (const k of PLAYER_DROPPED) player[k] = structuredClone(PLAYER_START[k]);
  ({ basket, basketMadeAt, basketType } = m.basket);
  if (m.jobRecipe && RECIPES.some(r => r.id === m.jobRecipe)) craftQueue.unshift(m.jobRecipe);   // the craft being made starts again
  Object.assign(cam, { tx: m.camera.tx, ty: m.camera.ty, rot: m.camera.rot, tilt: m.camera.tilt, zoom: m.camera.zoom }); view.follow = m.camera.follow;
  POINTERS = null;
  const said = new Map(m.knowledge.pointers.map(p => [p.key, p]));
  for (const p of pointerList()) { const s = said.get(p.key); if (s) Object.assign(p, { last: s.last, was: s.was, unsaid: s.unsaid }); }
  duskSaidDay = m.knowledge.duskSaidDay; nightClock = m.knowledge.nightClock;
  for (const s of pendingStones.splice(0)) landThrownStoneNow(s.at, s.type);   // stones in flight land at once
  speedBeforeSleep = m.speedBeforeSleep ?? 1;
  for (const g of m.gifts || []) store(g.type, g.amount);   // what a migration gives the character (into the inventory, or at its feet)
  saveState.lastDay = clock.day;
}
// content removed since the save (its line taken out of content/registry.js): dropped, as addObject/createAnimal do
function dropUnregistered() {
  let gone = 0;
  for (let i = 0; i < world.objects.length; i++) {
    const l = world.objects[i]; if (!l) continue;
    const kept = l.filter(o => DEF[o.type]); gone += l.length - kept.length;
    world.objects[i] = kept.length ? kept : null;
  }
  const before = world.animals.length;
  world.animals = world.animals.filter(a => SPECIES[a.type]); gone += before - world.animals.length;
  for (const id of [...known]) if (!DEF[id] && !KNOWLEDGE[id]) known.delete(id);
  for (let k = craftQueue.length - 1; k >= 0; k--) if (!RECIPES.some(r => r.id === craftQueue[k])) craftQueue.splice(k, 1);
  for (let k = 0; k < inventory.length; k++) if (inventory[k] && !ICONS[inventory[k].type] && !DEF[inventory[k].type]) inventory[k] = null;
  if (hand.item && !ICONS[hand.item.type] && !DEF[hand.item.type]) hand.item = null;
  if (gone) console.warn(`save: ${gone} elements or animals no longer registered were left out`);
}
function rebuildWorld() {                           // what is not saved, from what is
  buildGrid(world.N);
  world.fine = smoothNoise(2, 3);                    // the same noise generate() uses for the colors of the ground
  recomputeDistances();                              // distances to water and land, lakes, colors
  updateScorched();                                  // burnt ground keeps its dark color
  world.flyingAxe = null;
}
// after loading or starting a new game: the interface follows the game
function refreshAfterLoad() {
  closeChest(); closeCage(); buildMode = null;
  $("death").classList.toggle("visible", !!player.dead);
  const asleep = !!player.sleeping;
  $("sleeping").classList.toggle("visible", asleep); curtain(asleep);
  if (asleep) clock.speed = 60;
  showWorldInfo(); renderMinimapBase();
  renderInventory(); renderContainers(); renderWorkshop();
}

// ---- storage: up to MAX_MAPS saved maps, each under its own key (and the save before it, ".prev"); an index lists them
//  hexaworld.maps: { current: id | null, maps: [{ id, seed, N, day, season, savedAt, thumb }] } (thumb: a small picture)
const MAX_MAPS = 5, MAPS_KEY = "hexaworld.maps", SAVE_OLD = "hexaworld.map.old", SAVE_META = "hexaworld.meta";
const mapKey = id => "hexaworld.map." + id, prevKey = id => mapKey(id) + ".prev";
function readIndex() {
  try { const idx = JSON.parse(localStorage.getItem(MAPS_KEY)); if (idx && Array.isArray(idx.maps)) return idx; } catch (e) { /* none or damaged */ }
  return { current: null, maps: [] };
}
function writeIndex(idx) { localStorage.setItem(MAPS_KEY, JSON.stringify(idx)); }
const savedMaps = () => readIndex().maps.slice().sort((a, b) => b.savedAt - a.savedAt);   // the last played first
function readSave(key) {                            // the game's text, or null; throws if it is damaged
  const stored = localStorage.getItem(key);
  if (!stored) return null;
  const cut = stored.indexOf("\n"), head = JSON.parse(stored.slice(0, cut)), text = unpackText(stored.slice(cut + 1));
  if (text.length !== head.length || textCheck(text) !== head.check) throw new Error("damaged save");
  return { head, text };
}
function mapThumb() {                               // the minimap's picture of the ground, small, with the character
  try {
    const c = document.createElement("canvas"); c.width = 120; c.height = 110;
    const g = c.getContext("2d"); g.fillStyle = "#15181d"; g.fillRect(0, 0, c.width, c.height);
    if (base.width) g.drawImage(base, 0, 0, c.width, c.height);
    const k = c.width / (SQ3 * CELL_R * (2 * world.N + 1) + 2), [px, py] = [player.x * k + c.width / 2, player.y * k + c.height / 2];
    g.fillStyle = "#e5534b"; g.beginPath(); g.arc(px, py, 3, 0, TAU); g.fill();
    return c.toDataURL("image/jpeg", 0.7);
  } catch (e) { return null; }
}
function writeSave() {
  const t0 = performance.now(), text = asciiJSON(gameText()), packed = packText(text);   // the check is over the text unpackText gives back
  const head = { version: SAVE_VERSION, savedAt: Date.now(), length: text.length, check: textCheck(text) };
  const idx = readIndex();
  if (!idx.current || !idx.maps.some(m => m.id === idx.current)) {
    if (idx.maps.length >= MAX_MAPS) throw new Error("no room for another map");
    idx.current = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }
  const id = idx.current, old = localStorage.getItem(mapKey(id));
  try {
    if (old) localStorage.setItem(prevKey(id), old);
    localStorage.setItem(mapKey(id), JSON.stringify(head) + "\n" + packed);
  } catch (e) {
    if (old) try { localStorage.setItem(mapKey(id), old); } catch (e2) { /* nothing more to do */ }
    throw e;
  }
  const entry = { id, seed: world.seed, N: world.N, day: clock.day, season: season().name ?? "", savedAt: head.savedAt, thumb: mapThumb() };
  idx.maps = [entry, ...idx.maps.filter(m => m.id !== id)];
  writeIndex(idx);
  localStorage.setItem(SAVE_META, JSON.stringify({ savedAt: head.savedAt, tab: saveState.tab }));
  console.info(`save: day ${clock.day}, ${packed.length.toLocaleString("en")} characters (JSON ${text.length.toLocaleString("en")}), ${Math.round(performance.now() - t0)} ms`);
  return packed.length;
}
const canSave = () => saveState.ready && !saveState.otherTab && !world.testMap && !player.dead && !simulating && typeof localStorage !== "undefined";
// moment: "dawn" | "sleep" | "hidden" | "switch" (before another map is played or started) | "new"; returns whether it saved
function autoSave(moment) {
  if (!canSave()) return false;
  const now = performance.now();
  if ((moment === "dawn" || moment === "sleep" || moment === "hidden") && now - saveState.lastAt < SAVE_GAP_MS) return false;
  try { writeSave(); }
  catch (e) { console.error("save:", e); if (moment !== "hidden") notify("I could not save the game (the browser's storage is full)"); return false; }
  saveState.lastAt = now; saveState.lastDay = clock.day;
  if (moment === "dawn") notifyCard({ icon: "💾", label: "Game saved", title: dayName() });   // the others are silent (sleep: dawn saves right after)
  return true;
}
const dayName = () => `Day ${clock.day}, ${String(season().name ?? "").toLowerCase()}`;
function watchDawnSave() {                          // loop.js, every frame: the day went up (after a simulation has ended)
  if (clock.day > saveState.lastDay && !simulating) { if (!autoSave("dawn") && canSave()) return; saveState.lastDay = clock.day; }
}
document.addEventListener("visibilitychange", () => { if (document.hidden) autoSave("hidden"); });
window.addEventListener("pagehide", () => autoSave("hidden"));
window.addEventListener("storage", e => {          // another tab saved: this one stops saving (they would overwrite each other)
  if (e.key !== SAVE_META || !e.newValue || saveState.otherTab) return;
  try { if (JSON.parse(e.newValue).tab === saveState.tab) return; } catch (err) { return; }
  saveState.otherTab = true;
  notify("The game is open in another tab: this one no longer saves");
});

// ---- loading a map: true if it was loaded (on failure a new world must be made by the caller)
function loadMap(id) {
  let loaded = null, fellBack = false;
  for (const key of [mapKey(id), prevKey(id)]) {
    try { loaded = readSave(key); } catch (e) { console.error("save:", key, e); fellBack = true; continue; }
    if (loaded) break;
  }
  if (!loaded) { keepAside(id); return false; }
  if (fellBack) try { localStorage.removeItem(mapKey(id)); } catch (e) { /* the next save must not keep the damaged one as the one before */ }
  try {
    if (loaded.head.version > SAVE_VERSION || loaded.head.version < SAVE_VERSION && !versionsMigrate(loaded.head.version)) throw new Error("unknown save version " + loaded.head.version);
    loadGameText(loaded.text);
  } catch (e) {
    console.error("save: could not load", e);
    resetGame();                                     // it may have been half loaded
    keepAside(id);
    notify("The saved game is from another version and could not be loaded");
    return false;
  }
  const idx = readIndex(); idx.current = id; writeIndex(idx);
  refreshAfterLoad();
  const at = new Date(loaded.head.savedAt), today = at.toDateString() === new Date().toDateString();   // short, so the card keeps one line
  const savedAt = today ? at.toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" }) : at.toLocaleDateString("en", { day: "numeric", month: "short" });
  notifyCard({ icon: "📂", label: fellBack ? "Damaged save: the one before" : `Game loaded · saved ${savedAt}`, title: dayName() });
  return true;
}
// at startup (main.js): the map played last, if any
const hasSavedGame = () => { try { return readIndex().maps.length > 0; } catch (e) { return false; } };
function loadSavedGame() {
  const idx = readIndex(), id = idx.maps.some(m => m.id === idx.current) ? idx.current : savedMaps()[0]?.id;
  return !!id && loadMap(id);
}
const versionsMigrate = from => { for (let v = from; v < SAVE_VERSION; v++) if (!MIGRATIONS[v]) return false; return true; };
function keepAside(id) {                            // a save that cannot be loaded is kept (only the last one), never overwritten, and leaves the list
  try {
    const s = localStorage.getItem(mapKey(id)) || localStorage.getItem(prevKey(id)); if (s) localStorage.setItem(SAVE_OLD, s);
    removeMap(id);
  } catch (e) { /* storage not available */ }
}
function removeMap(id) {
  localStorage.removeItem(mapKey(id)); localStorage.removeItem(prevKey(id));
  const idx = readIndex(); idx.maps = idx.maps.filter(m => m.id !== id); if (idx.current === id) idx.current = null; writeIndex(idx);
}

// ---- the pause window's actions (src/ui/pause.js)
function startNewWorld() {                          // a new game, as a new saved map (MAX_MAPS at most: the window checks it)
  autoSave("switch");
  saveState.ready = false;
  withLoading("A new world…", () => {
    const idx = readIndex(); idx.current = null; writeIndex(idx);
    resetGame();
    newWorldSettings();
    generate();
    refreshAfterLoad();
  }, () => { saveState.ready = true; saveState.otherTab = false; saveState.lastDay = clock.day; autoSave("new"); notify("A new world: everything starts again"); });
}
// a new world uses the game's current defaults, not the loaded map's (its radius and biome come from its save)
function newWorldSettings() { world.testMap = false; world.N = RADIUS_MIN; world.biome = null; world.seed = 1 + Math.floor(Math.random() * 1e9); }
function playMap(id) {                              // another saved map: the one in play is saved first
  autoSave("switch");
  saveState.ready = false;
  withLoading("Loading the saved game…", () => {
    if (!loadMap(id)) { const idx = readIndex(); idx.current = null; writeIndex(idx); resetGame(); newWorldSettings(); generate(); refreshAfterLoad(); }
  }, () => { saveState.ready = true; saveState.otherTab = false; saveState.lastDay = clock.day; });
}
function deleteMap(id) { if (id !== readIndex().current) removeMap(id); }
function resetGame() {                              // the character and its belongings, as at the start of a game
  for (const k of Object.keys(player)) delete player[k];
  Object.assign(player, structuredClone(PLAYER_START));
  inventory.length = SLOTS; inventory.fill(null); hand.item = null; hand.torchLeft = 0;
  hand.belt = null; hand.beltType = null; hand.fromBelt = null;
  basket = null; basketMadeAt = 0; basketType = null;
  upgrades.clear(); known.clear(); craftQueue.length = 0; pendingStones.length = 0;
  everShown.clear(); workshopRendered = false;
  POINTERS = null; duskSaidDay = -1; nightClock = null;
  clock.speed = 1; speedBeforeSleep = 1;
}
