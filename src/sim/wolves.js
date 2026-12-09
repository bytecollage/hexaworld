// =====================================================================================
//  WOLVES (milestone 2): a pack comes every WOLF.every full moons, from the WOLF.first one of the game (the 3rd, 6th…): at dusk,
//  WOLF.pack wolves arrive WOLF.arrive cells from the character (or a random land cell when there is none) and leave at dawn.
//  They know where the character is all night. Each wolf, by priority:
//   - the character in the open, anywhere (never inside a house or by a fire): at most WOLF.attackers at once, a bite of
//     WOLF.bite every WOLF.biteEvery s;
//   - the character's things within WOLF.reach cells of it or of one of its houses (raidTargets): penned and caged animals
//     (a fence post in the way is pushed down: a plain one in WOLF.push s, a woven one or a gate in WOLF.pushHard s), tame
//     animals and dogs, meat hung on a drying rack or lying on the ground (eaten);
//   - wild prey (deer, peccaries, rabbits) within WOLF.prey cells;
//   - with none of these, they lurk WOLF.lurk cells from the character (outside its house, around its fire).
//  A kill is eaten for WOLF.eat days. Fire keeps them WOLF.fire cells off. They trample the crops they walk over. Near the
//  character's house they howl: the mind goes down WOLF.mind an hour and it cannot sleep (wolvesAround).
//  Hits (`toughness`, src/player/capture.js and tools.js through woundOrKill): the first wounds it: down for WOLF.down
//  real s, then limping at WOLF.limp of its speed away for the rest of the night; at dawn it lies in the nearest grove,
//  and at the next dusk it heals and leaves. Only a wounded wolf is held by the lasso.
// =====================================================================================
const WOLF = { first: 3, every: 3, pack: [3, 5], arrive: [15, 20], reach: 30, prey: 15, attackers: 2, bite: 14, biteEvery: 2,
               biteReach: 0.5, push: 10, pushHard: 30, cage: 5, rack: 3, eat: 0.04, down: 4, limp: 0.4, lair: 10, gone: 40, lurk: 5,
               fire: 3, near: 8, mind: 5 };
const WOLF_PREYS = new Set(["deer", "peccary", "rabbit", "dog"]);
const SAY_WOLF = {
  howl: ["Wolves… I can hear them howling", "Howling… wolves are out tonight", "The full moon brought the wolves"],
  sleepless: ["The wolves won't let me sleep", "Howling outside… I can't sleep", "Not with the wolves at the door"],
  rack: ["The wolves are eating my meat!", "The wolves got into the drying rack!"],
  bite: ["A wolf bit me! I need a fire or a shelter", "The wolves are on me!", "Another bite… I have to get inside"],
  kills: "The wolves caught you in the open on a full-moon night.",
  post: ["The wolves broke through the fence!", "A post gave way: the wolves are in the pen"],
  wounded: ["I wounded it! It is down", "Hit! It is limping now"],
  strong: ["It is too strong for the rope: I would have to wound it first", "Not while it is unhurt: the rope would not hold"],
};
const wolfSeconds = s => s / DAY_DURATION;
const cellPos = (a, i) => { const [x, y] = toPixel(...world.cells[i]); const [dx, dy] = wrapDelta(x - a.x, y - a.y); return [a.x + dx, a.y + dy]; };
// the full moons are numbered from the start (one every MOON_DAYS days, src/sim/weather.js): theirs are the WOLF.first one and then one in WOLF.every
const fullMoonNumber = day => Math.floor((day - 1) / MOON_DAYS) + 1;
const wolfMoon = day => { const n = fullMoonNumber(day); return n >= WOLF.first && (n - WOLF.first) % WOLF.every === 0; };
// ---- slow systems (and simulate): a pack arrives at dusk on a full moon; at dawn they leave
function updateWolves() {
  const phase = currentPhase().name;
  if (phase !== "Day" && world.wolfNight !== clock.day) {   // from dusk on (a short winter dusk can go by between two ticks, or asleep)
    world.wolfNight = clock.day;
    const here = world.animals.some(a => a.type === "wolf" && a.pack && !a.dead && !a.leaving && !a.wounded);   // a game saved with them already here
    if (moonPhase().name === "Full moon" && wolfMoon(clock.day) && !here) packArrives();
  }
  if (phase === "Day") for (const a of world.animals) if (a.type === "wolf" && !a.dead && !a.wounded && !a.led && !a.tether && !a.leaving) { a.leaving = true; a.attacksPlayer = null; }
  const now = gameDay(), hours = Math.max(0, now - (world.wolfMindAt ?? now)) * 24; world.wolfMindAt = now;
  if (player.inside && wolvesAround()) {             // howling at the door: no sleep, and the mind goes down
    if (hours) moveMind(-WOLF.mind * hours);
    if (player.sleeping && !simulating) { wakeUp(); notify(SAY_WOLF.sleepless); }
  }
}
const wolvesAround = () => player.i >= 0 && world.animals.some(a => a.type === "wolf" && !a.dead && !a.wounded && !a.tether && !a.leaving &&
  Math.hypot(...wrapDelta(a.x - player.x, a.y - player.y)) < WOLF.near * SQ3);
