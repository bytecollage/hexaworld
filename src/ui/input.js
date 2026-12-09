// =====================================================================================
//  INTERACTION
// =====================================================================================
let spaceHeld = false, gesture = null;
// the camera follows the character until it is dragged or panned (C or the target icon: back to following)
const view = { follow: true };

const pickedCell = (sx, sy) => pickAt(sx, sy)?.cell ?? -1;                                     // what the pointer means (trees, animals…)
const pos = e => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };

canvas.addEventListener("pointerdown", e => {
  const [x, y] = pos(e);
  canvas.setPointerCapture(e.pointerId);
  const ctrlClick = e.button === 2 && e.ctrlKey;          // on a Mac, Ctrl+click comes as a right click: it is still a Ctrl+click
  if (e.button === 2 && !ctrlClick) gesture = { type: "orbit", x, y, x0: x, y0: y, drag: false };   // drag: turn the camera; a plain click: drop
  else if (ctrlClick) gesture = { type: "move", x, y, x0: x, y0: y, drag: false, ctrlClick };
  else gesture = { type: "move", x, y, x0: x, y0: y, drag: false };
  canvas.classList.add("dragging");
});
canvas.addEventListener("pointermove", e => {
  const [x, y] = pos(e);
  mouseWorld = unproject(x, y);
  { const pk = pickAt(x, y); if (pk?.what?.o) mouseWorld = toPixel(...world.cells[pk.cell]); }
  if (gesture?.type === "move") {
    if (!gesture.drag && Math.hypot(x - gesture.x0, y - gesture.y0) > 5) { gesture.drag = true; view.follow = false; }
    if (gesture.drag) {
      const a = unproject(gesture.x, gesture.y), b = unproject(x, y);
      if (a && b) { cam.tx += a[0] - b[0]; cam.ty += a[1] - b[1]; normalizeCamera(); }
      gesture.x = x; gesture.y = y;
    }
  } else if (gesture?.type === "orbit") {
    if (!gesture.drag && Math.hypot(x - gesture.x0, y - gesture.y0) > 5) gesture.drag = true;
    cam.rot = ((cam.rot - (x - gesture.x) * 0.3 + 540) % 360) - 180;
    cam.tilt = Math.min(72, Math.max(0, cam.tilt + (y - gesture.y) * 0.25));
    gesture.x = x; gesture.y = y;
  }

  hover = pickedCell(x, y) ?? -1;
});
// Ctrl+click (or Cmd+click) repeats the job on the nearby ones: chop, dig up, cut branches, gather
const release = () => { gesture = null; canvas.classList.remove("dragging"); };
canvas.addEventListener("pointerup", e => {
  if (gesture?.type === "move" && !gesture.drag && (e.button === 0 || gesture.ctrlClick) && !spaceHeld) {
    const pk = pickAt(...pos(e)), p = pk && [pk.x, pk.y];
    if (p) {
      const [q, r] = toHex(p[0], p[1]), [cx, cy] = toPixel(q, r), cell = pk.cell ?? idx(q, r);
      const repeat = e.ctrlKey || e.metaKey || gesture.ctrlClick;
      player.task = null; player.repeat = null; lastGather = null;
      cancelWork(player.job ? "I stopped what I was doing" : null);
      if (player.inside && !player.sleeping && world.houseAt.get(cell) !== player.inside) leaveHouse();   // a click outside the house: go out
      closeContainersExcept(cell);                                                                      // a click elsewhere closes the chest or cage
      if (!player.dead && !player.sleeping && !player.inside) {
        if (!clickAction(p[0], p[1], cell)) walkTo(cell, { dx: p[0] - cx, dy: p[1] - cy });   // with a tool: chop, hunt, cut…; otherwise walk (and gather)
        if (repeat) startRepeat(cell);                   // Ctrl+click: keep going on the nearby ones (chop, dig, cut branches, gather)
      }
    }
  }
  if (gesture?.type === "orbit" && !gesture.drag && e.button === 2) {   // right click without dragging: drop what is in the hand there
    const pk = pickAt(...pos(e)), led = ledAnimal();
    if (pk && led && Math.hypot(...wrapDelta(pk.x - led.x, pk.y - led.y)) < 0.9 * SQ3) { endLead(SAY_LASSO.freed); release(); return; }   // on the led animal: set it free (lasso.js)
    if (pk && hand.item && !player.dead && !player.sleeping && !player.inside) {
      const cell = pk.cell ?? idx(...toHex(pk.x, pk.y));
      player.task = null; player.repeat = null; cancelWork(player.job ? "I stopped what I was doing" : null);
      closeContainersExcept(cell); dropAction(cell);
    }
  }
  release();
});
canvas.addEventListener("pointercancel", release);
canvas.addEventListener("pointerleave", () => { hover = -1; });
canvas.addEventListener("contextmenu", e => e.preventDefault());
canvas.addEventListener("wheel", e => {
  e.preventDefault();
  const [x, y] = pos(e), before = unproject(x, y);
  cam.zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_CLOUDS, cam.zoom * Math.exp(-e.deltaY * 0.0015))); zoomInput();
  const after = unproject(x, y);
  if (before && after) { cam.tx += before[0] - after[0]; cam.ty += before[1] - after[1]; normalizeCamera(); }
}, { passive: false });

