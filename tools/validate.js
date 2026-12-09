// Validate the content manifest and cross-references without running the game.
const fs = require("node:fs");
const path = require("node:path");
const extract = require("./elements/extract.js");
const { parseRequires, meetsRequires, requiresNames } = require("../src/registry/requires.js");
const data = extract();
const groups = ["fauna", "flora", "item", "feature", "structure", "terrain", "biome", "knowledge"];
const fields = {
  fauna: "alert animalZone asTarget throughFences raids bigCarcass bones breed butcher carcassPlants chasesOff defense disperses feathers moults penDiet tames manure toughness lassoWounded fitsCage fleeing flies followsMother grab grows hide home homeLost hunt immigrates immigration leavesCarcass life live meat migrates nearPlayer needs nightRest onBorn onSeasonStart pollinates provoke restsByDay spawn speed step swimSpeed tags takesOff update wait walk zone",
  flora: "accepts berries browse chart crop ingredient pointers restsInWinter driesInWinter food fromRot fuel noFire self harvest hosts icon layer leaf movedByHouse place plantable pollinated sapling spreads springSeeds strip testPlacement tree",
  item: "accepts ammo animalPart birdBait baitPriority burns cooks dish dries ingredient teaches food fuel noFire plant self spoils fuelPriority groundName grovePlacement harvest icon layer materials movedByHouse outcropPlacement place pointers recipe rot sprouts tool",
  feature: "accepts chart layer outcrop remark",
  structure: "accepts build burns hoverable pointers recipe recover scares shelter station storage tool",
  terrain: "beach buildable color cost fertile tilled floods inland land level scoop shade shallow walk water",
  biome: "carcassPlants default noise seasons terrains water waterSources",
  knowledge: "icon todo hint reachedBy",
};
const definitions = new Map();
const seen = new Set();
const errors = [];
const check = (condition, message) => { if (!condition) errors.push(message); };
const list = value => value?.set ?? value ?? [];
const nestedFields = {
  animalPart: "order field singular wildfireMinimum",
  name: "one many",
  grows: "min days",
  life: "min max",
  breed: "seasons pct litter food cap capFills nest spawning maturity rain",
  needs: "thirst hunger dies diet hidden fleeing hungryDiet house shelter winterRest browses",
  spawn: "phase run normalOnly",
  live: "icon name diet needs",
  grab: "amount meat",
  disperses: "fruit seeds chance distance attempts",
  doc: "summary",
  pollinates: "radius flower flowerRadius",
  hunt: "preys cycle dies active mode view attack huntSpeed success restTime chaseTime radius sates hungryBig threatensPlayer struggle stealth reach findsHidden fallbackFood huntsFrom soar fishInShallowOnly onlyWeak onlyShore attackRadius perch wades groundBirds bitesPlayer",
  nearPlayer: "retreat watch pace attacksClose says",
  chasesOff: "ids radius",
  provoke: "radius times charge warn attacks kills reach",
  asTarget: "hit axeOnLand",
  food: "units preference from overgrazing whole crop",
  harvest: "gives time ready amount take knife remove stack also",
  "harvest.also": "gives amount when",
  crop: "gives amount grows seasons weight found bites",
  dries: "into days",
  storage: "slots cap dries kitchen say trough",
  strip: "gives amount adultAmount time rest",
  accepts: "burn chop combine mine feed dismantle bait place openCage openChest enter useWorkbench",
  tree: "sway life fallFruit shelter sows fruit fallCount knock crop startFruit minimum",
  sapling: "icon name fuel ground",
  pollinated: "full reduced",
  testPlacement: "keep replace",
  berries: "perSeason withoutBees",
  grovePlacement: "terrain byDistance elsewhere",
  tool: "belt verbs reach wear strike dropped fill hit length scoops shot ammo",
  ammo: "rank reach hit",
  outcropPlacement: "count",
  sprouts: "plant crop ground chance",
  recipe: "group text cost time order requires station container belt lasts placement hidden gives alt",
  build: "placement requires tools text label cost time order group hidden station upgrade",
  "build.upgrade": "requires cost label text icon",
  station: "traits reach name workTools lit hiddenAway",
  pointers: "on lines leadsTo carrying reach once wait when",
  self: "uses say water empty refuse food heal sick quench cooked cures",
  dish: "needs allows priority fallback doc",
  shelter: "life decayFrom storage shape",
  terrains: "inland shore shallow medium deep lowland",
  noise: "forest meadow floral",
  carcassPlants: "large small",
  place: "order terrain match chance fallback",
  "harvest.knife": "more faster also",
  "harvest.knife.also": "gives amount when",
  "tool.fill": "amount resource",
  "accepts.burn": "gives amount",
  "accepts.chop": "time material wood fruit amount adultBonus",
  "accepts.chop.adultBonus": "chance salt",
  "accepts.dismantle": "time",
  "accepts.mine": "time gives amount",
  "testPlacement.replace": "ground minWater maxWater",
  "accepts.combine.*": "take gives amount time say learns doc quench also",
  "hunt.struggle": "bite preyBite every reach kills",
  "live.needs": "thirst hunger dies",
  seasons: "name icon bg day dusk",
};
function validateShape(value, field, label) {
  const expected = nestedFields[field];
  if (!expected || value == null) return;
  if (typeof value !== "object") {
    check(field === "name" && typeof value === "string" ||
      field === "food" && typeof value === "number", label + ": expected a record");
    return;
  }
  if (Array.isArray(value)) {
    if (field === "life") check(value.length === 2 && value.every(Number.isFinite), label + ": expected a lifetime range");
    else {
      check(["spawn", "place", "seasons", "pointers"].includes(field), label + ": unexpected array");
      for (const [index, entry] of value.entries()) validateShape(entry, field, label + "[" + index + "]");
    }
    return;
  }
  for (const [key, entry] of Object.entries(value)) {
    check(expected.split(" ").includes(key), label + ": unknown field " + key);
    const name = field + "." + key;
    if (name === "accepts.combine") {
      for (const [tool, rule] of Object.entries(entry || {})) validateShape(rule, name + ".*", label + "." + tool);
    } else validateShape(entry, name, label + "." + key);
  }
}
for (const kind of groups) for (const d of data[kind]) {
  const allowed = new Set(("id name biomes doc " + fields[kind]).split(" "));
  for (const field of Object.keys(d)) check(allowed.has(field), d.id + ": unknown field " + field);
  for (const [field, value] of Object.entries(d)) validateShape(value, field, d.id + "." + field);
  const key = (kind === "terrain" || kind === "biome" ? kind + ":" : "") + d.id;
  check(!seen.has(key), kind + ": duplicate ID " + d.id);
  seen.add(key);
  check(typeof d.id === "string" && /^[a-z][A-Za-z0-9]*$/.test(d.id), `${kind}: invalid ID ${d.id}`);
  if (kind !== "terrain" && kind !== "biome") definitions.set(d.id, d);
  check(typeof d.name === "string" || (kind === "fauna" && d.name?.one && d.name?.many), `${d.id}: missing name`);
}
const terrains = new Set(data.terrain.map(d => d.id));
const biomes = new Set(data.biome.map(d => d.id));
// a biome whose folder exists but is left out of content/registry.js is disabled: shared elements may still name it
const disabledBiomes = new Set(fs.readdirSync(path.join(__dirname, "../content/biomes")).filter(id => !biomes.has(id)));
const disabledTerrains = new Set([...disabledBiomes].flatMap(id => {      // and their terrains (placement rules may name them)
  const file = path.join(__dirname, "../content/biomes", id, "terrains.js");
  return fs.existsSync(file) ? [...fs.readFileSync(file, "utf8").matchAll(/\bid: "(\w+)"/g)].map(m => m[1]) : [];
}).filter(id => !terrains.has(id)));
const materials = new Set(data.item.flatMap(d => d.materials || []));
const source = fs.readFileSync(path.join(__dirname, "../src/player/verbs.js"), "utf8");
const verbs = new Set([...source.matchAll(/^  (\w+)\(/gm)].map(match => match[1]));
verbs.add("finishOff");
verbs.add("harvestBoost");
const products = new Map([...data.recipes, ...Object.entries(data.builds).map(([id, b]) => ({ id, ...b }))].map(r => [r.id, r]));
const knowledge = new Map(data.knowledge.map(d => [d.id, d]));   // experiences: names a requires may use besides products
for (const d of knowledge.values()) {
  try { d.reach = parseRequires(d.reachedBy); } catch (e) { errors.push(`${d.id}: ${e.message}`); d.reach = null; }
  for (const id of requiresNames(d.reach)) check(definitions.has(id), `${d.id}: reachedBy names unknown ${id}`);
  check(!!d.name && !!d.todo, `${d.id}: knowledge needs a name and a todo`);
}
for (const d of definitions.values()) for (const p of d.pointers || []) {   // pointers (src/player/knowledge.js)
  check(["get", "carry", "dusk", "near"].includes(p.on), `${d.id}: unknown pointer moment ${p.on}`);
  check(Array.isArray(p.lines) && p.lines.length > 0, `${d.id}: a pointer needs lines`);
  for (const [field, text] of [["leadsTo", p.leadsTo], ["carrying", p.carrying]]) if (text) {
    try { for (const id of requiresNames(parseRequires(text))) check(definitions.has(id), `${d.id}: pointer ${field} names unknown ${id}`); }
    catch (e) { errors.push(`${d.id}: pointer ${field}: ${e.message}`); }
  }
}
for (const r of products.values()) {                // requirement expressions (src/registry/requires.js): a syntax error is an error
  try { r.need = parseRequires(r.requires); } catch (e) { errors.push(`${r.id}: ${e.message}`); r.need = null; }
}
const reference = (set, id, owner, field) => check(set.has(id), `${owner}: unknown ${field} ${id}`);
for (const d of definitions.values()) {
  for (const host of d.hosts || []) reference(definitions, host, d.id, "hosted species");
  for (const verb of d.tool?.verbs || []) reference(verbs, verb, d.id, "tool verb");
  if (d.tool?.wear !== undefined) check(d.tool.wear > 0 && d.tool.wear <= 1, d.id + ": invalid tool wear");
  for (const id of d.biomes || []) if (!disabledBiomes.has(id)) reference(biomes, id, d.id, "biome");
  for (const id of [...list(d.hunt?.preys), ...list(d.needs?.diet), ...list(d.needs?.hungryDiet)]) {
    reference(definitions, id, d.id, "food or prey");
  }
  for (const id of [d.harvest?.gives, d.harvest?.also?.gives, d.crop?.gives, d.harvest?.knife?.also?.gives, d.dries?.into, d.sprouts?.plant, d.tree?.fruit, d.tree?.fallFruit, d.pollinates?.flower, d.disperses?.fruit].filter(Boolean)) {
    reference(definitions, id, d.id, "element");
  }
  for (const p of d.place || []) {
    if (!disabledTerrains.has(p.terrain)) reference(terrains, p.terrain, d.id, "placement terrain");
    check(Number.isFinite(p.order) && p.match === "fn", `${d.id}: invalid placement rule`);
  }
  for (const [tool, rule] of Object.entries(d.accepts?.combine || {})) {
    reference(definitions, tool, d.id, "combination tool");
    reference(definitions, rule.gives, d.id, "combination output");
  }
}
for (const biome of data.biome) {
  for (const id of [...biome.carcassPlants.large, ...biome.carcassPlants.small]) reference(definitions, id, biome.id, "carcass plant");
  for (const id of Object.values(biome.terrains)) reference(terrains, id, biome.id, "terrain");
  check(biome.seasons.length === 4, `${biome.id}: expected four seasons`);
}
const active = new Set(), checked = new Set();
function visit(id) {
  if (checked.has(id)) return;
  if (active.has(id)) { errors.push(`${id}: cyclic recipe prerequisite`); return; }
  const r = products.get(id);
  if (!r) return;
  active.add(id);
  for (const prerequisite of requiresNames(r.need)) {
    check(products.has(prerequisite) || knowledge.has(prerequisite), `${id}: unknown prerequisite ${prerequisite}`);
    visit(prerequisite);
  }
  active.delete(id);
  checked.add(id);
}
for (const [id, r] of products) {
  check(r.time > 0, `${id}: missing duration`);
  for (const [material, amount] of Object.entries(r.cost || {})) {
    check(definitions.has(material) || materials.has(material), `${id}: unknown ingredient ${material}`);
    check(Number.isInteger(amount) && amount > 0, `${id}: invalid quantity of ${material}`);
  }
  for (const tool of r.tools || []) reference(definitions, tool, id, "tool");
  visit(id);
}
// Follow production rules to a fixed point. An unreachable cycle cannot seed itself.
function inBiome(d, biome) {
  return d.biomes?.includes(biome.id) ?? !!biome.default;
}
for (const biome of data.biome) {
  const items = new Set(), learned = new Set();
  const rules = [];
  const canPay = type => definitions.has(type) ? items.has(type) :
    data.item.some(d => items.has(d.id) && d.materials?.includes(type));
  const availableProduct = d => !d.biomes || inBiome(d, biome);
  for (const d of [...data.flora, ...data.item, ...data.feature].filter(d => inBiome(d, biome))) {
    const mine = d.accepts?.mine;
    for (const id of [d.harvest?.gives, d.tree?.fruit, d.tree?.fallFruit]) {
      if (id && (d.place || d.grovePlacement || d.outcropPlacement)) items.add(id);
    }
    for (const id of [d.strip?.gives, d.accepts?.chop?.fruit, d.accepts?.chop?.material, mine?.gives].filter(Boolean)) {
      const verb = id === mine?.gives ? "mine" : id === d.strip?.gives ? "strip" : "chop";
      rules.push([id, () => data.item.some(tool => items.has(tool.id) && tool.tool?.verbs?.includes(verb))]);
    }
  }
  for (const d of data.fauna.filter(d => inBiome(d, biome) && d.spawn)) {
    for (const part of data.item.filter(item => d[item.animalPart?.field])) {
      rules.push([part.id, () => data.item.some(tool => items.has(tool.id) && tool.tool?.verbs?.includes("cut"))]);
    }
  }
  for (const d of data.item) for (const [tool, rule] of Object.entries(d.accepts?.combine || {})) {
    rules.push([rule.gives, () => items.has(d.id) && items.has(tool)]);
    if (rule.learns) check(knowledge.has(rule.learns), `${d.id}: combine learns unknown knowledge ${rule.learns}`);
    for (const extra of Object.keys(rule.also || {})) rules.push([extra, () => items.has(d.id) && items.has(tool)]);
  }
  for (const d of data.flora.filter(d => inBiome(d, biome) && d.harvest?.knife?.also)) {   // cut with the knife: something more (grain heads)
    rules.push([d.harvest.knife.also.gives, () => items.has(d.harvest.gives) && data.item.some(t => items.has(t.id) && t.tool?.verbs?.includes("harvestBoost"))]);
  }
  for (const t of data.terrain.filter(t => t.scoop)) {   // scooped from a ground with the jar (mud after a rain)
    rules.push([t.scoop.gives, () => data.item.some(tool => (items.has(tool.id) || learned.has(tool.id)) && tool.tool?.scoops)]);   // the jar is a container: learned, not an item
  }
  for (const d of data.item.filter(d => d.dries)) {   // hung on a drying rack (src/player/drying.js)
    rules.push([d.dries.into, () => items.has(d.id) && data.structure.some(s => s.storage?.dries && learned.has(s.id))]);
  }
  for (const d of data.item.filter(d => d.teaches)) check(knowledge.has(d.teaches), `${d.id}: teaches unknown knowledge ${d.teaches}`);
  let changed;
  do {
    changed = false;
    for (const [id, ready] of rules) if (!items.has(id) && ready()) {
      items.add(id);
      changed = true;
    }
    for (const [id, d] of knowledge) if (!learned.has(id) && meetsRequires(d.reach, item => items.has(item) || learned.has(item))) {   // builds too (the campfire for cooking)
      learned.add(id);                               // an experience: possible once what it needs exists
      changed = true;
    }
    for (const [id, r] of products) {
      if (learned.has(id) || !availableProduct(definitions.get(id)) ||
          !Object.keys(r.cost || {}).every(canPay) ||
          !meetsRequires(r.need, req => learned.has(req)) ||
          (r.tools?.length && !r.tools.some(tool => items.has(tool))) ||
          (r.station && !data.structure.some(d => learned.has(d.id) && d.station?.traits?.includes(r.station)))) continue;
      learned.add(id);
      if (!r.container && (!r.placement || r.placement === "carry")) items.add(id);
      changed = true;
    }
  } while (changed);
  for (const [id, r] of products) if (availableProduct(definitions.get(id))) {
    for (const type of Object.keys(r.cost || {})) {
      check(canPay(type), biome.id + ": " + id + " cannot source ingredient " + type);
    }
    check(learned.has(id), biome.id + ": unreachable workshop product " + id);
  }
}
for (const message of errors) console.error(message);
if (errors.length) process.exitCode = 1;
else console.log(`Validated ${definitions.size} elements, ${terrains.size} terrains and ${biomes.size} biomes`);
