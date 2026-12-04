// ---- Jobs: gathering, building, chopping, cutting meat… take their time (real seconds, the character is not sped up),
//      with animation and a progress bar. A click elsewhere or changing what is in the hand interrupts them.
function work(type, dur, onDone, extra = {}) {
  if (player.dead) return;
  dur *= jobPace();                                // a low mind makes jobs slower (src/player/body.js)
  if ($("fast")?.checked) dur = 0;                // "Fast" option (testing): every job finishes on the next frame
  player.job = { type, dur, t: 0, start: performance.now(), onDone, ...extra };
}
function cancelWork(reason) {
  if (!player.job) return;
  if (player.job.recipe) clearCraftQueue();       // interrupting a craft drops the rest of the queue too
  player.job = null; if (reason) notify(reason);
}
function updateWork(dt) {
  const w = player.job; if (!w) return;
  if (w.recipe && !litFor(RECIPES.find(r => r.id === w.recipe) || BUILDS[w.recipe] || {})) { cancelWork(SAY.darkStop); return; }   // a station job in the dark
  w.t = (performance.now() - w.start) / 1000;     // real time (does not depend on frames)
  if (w.t >= w.dur) {
    player.job = null; w.onDone();
    if (player.repeat?.job === w.type && !player.job && !player.task) continueRepeat();
    if (w.recipe && !player.job && !player.task) nextInQueue();
  }
}
// ---- repeat (Ctrl+click): when one is done the character goes on to the nearest one within REPEAT_RADIUS cells of the
//      first (any standing tree for the axe; the same kind of plant or thing otherwise), until there are none left or
//      you give another order. Kinds: chopping (axe), digging up (shovel), cutting branches (knife), gathering (any hand).
const REPEAT_RADIUS = 5;                          // grid cells
const REPEATS = {
  axe:    { job: "chop",   matches: (r, i) => !!treeAt(i), room: r => hasRoom("branches"), none: "No more trees around here",
            say: "I will chop every tree around here (click elsewhere to stop me)", go: i => { walkTo(i); player.task = { type: "chop", i }; } },
  shovel: { job: "gather", matches: (r, i) => objs(i).some(o => o.type === r.type && diggable(o)), room: r => hasRoom("sapling_" + r.type), none: "No more of those around here",
            say: "I will dig up all of these around here (click elsewhere to stop me)", go: i => { walkTo(i); player.task = { type: "dig", i }; } },
  strip:  { job: "gather", matches: (r, i) => { const o = stripTarget(i); return !!o && o.type === r.type && stripRested(o); }, room: r => hasRoom("branches"), none: "No more branches to cut around here",
            say: "I will cut branches from all of these around here (click elsewhere to stop me)", go: i => goAndDo(approachOf([i]), { type: "strip", i }) },
  cook:   { job: "build", matches: (r, i) => i === r.origin && !!r.fire && burning(r.fire), room: r => hasRoom(DEF[r.tool].cooks), none: "The fire went out",
            say: "I will cook all of these (click elsewhere to stop me)", go: i => { walkTo(i); player.task = { type: "stoke", o: player.repeat.fire }; } },
  gather: { job: "gather", matches: (r, i) => objs(i).some(o => o.type === r.type && HARVESTABLE(o)), room: r => hasRoom(DEF[r.type]?.harvest?.gives ?? r.type), none: "Nothing more of that around here",
            say: "I will gather all of these around here (click elsewhere to stop me)", go: i => walkTo(i) },
};
function startRepeat(cell) {                       // after the click on `cell` gave an order: repeat it on the nearby ones
  const tool = inHand(), t = player.task;
  let kind = null, type = null;
  if (enables(tool, "chop") && t?.type === "chop" && t.i === cell) kind = "axe";
  else if (enables(tool, "dig") && t?.type === "dig" && t.i === cell) { kind = "shovel"; type = objs(cell).find(diggable)?.type; }
  else if (t?.type === "strip" && t.i === cell) { kind = "strip"; type = stripTarget(cell)?.type; }
  else if (player.gather === cell) { kind = "gather"; type = objs(cell).find(HARVESTABLE)?.type; }
  else if (lastGather?.i === cell) { kind = "gather"; type = lastGather.type; }   // already picked up (it was right there): go on from it
  else if (t?.type === "stoke" && DEF[tool]?.cooks) kind = "cook";   // cooking: the whole stack in the hand, on the same fire
  if (!kind) return;
  player.repeat = { kind, tool, job: REPEATS[kind].job, origin: kind === "cook" ? t.o.i : cell, type, fire: kind === "cook" ? t.o : null };
  notify(REPEATS[kind].say);
  if (kind === "gather" && player.gather === null && !player.job && !player.task) continueRepeat();   // the first one was picked up at once
}
function continueRepeat() {
  const r = player.repeat, k = REPEATS[r.kind];
  if (inHand() !== r.tool) { player.repeat = null; return; }
  if (!k.room(r)) { player.repeat = null; notify("I cannot carry any more: I stop"); return; }
  const next = cellsAround(r.origin, REPEAT_RADIUS).filter(i => k.matches(r, i)).sort((a, b) => wrapDistance(a, player.i) - wrapDistance(b, player.i))[0];
  if (next === undefined) { player.repeat = null; notify(k.none); return; }
  k.go(next);
}
// ---- production queue: clicking a recipe while the character is making something adds one more to make after it
//      (one entry per unit, in click order); its icon in the workshop shows how many are left, the one being made included.
const craftQueue = [];
const queuedCount = id => craftQueue.filter(q => q === id).length + (player.job?.recipe === id ? 1 : 0);
function clearCraftQueue() { if (craftQueue.length) { craftQueue.length = 0; renderWorkshop(); } }
function unqueue(id) {                         // right click on its icon: one less (the last one queued; never the one being made)
  const k = craftQueue.lastIndexOf(id);
  if (k >= 0) { craftQueue.splice(k, 1); renderWorkshop(); }
}
function craft(id) {                           // checks now; materials are spent when finished
  if (PLACED_FIRES.includes(id)) { chooseBuild(id); return; }   // fires: the next click chooses the cell
  const r = RECIPES.find(r => r.id === id);
  if (player.job?.recipe) {                     // already making something: it waits its turn
    if (r.container) { if (player.job.recipe !== id && !craftQueue.includes(id) && canMake(r)) { craftQueue.push(id); renderWorkshop(); } return; }   // a carried container: only one
    if (!canMake(r)) { notify(cannotMake(r)); return; }
    craftQueue.push(id); renderWorkshop(); return;
  }
  if (!startCraft(r)) return;
  renderWorkshop();
}
function startCraft(r) {
  if (!canMake(r)) { notify(cannotMake(r)); return false; }
  if (!r.container && amountOf(r.id) === 0 && !inventory.includes(null) && hand.item) { notify(SAY.full); return false; }
  player.route = []; player.task = null;
  work("build", r.time, () => craftNow(r.id), { recipe: r.id });
  return true;
}
function nextInQueue() {                       // the next one queued; what can no longer be made (materials, room) leaves the queue
  while (craftQueue.length) {
    const id = craftQueue.shift(), r = RECIPES.find(r => r.id === id);
    if (startCraft(r)) break;
    for (let k = craftQueue.indexOf(id); k >= 0; k = craftQueue.indexOf(id)) craftQueue.splice(k, 1);   // the rest of that one too
  }
  renderWorkshop();
}
let lastGather = null;                             // the last cell gathered at once (time 0): a Ctrl+click on it still repeats (startRepeat)
function harvestAt(i) {
  const faster = o => enables(inHand(), "harvestBoost") ? DEF[o.type].harvest.knife?.faster ?? 1 : 1;   // the knife cuts tall grass quicker
  const found = objs(i).filter(HARVESTABLE); if (!found.length) return;
  const dur = found.reduce((t, o) => t + (GATHER_DURATION[o.type] ?? 1) * faster(o), 0);
  if (dur > 0) { work("gather", dur, () => harvestAtNow(i)); return; }
  lastGather = { i, type: found[0].type };
  harvestAtNow(i);                                   // things lying on the ground (time 0): picked up at once, no waiting
  if (player.repeat?.job === "gather" && !player.job && !player.task) continueRepeat();   // Ctrl+click goes on to the next one
}
function chop(i) { const o = treeAt(i); if (o && !hasRoom(DEF[o.type].accepts.chop.material)) { notify("I have no room for the wood"); return; } if (o) work("chop", DEF[o.type].accepts.chop.time[+isAdult(o)], () => { if (!o.removed && o.fellAt === undefined) chopNow(i); }, { tree: o }); }
function cutMeat(a) { if (!hasRoom("meat")) { notify(SAY.full); return; } work("meat", MEAT[a.type] >= 3 ? 5 : 3, () => { if (!a.toRemove) cutMeatNow(a); }); }
function killWithKnife(a) { work("meat", 1.5, () => { if (a.toRemove) return; if (!stunned(a)) notify("It woke up and got away!"); else killWithKnifeNow(a); }); }
function takeAlive(a) { work("gather", 1.5, () => { if (a.toRemove) return; if (!stunned(a)) notify("It woke up and got away!"); else takeAliveNow(a); }); }
function grab(a) {
  work("gather", 1, () => {
    if (!a.toRemove && Math.hypot(...wrapDelta(a.x - player.x, a.y - player.y)) < 1.8 * SQ3) grabNow(a); else notify(SAY.gotAway);
  });
}
function stoke(o) {                                // a click on a campfire or bonfire: cook what is in the hand, or feed the fire
  const d = DEF[inHand()];
  if (d?.cooks) { if (!burning(o)) { notify("The fire is out: I have to light it first"); player.repeat = null; return; } work("build", 2, () => cookOnFire(o)); return; }
  if (d?.noFire) { notify(d.noFire); return; }
  if (!fuelToThrow()) { notify(`I need something that burns (wood, grass…) for the ${o.type}`); return; }
  work("build", 2, () => stokeNow(o));
}
