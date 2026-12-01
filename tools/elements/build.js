// Dev tool: builds hexaworld.html, the element map (how every species, plant, item and building depends on and
// interacts with the others). Run it with `node tools/elements/build.js` after changing content or game rules.
//   - Content traits are read from the definitions (extract.js): preys, diets, fruit, sprouts, harvest, strip,
//     combinations, fuel, recipes and builds.
//   - Pictures come from pictures.json, made from the running game by capture.sh (run it when a drawing changes).
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const D = require("./extract.js")(ROOT);
const N = {};            // id -> { name, kind, sub }
const add = (id, name, kind, sub = "") => { if (!N[id]) N[id] = { name, kind, sub }; return id; };
const nameOf = d => typeof d.name === "string" ? d.name : d.name?.one ?? d.id;
const S = x => x?.set ?? x ?? [];

// ---- nodes
const recipeGroup = {};
for (const r of D.recipes) recipeGroup[r.id] = r.group;
const PRODUCTS = new Set([...D.recipes.map(r => r.id), ...Object.keys(D.builds)]);
for (const d of D.item) add(d.id, nameOf(d), PRODUCTS.has(d.id) ? ({ crafts: "craft", tools: "tool", fire: "fire", containers: "container", workbench: "workbench" })[recipeGroup[d.id]] : "resource");
for (const r of D.recipes) add(r.id, r.name, ({ crafts: "craft", tools: "tool", fire: "fire", containers: "container", workbench: "workbench" })[r.group]);
for (const [id, b] of Object.entries(D.builds)) add(id, b.name.replace(/ \(.*\)/, ""), b.group === "containers" ? "container" : "build");
for (const d of D.flora) add(d.id, nameOf(d), "plant", d.tree ? "tree" : "");
for (const d of D.feature) add(d.id, nameOf(d), "feature");
for (const d of D.structure) add(d.id, nameOf(d), PRODUCTS.has(d.id) ? N[d.id]?.kind : "build");
for (const d of D.fauna) add(d.id, nameOf(d), d.hunt ? "predator" : "animal", S(d.tags).includes?.("underwater") || S(d.tags).includes?.("drawnInWater") ? "water" : "");
add("flowers", "Flowers", "plant");
add("carcass", "Carcass", "special"); for (const b of D.biome) {
  const source = add(b.water, b.water === "lake" ? "Lake water" : "Oasis", "special");
  (N[source].biomes ||= []).push(b.id);
} add("water", "Water", "resource");
add("sapling", "Sapling", "resource"); add("live", "Live animal", "resource"); add("wood", "Wood", "resource");

N.house.name = "House";
for (const d of [...D.fauna, ...D.flora, ...D.item, ...D.structure, ...D.feature]) {
  const node = N[d.id];
  node.biomes = d.biomes || (d.recipe || d.build ? D.biome.map(b => b.id) : ["temperate"]);
  node.summary = d.doc?.summary;
}
for (const d of D.terrain) {
  const id = "terrain-" + d.id;
  add(id, d.name, "terrain");
  N[id].biomes = D.biome.filter(b => Object.values(b.terrains).includes(d.id)).map(b => b.id);
  if (!N[id].biomes.length && d.scoop) N[id].biomes = D.biome.filter(b => b.default).map(b => b.id);   // mud: made by the weather, not by a biome
}

// ---- 1. crafting tree
const tree = [];
const all = [...D.recipes, ...Object.entries(D.builds).map(([id, b]) => ({ id, ...b }))];
for (const r of all) {
  for (const [m, q] of Object.entries(r.cost || {})) {
    const category = ![...D.item, ...D.structure].some(d => d.id === m);
    const sources = category ? D.item.filter(d => d.materials?.includes(m)).map(d => d.id) : [m];
    for (const f of sources) tree.push({ f, t: r.id, r: "cost", q, ...(category ? { category: m } : {}) });
  }
  for (const p of r.requires || []) tree.push({ f: p, t: r.id, r: "learn" });
  for (const p of r.tools || []) tree.push({ f: p, t: r.id, r: "tool" });
  const station = D.structure.find(d => d.station === r.station && d.workTools);   // made at a workbench, with its work tools
  if (station) for (const p of [station.id, ...station.workTools]) tree.push({ f: p, t: r.id, r: "tool" });
}
const extra = {};          // per product: needsFire, container, hidden, text
for (const r of all) extra[r.id] = { fire: r.station === "fire", workbench: r.station === "workbench", container: r.container || 0, hidden: !!r.hidden, text: r.text };