// fire keeps them WOLF.fire cells away (or the light's own reach, when bigger)
const wolfFire = (x, y) => { for (const [lx, ly, , pr] of world.lightsCache || []) if (pr > 0) { const d = Math.hypot(...wrapDelta(x - lx, y - ly)); if (d < Math.max(pr, WOLF.fire) * SQ3) return [lx, ly, d]; } return null; };
function packArrives() {
  const land = i => i !== undefined && SPECIES.wolf.zone(i);
  let target = player.i >= 0 && !player.dead ? player.i : -1;
  if (target < 0) { for (let k = 0; k < 50 && target < 0; k++) { const i = Math.floor(rnd() * world.cells.length); if (land(i)) target = i; } }
  if (target < 0) return;
  const [r0, r1] = WOLF.arrive, ring = cellsAround(target, cellsFor(r1)).filter(i => land(i) && wrapDistance(i, target) >= cellsFor(r0));
  if (!ring.length) return;
  const from = ring[Math.floor(rnd() * ring.length)], [x, y] = toPixel(...world.cells[from]);
  const n = WOLF.pack[0] + Math.floor(rnd() * (WOLF.pack[1] - WOLF.pack[0] + 1));
  for (let k = 0; k < n; k++) {
    const a = createAnimal("wolf", x + (rnd() - 0.5) * 0.8, y + (rnd() - 0.5) * 0.8, { born: gameDay() - 3 * YEAR_DAYS });
    if (a) a.pack = { target, from };
  }
  world.wolfPacks = (world.wolfPacks || 0) + 1;
  if (player.i >= 0 && !simulating && !world.testMap) { notify(SAY_WOLF.howl); learn("wolves"); }
}
// ---- what a wolf goes for
function raidTargets() {                             // the character's things the wolves go for: near it or one of its houses
  const centers = [player.i >= 0 && !player.dead ? player.i : null, ...(world.houses || []).filter(h => !h.removed).map(h => h.i)].filter(i => i != null);
  const near = i => centers.some(c => wrapDistance(i, c) <= cellsFor(WOLF.reach));
  const out = [];
  for (const p of world.animals) if (!p.dead && !p.toRemove && p.type !== "wolf" && !p.led && (p.pen || p.tame || p.type === "dog") && near(idxAt(p.x, p.y)))
    out.push({ kind: p.pen ? "pen" : "prey", p, i: idxAt(p.x, p.y) });
  for (const c of world.cages || []) if (!c.removed && cageLiving(c).length && near(c.i)) out.push({ kind: "cage", c, i: c.i });
  for (const r of world.chests || []) if (!r.removed && isRack(r) && r.storage?.some(isMeatStack) && near(r.i)) out.push({ kind: "rack", c: r, i: r.i });
  for (const o of foodPiles()) if (!o.removed && isMeatStack(o.stack) && near(o.i)) out.push({ kind: "meat", o, i: o.i });
  return out;
}
const isMeatStack = r => !!r && r.amount > 0 && DEF[r.type]?.ingredient === "meat";
function raidNear(a) {                               // the nearest of them to this wolf (a pen that held it: not for a while)
  const here = idxAt(a.x, a.y), held = a.giveUp?.until > gameDay();
  let best = null, bd = Infinity;
  for (const t of raidTargets()) { if (held && t.kind === "pen") continue; const d = wrapDistance(t.i, here); if (d < bd) { bd = d; best = t; } }
  return best;
}
const playerExposed = () => player.i >= 0 && !player.dead && !player.inside && !player.sleeping && !fireNear(player.x, player.y) && !wolfFire(player.x, player.y);
function chooseWolfTarget(a) {
  a.retargetAt = gameDay() + wolfSeconds(3);
  if (playerExposed() && world.animals.filter(w => w.attacksPlayer === "wolf").length < WOLF.attackers) { a.attacksPlayer = "wolf"; a.goal = null; return; }
  const t = raidNear(a); if (t) { a.goal = t; return; }
  let best = null, bd = WOLF.prey * SQ3;
  for (const p of world.animals) if (WOLF_PREYS.has(p.type) && !p.dead && !p.toRemove && !p.led) {
    const d = Math.hypot(...wrapDelta(p.x - a.x, p.y - a.y)); if (d < bd) { bd = d; best = p; }
  }
  a.goal = best ? { kind: "prey", p: best } : { kind: "prowl" };   // nothing else: they lurk around the character
}
// ---- moving: along a route of cells (around fences and water), recomputed when the goal moves
function wolfGo(a, cell, speed, dt, near = 0) {      // "moving" | "arrived" | "none" (no way)
  const here = idxAt(a.x, a.y);
  if (wrapDistance(here, cell) <= near) { a.wroute = null; return "arrived"; }
  if (!a.wroute || a.wrouteTo !== cell || gameDay() > a.wrouteAt) {
    const zone = zoneOf(a);
    a.wroute = findRoute(here, i => wrapDistance(i, cell) <= Math.max(near, 0) || i === cell, i => zone(i) && !wolfFire(...cellPos(a, i)), 120);
    a.wrouteTo = cell; a.wrouteAt = gameDay() + wolfSeconds(2); a.wk = 0;
    if (!a.wroute) return "none";
  }
  const r = a.wroute;
  while (a.wk < r.length - 1 && r[a.wk] === here) a.wk++;
  const [tx, ty] = cellPos(a, r[a.wk]);
  const res = moveToward(a, tx, ty, speed * SQ3, dt);
  trampleCrops(idxAt(a.x, a.y));
  if (res === "blocked") { a.wroute = null; return "none"; }
  if (res === "arrived" && a.wk >= r.length - 1) { a.wroute = null; return "arrived"; }
  return "moving";
}
function trampleCrops(i) {                           // a crop where a wolf walks is gone
  for (const o of objs(i)) if (cropDef(o)) { removeObject(o); break; }
}
function wolfKill(a, p) {                            // a prey killed: it eats a while
  Object.assign(p, { dead: true, deadAt: gameDay(), moving: false, fleeing: false, goal: null, action: null, cause: "hunted", huntedBy: "wolf", led: false, tether: null, pen: p.pen });
  recordDeath(p, "hunted by wolf");
  if (player.led === p) player.led = null;
  a.goal = null; a.eatingUntil = gameDay() + WOLF.eat; a.moving = false;
}
function breakPost(post) {                           // a plain fence post pushed down by the wolves
  if (!post || post.removed) return;
  world.fenceAt.delete(post.i); removeObject(post);
  if (player.i >= 0 && !simulating) notify(SAY_WOLF.post);
}
function postOf(p) {                                 // a post on the border of the pen of p, a plain one first (null: open, or closed by no post)
  const t = p.pen; if (!t) return null;
  const cells = penOf(t).cells; if (!cells) return null;
  let hard = null;
  for (const i of cells) for (const j of world.neighbors[i]) { const post = world.fenceAt?.get(j); if (!post) continue; if (post.type === "fence" && !post.woven) return post; hard ||= post; }
  return hard;
}
const pushTime = post => post.type === "fence" && !post.woven ? WOLF.push : WOLF.pushHard;   // a woven post or a gate takes longer
// ---- each frame (stepAnimals, the species' update)
function updateWolf(a, dt) {
  const e = SPECIES.wolf, now = gameDay(), run = e.speed, walk = e.walk;
  if (a.tether) { a.moving = false; return; }                         // tied to a post (the lasso)
  if ((a.downUntil || 0) > now) { a.moving = false; return; }         // hit: down for a moment
  if (a.wounded) {
    if (currentPhase().name === "Dusk" && clock.day > a.woundDay) { a.toRemove = true; return; }   // healed: it leaves with the night
    if (!isNightTime() || a.lair !== undefined) {                     // by day: lying in the nearest grove
      if (a.lair === undefined) a.lair = cellsAround(idxAt(a.x, a.y), cellsFor(WOLF.lair)).find(i => isGrove(i) && e.zone(i)) ?? idxAt(a.x, a.y);
      if (wolfGo(a, a.lair, run * WOLF.limp, dt) !== "moving") a.moving = false;
      return;
    }
    if (a.pack && wolfGo(a, a.pack.from, run * WOLF.limp, dt) !== "moving") a.moving = false;   // limping away
    return;
  }
  if (a.leaving) {                                                    // dawn: back where they came from, and gone
    const from = a.pack?.from ?? idxAt(a.x, a.y);
    if (wolfGo(a, from, run, dt, 2) !== "moving" || (a.pack && wrapDistance(idxAt(a.x, a.y), a.pack.target) > cellsFor(WOLF.gone))) a.toRemove = true;
    return;
  }
  if ((a.eatingUntil || 0) > now) { a.moving = false; return; }
  const fire = wolfFire(a.x, a.y);                                    // fire: away from it
  if (fire) { a.attacksPlayer = null; const [dx, dy] = wrapDelta(a.x - fire[0], a.y - fire[1]), d = Math.hypot(dx, dy) || 1; moveToward(a, a.x + dx / d * SQ3, a.y + dy / d * SQ3, run * SQ3, dt); return; }
  if (a.attacksPlayer) { wolfAttack(a, dt); return; }
  if (!a.goal || now > (a.retargetAt || 0) || a.goal.p?.dead || a.goal.p?.toRemove) chooseWolfTarget(a);
  const g = a.goal;
  if (!g) { a.moving = false; return; }
  if (g.kind === "prowl") {                                           // towards the character, and they lurk around it (a house or a fire keeps them off)
    const at = player.i >= 0 && !player.dead ? player.i : a.pack?.target;
    if (at === undefined || wolfGo(a, at, walk, dt, cellsFor(WOLF.lurk)) !== "moving") a.moving = false;
    return;
  }
  if (g.kind === "cage") {
    if (wolfGo(a, g.c.i, run, dt, 1) !== "arrived") return;
    a.moving = false; a.pushSince ??= now;
    if (now - a.pushSince >= wolfSeconds(WOLF.cage)) {                // it tears into the cage: one animal killed
      a.pushSince = undefined;
      const k = g.c.storage.findIndex(r => r?.living?.length);
      if (k >= 0) { const r = g.c.storage[k], ind = r.living.shift(); r.amount = r.living.length; if (!r.amount) g.c.storage[k] = null; recordDeath(ind, "hunted by wolf"); if (player.i >= 0 && !simulating) notify(`The wolves killed ${an(SINGULAR[ind.type].toLowerCase())} in my cage!`); }
      a.goal = null; a.eatingUntil = now + WOLF.eat;
    }
    return;
  }
  if (g.kind === "rack" || g.kind === "meat") {                      // meat hung on a drying rack, or lying on the ground: eaten
    const at = g.kind === "rack" ? g.c.i : g.o.i;
    if (g.kind === "meat" ? g.o.removed || !isMeatStack(g.o.stack) : g.c.removed || !g.c.storage.some(isMeatStack)) { a.goal = null; return; }
    if (wolfGo(a, at, run, dt, 1) !== "arrived") return;
    a.moving = false; a.pushSince ??= now;
    if (now - a.pushSince < wolfSeconds(WOLF.rack)) return;
    a.pushSince = undefined;
    if (g.kind === "meat") removeObject(g.o);
    else { const k = g.c.storage.findIndex(isMeatStack); g.c.storage[k] = null; if (openChestRef === g.c && !simulating) renderContainers(); }
    if (player.i >= 0 && !simulating && g.kind === "rack") notify(SAY_WOLF.rack);
    a.goal = null; a.eatingUntil = now + WOLF.eat;
    return;
  }
  if (g.kind === "pen") {
    const p = g.p, inside = penOf(p.pen)?.cells?.has(idxAt(a.x, a.y)) || !penOf(p.pen)?.cells;
    if (!inside) {                                                    // outside a closed pen: a plain post to push down
      const post = g.post && !g.post.removed ? g.post : (g.post = postOf(p));
      if (!post) { a.giveUp = { until: now + wolfSeconds(30) }; a.goal = null; return; }   // closed by water or rock only: it holds
      if (wolfGo(a, post.i, run, dt, 1) !== "arrived") return;
      a.moving = false; a.dir = Math.atan2(...wrapDelta(...cellPos(a, post.i).map((v, k) => v - (k ? a.y : a.x))).reverse());
      a.pushSince ??= now;
      if (now - a.pushSince >= wolfSeconds(pushTime(post))) { a.pushSince = undefined; breakPost(post); PEN_CELLS.delete(p.pen); g.post = null; }
      return;
    }
  }
  const p = g.p, pc = idxAt(p.x, p.y);
  if (Math.hypot(...wrapDelta(p.x - a.x, p.y - a.y)) < 0.6 * SQ3) { wolfKill(a, p); return; }
  if (wolfGo(a, pc, run, dt) === "none") { const [tx, ty] = [p.x, p.y]; if (moveToward(a, tx, ty, run * SQ3, dt) === "blocked") a.goal = null; }
  if (g.kind === "prey" && !p.fleeing && SPECIES[p.type].needs && Math.hypot(...wrapDelta(p.x - a.x, p.y - a.y)) < 6 * SQ3) fleeFrom(p, SPECIES[p.type], wrapDelta(p.x - a.x, p.y - a.y), a);
}
function wolfAttack(a, dt) {                         // at the character, biting every few seconds; a house or a fire ends it
  if (!playerExposed()) { a.attacksPlayer = null; a.retargetAt = 0; return; }
  const d = Math.hypot(...wrapDelta(player.x - a.x, player.y - a.y));
  if (d > WOLF.biteReach * SQ3 + 0.3) {              // far: along a route (around fences and water); close: straight at it
    if (d < 2 * SQ3 || wolfGo(a, player.i, SPECIES.wolf.speed * 1.2, dt, 1) === "none") moveToward(a, player.x, player.y, SPECIES.wolf.speed * SQ3 * 1.2, dt);
    return;
  }
  a.moving = false; a.dir = Math.atan2(...wrapDelta(player.x - a.x, player.y - a.y).reverse());
  if (gameDay() < (a.nextBite || 0)) return;
  a.nextBite = gameDay() + wolfSeconds(WOLF.biteEvery);
  const left = hurtPlayer(WOLF.bite); moveMind(-BODY.mind.bite);
  if (player.led) endLead(simulating ? null : SAY_LASSO.tore);
  cancelWork(null); player.repeat = null;
  if (left <= 0) { a.attacksPlayer = null; killPlayer(SAY_WOLF.kills); return; }
  if (!simulating) { hurtFlash(); notify(SAY_WOLF.bite); }
}
// ---- a hit from the spear, an arrow or the axe: animals with `toughness` take that many hits
function woundOrKill(a) {                            // true: only wounded (the caller does not kill it)
  const t = SPECIES[a.type].toughness;
  if (!t || (a.hits || 0) + 1 >= t) return false;
  a.hits = (a.hits || 0) + 1;
  Object.assign(a, { wounded: true, woundedUntil: Infinity, woundDay: clock.day, downUntil: gameDay() + wolfSeconds(WOLF.down), attacksPlayer: null, goal: null, moving: false, eatingUntil: 0 });
  notify(SAY_WOLF.wounded);
  return true;
}
