// ---- drag and drop: containers (house, chest: see containers.js) <-> inventory (with the basket's slots) <-> hand
let dragging = false;
const readSlot = (z, k) => z === "hand" ? hand.item : zoneList(z)?.[k] ?? null;
function writeSlot(z, k, v) {
  if (z === "hand") { hand.item = v; if (v?.type === "torch" && hand.torchLeft <= 0) hand.torchLeft = TORCH_DURATION; }
  else zoneList(z)[k] = v;
}
const capZ = (z, k = 0) => z === "hand" ? STACK_LIMIT.inventory : z === "belt" ? 1 : z === "chest" && isKitchen(openChestRef) ? kitchenCap(k) : capOf(zoneList(z));   // the belt: one tool a slot; a kitchen: by slot
// live animals only in the inventory, the hand and a cage: a chest or the house storage is no place for them
const LIVE_ZONES = ["inv", "hand", "cage"];
function refusesLive(z, r) {
  if (!r?.living || LIVE_ZONES.includes(z)) return false;
  notify(["A live animal cannot go in here: it needs a cage", "Not in here: live animals go in a cage"]);
  return true;
}
function refusesBelt(z, r) {                         // only belt tools hang from the belt (src/player/belt.js)
  if (z !== "belt" || !r || fitsBelt(r)) return false;
  notify(SAY_BELT.notTool);
  return true;
}
function refusesRack(z, r) {                         // a drying rack only takes what dries, a trough food and jars (src/player/pen.js)
  const why = z === "chest" ? storageRefusal(openChestRef, r) : null;
  if (!why) return false;
  notify(why);
  return true;
}
function moveBetween(a, b) {                           // drops a onto b: the same type piles up to b's limit; otherwise they swap (if both fit)
  if (a.z === b.z && a.k === b.k) return;
  const A = readSlot(a.z, a.k), B = readSlot(b.z, b.k);
  if (!A) return;
  if (refusesLive(b.z, A) || refusesLive(a.z, B)) return;   // nor in a swap
  if (refusesBelt(b.z, A) || refusesBelt(a.z, B)) return;
  if (refusesRack(b.z, A) || refusesRack(a.z, B)) return;
  if ((b.z === "chest" && isKitchen(openChestRef) && kitchenRefuses(b.k, A)) || (a.z === "chest" && isKitchen(openChestRef) && kitchenRefuses(a.k, B))) return;
  const capA = capZ(a.z, a.k), capB = capZ(b.z, b.k);
  if (B && B.type === A.type && !single(A) && !single(B)) {
    const m = Math.min(A.amount, capB - B.amount);
    if (m <= 0) { notify("That slot is full"); return; }
    mergeInto(B, A, m);                                // wear and freshness (src/player/spoilage.js)
    if (!A.amount) writeSlot(a.z, a.k, null);
  } else if (!B) {
    if (A.amount > capB) { writeSlot(b.z, b.k, { ...A, amount: capB }); A.amount -= capB; }   // only what fits in that slot
    else { writeSlot(b.z, b.k, A); writeSlot(a.z, a.k, null); }
  } else if (A.amount <= capB && B.amount <= capA) { writeSlot(b.z, b.k, A); writeSlot(a.z, a.k, B); }
  else { notify("It does not fit there"); return; }
  if (player.job && (a.z === "hand" || b.z === "hand")) cancelWork("I stopped what I was doing");
  renderInventory(); renderContainers();
}
function storeStack(r) {                          // a whole stack into the inventory (piling up with its type); false if not all of it fits (r keeps the rest)
  const left = addStack(inventory, r); renderInventory(); return !left;
}
function quickMove(z, k) {                          // double click: to the other side (a container -> inventory; inventory -> the open container)
  const A = readSlot(z, k); if (!A) return;
  const to = z === "inv" || z === "hand" ? openZones()[0] ?? null : "inv";
  if (!to || refusesLive(to, A) || refusesBelt(to, A) || refusesRack(to, A)) return;
  const moving = { ...A, living: A.living && [...A.living] }, left = addStack(zoneList(to), moving, capZ(to));
  const placed = A.amount - (left ? left.amount : 0);
  if (!placed) { notify(to === "inv" ? "My hands are full: no room left" : "It is full"); return; }
  if (left) { A.amount = left.amount; if (A.living) A.living = left.living; } else writeSlot(z, k, null);
  if (player.job && z === "hand") cancelWork("I stopped what I was doing");
  renderInventory(); renderContainers();
}
const DRAG_SLOTS = "#inventory .slot:not(.basketButton), #containers .slot:not(.placeholder)";
const slotZone = el => el.dataset.zone || (el.dataset.hand ? "hand" : "inv");
const slotData = el => ({ z: slotZone(el), k: +(el.dataset.k ?? 0) });
let drag = null, ignoreClick = false;               // pointer drag: an icon follows the mouse to the destination slot
const slotUnder = (x, y) => document.elementFromPoint(x, y)?.closest(DRAG_SLOTS) || null;
const clearOver = (except = null) => document.querySelectorAll(".slot.over").forEach(x => x !== except && x.classList.remove("over"));
document.addEventListener("pointerdown", e => {
  ignoreClick = false;
  if (e.button !== 0) return;
  const el = e.target.closest?.(DRAG_SLOTS); if (!el || el.dataset.full !== "1") return;
  drag = { fromCell: slotData(el), x0: e.clientX, y0: e.clientY, isActive: false, html: el.innerHTML };
});
document.addEventListener("pointermove", e => {
  if (!drag) return;
  if (!drag.isActive) {
    if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) return;   // a normal click is not a drag
    drag.isActive = true; dragging = true;
    const f = document.createElement("div"); f.className = "slot ghost"; f.innerHTML = drag.html;
    document.body.appendChild(f); drag.f = f;
  }
  drag.f.style.left = e.clientX - 26 + "px"; drag.f.style.top = e.clientY - 26 + "px";
  const over = slotUnder(e.clientX, e.clientY); clearOver(over); over?.classList.add("over");
});
document.addEventListener("pointerup", e => {
  const a = drag; drag = null;
  if (!a?.isActive) return;
  a.f.remove(); dragging = false; clearOver(); ignoreClick = true;   // the click that follows the drop does not count
  const over = slotUnder(e.clientX, e.clientY);
  if (over) moveBetween(a.fromCell, slotData(over));
  else if (document.elementFromPoint(e.clientX, e.clientY) === canvas) {   // dropped on the map: placed or left there (actions.js)
    const b = canvas.getBoundingClientRect(); dropOnWorld(a.fromCell, e.clientX - b.left, e.clientY - b.top, e.shiftKey);
  } else { renderInventory(); renderContainers(); }
});
document.addEventListener("click", e => { if (ignoreClick) { ignoreClick = false; e.stopPropagation(); e.preventDefault(); } }, true);
document.addEventListener("dblclick", e => {
  const el = e.target.closest?.(DRAG_SLOTS); if (!el || !anyContainerOpen()) return;
  const d = slotData(el); quickMove(d.z, d.k);
});
// the row of slots is centered in the bar, between the hand and its belt (left) and the basket's icon (right): it moves
// aside just enough not to be covered, and when it cannot fit the whole bar is drawn smaller (zoom). The container rows
// above it follow (--inv-shift, --bar-zoom), so their slots stay right above the first 10.
let barZoom = 1;
function fitInventoryBar() {
  const bar = $("inventory"), root = document.documentElement.style;
  bar.style.paddingLeft = bar.style.paddingRight = ""; root.setProperty("--bar-zoom", 1);
  const list = bar.querySelector(".slotList"), left = bar.querySelector(".beltSlots") || bar.querySelector(".slot.hand");
  const button = $("basketButton"), B = bar.clientWidth, W = list.offsetWidth;
  if (!B || !W) return;                            // not laid out yet
  const L = left.offsetLeft + left.offsetWidth + 14, R = button && !button.hidden ? B - button.offsetLeft + 14 : 18;
  const zoom = Math.min(1, B / (L + W + R)), Bz = B / zoom;   // too wide: smaller (the ends keep their room)
  if (zoom < 1) root.setProperty("--bar-zoom", zoom);
  const s = Math.max(0, L - (Bz - W) / 2) - Math.max(0, (Bz + W) / 2 - (Bz - R));   // then aside, off the hand, belt and icon
  if (s > 0) bar.style.paddingLeft = `${18 + 2 * s}px`; else if (s < 0) bar.style.paddingRight = `${18 - 2 * s}px`;
  const z = +getComputedStyle(document.documentElement).getPropertyValue("--bar-zoom") || 1;
  if (z !== barZoom) { barZoom = z; resizeCanvas(); }   // a smaller bar leaves more room to the map
  const first = list.children[0], tenth = list.children[SLOTS - 1];
  const a = first.getBoundingClientRect(), b = tenth.getBoundingClientRect();
  root.setProperty("--inv-shift", `${((a.left + b.right) / 2 - innerWidth / 2) / z}px`);
}
function renderInventory() {                         // the first slot (against the edge) is what is carried in the hand
  if (dragging) return;                            // do not re-render while dragging
  const icon = t => animalIconHTML(t) || ICONS[t] || RECIPE_ICON[t] || "?";   // live animals: their map drawing
  const t = inHand(), flame = t === "torch" ? `<span class="flame" style="width:${Math.round(44 * Math.max(0, hand.torchLeft) / TORCH_DURATION)}px"></span>` : "";
  const handSlot = `<div class="slot hand ${t ? "filled" : ""}" data-hand="1" data-full="${t ? 1 : 0}"
      title="${t ? `In hand: ${RESOURCE_NAME[t]} · click: put away` : "Empty hand · key 1-0: take what is in that slot"}">
      ${t ? icon(t) : ""}${t && hand.item.amount > 1 ? `<span class="qty">${hand.item.amount}</span>` : ""}${isVessel(t) ? `<span class="water">💧${hand.item.water || 0}</span>` : ""}${flame}${wearBar(hand.item)}${freshBar(hand.item)}${healthBar(hand.item)}</div>`;
  const slot = (r, k) => {                          // keys 1-0 for the first 10; the basket's or backpack's come after them, Ctrl+1…0
    const inBasket = k >= SLOTS, key = inBasket ? (k - SLOTS + 1) % 10 : (k + 1) % 10;
    return `<div class="slot${inBasket ? " basketSlot" : ""}" data-k="${k}" data-full="${r ? 1 : 0}"
      title="${r ? `${RESOURCE_NAME[r.type] || r.type}: ${r.amount} · ` : ""}${inBasket ? `${(RESOURCE_NAME[basketType] || "basket").toLowerCase()} · Ctrl+${key}` : `key ${key}`}"><span class="keyHint">${key}</span>` +
      (r ? `${icon(r.type)}<span class="qty">${r.amount}</span>${isVessel(r.type) ? `<span class="water">💧${r.water || 0}</span>` : ""}${wearBar(r)}${freshBar(r)}${healthBar(r)}` : "") + `</div>`;
  };
  const beltSlot = (r, k) => `<div class="slot beltSlot" data-zone="belt" data-k="${k}" data-full="${r ? 1 : 0}"
      title="${r ? `${RESOURCE_NAME[r.type] || r.type} · ` : "Empty: a tool from the hand · "}${(RESOURCE_NAME[hand.beltType] || "belt").toLowerCase()} · key ${BELT_KEYS[k].toUpperCase()}"><span class="keyHint">${BELT_KEYS[k].toUpperCase()}</span>` +
      (r ? `${icon(r.type)}${wearBar(r)}` : "") + `</div>`;
  const belt = beltSlots().length ? `<div class="beltSlots">${beltSlots().map(beltSlot).join("")}</div>` : "";
  const extra = inventory.length > SLOTS ? `<div class="basketSlots">${inventory.slice(SLOTS).map((r, k) => slot(r, SLOTS + k)).join("")}</div>` : "";
  $("inventory").innerHTML = handSlot + belt + `<div class="slotList">` + inventory.slice(0, SLOTS).map(slot).join("") + extra + `</div>` +
    `<div class="slot basketButton" id="basketButton" hidden></div>`;
  renderBasketButton();
  fitInventoryBar();
  renderWorkshop(); renderContainers();
}
