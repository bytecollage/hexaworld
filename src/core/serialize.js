// =====================================================================================
//  SERIALIZING THE GAME'S STATE (used by src/world/save.js)
//  - encodeGraph(roots, tokens) / decodeGraph(text, targets, tokens): JSON that keeps shared references. An object or
//    array met more than once is written whole the first time with "$id": n and then as { "$r": n }, so a beehive's
//    tree, a fawn's mother and the lists of world that point to the same pines stay the same objects after loading.
//    Set, Map, typed arrays, undefined in arrays and non-finite numbers have their own forms ($set, $map, $typed, $u,
//    $n). `tokens` maps registered definitions (DEF, RECIPES…) to a name, written as { "$def": name }. A function, a DOM
//    element or an instance of another class is an error that names where it is, so a cache that holds one fails loudly.
//    `skip` (object → field names) leaves out some fields of some objects (world's caches, the character's orders).
//    `targets` (root name → existing object, array, Set or Map) are refilled in place: const globals such as `player`
//    or `inventory` keep their identity, and every reference to them points to them.
//  - packText(text) / unpackText(packed): a small synchronous LZ77 compressor (saving must finish while the page is
//    closing, so no async CompressionStream). Its output only uses UTF-16 units below the surrogates, two ASCII
//    characters per unit for literals; the JSON is made ASCII first (\uXXXX escapes).
// =====================================================================================
function encodeGraph(roots, tokens = new Map(), skip = new Map()) {
  const seen = new Map(), path = [];                 // object → times met (first pass)
  const where = () => path.join(".") || "(root)";
  const kind = v => {
    if (Array.isArray(v)) return "array";
    if (v instanceof Set) return "set";
    if (v instanceof Map) return "map";
    if (ArrayBuffer.isView(v)) return "typed";
    const p = Object.getPrototypeOf(v);
    if (p === Object.prototype || p === null) return "object";
    throw new Error(`cannot save ${v?.constructor?.name || "an object of an unknown class"} at ${where()}`);
  };
  const children = (v, k, visit) => {
    if (k === "array") v.forEach((x, n) => visit(x, n));
    else if (k === "set") { let n = 0; for (const x of v) visit(x, n++); }
    else if (k === "map") { let n = 0; for (const [a, b] of v) { visit(a, n + "k"); visit(b, n++); } }
    else if (k === "object") { const left = skip.get(v); for (const key of Object.keys(v)) if (!left?.includes(key)) visit(v[key], key); }
  };
  function count(v, key) {
    path.push(key);
    if (typeof v === "function") throw new Error(`cannot save a function at ${where()}`);
    if (v && typeof v === "object" && !tokens.has(v)) {
      if (typeof Node !== "undefined" && v instanceof Node) throw new Error(`cannot save a DOM element at ${where()}`);
      const n = seen.get(v);
      if (n) seen.set(v, n + 1);
      else { seen.set(v, 1); children(v, kind(v), count); }
    }
    path.pop();
  }
  for (const name of Object.keys(roots)) count(roots[name], name);

  const ids = new Map(); let nextId = 0;
  function enc(v) {
    if (v === undefined) return { $u: 1 };
    if (typeof v === "number") return Number.isFinite(v) ? v : { $n: String(v) };
    if (v === null || typeof v !== "object") return v;
    if (tokens.has(v)) return { $def: tokens.get(v) };
    if (ids.has(v)) return { $r: ids.get(v) };
    const shared = seen.get(v) > 1, k = kind(v), out = {};
    if (shared) { out.$id = nextId; ids.set(v, nextId++); }
    if (k === "array") out.$a = v.map(enc);
    else if (k === "set") out.$set = [...v].map(enc);
    else if (k === "map") out.$map = [...v].map(([a, b]) => [enc(a), enc(b)]);
    else if (k === "typed") { out.$typed = v.constructor.name; out.v = Array.from(v, x => enc(x)); }
    else {
      const left = skip.get(v);
      for (const key of Object.keys(v)) {
        if (left?.includes(key)) continue;
        if (key[0] === "$") throw new Error(`cannot save a field whose name starts with $ (${key})`);
        if (v[key] !== undefined) out[key] = enc(v[key]);   // a field left undefined is left out, as JSON does
      }
      return out;
    }
    return !shared && k === "array" ? out.$a : out;   // an array met once is a plain JSON array
  }
  const out = {};
  for (const name of Object.keys(roots)) out[name] = enc(roots[name]);
  return JSON.stringify(out);
}

