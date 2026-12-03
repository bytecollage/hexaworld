// =====================================================================================
//  SPOILAGE (milestone 1): food with a `spoils` trait (days until it is rotten) rots in every stack: the inventory, the
//  hand, chests, the house, cages and piles on the ground. A stack carries `fresh` (1 fresh … 0 rotten) at the game day
//  `freshAt`; its freshness now counts the days since then with rotDays() (src/sim/flora.js: a winter day is a quarter).
//  Merging two stacks gives the average weighted by their units. A rotten stack stays where it is (it cannot be eaten or
//  cooked); its slot shows a bar like the wear bar, colored by freshness (green, yellow, orange, red).
// =====================================================================================
const spoilsIn = t => DEF[t]?.spoils ?? 0;            // days (0: it never rots)
function freshness(r) {
  if (!r || !spoilsIn(r.type)) return 1;
  if (r.freshAt === undefined) stampFresh(r);
  return Math.max(0, r.fresh - rotDays(r.freshAt, gameDay()) / spoilsIn(r.type));
}
const isRotten = r => !!r && spoilsIn(r.type) > 0 && freshness(r) <= 0;
function stampFresh(r, fresh = 1) {                   // a new stack of food (store, addStack): fresh now, unless it says otherwise
  if (!r || !spoilsIn(r.type)) return r;
  if (r.freshAt === undefined) { r.fresh = r.fresh ?? fresh; r.freshAt = gameDay(); }
  return r;
}
function mergeInto(into, from, m) {                   // `m` units of `from` join `into` (same type): wear and freshness
  if (spoilsIn(into.type)) {
    const a = freshness(into), b = freshness(from), n = into.amount + m;
    into.fresh = n > 0 ? (a * into.amount + b * m) / n : a; into.freshAt = gameDay();
  }
  into.amount += m; from.amount -= m; into.wear = Math.max(into.wear || 0, from.wear || 0);
}
const freshColor = f => stateColor(Math.round(100 * f));   // the clock rings' scale: green from 85%, yellow 60, orange 40, red
function freshBar(r) {                                // the slot's bar (src/ui/inventoryUI.js, containers.js); a rotten one is darkened
  if (!r || !spoilsIn(r.type)) return "";
  const f = freshness(r), title = f <= 0 ? "rotten" : `${Math.round(100 * f)}% fresh`;
  return `<span class="life fresh" title="${title}" style="width:${Math.round(44 * f)}px;background:${freshColor(f)}"></span>${f <= 0 ? `<span class="rotten" title="rotten"></span>` : ""}`;
}
// ---- slow systems: new stacks get stamped; the slots are drawn again when a bar would change by a pixel
let freshShown = "";
function updateSpoilage() {
  const lists = [inventory, [hand.item], ...(world.chests || []).map(c => c.storage), ...(world.houses || []).map(h => h.storage), ...(world.cages || []).map(c => c.storage)];
  let seen = "";
  for (const list of lists) for (const r of list || []) if (r && spoilsIn(r.type)) seen += Math.round(44 * freshness(r)) + ",";
  if (seen === freshShown) return;
  freshShown = seen;
  if (!simulating) { renderInventory(); renderContainers(); }
}
