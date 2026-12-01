// =====================================================================================
//  INTERACTION
// =====================================================================================
let currentTool = "move", spaceHeld = false, gesture = null, paintedFlag = false;

function cellAt(sx, sy) { const p = unproject(sx, sy); return p ? idxAt(p[0], p[1]) : -1; }   // the ground (terrain brushes)
const pickedCell = (sx, sy) => pickAt(sx, sy)?.cell ?? -1;                                     // what the pointer means (trees, animals…)
function paintAt(sx, sy) {
  const i = cellAt(sx, sy);
  if (i < 0 || i === undefined || terrain(i) === currentTool) return;
  world.painted.set(i, currentTool);
  clearCell(i);                                  // whatever was on top disappears
  if (world.outcropAt[i] >= 0) removeOutcrop(world.outcropAt[i]);
  world.colors[i] = colorOf(i);
  miniHex(i); paintedFlag = true;
}
function finishPainting() {                       // on release: recompute shores, colors and minimap
  if (!paintedFlag) return;
  paintedFlag = false;
  recomputeDistances(); renderMinimapBase(); world.forestComp = components(isGrove);
}
const pos = e => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };

canvas.addEventListener("pointerdown", e => {
  const [x, y] = pos(e);
  canvas.setPointerCapture(e.pointerId);
  const ctrlClick = e.button === 2 && e.ctrlKey;          // on a Mac, Ctrl+click comes as a right click: it is still a Ctrl+click
  if (e.button === 2 && !ctrlClick) gesture = { type: "orbit", x, y, x0: x, y0: y, drag: false };   // drag: turn the camera; a plain click: drop
  else if (ctrlClick) gesture = { type: "move", x, y, x0: x, y0: y, drag: false, ctrlClick };
  else if (currentTool === "move" || spaceHeld || e.button === 1) gesture = { type: "move", x, y, x0: x, y0: y, drag: false };
  else { gesture = { type: "paint" }; paintAt(x, y); }
  if (gesture.type !== "paint") canvas.classList.add("dragging");
});
canvas.addEventListener("pointermove", e => {
  const [x, y] = pos(e);
  mouseWorld = unproject(x, y);
  if (currentTool === "move") { const pk = pickAt(x, y); if (pk?.what?.o) mouseWorld = toPixel(...world.cells[pk.cell]); }
  if (gesture?.type === "move") {
    if (!gesture.drag && Math.hypot(x - gesture.x0, y - gesture.y0) > 5) { gesture.drag = true; $("follow").checked = false; }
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
  } else if (gesture?.type === "paint") paintAt(x, y);

  hover = (currentTool === "move" ? pickedCell(x, y) : cellAt(x, y)) ?? -1;
});
// Ctrl+click (or Cmd+click) repeats the job on the nearby ones: chop, dig up, cut branches, gather
const release = () => { gesture = null; canvas.classList.remove("dragging"); finishPainting(); };
canvas.addEventListener("pointerup", e => {
  if (gesture?.type === "move" && !gesture.drag && (e.button === 0 || gesture.ctrlClick) && !spaceHeld) {
    const pk = pickAt(...pos(e)), p = pk && [pk.x, pk.y];
    if (p) {
      const [q, r] = toHex(p[0], p[1]), [cx, cy] = toPixel(q, r), cell = pk.cell ?? idx(q, r);
      const repeat = e.ctrlKey || e.metaKey || gesture.ctrlClick;
      player.task = null; player.repeat = null;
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
    const pk = pickAt(...pos(e));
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

function renderTerrainBrushes() {
  const tools = $("tools");
  for (const [index, def] of Registry.terrains.entries()) {
    const button = document.createElement("button");
    const swatch = document.createElement("span");
    button.className = "tool";
    button.dataset.tool = def.id;
    button.title = `${def.name} (Shift+${index + 1})`;
    swatch.className = "swatch";
    swatch.style.background = `rgb(${def.color.join(",")})`;
    button.append(swatch, def.name);
    tools.append(button);
  }
}

function selectTool(h) {
  currentTool = h;
  for (const b of document.querySelectorAll("#tools .tool")) b.classList.toggle("active", b.dataset.tool === h);
  canvas.classList.toggle("painting", h !== "move");
}
$("tools").addEventListener("click", e => { const b = e.target.closest(".tool"); if (b) selectTool(b.dataset.tool); });
document.querySelector(".stepper").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  world.testMap = false;
  world.N = Math.min(RADIUS_MAX, Math.max(RADIUS_MIN, world.N + +b.dataset.delta));
  generate();
});
$("tilt").addEventListener("input", e => { cam.tilt = +e.target.value; });
$("rot").addEventListener("input", e => { cam.rot = +e.target.value; });
$("compass").onclick = () => { cam.rot = 0; };
$("mapButton").onclick = toggleMap;
$("wakeAfterDeath").onclick = wakeAfterDeath;            // dying does not change the map: the next morning you wake up somewhere safe
document.addEventListener("pointerdown", e => {          // a click anywhere outside the workshop folds its open menu
  if (workshopOpen && !e.target.closest?.("#workshop")) { workshopOpen = null; renderWorkshop(); }
}, true);
// Ctrl+click (Cmd+click) on a slot of the inventory or of an open container: use what is in the hand on it (combine.js).
// On a Mac, Ctrl+click comes as a right click and fires no "click", so it is caught on pointerdown, before the drag starts
for (const id of ["inventory", "containers"]) {
  $(id).addEventListener("pointerdown", e => {
    if (!(e.ctrlKey || e.metaKey)) return;
    const r = e.target.closest(".slot[data-k]"); if (!r) return;
    e.preventDefault(); e.stopPropagation(); ignoreClick = true;
    useHandOn(+r.dataset.k, r.dataset.zone || "inv");
  }, true);
  $(id).addEventListener("contextmenu", e => e.preventDefault());
}
$("inventory").addEventListener("click", e => {          // slot → to the hand (swap); hand → to the inventory
  const r = e.target.closest(".slot"); if (!r) return;
  if (r.dataset.hand) storeHand(); else if (r.dataset.k !== undefined) swapSlot(+r.dataset.k);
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
$("newWorld").onclick = () => {
  withLoading("Creating a new world…", () => {          // the size changes only with the new world (the old one keeps moving until then)
    if (world.testMap) { world.testMap = false; world.N = RADIUS_MIN; }
    const biomeBefore = biome();
    world.biome = $("biomeChoice").value;
    if (world.biome !== biomeBefore.id) {
      player.inside = player.house = player.job = player.task = player.repeat = null;
      buildMode = null;
      closeChest();
      closeCage();
      hand.item = null;
      hand.torchLeft = 0;
      resetUpgrades();
    }
    world.seed = 1 + Math.floor(Math.random() * 1e9); generate();
  });
};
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
  $("follow").checked = false;
  const a = unproject(W / 2, H * 0.55), b = unproject(W / 2 - dx, H * 0.55 - dy);
  if (a && b) { cam.tx += b[0] - a[0]; cam.ty += b[1] - a[1]; normalizeCamera(); }
}
// camera back on the character, and keep following it (C key and the target icon on the clock)
function locatePlayer() {
  if (player.i < 0) return;
  const [x, y] = nearCamera(player.x, player.y);
  cam.tx = x; cam.ty = y; normalizeCamera();
  $("follow").checked = true;
}
$("locateButton").onclick = locatePlayer;
// the population (P) and options (O) popups: one at a time; returns whether it is now open
function togglePopup(id) {
  const open = !$(id).classList.contains("visible");
  for (const p of ["population", "options"]) $(p).classList.toggle("visible", open && p === id);
  return open;
}
document.addEventListener("keydown", e => {
  if (e.target.tagName === "INPUT" && e.target.type !== "checkbox") return;
  if (/^Digit\d$/.test(e.code)) {                         // 1-9 and 0: inventory slots; with Ctrl, the basket's; with Shift, terrain brushes
    const n = +e.code.slice(5);
    e.preventDefault();
    if (e.shiftKey) { const h = ["move", ...TERRAINS][n]; if (h) selectTool(h); }
    else if (e.ctrlKey) { const k = SLOTS + (n + 9) % 10; if (!player.dead && k < inventory.length) swapSlot(k); }   // Ctrl+1…0: the basket's or backpack's slots
    else if (!player.dead) swapSlot((n + 9) % 10);
    return;
  }
  if (e.key === "Escape") { if (buildMode) chooseBuild(buildMode); closeCage(); closeContainers(); $("options").classList.remove("visible"); return; }
  const k = e.key.toLowerCase(), toggleCheck = id => { $(id).checked = !$(id).checked; };
  const keyActions = {
    "+": () => { cam.zoom = Math.min(ZOOM_MAX, cam.zoom * 1.15); zoomInput(); }, "=": () => { cam.zoom = Math.min(ZOOM_MAX, cam.zoom * 1.15); zoomInput(); },
    "-": () => { cam.zoom = Math.max(ZOOM_CLOUDS, cam.zoom / 1.15); zoomInput(); },
    b: () => toggleCheck("edge"), c: () => locatePlayer(), v: () => toggleCheck("elements"),
    m: () => toggleMap(), o: () => togglePopup("options"),
    p: () => { if (togglePopup("population")) { populationCursor = null; drawPopulation(); } },
    " ": () => { spaceHeld = true; },
  };
  if (MOVE_KEYS[k] && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); heldMoves.add(k); return; }   // W A S D walk the character
  if ((TURN_KEYS[k] || TILT_KEYS[k] || PAN_KEYS[k]) && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); heldCameraKeys.add(k); return; }   // Q E turn, R F tilt, the arrows move the camera (updateCameraKeys)
  if (keyActions[k]) { e.preventDefault(); keyActions[k](); }
});
document.addEventListener("keyup", e => { if (e.key === " ") spaceHeld = false; heldMoves.delete(e.key.toLowerCase()); heldCameraKeys.delete(e.key.toLowerCase()); });
window.addEventListener("blur", () => { heldMoves.clear(); heldCameraKeys.clear(); });   // a key released in another window must not keep it walking
window.addEventListener("resize", resizeCanvas);
$("populationChart").addEventListener("pointermove", e => {     // shared cursor: same day in every series
  const cv = e.currentTarget, b = cv.getBoundingClientRect(), cw = b.width / 5, n = world.history.t.length;
  const x = (e.clientX - b.left) % cw - 10, w = cw - 20;
  populationCursor = n > 1 ? Math.max(0, Math.min(n - 1, Math.round(x / w * (n - 1)))) : null;
  drawPopulation();
});
$("populationChart").addEventListener("pointerleave", () => { populationCursor = null; drawPopulation(); });
