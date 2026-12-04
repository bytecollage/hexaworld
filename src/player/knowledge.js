// =====================================================================================
//  KNOWLEDGE MOMENTS: experiences the engine notices (a night outdoors) and pointers, the character's clues about what
//  to learn next. Pointers are content: `pointers: [{ on, lines, leadsTo, carrying }]` on an item or structure:
//    on: "get"    said when the character gets that item (gathered, cut, made…); with `carrying`, only while carrying that too;
//    on: "carry"  said when the character starts carrying all of `carrying` (a requirement expression);
//    on: "dusk"   said at dusk, outdoors and without light;
//    on: "near"   said when the character is within `reach` reference cells of one lying in the world (a coconut on the sand);
//                 with `when(o)`, only one for which it is true (tall grass gone to seed).
//  leadsTo: what it points to (a requirement expression; default: the definition itself). A pointer is said each time its
//  moment comes, at most once every POINTER_WAIT real seconds (or its own `wait`), until what it leads to is known; then
//  never again. `once: true`: each of its lines is said only once (when all were said, it is done).
// =====================================================================================
const POINTER_WAIT = 10;                              // real seconds between two times the same pointer is said
let POINTERS = null;
function pointerList() {                              // built once from the content (after finalizeRegistry)
  if (POINTERS) return POINTERS;
  POINTERS = [];
  for (const d of [...Registry.items, ...Registry.structures, ...Registry.flora]) (d.pointers || []).forEach((p, k) => POINTERS.push({
    ...p, of: d.id, key: d.id + ":" + k,
    goal: p.leadsTo === undefined ? d.id : p.leadsTo ? parseRequires(p.leadsTo) : null,   // leadsTo: "" or null: no goal yet (always said)
    holding: p.carrying ? parseRequires(p.carrying) : null, saidAt: -Infinity, last: -1, was: false, unsaid: p.lines.map((_, k) => k),
  }));
  return POINTERS;
}
function sayPointer(p) {
  if (p.goal && meetsRequires(p.goal, knows)) return false;   // its goal is known: it has done its job
  const now = performance.now() / 1000;
  if (now - p.saidAt < (p.wait ?? POINTER_WAIT)) return false;
  let k;
  if (p.once) {                                       // each line once, in order: then it is done
    if (!p.unsaid.length) return false;
    k = p.unsaid.shift();
  } else {
    k = Math.floor(Math.random() * p.lines.length);
    if (p.lines.length > 1 && k === p.last) k = (k + 1) % p.lines.length;   // never the same line twice in a row
  }
  p.saidAt = now; p.last = k;
  notifyHint(p.lines[k]);
  return true;
}
function obtained(type) {                             // the character got something (store, toHand, a carried container)
  if (world.testMap) return;
  if (DEF[type]?.teaches && !known.has(DEF[type].teaches)) learn(DEF[type].teaches);   // getting it is an experience (grain heads)
  for (const p of pointerList()) if (p.on === "get" && p.of === type && (!p.holding || meetsRequires(p.holding, t => amountOf(t) > 0))) sayPointer(p);   // `carrying`: only while carrying that too
}
// ---- slow systems tick (loop.js): carrying, dusk and the night outdoors
let duskSaidDay = -1, nightClock = null;
function watchKnowledge() {
  if (world.testMap || player.dead || player.i < 0) return;
  for (const p of pointerList()) if (p.on === "near" && !(p.goal && meetsRequires(p.goal, knows)) && !(p.once && !p.unsaid.length)) {   // one lying close by
    if (cellsAround(player.i, cellsFor(p.reach || 3)).some(i => objs(i).some(o => o.type === p.of && (!p.when || p.when(o))))) sayPointer(p);
  }
  for (const p of pointerList()) if (p.on === "carry") {
    const now = meetsRequires(p.holding, t => amountOf(t) > 0);
    if (now && !p.was) sayPointer(p);
    p.was = now;
  }
  const outdoors = !player.inside && !player.sleeping;
  if (currentPhase().name === "Dusk" && duskSaidDay !== clock.day && outdoors && !characterLit()) {
    duskSaidDay = clock.day;
    for (const p of pointerList()) if (p.on === "dusk") sayPointer(p);
  }
  // a night outdoors: awake and outside a shelter when the clock passes the middle of the night
  const mid = (season().day + season().dusk + 1) / 2;
  if (nightClock && nightClock.day === clock.day && nightClock.t < mid && clock.t >= mid && outdoors) { learn("nightOutside"); moveMind(-BODY.mind.nightOutside); }   // a night outdoors also lowers the mind
  nightClock = { day: clock.day, t: clock.t };
}
