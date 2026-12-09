function store(type, n, extra = null) {            // into the hand (if it holds the same), then the inventory; what does not fit is left on the ground
  if (n <= 0) return;                              // extra: fields of the new stack (a cooked food's freshness)
  const r = stampFresh({ type, amount: n, ...extra });
  if (hand.item?.type === type && !single(hand.item)) { const m = Math.min(STACK_LIMIT.inventory - hand.item.amount, r.amount); if (m > 0) mergeInto(hand.item, r, m); }
  if (r.amount) addStack(inventory, r);
  if (r.amount && !hand.item) { const m = Math.min(r.amount, isVessel(type) ? 1 : STACK_LIMIT.inventory); hand.item = { ...r, amount: m }; r.amount -= m; }
  if (r.amount && player.i >= 0) { dropStack(player.inside ? doorOf(player.inside) : player.i, r); notify(`I cannot carry more: I leave ${r.amount} ${(RESOURCE_NAME[type] || type).toLowerCase()} on the ground`); }
  renderInventory();
  obtained(type);                                    // a pointer about it, if any (knowledge.js)
}
function dropHand(type, i) {                          // the whole hand stack goes to the ground (a pile you can gather again)
  const r = hand.item;
  if (!r || r.type !== type) return;
  if (r.living) { const pen = penAt(i); for (const v of r.living) { const a = freeIndividual(v, i); if (a && pen) penAnimal(a, pen); } hand.item = null; renderInventory(); notify(`I set the ${(r.living.length > 1 ? RESOURCE_NAME[type] : SINGULAR[type]).toLowerCase()} free`); return; }
  if (!dropStack(i, r)) { notify("There is no room to leave it here"); return; }
  hand.item = null; if (type === "torch") hand.torchLeft = 0;
  renderInventory();
  notify(`I leave ${r.amount > 1 ? r.amount + " " : "the "}${(RESOURCE_NAME[type] || type).toLowerCase()} here`);
}
// harvestable: anything whose definition has a `harvest` rule that is ready now (see ARCHITECTURE.md)
const HARVESTABLE = o => { const h = DEF[o.type]?.harvest; return !!h && (!h.ready || h.ready(o)); };
const hasHarvestable = i => i !== undefined && i >= 0 && objs(i).some(HARVESTABLE);
function harvestAtNow(i) {                           // gathers everything harvestable in the cell
  const done = {}, sum = (t, n) => { if (n > 0) { done[t] = (done[t] || 0) + n; store(t, n); } };
  let full = false;
  for (const o of [...objs(i)]) {
    if (!HARVESTABLE(o)) continue;
    const h = DEF[o.type].harvest;
    if (h.stack) {                                       // a pile: gives back whole stacks (tools keep their wear, jars their water…)
      const r = h.stack(o), before = r.amount;
      const ok = storeStack(r); done[r.type] = (done[r.type] || 0) + before - (ok ? 0 : r.amount);   // what fits (the rest stays in the pile)
      if (ok) removeObject(o); else full = true;
      continue;
    }
    if (!hasRoom(h.gives)) { full = true; continue; }   // does not fit: stays on the ground
    const knife = h.knife && enables(inHand(), "harvestBoost");        // e.g. tall grass cut with the knife: more of it
    sum(h.gives, Math.round(h.amount(o) * (knife ? h.knife.more : 1)));
    for (const also of [h.also, knife && h.knife.also]) if (also && (!also.when || also.when(o))) {   // something more: a crop's seeds; with the knife, tall grass gone to seed: grain heads
      const n = typeof also.amount === "function" ? also.amount(o) : also.amount[0] + Math.floor(Math.random() * (also.amount[1] - also.amount[0] + 1));
      sum(also.gives, n);
    }
    if (knife) wearTool(inHand());
    if (o.wear) keepWear(h.gives, o.wear);               // e.g. the thrown axe keeps its wear
    if (h.remove) removeObject(o); else h.take(o);
  }
  if (full) notify(SAY.full);                          // what was gathered is not said (the inventory shows it; pointers speak instead)
}
