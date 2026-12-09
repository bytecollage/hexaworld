// =====================================================================================
//  BADGES (B key): every piece of knowledge is a badge: the experiences (KNOWLEDGE) and every recipe and build made
//  (the `known` set). The window shows the badges earned and an empty place for each one still to earn (a dark
//  silhouette of its icon with a question mark; on hover only its name). When one is earned a card slides in on the right,
//  and the workshop's rungs that gain an option flash (renderWorkshop).
// =====================================================================================
// every badge there is in this game, in a stable order: experiences, then the workshop's groups as the ladder shows them
function allBadges() {
  const list = Registry.knowledge.map(d => ({ id: d.id, name: d.name, icon: d.icon, group: "experiences", text: d.hint?.[0] }));
  for (const [g, , groupName] of WORKSHOP_GROUPS) {
    for (const r of RECIPES) if (r.group === g && !r.hidden && workshopProduct(r.id)) list.push({ id: r.id, name: r.name, group: groupName, text: r.text });
    for (const [id, b] of Object.entries(BUILDS)) if ((b.group || "construction") === g && !b.hidden && workshopProduct(id)) list.push({ id, name: b.name.replace(/ \(.*\)/, ""), group: groupName, text: b.text });
  }
  for (const d of Registry.items) if (d.dish && !d.dish.fallback)   // every dish of the kitchen, learned the first time it is cooked (src/player/kitchen.js)
    list.push({ id: d.id, name: d.name, icon: d.icon, group: "Dishes", text: d.dish.doc });
  for (const d of Registry.fauna) if (d.tames && !d.tames.becomes && activeInBiome(d))   // a wolf's badge is the dog's   // every species that can be tamed, the first time one is (src/player/taming.js)
    list.push({ id: d.id, name: "Tame " + SINGULAR[d.id].toLowerCase(), icon: d.tames.icon || d.live?.icon, group: "Tamed animals", text: `A ${SINGULAR[d.id].toLowerCase()} that trusts me` });
  for (const d of Registry.flora) if (d.crop && activeInBiome(d))   // every crop, discovered the first time one is recognized (src/sim/crops.js)
    list.push({ id: d.id, name: DEF[d.crop.gives].name, icon: ICONS[d.crop.gives], group: "Crops", text: d.crop.found[0] });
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
  notifyCard({ icon: badgeIcon(b), label: "New knowledge", title: b.name });   // a card slides in on the right (notice.js)
  if ($("badges").classList.contains("visible")) renderBadges();
}
function learnEverything() {                          // the test map: everything known from the start (every badge earned)
  for (const b of allBadges()) known.add(b.id);
  renderWorkshop();
}
