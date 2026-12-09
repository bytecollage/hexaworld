// =====================================================================================
//  USING THE HAND ON A SLOT: Ctrl+click (or Cmd+click) on a slot of the inventory or of an open container (chest, house,
//  cage) uses what is in the hand on every unit of it, one after another; Shift+click on just one. On an empty slot,
//  Shift+click puts one unit of the hand there (to split a stack); on a slot of the same thing, one more into it. What it gives stays where the thing was (in the container; if it does not fit
//  there, in the inventory). The relations are declared by the item clicked, with
//  `useWith: { <item in the hand>: { take, gives, amount, time, say } }` (e.g. pine cones: with the torch, 2 → 1 resin).
//  The knife on a live animal kills it for its meat (any `live` species).
// =====================================================================================
const countIn = (list, type) => list.reduce((n, r) => n + (r && r.type === type ? r.amount : 0), 0);
// mode "all" (Ctrl+click): again and again on that slot's stack until it is used up (or the hand changes); "one"
// (Shift+click): once. `n` counts the times, so only the first one is said.
function useHandOn(k, z = "inv", mode = "one", n = 0) {
  const tool = inHand(), list = zoneList(z), r = list?.[k];
  if (!r || player.dead || player.sleeping) return;
  const name = t => (RESOURCE_NAME[t] || t).toLowerCase(), say = m => { if (!n) notify(m); };
  const again = () => { const now = zoneList(z); if (mode === "all" && now?.includes(r) && inHand() === tool) useHandOn(now.indexOf(r), z, mode, n + 1); };
  if (!tool) { notify("I have nothing in my hand to use on it"); return; }
  if (isVessel(tool) && isVessel(r.type)) { pourWater(hand.item, r, mode); return; }   // a jar or canteen on another: water from the hand into it
  const rule = DEF[r.type]?.accepts?.combine?.[tool], take = rule?.take || 1, gives = rule?.amount || 1;
  if (!rule && tool === r.type && !single(r) && !single(hand.item)) { moveFromHand(z, k, mode === "all" ? hand.item.amount : 1); return; }   // the same thing: into that stack
  if (enables(tool, "cut") && LIVE.has(r.type) && r.living?.length) {      // a live animal: its meat (with hide and bones)
    work("meat", 1.5, () => { butcherLive(z, r.type, r); if (r.living?.length) again(); });   // the animal clicked, not the first of its kind
    return;
  }
  if (!rule) { notify(`I cannot do anything with the ${name(tool)} on the ${name(r.type)}`); return; }
  if (r.amount < take) { if (!n) notify(`I need ${take} ${name(r.type)} for that`); return; }
  if (z !== "inv" && roomFor(list, rule.gives) + (r.amount <= take ? capOf(list) : 0) + roomFor(inventory, rule.gives) < gives) {
    say("There is no room for what it would give"); return;   // a container: what it gives must fit in it (or in the inventory)
  }
  work("build", rule.time || 1.5, () => {
    const now = zoneList(z); if (!now || inHand() !== tool || !now.includes(r) || r.amount < take) return;
    r.amount -= take; if (!r.amount) now[now.indexOf(r)] = null;   // from that very stack
    giveTo(z, rule.gives, gives);
    for (const [t, m0] of Object.entries(rule.also || {})) { const m = Array.isArray(m0) ? m0[0] + Math.floor(Math.random() * (m0[1] - m0[0] + 1)) : m0; if (m > 0) giveTo(z, t, m); }   // more besides (threshing: straw)
    if (WEAR_PER_USE[tool]) wearTool(tool);
    if (rule.quench) drink(rule.quench);               // the coconut's water (src/player/body.js)
    say(rule.say || `I made ${gives} ${name(rule.gives)} from ${take} ${name(r.type)}`);
    if (rule.learns) learn(rule.learns);              // an experience (cracking a coconut): its hint follows
    renderInventory(); renderContainers();
    if (r.amount >= take) again();
  });
}
function pourWater(from, to, mode) {                  // vessel to vessel: 1 water (Shift+click) or all that fits (Ctrl+click)
  const cap = DEF[to.type].tool.fill.amount, room = cap - (to.water || 0);
  if (!(from.water > 0)) { notify(SAY_GARDEN.empty); return; }
  if (room <= 0) { notify("It is full already"); return; }
  const m = Math.min(from.water, room, mode === "all" ? Infinity : 1);
  from.water -= m; to.water = (to.water || 0) + m;
  notify(`I poured ${m} water into the ${(RESOURCE_NAME[to.type] || to.type).toLowerCase()}`);
  renderInventory(); renderContainers();
}
function moveFromHand(z, k, n = 1) {                  // Shift+click on a slot: n units from the hand into it (an empty slot, or the same thing)
  const A = hand.item, list = zoneList(z); if (!A || !list) return;
  if (refusesLive(z, A) || refusesBelt(z, A) || refusesRack(z, A)) return;
  if (z === "chest" && isKitchen(openChestRef) && kitchenRefuses(k, A)) return;
  const B = list[k], cap = capZ(z, k);
  if (!B) {
    if (single(A) || A.living) { list[k] = A; hand.item = null; }   // a jar, a live animal: it is one already
    else { const m = Math.min(n, cap, A.amount); list[k] = { ...A, amount: m }; A.amount -= m; if (!A.amount) hand.item = null; }
  } else if (B.type === A.type && !single(A) && !single(B)) {
    const m = Math.min(n, cap - B.amount, A.amount);
    if (m <= 0) { notify("That slot is full"); return; }
    mergeInto(B, A, m); if (!A.amount) hand.item = null;
  } else return;
  if (player.job) cancelWork("I stopped what I was doing");
  renderInventory(); renderContainers();
}
// ---- Enter: use what is in the hand on the character itself (the `self` trait: eat, drink; later medicines…)
//   self: { uses, say }       spends `uses` of it and says a line (food: "Tasty")
//   self: { water, say, empty } drinks `water` from it (the jar), or says `empty`
//   self: { refuse }           says why not (a whole coconut)
function useOnSelf(all = false) {                    // Enter: once; Ctrl+Enter (all): again and again, until the hand is empty or it cannot go on
  for (let n = 0; n < 100; n++) if (!useOnSelfOnce(n > 0) || !all || !hand.item) break;
  renderInventory();
}
function useOnSelfOnce(quiet) {                      // returns whether it was used (quiet: the line is not said again)
  if (player.dead || player.sleeping) return false;
  const r = hand.item, s = r && DEF[r.type]?.self;
  if (!r) { if (!quiet) notify("I have nothing in my hand"); return false; }
  if (!s) { notify(`I cannot do anything with the ${(RESOURCE_NAME[r.type] || r.type).toLowerCase()} on myself`); return false; }
  if (s.refuse) { notify(s.refuse); return false; }
  if (s.water) {
    if (!(r.water > 0)) { if (!quiet) notify(s.empty || "It is empty"); return false; }
    r.water = Math.max(0, r.water - s.water);
    if (s.quench) drink(s.quench);                     // water for the character (src/player/body.js)
  } else if (s.uses) { if (!eat(s, r)) return false; spendHand(s.uses); }   // the one in the hand (its freshness), not another stack of it
  if (!quiet) notify(s.say);
  return true;
}
function spendFromList(list, type, n) {                // like spend(), but never from the hand (the hand holds the tool)
  for (let k = 0; k < list.length && n > 0; k++) {
    const r = list[k]; if (!r || r.type !== type) continue;
    const m = Math.min(n, r.amount); r.amount -= m; n -= m; if (r.amount <= 0) list[k] = null;
  }
  renderInventory();
}
function giveTo(z, type, n) {                          // into that container (what does not fit: the inventory), or the inventory
  if (z === "inv" || (z === "chest" && storageRefusal(openChestRef, { type }))) { store(type, n); return; }   // a rack keeps only what dries, a trough food and jars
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
