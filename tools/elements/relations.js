// Print stable relation keys for comparing two generated maps.
const fs = require("node:fs");
const [file = "hexaworld.html"] = process.argv.slice(2);
const input = fs.readFileSync(file, "utf8");
const match = input.match(/^const (?:D|ELEMENTS) = (\{"[^\n]+);$/m) ||
  fs.readFileSync(require("node:path").join(require("node:path").dirname(file), "docs/elements/elements.js"), "utf8")
    .match(/^const ELEMENTS = (.+);$/m);
if (!match) throw new Error(`No element data found in ${file}`);
const data = JSON.parse(match[1]);
const keys = new Set();
for (const e of [...data.tree, ...data.eco]) keys.add(`${e.f} ${e.r} ${e.t}${e.q ? " " + e.q : ""}`);
for (const e of data.src) keys.add(`${e.from} → ${e.res} (${e.tool}: ${e.act})`);
for (const e of data.hand) for (const target of e.targets) keys.add(`${e.hand} → ${target}: ${e.does}`);
console.log([...keys].sort().join("\n"));
