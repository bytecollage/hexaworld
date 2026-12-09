// =====================================================================================
//  DRYING (milestone 1): a drying rack is a structure that opens like a chest and whose `storage.dries` is set. It only
//  takes what has a `dries: { into, days }` trait (fresh grain heads, meat). Each stack on it carries `dried` (days of
//  drying so far): the slow systems add the time since the rack's `dryAt` while it is not raining (the rain falls on
//  the whole map at once, src/sim/weather.js). A stack that has dried its days becomes `into`, all of it at once; food
//  keeps its freshness the way cooking does (0.8 + 0.2 × it, src/player/crafting.js) and a rotten stack does not dry.
//  Merging two stacks averages their drying by their units (mergeInto, src/player/spoilage.js).
// =====================================================================================
const driesInto = t => DEF[t]?.dries ?? null;
const isRack = o => !!DEF[o?.type]?.storage?.dries;
const dryShare = r => driesInto(r.type) ? Math.min(1, (r.dried || 0) / driesInto(r.type).days) : 0;
function updateDrying() {
  const now = gameDay(), wet = !!rainAt(now);
  let changed = false;
  for (const o of world.chests || []) {
    if (!isRack(o) || o.removed) continue;
    const dt = Math.max(0, now - (o.dryAt ?? now)); o.dryAt = now;
    if (wet || !dt) continue;
    o.storage.forEach((r, k) => {
      const d = r && driesInto(r.type);
      if (!d || isRotten(r)) return;
      const before = Math.round(44 * dryShare(r));
      r.dried = (r.dried || 0) + dt;
      if (r.dried >= d.days) {                          // dry: the whole stack becomes what it dries into
        o.storage[k] = stampFresh({ type: d.into, amount: r.amount, ...(spoilsIn(r.type) && spoilsIn(d.into) ? { fresh: 0.8 + 0.2 * freshness(r) } : {}) });
        changed = true;
      } else if (Math.round(44 * dryShare(r)) !== before) changed = true;
    });
  }
  if (changed && !simulating && isRack(openChestRef)) renderContainers();
}
function dryBar(r) {                                  // a rack's slot: how dry the stack is (a sand-colored bar above the others)
  if (!r || !driesInto(r.type)) return "";
  const f = dryShare(r);
  return `<span class="life dry" title="${Math.round(100 * f)}% dry" style="width:${Math.round(44 * f)}px"></span>`;
}
const SAY_RACK = { refuse: ["That does not need drying", "Only things that dry go on the rack", "No point hanging that on the rack"] };   // what dries: grain heads, meat, beans, hides
