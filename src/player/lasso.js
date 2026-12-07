// =====================================================================================
//  THE LASSO (milestone 2): thrown at an animal with the `lassoable` tag (peccary, deer) within the tool's reach. Caught,
//  it struggles for LEAD_STRUGGLE real seconds and then is LED: it walks behind the character on a rope (player.led; the
//  animal's `led`), only one at a time. A led animal can be:
//    - tied to a fence post or gate (a click on it): `a.tether = { i, r }`, its zone shrinks to the cells within r of the
//      post (zoneOf, src/sim/species.js): it eats and drinks only what is there; a click on it leads it again;
//    - set free (a right click on it): wild again;
//    - butchered with the knife (meat, hide and bones, as a caught rabbit).
//  It tears free and runs when a predator bites the character or the character dies, and after LEAD.days led (sleeping,
//  always inside a house, it waits at the door: the day still counts).
// =====================================================================================
const LEAD = { struggle: 3, gap: 0.8, snap: 6, days: 1, tether: 1 };   // real s; cells behind; cells (too far: placed behind); days; rings round a post
const LASSO_CHANCE = { moving: 0.4, still: 0.7, wounded: 0.3 };
const SAY_LASSO = {
  caught: ["Got it! Easy now…", "Caught! Come along", "The loop held!"],
  missed: ["Missed: it slipped the loop", "The loop fell short", "It dodged the rope"],
  busy: ["I am already leading one", "One at a time: my rope is busy"],
  tied: ["Tied to the post", "It will stay here"],
  freed: ["Off you go", "Free again"],
  tore: ["It tore free!", "The rope slipped: it ran off"],
  notThat: ["The lasso is for peccaries, deer and wounded wolves", "That one is not for the rope"],
};
const lassoable = a => !!a && hasTag(a.type, "lassoable") && !a.dead && !a.dyingSince && !a.toRemove;
const ledAnimal = () => { const a = player.led; return a && a.led && !a.toRemove && !a.dead ? a : null; };
function throwLasso(a, tool = inHand()) {
  if (ledAnimal()) { notify(SAY_LASSO.busy); return; }
  const [dx, dy] = wrapDelta(a.x - player.x, a.y - player.y), d = Math.hypot(dx, dy);
  world.flyingAxe = { x: player.x, y: player.y, tx: player.x + dx, ty: player.y + dy, icon: "➰" };
  wearTool(tool);
  const base = a.moving || a.fleeing ? LASSO_CHANCE.moving : LASSO_CHANCE.still;
  const prob = Math.min(0.95, base * (1 - d / (DEF[tool].tool.reach * SQ3) * 0.4) + ((a.woundedUntil || 0) > gameDay() ? LASSO_CHANCE.wounded : 0));
  if (Math.random() < prob) leadAnimal(a, true);                          // a player action: Math.random, not the world's rnd
  else { if (SPECIES[a.type].needs) fleeFrom(a, SPECIES[a.type], [dx, dy], player); notify(SAY_LASSO.missed); }
  renderInventory();
}
function leadAnimal(a, caught = false) {             // caught with the lasso, or untied from a post
  Object.assign(a, { led: true, tether: null, goal: null, action: null, moving: false, fleeing: false, inShelter: false, sleeping: false, restUntil: 0 });
  a.ledAt = gameDay(); a.struggleUntil = caught ? gameDay() + LEAD.struggle / DAY_DURATION : 0;
  player.led = a;
  if (caught) notify(SAY_LASSO.caught);
}
function endLead(say) {                              // the rope is let go: the animal is wild again (it runs if it tore free)
  const a = player.led; player.led = null;
  if (!a) return;
  a.led = false; a.struggleUntil = 0;
  if (!a.dead && !a.toRemove && SPECIES[a.type]) {
    if (say === SAY_LASSO.tore && SPECIES[a.type].needs) fleeFrom(a, SPECIES[a.type], wrapDelta(a.x - player.x, a.y - player.y), player);
    else a.wait = 0;
  }
  if (say) notify(say);
}
function tieTo(post) {                              // a click on a fence post or gate while leading: it stays there
  const a = ledAnimal(); if (!a) return;
  const zone = zoneOf({ ...a, tether: null }), spot = cellsAround(post.i, LEAD.tether).filter(j => j !== post.i && zone(j));
  if (!spot.length) { notify("There is no room for it beside this post"); return; }
  const near = spot.reduce((b, j) => wrapDistance(j, player.i) < wrapDistance(b, player.i) ? j : b);
  [a.x, a.y] = toPixel(...world.cells[near]); wrapAnimal(a);
  player.led = null;
  Object.assign(a, { led: false, struggleUntil: 0, tether: { i: post.i, r: LEAD.tether }, goal: null, moving: false, wait: 1 });
  notify(SAY_LASSO.tied);
}
function butcherLed(a) {                            // the knife on a led or tied animal: meat, hide and bones
  work("meat", MEAT[a.type] >= 3 ? 5 : 3, () => {
    if (a.toRemove) return;
    if (player.led === a) player.led = null;
    if (a.tame || a.tameness > 0) notify(SAY_TAME.raised);   // one it raised (taming.js)
    a.led = false; a.tether = null; a.following = false;
    killWithKnifeNow(a);
  });
}
// ---- every frame (stepAnimals): the led animal walks behind the character
function followLeader(a, dt) {
  if (a.struggleUntil > gameDay()) {                  // it fights the rope for a moment
    a.moving = true; a.dir += Math.sin(performance.now() / 70) * 0.3; return;
  }
  if (player.inside) { a.moving = false; return; }    // waiting at the door
  const [dx, dy] = wrapDelta(player.x - a.x, player.y - a.y), d = Math.hypot(dx, dy), gap = (LEAD.gap + (a.following ? 0.6 * (1 + (a.followSlot || 0)) : 0)) * SQ3;   // tame ones following (taming.js): each a step farther
  if (d > LEAD.snap * SQ3) { a.x = player.x - dx / d * gap; a.y = player.y - dy / d * gap; wrapAnimal(a); return; }   // a jump (a door, a load)
  if (d <= gap) { a.moving = false; return; }
  const step = Math.min(d - gap, Math.max(SPECIES[a.type].speed, 1.6) * SQ3 * 1.3 * dt);
  a.dir = Math.atan2(dy, dx); a.x += dx / d * step; a.y += dy / d * step; a.moving = true;
  wrapAnimal(a);
}
// ---- slow systems: when the rope is let go by itself
function updateLead() {
  for (const t of world.animals) if (t.tether && !postAt(t.tether.i)) t.tether = null;   // its post is gone (burnt, broken, taken apart): loose
  const a = player.led; if (!a) return;
  if (!a.led || a.toRemove || a.dead || !SPECIES[a.type]) { player.led = null; return; }   // eaten, butchered, gone
  if (player.dead || player.i < 0) { endLead(null); return; }
  if (gameDay() - a.ledAt > LEAD.days) endLead(SAY_LASSO.tore);          // a day without eating or drinking: it tears free
}
// ---- drawn after the elements: the rope from the character (or the post) to the animal
function drawLeads() {
  const rope = (x0, y0, h0, x1, y1, h1) => {
    const p = project(...nearCamera(x0, y0)), q = project(...nearCamera(x1, y1));
    if (!p || !q) return;
    const a = [p[0], p[1] - cam.zoom * p[2] * h0], b = [q[0], q[1] - cam.zoom * q[2] * h1];
    const sag = Math.min(40, Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.18);
    ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag, ...b);
    ctx.strokeStyle = "#c9a66b"; ctx.lineWidth = Math.max(1, cam.zoom * p[2] * 0.02); ctx.stroke();
  };
  const a = ledAnimal();
  if (a && !player.inside) rope(player.x, player.y, 0.35, a.x, a.y, 0.22);
  for (const t of world.animals) if (t.tether && !t.toRemove) {
    const [x, y] = toPixel(...world.cells[t.tether.i]), [dx, dy] = wrapDelta(x - t.x, y - t.y);
    rope(t.x + dx, t.y + dy, 0.3, t.x, t.y, 0.22);
  }
}
