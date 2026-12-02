// =====================================================================================
//  REQUIREMENT EXPRESSIONS: what a recipe or build is learned from, written as it reads.
//    requires: "(crackedCoconut || knife) && rope"      names, &&, ||, parentheses (&& binds tighter than ||)
//    requires: ["knife", "hammer"]                      a plain list means all of them ("knife && hammer")
//  parseRequires() turns it once into a tree: a name (string), { all: [...] } or { any: [...] }.
//  A classic script with no dependency: the game loads it before registry.js, and the Node tools
//  (tools/validate.js, tools/elements/build.js) load the same file through module.exports.
// =====================================================================================
function parseRequires(src) {
  if (src == null) return null;
  if (Array.isArray(src)) return src.length ? (src.length === 1 ? src[0] : { all: src.slice() }) : null;
  if (typeof src !== "string") throw new Error("requires must be a string or a list");
  const tokens = src.match(/\(|\)|&&|\|\||[A-Za-z_]\w*/g) || [];
  if (tokens.join("") !== src.replace(/\s+/g, "")) throw new Error(`bad characters in requires "${src}"`);
  let k = 0;
  const group = (kind, parts) => parts.length === 1 ? parts[0] : { [kind]: parts.flatMap(p => p[kind] || [p]) };
  const or = () => { const parts = [and()]; while (tokens[k] === "||") { k++; parts.push(and()); } return group("any", parts); };
  const and = () => { const parts = [atom()]; while (tokens[k] === "&&") { k++; parts.push(atom()); } return group("all", parts); };
  const atom = () => {
    const t = tokens[k++];
    if (t === "(") { const e = or(); if (tokens[k++] !== ")") throw new Error(`missing ")" in requires "${src}"`); return e; }
    if (!t || !/^[A-Za-z_]/.test(t)) throw new Error(`a name was expected in requires "${src}"`);
    return t;
  };
  const tree = or();
  if (k !== tokens.length) throw new Error(`unexpected "${tokens[k]}" in requires "${src}"`);
  return tree;
}
// is it met? has(name) says whether one name is true
function meetsRequires(t, has) {
  if (!t) return true;
  if (typeof t === "string") return has(t);
  return t.all ? t.all.every(x => meetsRequires(x, has)) : t.any.some(x => meetsRequires(x, has));
}
// every name in it, once
function requiresNames(t, out = []) {
  if (!t) return out;
  if (typeof t === "string") { if (!out.includes(t)) out.push(t); return out; }
  for (const x of t.all || t.any) requiresNames(x, out);
  return out;
}
// the part still missing (null when it is met): for an "or", every branch (none is met)
function missingRequires(t, has) {
  if (meetsRequires(t, has)) return null;
  if (typeof t === "string") return t;
  if (t.any) return t;
  const parts = t.all.map(x => missingRequires(x, has)).filter(Boolean);
  return parts.length === 1 ? parts[0] : { all: parts };
}
// in words: "a knife and a hammer", "crack a coconut or make a knife"; leaf(name) gives each name's words
function describeRequires(t, leaf) {
  if (!t) return "";
  if (typeof t === "string") return leaf(t);
  const words = (t.all || t.any).map(x => typeof x === "string" ? leaf(x) : "(" + describeRequires(x, leaf) + ")");
  const joint = t.all ? " and " : " or ";
  return words.length < 2 ? words.join("") : words.slice(0, -1).join(", ") + joint + words[words.length - 1];
}
// the names that sit inside an "or" (the element map draws them as alternatives)
function alternativeNames(t, inside = false, out = new Set()) {
  if (!t) return out;
  if (typeof t === "string") { if (inside) out.add(t); return out; }
  for (const x of t.all || t.any) alternativeNames(x, inside || !!t.any, out);
  return out;
}
if (typeof module !== "undefined") module.exports = { parseRequires, meetsRequires, requiresNames, missingRequires, describeRequires, alternativeNames };
