// =====================================================================================
//  TAMING (milestone 2): a species with `tames` can be tamed. An animal in a pen (src/player/pen.js) has a tameness
//  from 0 to 100 (`a.tameness`): at each new day, the day before counts TAME.fed if it never went hungry or thirsty
//  (hunger or thirst ≥ TAME.needy), TAME.needy… otherwise TAME.hungry; TAME.near more if the character came within
//  TAME.reach reference cells of it that day; fed by hand (a click with its food in the hand) TAME.hand at once, once a
//  day. In a cage (small ones) it counts TAME.cage a day well kept. At TAME.full it is TAME (`a.tame`): the badge of its
//  species (its id, group "Tamed animals") and the first time the experience tamedAnimal. A tame animal does not flee
//  the character; a click on it with an empty hand makes it follow (`a.following`: it walks behind, like a led one,
//  out of its pen and back) or stay (in a pen it is penned there again); it still needs food and water, and its tameness
//  keeps counting: at 0 (5 days without care) it is wild again. Near tame animals the mind goes up TAME.mind once a day.
// =====================================================================================
const TAME = { fed: 15, hungry: -20, needy: 1.5, near: 5, reach: 3, hand: 10, cage: 8, full: 100, mind: 3 };
const SAY_TAME = {
  tame: name => `The ${name} is tame now: it trusts me`,
  wild: name => `The ${name} has gone wild again`,
  follow: ["Come along", "With me", "Follow me"],
  stay: ["Stay here", "Wait here", "Stay"],
  fed: ["There you go", "Eat up", "Good, good"],
  raised: ["I raised it… it was for this", "It trusted me. I know", "Sorry, friend"],
};
const tameable = type => !!SPECIES[type]?.tames;
function tameDays(o, day, gain, byHand = false) {    // the days since the last count (an animal or a caged individual); byHand: only fed by hand
  if (o.tameDay === undefined) { o.tameDay = day; return false; }
  if (day <= o.tameDay) return false;
  for (let d = o.tameDay; d < day; d++) o.tameness = Math.max(0, Math.min(TAME.full, (o.tameness || 0) + ((byHand ? o.handDay !== d : o.needyDay === d) ? TAME.hungry : gain) + (o.visitDay === d ? TAME.near : 0)));
  o.tameDay = day;
  return true;
}
function becameTame(o) {                              // tame now: the badges (a species that `becomes` another: a wolf, a dog)
  o.tame = true;
  const into = SPECIES[o.type].tames.becomes;
  if (into) {
    Object.assign(o, { type: into, lastMeal: gameDay(), wounded: false, woundedUntil: 0, hits: 0, pack: null, leaving: false, goal: null, attacksPlayer: null });
    if (o.x !== undefined) o.guardAt = idxAt(o.x, o.y);
  }
  if (player.i < 0 || world.testMap) return;
  learn("tamedAnimal"); learn(o.type);
  if (!simulating) notify(SAY_TAME.tame(SINGULAR[o.type].toLowerCase()));
}
function wentWild(o) {
  o.tame = false; o.following = false;
  if (player.i >= 0 && !simulating) notify(SAY_TAME.wild(SINGULAR[o.type].toLowerCase()));
}
function updateTaming() {
  const day = Math.floor(gameDay()), here = player.i >= 0 && !player.inside ? player.i : -1;
  let nearTame = false;
  for (const a of world.animals) {
    const byHand = !!(a.tether && SPECIES[a.type]?.tames?.byHand);   // a wolf tied to a post: only the days it is fed by hand count
    if (!tameable(a.type) || a.dead || a.toRemove || (!a.pen && !a.tame && !byHand)) continue;   // only in a pen, or tame
    if (tameDays(a, day, byHand ? SPECIES[a.type].tames.cage ?? TAME.fed : TAME.fed, byHand)) {   // the days gone by count first, then today is marked
      if (!a.tame && a.tameness >= TAME.full) becameTame(a);
      else if (a.tame && a.tameness <= 0) wentWild(a);
    }
    if (a.hunger >= TAME.needy || a.thirst >= TAME.needy) a.needyDay = day;
    const near = here >= 0 && wrapDistance(idxAt(a.x, a.y), here) <= cellsFor(TAME.reach);
    if (near) { a.visitDay = day; if (a.tame) nearTame = true; }
  }
  if (nearTame && player.tameMindDay !== day) { player.tameMindDay = day; moveMind(TAME.mind); }   // their company
}
function tameCaged(ind, needs, nowDay) {             // updateCaptives, each cage's individuals: a day well kept counts TAME.cage
  if (!tameable(ind.type)) return;
  const day = Math.floor(nowDay);
  if (tameDays(ind, day, SPECIES[ind.type].tames.cage ?? TAME.cage)) {   // the days gone by count first, then today is marked
    if (!ind.tame && ind.tameness >= TAME.full) becameTame(ind);
    else if (ind.tame && ind.tameness <= 0) { ind.tame = false; if (player.i >= 0 && !simulating) notify(SAY_TAME.wild(SINGULAR[ind.type].toLowerCase())); }
  }
  if (nowDay - ind.lastMeal >= needs.hunger * TAME.needy || nowDay - ind.lastDrink >= needs.thirst * TAME.needy) ind.needyDay = day;
}
// ---- the character's clicks (src/player/verbs.js, leash): follow or stay, fed by hand
function toggleFollow(a) {
  if (a.following) {
    a.following = false; a.wait = 1; a.guardAt = idxAt(a.x, a.y);
    const t = penAt(idxAt(a.x, a.y)); if (t) penAnimal(a, t); else a.pen = null;
    notify(SAY_TAME.stay);
  } else {
    if (a.type === "dog") for (const d of world.animals) if (d !== a && d.type === "dog" && d.following) { d.following = false; d.guardAt = idxAt(d.x, d.y); }   // one dog follows: the other stays
    a.following = true; a.pen = null; a.goal = null; a.action = null; a.moving = false; a.fleeing = false; a.tether = null;
    a.followSlot = world.animals.filter(b => b.following && b !== a).length;   // each one a step farther behind
    notify(SAY_TAME.follow);
  }
}
const eatsFromHand = (a, t) => !!t && (captiveDiet(a.type).includes(t) || (a.type === "dog" && dogEats(t)));
function feedByHand(a) {                             // one unit of what it eats, from the hand
  const t = inHand();
  if (!eatsFromHand(a, t)) return false;
  spendHand(1);
  a.hunger = 0; a.lastMeal = gameDay();
  const day = Math.floor(gameDay());
  if ((a.pen || a.tame || a.tether) && a.handDay !== day) { a.handDay = day; a.tameness = Math.min(TAME.full, (a.tameness || 0) + TAME.hand); if (!a.tame && a.tameness >= TAME.full) becameTame(a); }
  notify(SAY_TAME.fed); renderInventory();
  return true;
}
