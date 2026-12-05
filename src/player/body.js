// =====================================================================================
//  THE CHARACTER'S BODY: food, water, mind and health, each 0-100 (milestone 1). Food, mind and health are the rings on
//  the clock (src/ui/clock.js); water has no ring: it is seen through the lines, the mind and health.
//  updateBody() runs with the slow systems (loop.js, every 0.5 s) and in simulate(…, everything) (Next day, waking up
//  after death), counting the game time since its last run (player.bodyAt), so the pace is the same at any speed.
//  The fingerprint runs have no character (player.i < 0): nothing here runs there.
// =====================================================================================
const BODY = {
  foodPerDay: 25,                                     // food goes from 100 to 0 in 4 days: a meal every day or two
  waterPerDay: 50,                                    // water from 100 to 0 in 2 days (a full jar lasts a day, the canteen two)
  asleep: 0.5,                                        // while sleeping, hunger and thirst go at half the pace
  healAbove: 50, healPerDay: 40,                      // natural healing while food and water are both above 50…
  wellFed: 85, wellFedHeal: 60,                       // …and faster above 85
  starvePerDay: 30,                                   // health lost a day with food at 0 (death about 3 days later)
  parchPerDay: 50,                                    // health lost a day with water at 0 (death about 2 days later)
  revive: { mind: 50, health: 50, food: 25, water: 100 },   // waking up after dying
  thirstyAt: 50,                                      // about a day without drinking: the warning, and the mind goes down
  sipBelow: 85, sip: 10,                              // it drinks by itself from what it carries below 85: +10 a sip (1 water): 5 sips a day
  mindPerMinute: 5,                                   // the mind goes down (thirsty) or up (fed and watered) 5 a real minute at ×1
  hungryAt: 50, starvingAt: 25,                       // the hunger lines
  full: 95,                                           // above it the character is not hungry: it does not eat
  sick: { days: 0.5, mind: 10 },                      // a stomach ache (raw meat, spoiled food): no healing for half a day, −10 mind at once
  spoiled: { below: 0.4, sick: 0.25 },                // food in the red: half its food, 25% chance of a stomach ache
  mindLow: 40, slowJobs: 1.5,                         // below 40 of mind jobs take 1.5 times longer
  mind: { bite: 10, watched: 3, nightOutside: 10, sleepless: 10, sleep: 30, fire: 2, cooked: 5 },   // what moves it (fire: a real minute)
  sleeplessDays: 3,                                   // days without sleeping before it hurts the mind (then every day more)
};
const perMinute = n => n * DAY_DURATION / 60;         // so much a real minute (at ×1) → so much a game day
const clamp100 = v => Math.max(0, Math.min(100, v));
const playerFood = () => player.food ?? 100;
const playerWater = () => player.water ?? 100;
const playerMind = () => player.mind ?? 100;
const noNeeds = () => !!$("noNeeds")?.checked;      // Options → Test: "No hunger or thirst" (testing)
function hurtPlayer(damage) {                         // a bite, the flames, hunger, thirst: returns the health left
  player.health = playerHealth() - damage;
  return player.health;
}
function healPlayer(amount) { player.health = clamp100(playerHealth() + amount); }
function updateBody() {
  const now = gameDay(), dt = Math.max(0, now - (player.bodyAt ?? now));
  player.bodyAt = now;
  if (!dt || player.dead || player.i < 0 || world.testMap) return;
  if (noNeeds()) { player.food = 100; player.water = 100; }
  else {
    const pace = player.sleeping ? BODY.asleep : 1;
    player.food = clamp100(playerFood() - BODY.foodPerDay * pace * dt);
    player.water = clamp100(playerWater() - BODY.waterPerDay * pace * dt);
  }
  drinkByItself();
  sayThirst();
  sayHunger();
  const fine = playerFood() > BODY.healAbove && playerWater() > BODY.healAbove, sick = player.sickUntil > now;
  const wellFed = playerFood() > BODY.wellFed && playerWater() > BODY.wellFed;
  if (fine && !sick) healPlayer((wellFed ? BODY.wellFedHeal : BODY.healPerDay) * dt);
  else sayNoHealing(now);
  if (playerWater() < BODY.thirstyAt) moveMind(-perMinute(BODY.mindPerMinute) * dt);
  else if (fine && !sick) moveMind(perMinute(BODY.mindPerMinute) * dt);
  if (playerFood() <= 0) moveMind(-perMinute(BODY.mindPerMinute) * dt);   // hunger lowers the mind only at 0
  if (isNightTime() && !player.inside && characterLit()) moveMind(perMinute(BODY.mind.fire) * dt);   // by a fire at night
  watchSleepless(now);
  sayMind();
  const loss = (playerFood() <= 0 ? BODY.starvePerDay : 0) + (playerWater() <= 0 ? BODY.parchPerDay : 0);
  if (loss && hurtPlayer(loss * dt) <= 0)
    killPlayer(playerWater() <= 0 ? "You died of thirst: your body could not go on without water." : "You died of hunger: there was nothing left to keep you going.");
}
function reviveBody() {                               // waking up after dying (crafting.js): not thirsty, cured
  Object.assign(player, BODY.revive, { bodyAt: gameDay(), sickUntil: 0, sleptAt: gameDay() });
}
// ---- water: drinking at a lake (standing in fresh water or next to it), by itself from a carried jar, and the lines
const SAY_BODY = {
  thirsty:   ["I'm thirsty", "I need some water", "My mouth is so dry"],
  parched:   ["I can't go on without water", "I'm getting weak… water, now"],
  firstSip:  ["A sip from the jar", "Good thing I brought water"],
  waterGone: ["My water is gone… I need to find a lake", "The jar is empty"],
  lake:      ["Fresh water", "Ahh, that's better", "Cold and clean"],
};
function drink(amount) { player.water = clamp100(playerWater() + amount); }
const atFreshWater = () => player.i >= 0 && [player.i, ...world.neighbors[player.i]].some(j => j !== undefined && world.freshWater[j]);
const carriedWater = () => [...inventory, hand.item].filter(r => r && DEF[r.type]?.self?.water && r.water > 0);
function drinkByItself() {
  if (player.inside || playerWater() >= BODY.sipBelow) return;
  if (atFreshWater()) {                               // a lake: it drinks its fill
    player.water = 100;
    if (!simulating) notify(SAY_BODY.lake);
    learn("drankWater");                              // the first time: its hint leads to carrying water (the coconut, the jar)
    return;
  }
  let jars = carriedWater(); if (!jars.length) return;
  while (jars.length && playerWater() < BODY.sipBelow) {   // several sips after a long step (sleeping, Next day)
    const r = jars.reduce((a, b) => b.water < a.water ? b : a);   // the emptiest one that still has water: the full ones stay full
    r.water -= 1; drink(BODY.sip);
    jars = carriedWater();
  }
  if (!player.sipped) { player.sipped = true; if (!simulating) notify(SAY_BODY.firstSip); }
  if (!jars.length && !simulating) notify(SAY_BODY.waterGone);
  if (!simulating) renderInventory();
}
function sayThirst() {                                // each line once when reached, again only after it got better
  const w = playerWater();
  if (w < BODY.thirstyAt && !player.saidThirsty) { player.saidThirsty = true; if (!simulating) notify(SAY_BODY.thirsty); }
  if (w >= BODY.thirstyAt) player.saidThirsty = false;
  if (w <= 0 && !player.saidParched) { player.saidParched = true; if (!simulating) notify(SAY_BODY.parched); }
  if (w > 0) player.saidParched = false;
}
// ---- food: eating (Enter, the `self` trait: { food, heal, sick }), hunger and the stomach ache
const SAY_BODY_FOOD = {
  notHungry: ["I am not hungry", "I am full", "Not now: I just ate"],
  hungry:    ["I'm getting hungry", "I should eat something"],
  starving:  ["I'm starving", "My stomach hurts from hunger"],
  noFood:    ["I need food, I'm getting weak", "I can't keep going like this"],
  noHealing: ["I'd heal if I ate and drank something", "I need food and water to get better"],
  sick:      ["Ugh… that meat was not good", "My stomach hurts", "I should cook my food"],
  spoiled:   ["It tasted off…", "That was not fresh"],
  rotten:    ["This is rotten", "I can't eat that"],
};
function eat(s, r) {                                  // useOnSelf (combine.js): returns false if it was not eaten
  const f = freshness(r);
  if (f <= 0 && spoilsIn(r.type)) { notify(SAY_BODY_FOOD.rotten); return false; }
  const food = r.food ?? s.food ?? 0;                  // a kitchen dish carries its own value (src/player/kitchen.js)
  if (food && playerFood() >= BODY.full && !s.heal && !s.quench) { notify(SAY_BODY_FOOD.notHungry); return false; }
  const spoiled = f < BODY.spoiled.below;              // in the red: half the food and a chance of a stomach ache
  player.food = clamp100(playerFood() + food * (spoiled ? 0.5 : 1));
  if (spoiled) { notify(SAY_BODY_FOOD.spoiled); if (Math.random() < BODY.spoiled.sick) { getSick(); return true; } }
  if (s.heal) healPlayer(s.heal);
  if (s.quench) drink(s.quench);                     // a drink (the infusion)
  if (s.cures) player.sickUntil = 0;                 // it cures the stomach ache (the infusion)
  if (s.cooked) moveMind(BODY.mind.cooked);          // warm, cooked food lifts the mind a little
  if (s.sick && Math.random() < s.sick) getSick();   // Math.random: the character's luck, never the world's seed
  return true;
}
function getSick() {
  player.sickUntil = gameDay() + BODY.sick.days; moveMind(-BODY.sick.mind);
  notify(SAY_BODY_FOOD.sick);
}
function sayHunger() {
  const f = playerFood();
  for (const [key, at, flag] of [["hungry", BODY.hungryAt, "saidHungry"], ["starving", BODY.starvingAt, "saidStarving"], ["noFood", 0.001, "saidNoFood"]]) {
    if (f < at && !player[flag]) { player[flag] = true; if (!simulating) notify(SAY_BODY_FOOD[key]); }
    if (f >= at) player[flag] = false;
  }
}
function sayNoHealing(now) {                          // only when hurt, at most once a day
  if (playerHealth() >= MAX_HEALTH || now - (player.saidNoHealing ?? -Infinity) < 1) return;
  player.saidNoHealing = now;
  if (!simulating) notify(SAY_BODY_FOOD.noHealing);
}
// ---- the mind: thirst, hunger at 0, attacks, being watched by the jaguar, nights outdoors and days without sleeping
//      lower it; being fed and watered, sleeping in a shelter, a fire at night and cooked food raise it.
const SAY_MIND = {
  low:       ["I can't think straight", "Everything is so hard today", "I need some rest"],
  better:    ["I feel like myself again"],
  sleepless: ["I haven't slept in days", "My eyes are closing by themselves"],
};
function moveMind(d) { player.mind = clamp100(playerMind() + d); }
const jobPace = () => playerMind() < BODY.mindLow ? BODY.slowJobs : 1;   // work.js: a low mind makes jobs slower
function sayMind() {
  const m = playerMind();
  if (m < BODY.mindLow && !player.saidMindLow) { player.saidMindLow = true; if (!simulating) notify(SAY_MIND.low); }
  if (m >= 85 && player.saidMindLow) { player.saidMindLow = false; if (!simulating) notify(SAY_MIND.better); }
}
function watchSleepless(now) {                        // a day more without sleeping, past the third: −10 and a line
  player.sleptAt ??= now;
  const days = Math.floor(now - player.sleptAt);
  if (days >= BODY.sleeplessDays && days > (player.sleeplessSaid ?? 0)) {
    player.sleeplessSaid = days; moveMind(-BODY.mind.sleepless);
    if (!simulating) notify(SAY_MIND.sleepless);
  }
}
function sleptWell() {                                // waking up in a shelter (building.js)
  player.sleptAt = gameDay(); player.sleeplessSaid = 0; moveMind(BODY.mind.sleep);
}