// ---- 2. where things come from: { res, from, tool, act, amt, file }
const src = [];
const S1 = (res, from, tool, act, amt, file) => src.push({ res, from, tool, act, amt, file });
const fromVerb = (res, from, verb, act, amt, file) => {
  for (const tool of D.item.filter(d => d.tool?.verbs?.includes(verb))) {
    S1(res, from, tool.id, act, amt, file);
  }
};
for (const t of D.terrain) if (t.scoop) fromVerb(t.scoop.gives, "terrain-" + t.id, "fill", "scoop it (left by a lake after a rain)", t.scoop.amount, "src/sim/weather.js");
for (const d of [...D.item, ...D.flora]) {
  const h = d.harvest; if (!h) continue;
  if (h.stack) { S1("pile", d.id, "hand", "pick up a pile", "the whole stack it holds", "content/items/pile.js"); continue; }
  const k = d.harvest.knife;
  S1(h.gives, d.id, "hand", d.id === h.gives ? "gather from the ground" : "gather", `${h.time} s`, "src/player/gathering.js");
  if (k) fromVerb(h.gives, d.id, "harvestBoost", "gather with a tool", `×${k.more} in ×${k.faster} the time`, "src/player/gathering.js");
}
for (const d of D.flora) if (d.strip) fromVerb(d.strip.gives, d.id, "strip", "strip without felling", `${d.strip.amount}${d.strip.adultAmount ? "-" + d.strip.adultAmount : ""}, again after ${d.strip.rest} day`, "src/player/tools.js");
for (const d of D.flora) if (d.tree) {
  const chop = d.accepts?.chop;
  if (chop) {
    fromVerb(chop.material, d.id, "chop", "chop down", chop.wood.join(" / "), "src/player/tools.js");
    if (chop.fruit) fromVerb(chop.fruit, d.id, "chop", "chop down", chop.amount.join(" / "), "src/player/tools.js");
  }
  if (d.tree.fruit) S1(d.tree.fruit, d.id, "nature", "drops it in summer", "1-2 at its foot", "src/sim/flora.js");
  if (d.tree.knock) fromVerb(d.tree.fruit, d.id, "knock", "throw stones at it (summer)", `1 per hit, ${d.tree.knock.max} a year`, "src/player/tools.js");
  if (d.tree.fallFruit) S1(d.tree.fallFruit, d.id, "nature", "left when it dies", "1-3", "src/sim/flora.js");
  const burn = d.accepts?.burn;
  if (burn) fromVerb(burn.gives, d.id, "burn", "burn it (wildfire)", burn.amount.join(" / "), "src/sim/wildfire.js");
}
for (const d of D.feature) {
  const mine = d.accepts?.mine;
  if (mine) fromVerb(mine.gives, d.id, "mine", "break off rock", String(mine.amount), "src/player/capture.js");
}
for (const d of D.fauna) {
  const tags = S(d.tags);
  if (tags.includes("huntable") || tags.includes("stunnable") || tags.includes("bird")) {
    fromVerb("meat", d.id, "cut", "cut a dead one", `${d.meat || 1}`, "src/player/tools.js");
    for (const part of D.item) if (d[part.animalPart?.field]) fromVerb(part.id, d.id, "cut", "cut a dead one", String(d[part.animalPart.field]), "src/player/tools.js");
  }
  if (tags.includes("fish")) fromVerb("meat", d.id, "fish", "spear one", `${d.meat || 1}`, "src/player/capture.js");
  if (d.grab) fromVerb("meat", d.id, "finishOff", "grab for meat", d.grab.amount?.join(" / ") || "1", "src/player/tools.js");
  if (d.grab) S1("live", d.id, "hand", "grab it", "alive", "src/player/tools.js");
  if (tags.includes("stunnable")) fromVerb("live", d.id, "stun", "stun it, then take it", "alive", "src/player/tools.js");
  if (d.needs?.diet?.takesBait || (d.needs?.diet?.set && tags.includes("smallMammal"))) {
    for (const trap of D.structure.filter(d => d.accepts?.bait)) S1("live", d.id, trap.id, "baited trap", "alive", "src/player/capture.js");
  }
}
for (const d of D.item.filter(d => d.animalPart?.wildfireMinimum)) fromVerb(d.id, "carcass", "burn", "burnt by a wildfire", d.name, "src/sim/wildfire.js");
for (const d of D.item) for (const [hand, u] of Object.entries(d.accepts?.combine || {})) S1(u.gives, d.id, hand, `Ctrl+click ${u.take} in the inventory`, `${u.amount}`, "src/player/combine.js");
for (const d of D.flora) if (d.plantable) fromVerb("sapling", d.id, "dig", "dig it up", "1 sapling", "src/player/capture.js");
for (const d of D.item.filter(d => d.tool?.fill)) {
  for (const source of new Set(D.biome.map(b => b.water))) S1(d.tool.fill.resource, source, d.id, "fill", String(d.tool.fill.amount), "src/player/capture.js");
}
for (const r of D.recipes) if (Object.keys(r.cost).length) S1(r.id, "workshop", "workshop", "craft", Object.entries(r.cost).map(([m, q]) => `${q} ${m}`).join(" + "), "src/player/crafting.js");

