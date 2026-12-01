// =====================================================================================
//  BADGES (B key): every piece of knowledge is a badge: the experiences (KNOWLEDGE) and every recipe and build made
//  (the `known` set). The window shows the badges earned and an empty place for each one still to earn (a dark
//  silhouette of its icon with a question mark; on hover only its name). When one is earned it shows for a moment,
//  and the workshop's rungs that now show something new pulse (renderWorkshop, armed by armRungPulse()).
// =====================================================================================
const BADGE_SHOW_MS = 2600;
// every badge there is in this game, in a stable order: experiences, then the workshop's groups as the ladder shows them
function allBadges() {
  const list = Registry.knowledge.map(d => ({ id: d.id, name: d.name, icon: d.icon, group: "experiences", text: d.hint?.[0] }));
  for (const [g, , groupName] of WORKSHOP_GROUPS) {
    for (const r of RECIPES) if (r.group === g && !r.hidden && workshopProduct(r.id)) list.push({ id: r.id, name: r.name, group: groupName, text: r.text });
    for (const [id, b] of Object.entries(BUILDS)) if ((b.group || "construction") === g && !b.hidden && workshopProduct(id)) list.push({ id, name: b.name.replace(/ \(.*\)/, ""), group: groupName, text: b.text });
  }
  return list;
}
const badgeIcon = b => b.icon || RECIPE_ICON[b.id] || ICONS[b.id] || "❔";
const escapeHTML = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
function renderBadges() {
  const all = allBadges(), earned = all.filter(b => known.has(b.id)).length;
  $("badgesCount").textContent = `${earned} of ${all.length}`;
  const groups = [...new Set(all.map(b => b.group))];
  $("badgeGrid").innerHTML = groups.map(g => `<div class="badge-group"><span class="heading">${g === "experiences" ? "Experiences" : escapeHTML(g)}</span><div class="badge-row">` +
    all.filter(b => b.group === g).map(b => known.has(b.id)
      ? `<div class="badge" title="${escapeHTML(b.name)}${b.text ? "\n" + escapeHTML(b.text) : ""}"><span class="badge-icon">${badgeIcon(b)}</span><span class="badge-name">${escapeHTML(b.name)}</span></div>`
      : `<div class="badge missing" title="${escapeHTML(b.name)}"><span class="badge-icon">${badgeIcon(b)}</span><span class="badge-mark">?</span></div>`).join("") +
    `</div></div>`).join("");
}
function badgeEarned(id) {                            // called by learn() (crafting.js) the first time something is known
  if (world.testMap) return;
  const b = allBadges().find(b => b.id === id); if (!b) return;
  const el = $("badgeEarned");
  el.innerHTML = `<span class="badge-icon">${badgeIcon(b)}</span><span><small>New knowledge</small><b>${escapeHTML(b.name)}</b></span>`;
  el.classList.remove("visible"); void el.offsetWidth; el.classList.add("visible");
  clearTimeout(badgeEarned.t); badgeEarned.t = setTimeout(() => el.classList.remove("visible"), BADGE_SHOW_MS);
  armRungPulse();
  if ($("badges").classList.contains("visible")) renderBadges();
}
function learnEverything() {                          // the test map: everything known from the start (every badge earned)
  for (const b of allBadges()) known.add(b.id);
  renderWorkshop();
}
