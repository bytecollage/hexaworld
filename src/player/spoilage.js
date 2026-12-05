// =====================================================================================
//  SPOILAGE (milestone 1): food with a `spoils` trait (days until it is rotten) rots in every stack: the inventory, the
//  hand, chests, the house, cages and piles on the ground. A stack carries `fresh` (1 fresh … 0 rotten) at the game day
//  `freshAt`; its freshness now counts the days since then with rotDays() (src/sim/flora.js: a winter day is a quarter).
//  Merging two stacks gives the average weighted by their units. A rotten stack stays where it is (it cannot be eaten or
//  cooked); its slot shows a bar like the wear bar, colored by freshness (green, yellow, orange, red). Rotten food left
//  on the ground decays (rotPiles): gone some days later, and on fertile ground it may leave a flower tuft.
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
  if (into.food !== undefined || from.food !== undefined) {   // a dish's own food value (src/player/kitchen.js): the average
    const n = into.amount + m, a = into.food ?? DEF[into.type]?.self?.food ?? 0, b = from.food ?? DEF[from.type]?.self?.food ?? 0;
    into.food = n > 0 ? Math.round((a * into.amount + b * m) / n) : a;
  }
  if (into.dried !== undefined || from.dried !== undefined) {   // half-dried on a rack (src/player/drying.js): the average
    const n = into.amount + m; into.dried = n > 0 ? ((into.dried || 0) * into.amount + (from.dried || 0) * m) / n : 0;
  }
  into.amount += m; from.amount -= m; into.wear = Math.max(into.wear || 0, from.wear || 0);
}
const freshColor = f => stateColor(Math.round(100 * f));   // the clock rings' scale: green from 85%, yellow 60, orange 40, red
function freshBar(r) {                                // the slot's bar (src/ui/inventoryUI.js, containers.js); a rotten one is darkened
  if (!r || !spoilsIn(r.type)) return "";
  const f = freshness(r), title = f <= 0 ? "rotten" : `${Math.round(100 * f)}% fresh`;
  return `<span class="life fresh" title="${title}" style="width:${Math.round(44 * f)}px;background:${freshColor(f)}"></span>${f <= 0 ? `<span class="rotten" title="rotten"></span>` : ""}`;
}
// ---- rotten food on the ground: DECAY_DAYS after it rotted the pile is gone; on fertile ground, with a chance, a plant
//      with the `fromRot` trait (flowers) grows where it lay. world.foodPiles holds the piles of food (addObject).
const DECAY_DAYS = 2;                                 // days (winter days count ¼, rotDays)
const foodPiles = () => world.foodPiles ??=           // built once from the map if missing (a game saved before it existed)
  world.objects.flatMap(l => (l || []).filter(o => o.stack && spoilsIn(o.stack.type)));
function rotPiles() {
  const now = gameDay(), sprout = Registry.flora.find(d => d.fromRot);
  world.foodPiles = foodPiles().filter(o => {
    if (o.removed || !o.stack?.amount) return false;
    if (!isRotten(o.stack)) { delete o.rottenAt; return true; }
    o.rottenAt ??= now;
    if (rotDays(o.rottenAt, now) < DECAY_DAYS) return true;
    removeObject(o);
    if (sprout && terrainHas(terrain(o.i), "fertile") && world.outcropAt[o.i] < 0 && hash(o.sem, 700) < sprout.fromRot) {
      const n = addObject(o.i, sprout.id, { food: 0 });
      if (n) { n.ox = o.ox; n.oy = o.oy; regrowLater(n, now + GROW_DURATION); }   // it grows in a day (in winter, in spring)
    }
    return false;
  });
}
// ---- slow systems: new stacks get stamped; the slots are drawn again when a bar would change by a pixel
let freshShown = "";
function updateSpoilage() {
  rotPiles();
  const lists = [inventory, [hand.item], ...(world.chests || []).map(c => c.storage), ...(world.houses || []).map(h => h.storage), ...(world.cages || []).map(c => c.storage)];
  let seen = "";
  for (const list of lists) for (const r of list || []) if (r && spoilsIn(r.type)) seen += Math.round(44 * freshness(r)) + ",";
  if (seen === freshShown) return;
  freshShown = seen;
  if (!simulating) { renderInventory(); renderContainers(); }
}