// ---- 3. ecosystem
const eco = [];
const E = (f, t, r, note) => { if (N[f] && N[t]) eco.push({ f, t, r, note }); };
for (const d of D.fauna) {
  for (const x of S(d.needs?.diet)) E(x, d.id, "eats");
  for (const x of S(d.needs?.hungryDiet)) E(x, d.id, "starving", "only when very hungry");
  for (const x of S(d.hunt?.preys)) E(x, d.id, "hunts", d.hunt.wades && D.fauna.find(f => f.id === x && S(f.tags).includes("fish")) ? `wading up to ${d.hunt.wades} cells from the shore` : undefined);
  if (d.hunt?.groundBirds) for (const b of D.fauna) if (S(b.tags).includes("bird") && b.id !== d.id) E(b.id, d.id, "hunts", "when it stands on the ground");
  if (d.hunt?.fallbackFood) E(d.hunt.fallbackFood, d.id, "starving", "when it finds no prey");
  for (const x of S(d.chasesOff?.ids)) E(d.id, x, "rival", "chases it off");
  if (S(d.tags).includes("bigPrey") || d.leavesCarcass) E(d.id, "carcass", "carcass", S(d.tags).includes("bigPrey") ? "left when it is hunted" : "left when it dies");
  if (d.hunt?.mode === "scavenger") E("carcass", d.id, "eats", "searches up to 14 cells");
  if (d.home && d.home !== "grove") E(d.home, d.id, "home");
  if (d.breed?.nest) { E(d.id, d.breed.nest, "cycle"); E(d.breed.nest, d.id, "cycle"); }
}
for (const d of D.fauna) {
  if (d.disperses) {
    const plant = D.item.find(item => item.id === d.disperses.fruit)?.sprouts?.plant;
    if (plant) {
      E(plant, d.id, "eats", "feeds on tree fruit");
      E(d.id, plant, "cycle", "disperses seeds");
    }
  }
  if (d.pollinates) {
    E(d.pollinates.flower, d.id, "eats", "flowers support pollinators");
    for (const plant of D.flora.filter(p => p.pollinated)) E(d.id, plant.id, "pollinates", "increases fruit production");
  }
}
for (const b of D.biome) for (const plant of new Set([...b.carcassPlants.large, ...b.carcassPlants.small])) E("carcass", plant, "fertilizes");
for (const d of D.flora) {
  for (const species of d.hosts || []) E(d.id, species, "home");
  if (d.tree?.fruit) E(d.id, d.tree.fruit, "cycle", "drops it in summer");
  else if (d.tree?.fallFruit) E(d.id, d.tree.fallFruit, "cycle", "left when it dies");
  if (d.tree?.shelter) for (const a of D.fauna.filter(animal => animal.home === "grove")) E(d.id, a.id, "home", "groves are shelter");
}
for (const d of D.item) if (d.sprouts) E(d.id, d.sprouts.plant, "cycle", d.id === "berries" ? "sown by hand" : "sprouts when it rots");
for (const d of D.flora.filter(d => d.berries && d.harvest?.gives)) E(d.id, d.harvest.gives, "cycle", `${d.berries.perSeason} per season`);