$("compass").onclick = () => { cam.rot = 0; };
$("mapButton").onclick = toggleMap;
$("wakeAfterDeath").onclick = wakeAfterDeath;            // dying does not change the map: the next morning you wake up somewhere safe
document.addEventListener("pointerdown", e => {          // a click anywhere outside the workshop folds its open menu
  if (workshopOpen && !e.target.closest?.("#workshop")) { workshopOpen = null; renderWorkshop(); }
}, true);
// On a slot of the inventory or of an open container (combine.js): Ctrl+click (Cmd+click) uses what is in the hand on every
// unit of it; Shift+click on just one; Shift+click on an empty slot puts one unit of the hand there (to split a stack).
// On a Mac, Ctrl+click comes as a right click and fires no "click", so it is caught on pointerdown, before the drag starts
for (const id of ["inventory", "containers"]) {
  $(id).addEventListener("pointerdown", e => {
    const ctrl = e.ctrlKey || e.metaKey, shift = e.shiftKey;
    if (!ctrl && !shift) return;
    const r = e.target.closest(".slot[data-k]"); if (!r || r.dataset.zone === "belt") return;   // nothing is used on a belt tool
    e.preventDefault(); e.stopPropagation(); ignoreClick = true;
    const z = r.dataset.zone || "inv", k = +r.dataset.k;
    if (r.dataset.full === "1") useHandOn(k, z, ctrl ? "all" : "one");
    else if (shift && hand.item) moveFromHand(z, k, 1);
  }, true);
  $(id).addEventListener("contextmenu", e => e.preventDefault());
}
$("inventory").addEventListener("click", e => {          // slot → to the hand (swap); hand → to the inventory
  const r = e.target.closest(".slot"); if (!r) return;
  if (r.dataset.hand) storeHand();
  else if (r.dataset.zone === "belt") useBelt(+r.dataset.k);   // a belt slot: the same as its key Z X C (src/player/belt.js)
  else if (r.dataset.k !== undefined) swapSlot(+r.dataset.k);
});
$("workshop").addEventListener("click", e => {
  const g = e.target.closest("[data-group]");
  if (g) { workshopOpen = workshopOpen === g.dataset.group ? null : g.dataset.group; renderWorkshop(); return; }
  const o = e.target.closest("[data-build]"); if (o) { chooseBuild(o.dataset.build); return; }
  const b = e.target.closest("[data-recipe]"); if (b) craft(b.dataset.recipe);
});
$("workshop").addEventListener("contextmenu", e => {     // right click on a recipe: one less in the production queue
  const b = e.target.closest("[data-recipe]"); if (!b) return;
  e.preventDefault(); unqueue(b.dataset.recipe);
});
$("fillInventory").onclick = () => {                   // testing: the natural resources without gathering, on the same map
  for (const t of TEST_RESOURCES) { const missing = STACK_LIMIT.inventory - amountOf(t); if (missing > 0) store(t, missing); }   // a full slot of each
  notify(`I have ${STACK_LIMIT.inventory} of each natural resource`);
};
const TEST_RESOURCES = ["branches", "stones", "grass", "berries", "flowers", "fruit", "coconut", "pineCone", "hide", "bones"];
$("nextDay").onclick = skipToNextDay;
$("speedControl").addEventListener("click", e => {
  const b = e.target.closest("[data-speed]"); if (!b) return;
  clock.speed = +b.dataset.speed;
  for (const x of $("speedControl").querySelectorAll("[data-speed]")) x.classList.toggle("active", x === b);
});

