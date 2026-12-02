// the pause window (Esc when nothing else is open; Esc again to go on): the game stops (loop.js), and it lists
// the saved maps (src/world/save.js, MAX_MAPS at most) to play another one or delete it, and starts a new game while
// there is room for another map. Buttons that cannot be undone ask for a second click (no browser dialogs).
let gamePaused = false;
const CONFIRM_MS = 4000;
function openPause() {
  if (simulating || gamePaused) return;
  autoSave("pause");                                 // the list shows the map in play as it is now
  gamePaused = true;
  $("pause").classList.add("visible");
  renderPause();
}
function closePause() {
  if (!gamePaused) return;
  gamePaused = false;
  $("pause").classList.remove("visible");
}
function confirmClick(button, label, action) {        // the first click asks, a second one within CONFIRM_MS does it
  if (button.dataset.asked) { action(); return; }
  button.dataset.asked = "1"; const before = button.textContent; button.textContent = label; button.classList.add("asking");
  setTimeout(() => { if (button.isConnected) { delete button.dataset.asked; button.textContent = before; button.classList.remove("asking"); } }, CONFIRM_MS);
}
function renderPause() {
  const maps = savedMaps(), current = readIndex().current, full = maps.length >= MAX_MAPS;
  $("mapsCount").textContent = `${maps.length}/${MAX_MAPS}`;
  const nb = $("newGame"); nb.disabled = full; delete nb.dataset.asked; nb.classList.remove("asking"); nb.textContent = "🌍 New game";
  $("newGameNote").textContent = full ? `${MAX_MAPS} maps saved: delete one to start a new game` : "";
  const when = t => new Date(t).toLocaleString("en", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  $("mapList").innerHTML = maps.length ? maps.map(m => `<div class="map-entry${m.id === current ? " current" : ""}" data-id="${m.id}">
      ${m.thumb ? `<img src="${m.thumb}" alt="">` : `<span class="no-thumb"></span>`}
      <span class="map-text"><b>Day ${m.day}, ${String(m.season).toLowerCase()}</b><small>Seed ${m.seed} · played ${when(m.savedAt)}</small></span>
      ${m.id === current ? `<span class="playing">Playing now</span>`
        : `<button class="btn" data-act="play">▶ Play</button><button class="btn danger" data-act="delete">🗑 Delete</button>`}
    </div>`).join("") : `<span class="lbl">No saved maps yet</span>`;
}
$("newGame").onclick = e => confirmClick(e.currentTarget, "Sure? Click again", () => { closePause(); startNewWorld(); });
$("mapList").onclick = e => {
  const b = e.target.closest("button"); if (!b) return;
  const id = b.closest(".map-entry").dataset.id;
  if (b.dataset.act === "play") { closePause(); playMap(id); }
  else if (b.dataset.act === "delete") confirmClick(b, "Sure? Click again", () => { deleteMap(id); renderPause(); });
};
