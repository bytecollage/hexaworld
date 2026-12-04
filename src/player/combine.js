// =====================================================================================
//  USING THE HAND ON A SLOT: Ctrl+click (or Cmd+click) on a slot of the inventory or of an open container (chest, house,
//  cage) uses what is in the hand on it. What it gives stays where the thing was (in the container; if it does not fit
//  there, in the inventory). The relations are declared by the item clicked, with
//  `useWith: { <item in the hand>: { take, gives, amount, time, say } }` (e.g. pine cones: with the torch, 2 → 1 resin).
//  The knife on a live animal kills it for its meat (any `live` species).
// =====================================================================================
const countIn = (list, type) => list.reduce((n, r) => n + (r && r.type === type ? r.amount : 0), 0);
function useHandOn(k, z = "inv") {
  const tool = inHand(), list = zoneList(z), r = list?.[k];
  if (!r || player.dead || player.sleeping) return;
  const name = t => (RESOURCE_NAME[t] || t).toLowerCase();
  if (!tool) { notify("I have nothing in my hand to use on it"); return; }
  if (enables(tool, "cut") && LIVE.has(r.type) && r.living?.length) {      // a live animal: its meat (with hide and bones)
    work("meat", 1.5, () => butcherLive(z, r.type, r));   // the animal clicked, not the first of its kind
    return;
  }
  const rule = DEF[r.type]?.accepts?.combine?.[tool], take = rule?.take || 1, gives = rule?.amount || 1;
  if (!rule) { notify(`I cannot do anything with the ${name(tool)} on the ${name(r.type)}`); return; }
  if (r.amount < take) { notify(`I need ${take} ${name(r.type)} for that`); return; }
  if (z !== "inv" && roomFor(list, rule.gives) + (countIn(list, r.type) <= take ? capOf(list) : 0) + roomFor(inventory, rule.gives) < gives) {
    notify("There is no room for what it would give"); return;   // a container: what it gives must fit in it (or in the inventory)
  }
  work("build", rule.time || 1.5, () => {
    const now = zoneList(z); if (!now || inHand() !== tool) return;
    if ((z === "inv" ? amountOf(r.type) - (inHand() === r.type ? hand.item.amount : 0) : countIn(now, r.type)) < take) return;
    spendFromList(now, r.type, take);
    giveTo(z, rule.gives, gives);
    for (const [t, n] of Object.entries(rule.also || {})) { const m = Array.isArray(n) ? n[0] + Math.floor(Math.random() * (n[1] - n[0] + 1)) : n; if (m > 0) giveTo(z, t, m); }   // more besides (threshing: straw)
    if (WEAR_PER_USE[tool]) wearTool(tool);
    if (rule.quench) drink(rule.quench);               // the coconut's water (src/player/body.js)
    notify(rule.say || `I made ${gives} ${name(rule.gives)} from ${take} ${name(r.type)}`);
    if (rule.learns) learn(rule.learns);              // an experience (cracking a coconut): its hint follows
  });
}
// ---- Enter: use what is in the hand on the character itself (the `self` trait: eat, drink; later medicines…)
//   self: { uses, say }       spends `uses` of it and says a line (food: "Tasty")
//   self: { water, say, empty } drinks `water` from it (the jar), or says `empty`
//   self: { refuse }           says why not (a whole coconut)
function useOnSelf() {
  if (player.dead || player.sleeping) return;
  const r = hand.item, s = r && DEF[r.type]?.self;
  if (!r) { notify("I have nothing in my hand"); return; }
  if (!s) { notify(`I cannot do anything with the ${(RESOURCE_NAME[r.type] || r.type).toLowerCase()} on myself`); return; }
  if (s.refuse) { notify(s.refuse); return; }
  if (s.water) {
    if (!(r.water > 0)) { notify(s.empty || "It is empty"); return; }
    r.water = Math.max(0, r.water - s.water);
    if (s.quench) drink(s.quench);                     // water for the character (src/player/body.js)
  } else if (s.uses) { if (!eat(s, r)) return; spendHand(s.uses); }   // the one in the hand (its freshness), not another stack of it   // food, heal, sickness, freshness (src/player/body.js)
  notify(s.say);
  renderInventory();
}
function spendFromList(list, type, n) {                // like spend(), but never from the hand (the hand holds the tool)
  for (let k = 0; k < list.length && n > 0; k++) {
    const r = list[k]; if (!r || r.type !== type) continue;
    const m = Math.min(n, r.amount); r.amount -= m; n -= m; if (r.amount <= 0) list[k] = null;
  }
  renderInventory();
}
function giveTo(z, type, n) {                          // into that container (what does not fit: the inventory), or the inventory
  if (z === "inv" || (z === "chest" && isRack(openChestRef) && !driesInto(type))) { store(type, n); return; }   // a rack keeps only what dries
  const rest = addStack(zoneList(z), { type, amount: n });
  if (rest) store(type, rest.amount); else renderInventory();
}
function butcherLive(z, type, clicked = null) {
  const list = zoneList(z); if (!list) return;
  const k = clicked && list.includes(clicked) && clicked.living?.length ? list.indexOf(clicked) : list.findIndex(x => x && x.type === type && x.living?.length);
  if (k < 0 || !enables(inHand(), "cut")) return;
  const r = list[k], ind = r.living.shift(); r.amount = r.living.length; if (!r.amount) list[k] = null;
  const e = SPECIES[type], a = { type, born: ind.born ?? 0 }, n = e.grab ? e.grab.meat(a) : MEAT[type] ?? 1;   // turtles: by their size
  recordDeath(a, "hunted by the character");
  giveTo(z, "meat", n); wearTool("knife");
  if (z === "inv") partsOf(a); else partsInto(z, a);   // hide and bones too (not said)
}
function partsInto(z, a) {                             // hide and bones of an animal killed in a container: into that container
  const e = SPECIES[a.type], got = [];
  for (const [t, n] of animalParts(e)) if (n) { giveTo(z, t, n); got.push(`${n} ${n === 1 ? DEF[t].animalPart.singular : RESOURCE_NAME[t].toLowerCase()}`); }
  return got.length ? ", " + got.join(", ") : "";
}
