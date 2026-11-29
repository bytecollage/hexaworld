// ---- tools in the world
function animalAt(x, y, cond, radius = 0.9) {          // animal closest to a ground point that meets cond
  let best = null, md = radius;
  for (const a of world.animals) {
    if (a.toRemove || !cond(a)) continue;
    const d = Math.hypot(...wrapDelta(a.x - x, a.y - y));
    if (d < md) { md = d; best = a; }
  }
  return best;
}
const treeAt = i => objs(i).find(o => acceptsVerb(o.type, "chop") && o.fellAt === undefined);
// strip: { gives, amount, adultAmount, time, rest }: with the knife, branches cut from a plant without felling it (an adult
// tree gives `adultAmount`); again after `rest` days
const stripTarget = i => objs(i).find(o => !!DEF[o.type]?.strip && o.fellAt === undefined);
const stripRested = o => gameDay() >= (o.strippedAt ?? -Infinity) + DEF[o.type].strip.rest;
function stripNow(i) {
  const o = stripTarget(i); if (!o) return;
  const s = DEF[o.type].strip, name = (DEF[o.type].name || o.type).toLowerCase();
  if (!stripRested(o)) { notify(`I already cut branches from this ${name}: it has to grow back`); return; }
  if (!hasRoom(s.gives)) { notify(SAY.full); return; }
  const n = TREES.has(o.type) && isAdult(o) ? s.adultAmount ?? s.amount : s.amount;
  store(s.gives, n); o.strippedAt = gameDay(); wearTool("knife");
  notify(`I cut ${n} ${n === 1 ? "branch" : "branches"} from the ${name}`);
}
function chopNow(i) {                                   // the tree falls; when it finishes falling its wood and fruits are gathered, and it disappears
  const o = treeAt(i);
  if (!o) return;
  const adult = isAdult(o);
  o.fellAt = gameDay(); o.felledByPlayer = true;
  wearTool(inHand());
  const rule = DEF[o.type].accepts.chop, bonus = rule.adultBonus;
  const extra = adult && bonus && hash(o.sem, bonus.salt) < bonus.chance ? 1 : 0;
  world.fellings.push({ o, at: gameDay() + FALL_DURATION, material: rule.material, wood: rule.wood[+adult],
    fruits: [rule.fruit, (rule.amount?.[+adult] ?? 0) + extra] });
}
function updateFellings() {
  const nowDay = gameDay();
  world.fellings = (world.fellings || []).filter(t => {
    if (nowDay < t.at) return true;
    store(t.material, t.wood);
    const [type, n] = t.fruits; if (n > 0) store(type, n);
    removeObject(t.o);
    notify(`Timber! I got ${t.wood} ${RESOURCE_NAME[t.material].toLowerCase()}` + (n > 0 ? ` and ${n} ${RESOURCE_NAME[type].toLowerCase()}` : ""));
    return false;
  });
}
function dropThrownTool(x, y, wear, tool) {                          // the axe stays on the ground: you have to go and pick it up
  const i0 = idxAt(x, y);
  for (const i of [i0, ...world.neighbors[i0]]) {
    if (i === undefined || isWater(terrain(i)) || objs(i).length >= MAX_PER_CELL) continue;
    const o = DEF[tool].tool.dropped
      ? addObject(i, DEF[tool].tool.dropped, { wear })
      : dropStack(i, { type: tool, amount: 1, wear });
    if (!o) continue;
    return;
  }
  store(tool, 1);                                // nowhere to fall: back to the inventory
}
function throwAxe(a, tool = inHand()) {                             // the axe leaves the hand and lands on the ground next to the animal
  const d = Math.hypot(...wrapDelta(a.x - player.x, a.y - player.y));
  const [dx, dy] = wrapDelta(a.x - player.x, a.y - player.y);
  world.flyingAxe = { x: player.x, y: player.y, tx: player.x + dx, ty: player.y + dy, t: 0 };
  const wear = takeWear(tool) + (WEAR_PER_USE[tool] || 0);      // the axe in the hand leaves with its wear (and a throw wears it)
  spend(tool, 1);                                 // the one in the hand
  if (!inHand() && amountOf(tool) === 0) renderInventory();
  const prob = Math.min(0.9, 0.55 * (weak(a) ? 1.5 : 1) * (still(a) ? 1.3 : 1) * (d > 3 * SQ3 ? 0.7 : 1) * (SPECIES[a.type].asTarget?.hit ?? 1));
  if (rnd() < prob) {
    Object.assign(a, { dead: true, deadAt: gameDay(), moving: false, fleeing: false, goal: null, action: null, cause: "hunted" });
    if (SPECIES[a.type].needs) a.inShelter = false;
    recordDeath(a, "hunted by the character");
    dropThrownTool(a.x, a.y, wear, tool);
    notify(`Got it! ${an(SINGULAR[a.type].toLowerCase(), "A")}. Now I need my axe back; for the meat you need the knife`);
  } else {
    dropThrownTool(player.x + dx, player.y + dy, wear, tool);                // miss: the axe falls where the animal was
    chooseDestination(a, wrapDelta(a.x - player.x, a.y - player.y));
    notify("Missed! It ran off. I need my axe back");
    if (SPECIES[a.type].provoke) annoy(a, SPECIES[a.type]);   // a missed throw bothers it
  }
  renderInventory();
}
function cutMeatNow(a) {
  const n = MEAT[a.type] ?? 1;
  a.toRemove = true;                                    // no carcass left
  store("meat", n); wearTool("knife");
  notify(`I got ${n} meat${partsOf(a)}`);
}
const animalParts = species => ANIMAL_PARTS.map(d => [d.id, species[d.animalPart.field]]);
function partsOf(a) {                                   // hide and bones (the `hide`, `bones` traits) go with the meat
  const e = SPECIES[a.type], got = [];
  for (const [t, n] of animalParts(e)) if (n && hasRoom(t)) { store(t, n); got.push(`${n} ${n === 1 ? DEF[t].animalPart.singular : RESOURCE_NAME[t].toLowerCase()}`); }
  return got.length ? ", " + got.join(", ") : "";
}
// click on the world: decides what to do based on what is there and what is carried in the hand
// small mammals: 1 stone stuns them for a while; then they are killed with the knife or put in the inventory (alive)
const STUN_DAYS = 0.08;                           // ~30 s at ×1
const stunned = a => (a.stunnedUntil || 0) > gameDay();
function throwStone(a, tool = inHand()) {
  const d = Math.hypot(...wrapDelta(a.x - player.x, a.y - player.y)), [dx, dy] = wrapDelta(a.x - player.x, a.y - player.y);
  world.flyingAxe = { x: player.x, y: player.y, tx: player.x + dx, ty: player.y + dy, icon: "🪨" };
  spend(tool, 1);
  const prob = Math.min(0.9, 0.6 * (still(a) && !a.inShelter ? 1.3 : 1) * (a.inShelter ? 0.6 : 1) * (d > 3 * SQ3 ? 0.7 : 1));
  if (rnd() < prob) {
    Object.assign(a, { stunnedUntil: gameDay() + STUN_DAYS, moving: false, fleeing: false, goal: null, action: null, inShelter: false });
    notify(`I stunned ${an(SINGULAR[a.type].toLowerCase())}! Quick, before it wakes up`);
  } else { fleeFrom(a, SPECIES[a.type], [dx, dy], player); notify(SAY.missed); }
  renderInventory();
}
function takeAliveNow(a) {                               // into the inventory, alive (with its hunger and its thirst)
  if (!hasRoom(a.type)) { notify(SAY.full); return; }
  a.toRemove = true;
  storeIndividual(individualOf(a));
  notify(`I carry the ${SINGULAR[a.type].toLowerCase()} with me`);
}
function killWithKnifeNow(a) {
  a.toRemove = true;
  recordDeath(a, "hunted by the character");
  store("meat", MEAT[a.type] ?? 1); wearTool("knife");
  notify(`I got ${MEAT[a.type] ?? 1} meat${partsOf(a)}`);
}
function grabNow(a) {                                 // frogs and turtles (the `grab` trait): by hand, alive; with the knife in the hand, meat
  if (inHand() !== "knife") { takeAliveNow(a); return; }
  const n = SPECIES[a.type].grab.meat(a);
  a.toRemove = true;
  recordDeath(a, "hunted by the character");
  store("meat", n); wearTool("knife");
  notify(`I caught ${an(SINGULAR[a.type].toLowerCase())}: ${n} meat`);
}