// ---- the camera with keys held down: Q / E turn it, R / F tilt it and the arrows move it, smoothly, every frame,
//      speeding up and slowing down gently
const TURN_KEYS = { q: 1, e: -1 }, TILT_KEYS = { r: 1, f: -1 };   // direction of each
const PAN_KEYS = { arrowup: [0, -1], arrowdown: [0, 1], arrowleft: [-1, 0], arrowright: [1, 0] };   // on the screen
const TURN_SPEED = 100, TILT_SPEED = 45;              // degrees per second at full speed
const PAN_SPEED = 700;                                // screen pixels per second at full speed
const TILT_RANGE = [0, 72];                           // the same limits as the tilt slider
const heldCameraKeys = new Set();                     // camera keys held down now
let turnSpeed = 0, tiltSpeed = 0, panX = 0, panY = 0; // current speeds
const ease = (v, want, dt) => { v += (want - v) * Math.min(1, dt * 8); return !want && Math.abs(v) < 0.5 ? 0 : v; };   // about 0.3 s to start or stop
function updateCameraKeys(dt) {                       // loop.js, every frame
  let turn = 0, tilt = 0, px = 0, py = 0;
  for (const k of heldCameraKeys) {
    turn += (TURN_KEYS[k] || 0) * TURN_SPEED; tilt += (TILT_KEYS[k] || 0) * TILT_SPEED;
    if (PAN_KEYS[k]) { px += PAN_KEYS[k][0] * PAN_SPEED; py += PAN_KEYS[k][1] * PAN_SPEED; }
  }
  if (px && py) { px *= Math.SQRT1_2; py *= Math.SQRT1_2; }   // diagonally at the same speed
  turnSpeed = ease(turnSpeed, turn, dt); tiltSpeed = ease(tiltSpeed, tilt, dt);
  panX = ease(panX, px, dt); panY = ease(panY, py, dt);
  if (panX || panY) panScreen(panX * dt, panY * dt);   // it stops following the character, as before
  if (turnSpeed) cam.rot = ((cam.rot + turnSpeed * dt + 540) % 360) - 180;
  if (tiltSpeed) {
    cam.tilt = Math.min(TILT_RANGE[1], Math.max(TILT_RANGE[0], cam.tilt + tiltSpeed * dt));
    if (cam.tilt === TILT_RANGE[0] || cam.tilt === TILT_RANGE[1]) tiltSpeed = 0;   // stops at the limit
  }
}
function panScreen(dx, dy) {
  view.follow = false;
  const a = unproject(W / 2, H * 0.55), b = unproject(W / 2 - dx, H * 0.55 - dy);
  if (a && b) { cam.tx += b[0] - a[0]; cam.ty += b[1] - a[1]; normalizeCamera(); }
}
// camera back on the character, and keep following it (C key and the target icon on the clock)
function locatePlayer() {
  if (player.i < 0) return;
  const [x, y] = nearCamera(player.x, player.y);
  cam.tx = x; cam.ty = y; normalizeCamera();
  view.follow = true;
}
$("locateButton").onclick = locatePlayer;
// Shift+Tab: the camera on the nearest house or hut; each press again, the next one (nearest first)
let houseTour = null;
function nextHouse() {
  const all = (world.houses || []).filter(h => !h.removed);
  if (!all.length) { notify("I have no house or hut yet"); return; }
  const from = player.i >= 0 ? player.i : idxAt(cam.tx, cam.ty);
  if (!houseTour || performance.now() - houseTour.at > 20000 || houseTour.list.length !== all.length || !houseTour.list.every(h => all.includes(h)))
    houseTour = { list: [...all].sort((a, b) => wrapDistance(a.i, from) - wrapDistance(b.i, from)), k: -1 };
  houseTour.k = (houseTour.k + 1) % houseTour.list.length; houseTour.at = performance.now();
  const h = houseTour.list[houseTour.k], [x, y] = toPixel(...world.cells[h.i]), [cx, cy] = nearCamera(x + (h.ox || 0), y + (h.oy || 0));
  cam.tx = cx; cam.ty = cy; normalizeCamera(); view.follow = false;
}
if (PRODUCTION) $("inventory").title = $("inventory").title.replace(" · O: options · P: population", "");   // those popups are off there
// the population (P) and options (O) popups: one at a time; returns whether it is now open
function togglePopup(id) {
  const open = !$(id).classList.contains("visible");
  for (const p of ["population", "options", "badges"]) $(p).classList.toggle("visible", open && p === id);
  return open;
}
document.addEventListener("keydown", e => {
  if (e.target.tagName === "INPUT" && e.target.type !== "checkbox") return;
  if (gamePaused && e.key !== "Escape") return;          // paused (src/ui/pause.js): only Esc
  if (/^Digit\d$/.test(e.code)) {                         // 1-9 and 0: inventory slots; with Ctrl, the basket's or backpack's
    const n = +e.code.slice(5);
    e.preventDefault();
    if (e.ctrlKey) { const k = SLOTS + (n + 9) % 10; if (!player.dead && k < inventory.length) swapSlot(k); }   // Ctrl+1…0: the basket's or backpack's slots
    else if (!player.dead) swapSlot((n + 9) % 10);
    return;
  }
  if (e.key === "Escape") {                                // closes what is open; with nothing open, the pause window (src/ui/pause.js)
    if (gamePaused) { closePause(); return; }
    const popups = ["options", "badges", "population"].filter(p => $(p).classList.contains("visible"));
    if (!buildMode && !openCageRef && !openChestRef && !(player.inside && !player.sleeping) && !popups.length) { openPause(); return; }
    if (buildMode) chooseBuild(buildMode); closeCage(); closeContainers(); for (const p of popups) $(p).classList.remove("visible"); return;
  }
  const k = e.key.toLowerCase();
  const keyActions = {
    "+": () => { cam.zoom = Math.min(ZOOM_MAX, cam.zoom * 1.15); zoomInput(); }, "=": () => { cam.zoom = Math.min(ZOOM_MAX, cam.zoom * 1.15); zoomInput(); },
    "-": () => { cam.zoom = Math.max(ZOOM_CLOUDS, cam.zoom / 1.15); zoomInput(); },
    tab: e => e.shiftKey ? nextHouse() : locatePlayer(),   // Shift+Tab: the houses and huts, one after another
    z: () => useBelt(0), x: () => useBelt(1), c: () => useBelt(2),   // the belt's tools (src/player/belt.js)
    m: () => toggleMap(),
    o: () => { if (!PRODUCTION) togglePopup("options"); },                // off in the published site (src/ui/version.js)
    p: () => { if (!PRODUCTION && togglePopup("population")) { populationCursor = null; drawPopulation(); } },
    f1: () => window.open("hexaworld.html", "_blank", "noopener"),      // the element map (how to play), in a new tab
    b: () => { if (togglePopup("badges")) renderBadges(); },
    enter: e => useOnSelf(e.ctrlKey || e.metaKey),          // what is in the hand, on the character itself (combine.js); Ctrl+Enter: all of it
    " ": () => { spaceHeld = true; },
  };
  if (MOVE_KEYS[k] && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); heldMoves.add(k); return; }   // W A S D walk the character
  if ((TURN_KEYS[k] || TILT_KEYS[k] || PAN_KEYS[k]) && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); heldCameraKeys.add(k); return; }   // Q E turn, R F tilt, the arrows move the camera (updateCameraKeys)
  if (keyActions[k] && !(BELT_KEYS.includes(k) && (e.ctrlKey || e.metaKey))) { e.preventDefault(); keyActions[k](e); }   // Ctrl+C / Ctrl+X stay the browser's
});
document.addEventListener("keyup", e => { if (e.key === " ") spaceHeld = false; heldMoves.delete(e.key.toLowerCase()); heldCameraKeys.delete(e.key.toLowerCase()); });
window.addEventListener("blur", () => { heldMoves.clear(); heldCameraKeys.clear(); });   // a key released in another window must not keep it walking
window.addEventListener("resize", () => { resizeCanvas(); fitInventoryBar(); });
$("populationChart").addEventListener("pointermove", e => {     // shared cursor: same day in every series
  const cv = e.currentTarget, b = cv.getBoundingClientRect(), cw = b.width / 5, n = world.history.t.length;
  const x = (e.clientX - b.left) % cw - 10, w = cw - 20;
  populationCursor = n > 1 ? Math.max(0, Math.min(n - 1, Math.round(x / w * (n - 1)))) : null;
  drawPopulation();
});
$("populationChart").addEventListener("pointerleave", () => { populationCursor = null; drawPopulation(); });
