// Create an element definition from a registered example.
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const [kind, id, likeFlag, example, biomeFlag, biome] = process.argv.slice(2);
const manifest = path.join(root, "content", "registry.js");
const source = fs.readFileSync(manifest, "utf8");
const valid = value => /^[a-z][A-Za-z0-9]*$/.test(value || "");
if (!["fauna", "flora", "items", "structures"].includes(kind) || !valid(id) || !valid(example) || !valid(biome) ||
    likeFlag !== "--like" || biomeFlag !== "--biome") {
  throw new Error("Usage: node tools/new-element.js fauna camel --like deer --biome desert");
}
const definitions = require("./elements/extract.js")();
if (!definitions.biome.some(d => d.id === biome)) throw new Error(`Unknown biome ${biome}`);
if (Object.values(definitions).some(group => Array.isArray(group) && group.some(d => d.id === id))) {
  throw new Error(`Content ID already registered: ${id}`);
}
const files = [...source.matchAll(/"([^"]+\.js)"/g)].map(m => m[1]);
const examplePath = files.find(f => f.endsWith(`${kind}/${example}.js`));
if (!examplePath) throw new Error(`Example not found: ${example}`);
const name = id.replace(/([A-Z])/g, " $1");
const title = name[0].toUpperCase() + name.slice(1);
const relative = `biomes/${biome}/${kind}/${id}.js`;
const filename = path.join(root, "content", relative);
let definition = fs.readFileSync(path.join(root, "content", examplePath), "utf8");
definition = definition.replace(new RegExp(`\\b${example}\\b`, "g"), id)
  .replace(/\n  biomes: \[[^\n]*\],/, "")
  .replace(`id: "${id}",`, `id: "${id}",\n  biomes: ["${biome}"],`)
  .replace(/name: (?:\{ one: "[^"]+", many: "[^"]+" \}|"[^"]+")/, kind === "fauna"
    ? `name: { one: "${title}", many: "${title}s" }` : `name: "${title}"`);
fs.mkdirSync(path.dirname(filename), { recursive: true });
fs.writeFileSync(filename, definition, { flag: "wx" });
fs.writeFileSync(manifest, source.replace(/(\n\];)/, `\n  "${relative}",$1`));
console.log(`Created content/${relative}. Review its diet, habitat, recipe or placement for the target biome.`);
