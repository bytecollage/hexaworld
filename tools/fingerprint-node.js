// Drive the game scripts without drawing frames. Use --jitless for comparable runs.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { runFingerprints, DEFAULT_FP_CASES } = require("./fingerprint.js");
const root = path.join(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const noop = () => {};
const canvas = new Proxy({}, { get: () => noop });
function element() {
  return {
    addEventListener: noop, appendChild: noop, append: noop, add: noop,
    querySelector: element, querySelectorAll: () => [], getContext: () => canvas,
    classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
    style: { setProperty: noop }, dataset: {}, width: 100, height: 100, clientWidth: 100, clientHeight: 100,
  };
}
const elements = new Map();
const document = {
  documentElement: element(),
  getElementById(id) {
    if (!elements.has(id)) elements.set(id, element());
    return elements.get(id);
  },
  querySelector: element, querySelectorAll: () => [], createElement: element, addEventListener: noop, write: noop,
};
const context = vm.createContext({
  document, console, window: { addEventListener: noop }, requestAnimationFrame: noop,
  addEventListener: noop, setTimeout, clearTimeout, performance, navigator: {},
  innerWidth: 100, innerHeight: 100, devicePixelRatio: 1,
});
function evaluate(source, filename) { return vm.runInContext(source, context, { filename }); }
const manifest = "content/registry.js";
for (const [, file] of read("index.html").matchAll(/<script src="([^"]+)"/g)) {
  if (file === "src/main.js") break;
  evaluate(read(file), file);
  if (file === manifest) {
    for (const entry of evaluate("CONTENT")) {
      const contentFile = "content/" + entry;
      evaluate(read(contentFile), contentFile);
    }
  }
}
evaluate("finalizeRegistry()", "registry");
evaluate(read("tools/fp-adapter-new.js"), "tools/fp-adapter-new.js");
const cases = process.env.FP_BIOME === "desert"
  ? [{ seed: 1, test: false, biome: "desert", days: [0, 2] }]
  : process.env.FP_QUICK
    ? [{ seed: 1, test: false, days: [0, 42] }, { seed: 1, test: true, days: [0, 104] }]
    : DEFAULT_FP_CASES;
runFingerprints(evaluate("FP"), cases).then(result => {
  console.log(JSON.stringify(result));
}).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
