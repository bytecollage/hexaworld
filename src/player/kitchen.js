// =====================================================================================
//  THE KITCHEN (milestone 1, task 12): a build over 2 cells that opens like a chest (zone "chest") whose `storage.kitchen`
//  is set. Its storage has KITCHEN_INGREDIENTS slots of one unit each for ingredients and KITCHEN_FUEL slots of up to 10
//  for wood or charcoal. Cook (the button in its row) looks at the KINDS of the ingredients (an item's `ingredient`; a jar
//  or canteen with water counts as "water"), finds the dish (an item with `dish: { needs, allows, priority }`; the first by
//  priority whose rule matches; otherwise the one with `dish.fallback`) and starts cooking: the ingredients are taken at
//  once (a jar spends 1 water and stays), it burns 1 charcoal or 2 wood (charcoal first), and after KITCHEN_COOK real
//  seconds (game time: it goes on while the character is away, sleeping, or skipping the day) one unit of the dish
//  appears in the first ingredient slot. The dish's food is DISH_FACTOR × what its ingredients give raw (on the stack,
//  `food`); its freshness 0.8 + 0.2 × the worst ingredient's. The first time each dish is made it is learned (its badge).
//  While it cooks the kitchen is a lit fire for the fire recipes (station "fire", `burnsUntil`).
//  needs: kinds that must be there; "a|b" either; "kind*2" at least 2 different things of that kind.
//  allows: kinds that may be there too. Any other kind present: the dish does not match.
// =====================================================================================
const KITCHEN_INGREDIENTS = 4, KITCHEN_FUEL = 2, KITCHEN_FUEL_CAP = 10;
const KITCHEN_COOK = 10;                             // real seconds at ×1 (game time)
const DISH_FACTOR = 2;                               // a dish feeds twice what its ingredients give raw
const isKitchen = o => !!DEF[o?.type]?.storage?.kitchen;
const kitchenOf = list => (world.chests || []).find(o => o.storage === list && isKitchen(o)) ?? null;
const isFuelSlot = k => k >= KITCHEN_INGREDIENTS;
const kitchenFuel = t => t === "charcoal" || !!DEF[t]?.materials?.includes("wood");
const kindOf = r => !r ? null : isVessel(r.type) ? (r.water > 0 ? "water" : null) : DEF[r.type]?.ingredient ?? null;
const kitchenCap = k => isFuelSlot(k) ? KITCHEN_FUEL_CAP : 1;
const SAY_KITCHEN = {
  done: ["The kitchen is ready: now to cook something", "A proper hearth at last"],
  notIngredient: ["That does not go in a dish", "I cannot cook with that"],
  notFuel: ["Only wood or charcoal for the hearth", "That will not feed the fire"],
  noFuel: ["I need wood for the fire", "The hearth needs 2 wood or 1 charcoal"],
  empty: ["Nothing to cook", "I should put some food in first"],
  rotten: ["Something in there is rotten", "I will not cook rotten food"],
  busy: ["It is still cooking", "Patience: it is not ready yet"],
};
function kitchenRefuses(k, r, quiet = false) {        // what a kitchen slot does not take (dragging, Shift+click)
  if (!r) return false;
  const bad = isFuelSlot(k) ? !kitchenFuel(r.type) : (r.living || !(kindOf(r) || DEF[r.type]?.dish));   // a cooked dish may be taken out and put back
  if (bad && !quiet) notify(isFuelSlot(k) ? SAY_KITCHEN.notFuel : SAY_KITCHEN.notIngredient);
  return bad;
}
function kitchenAddStack(list, r) {                  // addStack for a kitchen: fuel to its slots, an ingredient one unit per free slot
  if (kitchenFuel(r.type) && !kindOf(r)) {
    for (let k = KITCHEN_INGREDIENTS; k < list.length && r.amount > 0; k++) {
      const s = list[k];
      if (!s) { const m = Math.min(KITCHEN_FUEL_CAP, r.amount); list[k] = { ...r, amount: m }; r.amount -= m; }
      else if (s.type === r.type && s.amount < KITCHEN_FUEL_CAP) { const m = Math.min(KITCHEN_FUEL_CAP - s.amount, r.amount); mergeInto(s, r, m); }
    }
    return r.amount > 0 ? r : null;
  }
  if (kitchenRefuses(0, r, true)) return r;
  for (let k = 0; k < KITCHEN_INGREDIENTS && r.amount > 0; k++) if (!list[k]) {
    if (single(r)) { list[k] = { ...r }; r.amount = 0; if (isVessel(r.type)) r.water = 0; }
    else { list[k] = { ...r, amount: 1 }; r.amount--; }
  }
  return r.amount > 0 ? r : null;
}
// ---- the dish for what is in the slots
function dishFor(stacks) {
  const kinds = stacks.map(kindOf).filter(Boolean);
  if (!kinds.length) return null;
  const types = kind => new Set(stacks.filter(r => kindOf(r) === kind).map(r => r.type)).size;
  const dishes = Registry.items.filter(d => d.dish && !d.dish.fallback).sort((a, b) => b.dish.priority - a.dish.priority);
  for (const d of dishes) {
    const need = d.dish.needs.map(n => { const [alts, count] = n.split("*"); return { alts: alts.split("|"), count: +count || 1 }; });
    const okNeeds = need.every(n => n.alts.reduce((s, a) => s + types(a), 0) >= n.count);   // different things of those kinds
    const allowed = new Set([...need.flatMap(n => n.alts), ...(d.dish.allows || [])]);
    if (okNeeds && kinds.every(k => allowed.has(k))) return d.id;
  }
  return Registry.items.find(d => d.dish?.fallback)?.id ?? null;
}
const rawFood = r => isVessel(r.type) ? 0 : (DEF[r.type]?.self?.food ?? 0);
function kitchenState(o) {                           // what Cook would do now: { dish, why }
  if (o.cooking) return { why: SAY_KITCHEN.busy };
  const used = o.storage.slice(0, KITCHEN_INGREDIENTS).filter(Boolean);
  if (!used.length || !used.some(kindOf)) return { why: SAY_KITCHEN.empty };
  if (used.some(r => kindOf(r) && isRotten(r))) return { why: SAY_KITCHEN.rotten };
  const fuel = o.storage.slice(KITCHEN_INGREDIENTS);
  const coal = fuel.find(r => r?.type === "charcoal"), wood = fuel.filter(r => r && r.type !== "charcoal").reduce((s, r) => s + r.amount, 0);
  if (!coal && wood < 2) return { why: SAY_KITCHEN.noFuel };
  return { dish: dishFor(used.filter(kindOf)) };
}
function cook(o) {                                   // the Cook button
  const st = kitchenState(o);
  if (!st.dish) { notify(st.why); return; }
  const used = o.storage.slice(0, KITCHEN_INGREDIENTS).map((r, k) => [r, k]).filter(([r]) => kindOf(r));
  const food = DISH_FACTOR * used.reduce((s, [r]) => s + rawFood(r), 0);
  const worst = Math.min(1, ...used.filter(([r]) => spoilsIn(r.type)).map(([r]) => freshness(r)));
  for (const [r, k] of used) { if (isVessel(r.type)) r.water--; else if (--r.amount <= 0) o.storage[k] = null; }   // the ingredients go in the pot (a jar spends 1 water and stays)
  const fuel = o.storage.map((r, k) => [r, k]).slice(KITCHEN_INGREDIENTS).filter(([r]) => r);
  const coal = fuel.find(([r]) => r.type === "charcoal");
  if (coal) { if (--coal[0].amount <= 0) o.storage[coal[1]] = null; }
  else for (let left = 2, j = 0; left > 0 && j < fuel.length; j++) { const [r, k] = fuel[j], m = Math.min(left, r.amount); r.amount -= m; left -= m; if (!r.amount) o.storage[k] = null; }
  const until = gameDay() + KITCHEN_COOK / DAY_DURATION;
  o.cooking = { dish: st.dish, food: Math.round(food), fresh: 0.8 + 0.2 * worst, until };
  o.burnsUntil = until;                              // a lit fire while it cooks (station "fire")
  notify(`It smells good already… ${(RESOURCE_NAME[st.dish] || st.dish).toLowerCase()} coming`);
  renderInventory(); renderContainers(); renderWorkshop();
}
// ---- slow systems (and simulate): a dish that is ready appears in the first free ingredient slot
function updateKitchens() {
  const now = gameDay();
  for (const o of world.chests || []) {
    if (!isKitchen(o) || o.removed || !o.cooking || now < o.cooking.until) continue;
    const c = o.cooking; o.cooking = null;
    const k = o.storage.findIndex((r, j) => j < KITCHEN_INGREDIENTS && !r);
    const dish = { type: c.dish, amount: 1, food: c.food, fresh: c.fresh, freshAt: c.until };
    if (k >= 0) o.storage[k] = dish; else if (!dropStack(o.i, dish)) continue;   // every slot taken: beside the kitchen
    const first = !known.has(c.dish);
    if (player.i >= 0 && !world.testMap) learn(c.dish);
    if (!simulating && player.i >= 0 && wrapDistance(o.i, player.i) <= cellsFor(6)) notify(first ? `I made ${an((RESOURCE_NAME[c.dish] || c.dish).toLowerCase())}!` : `The ${(RESOURCE_NAME[c.dish] || c.dish).toLowerCase()} is ready`);
    if (openChestRef === o && !simulating) renderContainers();
  }
  if (!simulating && isKitchen(openChestRef) && openChestRef.cooking) renderContainers();   // the progress on the button
}
function kitchenButton(o) {                          // the Cook button in the kitchen's row (containers.js)
  if (o.cooking) {
    const p = Math.min(1, 1 - (o.cooking.until - gameDay()) / (KITCHEN_COOK / DAY_DURATION));
    return `<button class="slot containerGrow kitchenCook cooking" data-container="cook" disabled title="Cooking: ${RESOURCE_NAME[o.cooking.dish] || o.cooking.dish}">🍲<span class="life" style="width:${Math.round(44 * p)}px;background:#e8a23a"></span></button>`;
  }
  const st = kitchenState(o), say = w => Array.isArray(w) ? w[0] : w;
  return `<button class="slot containerGrow kitchenCook" data-container="cook" ${st.dish ? "" : "disabled"} title="${st.dish ? `Cook: ${RESOURCE_NAME[st.dish] || st.dish} (burns 2 wood or 1 charcoal)` : say(st.why)}">🍳</button>`;
}