// ---- 4. in your hand: { hand, target, does, result, file }
const hand = [];
const H = (h, targets, does, result, file) => hand.push({ hand: h, targets, does, result, file });
const fa = D.fauna, ids = f => fa.filter(f).map(d => d.id);
const huntable = ids(d => S(d.tags).includes("huntable"));
const verbDocs = {
  chop: [D.flora.filter(d => d.accepts?.chop), "chop", "wood and fruit"],
  throw: [fa.filter(d => huntable.includes(d.id)), "throw", "hunts an animal"],
  shoot: [fa.filter(d => huntable.includes(d.id) || S(d.tags).includes("bird")), "shoot", "hunts an animal (birds on the ground)"],
  fish: [fa.filter(d => S(d.tags).includes("fish")), "fish", "one fish: meat"],
  stun: [fa.filter(d => S(d.tags).includes("stunnable")), "stun", "temporarily stuns"],
  knock: [D.flora.filter(d => d.tree?.knock), "knock", "its fruit falls (summer)"],
  cut: [[{ id: "carcass" }], "cut", "meat, hide, bones"],
  strip: [D.flora.filter(d => d.strip), "strip", "branches"],
  dismantle: [D.structure.filter(d => d.accepts?.dismantle), "dismantle", "recovers materials"],
  mine: [D.feature.filter(d => d.accepts?.mine), "mine", "stones"],
  dig: [D.flora.filter(d => d.plantable), "dig", "a sapling"],
  burn: [[...D.flora, ...D.item.filter(d => d.layer === "low" && d.fuel)], "burn", "starts a wildfire"],
  fill: [[...new Set(D.biome.map(b => b.water))].map(id => ({ id })), "fill", "fresh water"],
};
for (const d of D.item) for (const verb of d.tool?.verbs || []) {
  const doc = verbDocs[verb];
  if (doc) H(d.id, doc[0].map(target => target.id), doc[1], doc[2], "src/player/verbs.js");
}
H("seed", D.item.filter(d => d.sprouts).map(d => d.id), "sow it on free ground", D.item.filter(d => d.sprouts).map(d => `${d.id} → ${d.sprouts.plant}`).join(", "), "src/player/capture.js");
H("sapling", ["sapling"], "replant it", "the plant, growing in a day", "src/player/capture.js");
for (const d of D.structure.filter(d => d.accepts?.bait)) H(d.id, [d.id], "place and bait", "catches compatible animals alive", "src/player/capture.js");
H("hand", D.item.filter(d => d.harvest).map(d => d.id).concat(D.flora.filter(d => d.harvest).map(d => d.id)), "gather", "into the inventory", "src/player/gathering.js");
H("hand", ids(d => d.grab), "grab it", "a live animal", "src/player/tools.js");
H("hand", D.structure.filter(d => d.accepts?.feed).map(d => d.id), "feed it", "throws one unit of fuel", "src/player/work.js");
H("hand", D.structure.filter(d => d.accepts?.enter || d.accepts?.openChest || d.accepts?.openCage).map(d => d.id), "enter or open", "safety, sleep, storage", "src/ui/containers.js");
H("hand", D.structure.filter(d => d.accepts?.useWorkbench).map(d => d.id), "stand next to it", "enables, in their own menus: " + D.recipes.filter(r => r.station === "workbench").map(r => r.name.toLowerCase()).join(", "), "src/ui/workshop.js");
for (const d of D.item) for (const [tool, rule] of Object.entries(d.accepts?.combine || {})) {
  H(tool, [d.id], "Ctrl+click in a slot", rule.gives, "src/player/combine.js");
}

const danger = fa.filter(d => d.hunt?.threatensPlayer || d.provoke).map(d => ({ id: d.id, how: d.hunt?.threatensPlayer, provoke: d.provoke ? { radius: d.provoke.radius, times: d.provoke.times, kills: d.provoke.kills } : null }));
const fuel = [...D.item, ...D.flora].filter(d => d.fuel).map(d => ({ id: d.id, days: d.fuel })).sort((a, b) => b.days - a.days);
const captive = fa.filter(d => d.live).map(d => ({ id: d.id, diet: d.live.diet || [...S(d.needs?.diet)] }));

// ---- pictures as the game shows them (pictures.json, made by capture.sh from the running game)
const IC = fs.existsSync(path.join(__dirname, "pictures.json")) ? require("./pictures.json") : { draw: {}, icon: {}, emoji: {} };
const svgUri = v => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(v.includes("xmlns") ? v : v.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"'));
const UI_KINDS = new Set(["resource", "craft", "tool", "fire", "container", "workbench", "build"]);   // seen in the inventory or the workshop
const img = {};
for (const id of Object.keys(N)) {
  const ui = IC.icon[id] ? { src: svgUri(IC.icon[id]) } : IC.emoji[id] ? { emoji: IC.emoji[id] } : null;
  const map = IC.draw[id] ? { src: IC.draw[id], map: true } : null;
  const pic = UI_KINDS.has(N[id].kind) ? ui || map : map || ui;
  if (pic) img[id] = pic;
}
if (img.axe) img.groundAxe = img.axe;   // the thrown axe lying on the ground
img.sapling = { emoji: IC.emoji.sapling_tallGrass || "🌱" }; img.water = { emoji: "💧" };
if (IC.draw.waterLily) img.lake = { src: IC.draw.waterLily, map: true };
const DATA = { biomes: D.biome.map(({ id, name }) => ({ id, name })), nodes: N, tree, extra, src, eco, hand, danger, fuel, captive };
const tpl = fs.readFileSync(path.join(__dirname, "template.html"), "utf8");
const today = new Date().toISOString().slice(0, 10);
const assets = path.join(ROOT, "docs", "elements");
fs.mkdirSync(assets, { recursive: true });
fs.writeFileSync(path.join(assets, "elements.js"), `const ELEMENTS = ${JSON.stringify(DATA)};\n`);
fs.writeFileSync(path.join(assets, "pictures.js"), `const ELEMENT_PICTURES = ${JSON.stringify(img)};\n`);
fs.writeFileSync(path.join(ROOT, "hexaworld.html"), tpl.replaceAll("{{GENERATED}}", today));
console.log("hexaworld.html:", Object.keys(N).length, "elements,", tree.length + src.length + eco.length, "relations,", Object.keys(img).length, "pictures");