function decodeGraph(text, targets = {}, tokens = new Map()) {
  const byName = new Map([...tokens].map(([obj, name]) => [name, obj]));
  const ids = [];
  function dec(v, into) {
    if (v === null || typeof v !== "object") return v;
    if (Array.isArray(v)) { const a = into || []; if (into) a.length = 0; v.forEach(x => a.push(dec(x))); return a; }
    if ("$u" in v) return undefined;
    if ("$n" in v) return Number(v.$n);
    if ("$r" in v) return ids[v.$r];
    if ("$def" in v) { if (!byName.has(v.$def)) throw new Error(`unknown definition ${v.$def}`); return byName.get(v.$def); }
    if ("$a" in v) { const a = into || []; if (into) a.length = 0; if ("$id" in v) ids[v.$id] = a; v.$a.forEach(x => a.push(dec(x))); return a; }
    if ("$set" in v) { const s = into || new Set(); if (into) s.clear(); if ("$id" in v) ids[v.$id] = s; v.$set.forEach(x => s.add(dec(x))); return s; }
    if ("$map" in v) { const m = into || new Map(); if (into) m.clear(); if ("$id" in v) ids[v.$id] = m; v.$map.forEach(([a, b]) => m.set(dec(a), dec(b))); return m; }
    if ("$typed" in v) { const t = new globalThis[v.$typed](v.v.length); if ("$id" in v) ids[v.$id] = t; v.v.forEach((x, n) => { t[n] = dec(x); }); return t; }
    const o = into || {};
    if (into) for (const key of Object.keys(o)) delete o[key];
    if ("$id" in v) ids[v.$id] = o;
    for (const key of Object.keys(v)) if (key !== "$id") o[key] = dec(v[key]);
    return o;
  }
  const data = JSON.parse(text), out = {};
  for (const name of Object.keys(data)) out[name] = dec(data[name], targets[name]);
  return out;
}

// ---- compression: LZ77 over ASCII text, written as UTF-16 units below 0xD800
//  unit < 0x4000: two literal characters (c1 << 7 | c2; c2 = 0: only one)
//  0x4000 + (length - LZ_MIN), then the distance back (1 … LZ_WINDOW): a copy of earlier text
const LZ_MIN = 4, LZ_MAX_LEN = 0x3FFF + LZ_MIN, LZ_WINDOW = 0xD7FF, LZ_CHAIN = 48;
const asciiJSON = text => text.replace(/[\u007f-￿]/g, c => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
function packText(text) {
  const s = asciiJSON(text), n = s.length, out = [];
  const head = new Int32Array(1 << 16).fill(-1), prev = new Int32Array(n);
  const key = p => ((s.charCodeAt(p) * 31 + s.charCodeAt(p + 1)) * 31 + s.charCodeAt(p + 2)) * 31 + s.charCodeAt(p + 3) & 0xFFFF;
  const insert = p => { if (p + 3 < n) { const h = key(p); prev[p] = head[h]; head[h] = p; } };
  let lit = [];
  const flush = () => { for (let k = 0; k < lit.length; k += 2) out.push(String.fromCharCode(lit[k] << 7 | (lit[k + 1] || 0))); lit = []; };
  for (let p = 0; p < n;) {
    let best = 0, dist = 0;
    if (p + LZ_MIN <= n) {
      for (let c = head[key(p)], tries = LZ_CHAIN; c >= 0 && p - c <= LZ_WINDOW && tries--; c = prev[c]) {
        if (s.charCodeAt(c + best) !== s.charCodeAt(p + best)) continue;
        let l = 0; const max = Math.min(LZ_MAX_LEN, n - p);
        while (l < max && s.charCodeAt(c + l) === s.charCodeAt(p + l)) l++;
        if (l > best) { best = l; dist = p - c; if (l === max) break; }
      }
    }
    if (best >= LZ_MIN) {
      flush();
      out.push(String.fromCharCode(0x4000 + best - LZ_MIN, dist));
      for (const end = p + best; p < end; p++) insert(p);
    } else { lit.push(s.charCodeAt(p)); insert(p); p++; }
  }
  flush();
  return out.join("");
}
function unpackText(packed) {
  const out = [];                                    // character codes
  for (let k = 0; k < packed.length; k++) {
    const u = packed.charCodeAt(k);
    if (u < 0x4000) { out.push(u >> 7); if (u & 127) out.push(u & 127); continue; }
    const len = u - 0x4000 + LZ_MIN, dist = packed.charCodeAt(++k), from = out.length - dist;
    if (!(dist > 0) || from < 0) throw new Error("damaged save");
    for (let l = 0; l < len; l++) out.push(out[from + l]);
  }
  let s = "";
  for (let k = 0; k < out.length; k += 8192) s += String.fromCharCode.apply(null, out.slice(k, k + 8192));
  return s;
}
// a quick check of a text (FNV-1a), to notice a save that was cut or damaged
function textCheck(s) { let h = 2166136261; for (let k = 0; k < s.length; k++) h = Math.imul(h ^ s.charCodeAt(k), 16777619); return h >>> 0; }
