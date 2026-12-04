// =====================================================================================
//  THE TOOL BELT: hand.belt holds one tool in each slot (a recipe with `belt`: the tool belt 2, the leather belt 3, which
//  replaces it keeping its tools). Only things whose `tool` says `belt` go in it. Its slots sit right of the hand, keys
//  Z X C: the tool goes to the hand, and what the hand held goes back to the belt slot it came from if it is a belt tool
//  with that slot free (or to the slot just emptied), otherwise to the inventory. Belt tools count as carried
//  (amountOf, stackOf). Like the basket, the belt is lost on dying and its tools fall where the character fell.
//  The belt keeps the tools last used: a belt tool that was used (`usedAt`, set by wearTool) and leaves the hand (a key
//  1-0, a click on a slot or on the hand) goes to the belt instead, into a free slot or in place of the one used longest
//  ago, which goes where the hand's tool would have gone (toBeltFromHand).
// =====================================================================================
const BELT_KEYS = ["z", "x", "c"];
const NO_BELT = Object.freeze([]);
const beltSlots = () => hand.belt || NO_BELT;
const beltTool = t => !!DEF[t]?.tool?.belt;
const fitsBelt = r => !!r && !r.living && beltTool(r.type);
const beltFits = r => !r.belt || beltSlots().length < r.belt;   // a belt is made only if it has more slots than the one worn
const SAY_BELT = {
  empty:   ["Nothing on my belt there", "That belt loop is empty"],
  notTool: ["Only tools go on the belt", "That does not hang from a belt"],
  done:    ["A belt for my tools: Z, X or C takes one in hand", "Now my tools hang at my side"],
};
function makeBelt(r) {                               // craftNow (crafting.js): the slots grow, the tools worn stay
  const b = beltSlots();
  hand.belt = [...b, ...Array(r.belt - b.length).fill(null)]; hand.beltType = r.id;
  notify(SAY_BELT.done); obtained(r.id); renderInventory(); renderWorkshop();
}
function putOnBelt(k, r) {                           // one unit of r into the free slot k; returns what is left of r (or null)
  if (r.amount > 1) { hand.belt[k] = { ...r, amount: 1 }; r.amount--; return r; }
  hand.belt[k] = r; return null;
}
function useBelt(k) {                                // the keys Z X C
  const belt = beltSlots();
  if (player.dead || k >= belt.length) return;
  const tool = belt[k], h = hand.item;
  if (!tool) {                                       // an empty slot: the tool in the hand hangs there
    if (!h) notify(SAY_BELT.empty);
    else if (!fitsBelt(h)) notify(SAY_BELT.notTool);
    else { cancelWork(player.job ? "I stopped what I was doing" : null); hand.item = putOnBelt(k, h); hand.fromBelt = null; renderInventory(); }
    return;
  }
  cancelWork(player.job ? "I stopped what I was doing" : null);
  belt[k] = null;
  if (h) {
    const back = fitsBelt(h) && h.amount === 1 ? (belt[hand.fromBelt] === null ? hand.fromBelt : k) : -1;
    if (back >= 0) belt[back] = h;
    else if (addStack(inventory, h)) { belt[k] = tool; notify(SAY.full); renderInventory(); return; }   // no room: nothing changes
  }
  hand.item = tool; hand.fromBelt = k;
  if (inHand() === "torch" && hand.torchLeft <= 0) hand.torchLeft = TORCH_DURATION;
  renderInventory();
}
function toBeltFromHand() {                          // the used tool in the hand onto the belt; returns { out } (what it pushed off, or null), or null if it does not go
  const r = hand.item, belt = hand.belt;
  if (!belt?.length || !fitsBelt(r) || r.amount !== 1 || r.usedAt === undefined) return null;
  let j = belt.indexOf(null), out = null;
  if (j < 0) {                                       // full: in place of the one used longest ago (only if this one was used later)
    j = belt.reduce((m, b, i) => (b.usedAt ?? -Infinity) < (belt[m].usedAt ?? -Infinity) ? i : m, 0);
    if ((belt[j].usedAt ?? -Infinity) >= r.usedAt) return null;
    out = belt[j];
  }
  belt[j] = r; hand.item = null; hand.fromBelt = null;
  return { out };
}
function dropBelt(at) {                              // dying (dropBelongings): its tools fall, the belt is lost
  for (const r of beltSlots()) if (r) dropStack(at, r);
  hand.belt = null; hand.beltType = null; hand.fromBelt = null;
}
