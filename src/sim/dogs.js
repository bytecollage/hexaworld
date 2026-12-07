// =====================================================================================
//  DOGS (milestone 2): a tamed wolf (src/player/taming.js) becomes a dog. Only one follows the character at a time
//  (`a.following`, moved by followLeader); the others stay where they were told (`a.guardAt`), wandering within
//  DOG.wander cells. A dog keeps crows (scaredAt, content/fauna/crow.js), rabbits and small mammals more than
//  DOG.scare reference cells away; when the character is within DOG.hear cells of it, it barks at a predator coming
//  within DOG.warn cells. Following, an animal the character missed (missedThrow) is chased and held (stunned) for
//  DOG.hold real seconds. It eats once a day (meat, roasted or dried meat, any dish): from the hand, or from a trough
//  within DOG.trough cells; 4 days (DOG.starves) without food and it goes back to the wild.
// =====================================================================================
const DOG = { wander: 2, scare: 4, hear: 15, warn: 10, chase: 8, hold: 3, trough: 3, starves: 4, barkEvery: 0.1, eatEvery: 1 };
const SAY_DOG = {
  bark: ["The dog is barking… something is out there", "Woof! The dog has seen something", "The dog growls at the dark"],
  wild: ["The dog ran off: I forgot to feed it", "My dog has gone back to the wild"],
  chase: ["Go get it!", "The dog is after it!"],
};
const dogEats = t => ["meat", "roastedMeat", "driedMeat"].includes(t) || !!DEF[t]?.dish;
const dogsGuarding = () => world.animals.filter(a => a.type === "dog" && !a.dead && !a.toRemove && !a.following);
const dogScares = i => dogsGuarding().some(d => wrapDistance(idxAt(d.x, d.y), i) <= cellsFor(DOG.scare));   // crows do not land there
function updateDog(a, dt) {
  const now = gameDay(), here = idxAt(a.x, a.y);
  if (a.tether) { a.moving = false; return; }
  if (now - (a.lastMeal ?? now) > DOG.eatEvery) troughMeal(a);
  if (a.chase) {                                      // after an animal the character missed
    const p = a.chase;
    if (p.dead || p.toRemove || now > a.chaseUntil) { a.chase = null; return; }
    if (Math.hypot(...wrapDelta(p.x - a.x, p.y - a.y)) < 0.5 * SQ3) { p.stunnedUntil = now + DOG.hold / DAY_DURATION; Object.assign(p, { moving: false, fleeing: false, goal: null, action: null }); a.chase = null; return; }
    if (moveToward(a, p.x, p.y, SPECIES.dog.speed * SQ3 * 1.3, dt) === "blocked") a.chase = null;
    return;
  }
  // guarding: small raiders keep away
  for (const p of world.animals) if ((SPECIES[p.type]?.throughFences) && !p.dead && !p.pen && !p.fleeing && SPECIES[p.type].needs && Math.hypot(...wrapDelta(p.x - a.x, p.y - a.y)) < DOG.scare * SQ3)
    fleeFrom(p, SPECIES[p.type], wrapDelta(p.x - a.x, p.y - a.y), a);
  barkAtPredators(a);
  a.guardAt ??= here;
  if (a.moving) { if (moveToward(a, a.tx, a.ty, SPECIES.dog.walk * SQ3, dt) !== "moving") a.moving = false; return; }
  a.wait -= dt;
  if (a.wait > 0) return;
  a.wait = 2 + rnd() * 4;
  const spots = cellsAround(a.guardAt, DOG.wander).filter(i => SPECIES.dog.zone(i));
  if (spots.length) { [a.tx, a.ty] = cellPos(a, spots[Math.floor(rnd() * spots.length)]); a.moving = true; }
}
function updateDogs() {                             // slow systems: a dog left without food (following too) goes wild
  const now = gameDay();
  for (const a of world.animals) if (a.type === "dog" && !a.dead && !a.toRemove && now - (a.lastMeal ?? now) > DOG.starves) dogGoesWild(a);
}
function barkAtPredators(a) {
  if (player.i < 0 || simulating || gameDay() < (a.barkAt || 0)) return;
  if (wrapDistance(idxAt(a.x, a.y), player.i) > cellsFor(DOG.hear)) return;
  const foe = world.animals.find(p => (SPECIES[p.type].hunt || p.type === "wolf") && !p.dead && !p.toRemove && !p.led && !p.tether && Math.hypot(...wrapDelta(p.x - a.x, p.y - a.y)) < DOG.warn * SQ3);
  if (!foe) return;
  a.barkAt = gameDay() + DOG.barkEvery;
  notify(SAY_DOG.bark);
}
function troughMeal(a) {                              // a trough nearby with its food
  const t = troughs().find(t => wrapDistance(t.i, idxAt(a.x, a.y)) <= cellsFor(DOG.trough));
  const k = t ? t.storage.findIndex(r => r && dogEats(r.type) && r.amount > 0 && !isRotten(r)) : -1;
  if (k < 0) return;
  if (--t.storage[k].amount <= 0) t.storage[k] = null;
  a.lastMeal = gameDay(); a.hunger = 0;
  if (openChestRef === t && !simulating) renderContainers();
}
function dogGoesWild(a) {                             // starved: a wolf again, and it leaves
  const from = cellsAround(idxAt(a.x, a.y), cellsFor(30)).filter(i => SPECIES.wolf.zone(i) && wrapDistance(i, idxAt(a.x, a.y)) > cellsFor(25));
  Object.assign(a, { type: "wolf", tame: false, following: false, tameness: 0, leaving: true, pack: { target: idxAt(a.x, a.y), from: from[0] ?? idxAt(a.x, a.y) } });
  if (player.i >= 0 && !simulating) notify(SAY_DOG.wild);
}
function dogChase(p) {                               // missedThrow: the dog following the character goes after it
  const d = world.animals.find(a => a.type === "dog" && a.following && !a.dead);
  if (!d || p.dead || BIRD.has(p.type) || Math.hypot(...wrapDelta(p.x - d.x, p.y - d.y)) > DOG.chase * SQ3) return;
  d.chase = p; d.chaseUntil = gameDay() + 8 / DAY_DURATION;
  notify(SAY_DOG.chase);
}
function intoCage(a, cage) {                         // a led wolf (or dog) put in a cage: a slot of its own
  const k = cage.storage.indexOf(null);
  if (k < 0) { notify("The cage is full"); return; }
  cage.storage[k] = { type: a.type, amount: 1, living: [individualOf(a)] };
  a.toRemove = true; a.led = false; if (player.led === a) player.led = null;
  notify(["Into the cage with you", "In there, and quiet"]);
  if (openCageRef === cage) renderContainers();
}
