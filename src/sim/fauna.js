// ---- At night, fish, frogs and turtles stay still: frogs inside the lake, turtles at the edge of the beach
function restSpot(a, i) {                    // where each species spends the night (its `nightRest` trait)
  const where = SPECIES[a.type].nightRest;
  if (where === "water") return true;                                     // fish: wherever they are
  if (where === "lake") return world.lake[i] === 1;                       // frogs: inside the lake
  const shore = terrainHas(terrain(i), "beach") && world.toWater[i] === 1;             // turtles: at the edge of the beach…
  return shore || (sizeOf(a) >= 1 && isWater(terrain(i)));                // …or, if adult, in the water
}
function nightRest(a) {                     // returns true if it is still, resting
  if (currentPhase().name !== "Night") { a.sleeping = false; a.goingToSleep = false; return false; }
  if (a.fleeing) { a.sleeping = false; return false; }   // fleeing it does not sleep; when it stops, it stays still again
  if (a.sleeping) return true;
  const i = idxAt(a.x, a.y);
  if (restSpot(a, i)) { a.moving = false; a.fleeing = false; a.sleeping = true; return true; }
  if (a.goingToSleep && a.moving) return false;     // on its way: let the usual code move it
  const route = findRoute(i, j => restSpot(a, j), zoneOf(a));
  if (!route) { a.moving = false; a.sleeping = true; return true; }   // there is no better spot: stays where it is
  const [cx, cy] = toPixel(...world.cells[route[route.length - 1]]), [dx, dy] = wrapDelta(cx - a.x, cy - a.y);
  a.tx = a.x + dx; a.ty = a.y + dy; a.moving = true; a.goingToSleep = true;
  return false;
}
function segmentInZone(zone, a, bx, by) {  // does the whole segment stay inside the species' zone?
  const dx = bx - a.x, dy = by - a.y, L = Math.hypot(dx, dy), steps = Math.max(1, Math.ceil(L / 0.3));
  for (let k = 1; k <= steps; k++) {
    const i = idxAt(a.x + dx * k / steps, a.y + dy * k / steps);
    if (i === undefined || !zone(i)) return false;   // outside its zone (fence posts are outside every land zone)
  }
  return true;
}
function chooseDestination(a, fleeFrom = null, calm = false) {   // calm: steps away from the character walking, not running
  const e = SPECIES[a.type];
  for (let attempt = 0; attempt < 8; attempt++) {
    let ang = rnd() * TAU;
    if (fleeFrom) ang = Math.atan2(fleeFrom[1], fleeFrom[0]) + (rnd() - 0.5) * 1.6;       // move away from the character
    else if (AQUATIC.has(a.type) && rnd() < 0.7) ang = a.dir + (rnd() - 0.5) * 1.4;   // fish change course little
    const d = (fleeFrom ? e.step * 1.2 : 0.4 + rnd() * e.step) * SQ3;
    const tx = a.x + Math.cos(ang) * d, ty = a.y + Math.sin(ang) * d;
    if (segmentInZone(zoneOf(a), a, tx, ty)) { a.tx = tx; a.ty = ty; a.moving = true; a.fleeing = !!fleeFrom && !calm; return; }
  }
  a.wait = 0.5 + rnd();               // found nowhere to go: waits a little
}
// ---- Level of detail (live play only, not simulate()): animals far from the camera and from the character are
//      updated every FAR_EVERY frames (each one on its own frame, to spread the load) with the time they missed
const FAR_EVERY = 4;
const FAR_FROM_CHARACTER = 25;                       // reference cells: near the character everything runs every frame
let lodFrame = 0, lodIsFar = null;
function farFromView() {                             // the test for "far", fixed for this frame
  const r = 2 * Math.max(W, H) / cam.zoom + 8 * SQ3, rp = FAR_FROM_CHARACTER * SQ3;
  return a => {
    const [cx, cy] = wrapDelta(a.x - cam.tx, a.y - cam.ty);
    if (cx * cx + cy * cy < r * r) return false;
    if (player.i < 0) return true;
    const [px, py] = wrapDelta(a.x - player.x, a.y - player.y);
    return px * px + py * py >= rp * rp;
  };
}
function updateAnimals(dtReal, lod = false) {
  const total = dtReal * clock.speed;                 // game time: with the speed control, animals also go faster
  for (const a of world.animals) a.phase += dtReal; // legs animate at real pace
  const steps = Math.max(1, Math.ceil(total / 1.5));  // at high speed, in several short steps (chases)
  lodIsFar = lod ? farFromView() : null; lodFrame++;
  for (let k = 0; k < steps; k++) stepAnimals(total / steps);
  lodIsFar = null;
}
// takesOff: a bird standing on the ground and awake (not flying, not perched in a tree, not asleep) flies off when the character comes closer than that many
// reference cells: it flies to a spot away from the character and circles there (a heron lands there and makes it its home)
// until the character has left the place it took off from, or FLIGHT_DAYS have passed; then it goes back to what it was doing.
const FLIGHT_DAYS = 0.08;                               // ~30 s at ×1
const birdAsleep = (a, e) => { const act = e.hunt?.active; return !!act && act !== "always" && (act === "day") !== (currentPhase().name === "Day"); };   // outside its hours: resting, asleep
function takeOff(a, e, dt) {
  if (a.dead || a.dyingSince || a.attacksPlayer || a.grip) { a.flight = null; return false; }
  const away = (x = a.x, y = a.y) => wrapDelta(x - player.x, y - player.y), near = (r, x, y) => playerAround() && Math.hypot(...away(x, y)) < r * SQ3;
  if (!a.flight) {
    if (!onGround(a) || birdAsleep(a, e) || !near(e.takesOff)) return false;
    const spot = flightSpot(a, e, away());
    if (!spot) return false;
    a.flight = { x: spot[0], y: spot[1], fromX: a.x, fromY: a.y, until: gameDay() + FLIGHT_DAYS };
    Object.assign(a, { eating: 0, chaseTarget: null, stroll: null, destination: null, perchedUntil: 0 });
  }
  const f = a.flight, v = Math.max(e.speed, 2) * SQ3;
  const [dx, dy] = wrapDelta(f.x - a.x, f.y - a.y), d = Math.hypot(dx, dy);
  a.alt = (a.alt || 0) + (((e.flies || d > 0.3) ? 1.2 : 0) - (a.alt || 0)) * Math.min(1, dt * (e.flies || d > 0.3 ? 1.5 : 3));   // up fast; a heron comes down at its spot
  if (d > 0.3) { const s = Math.min(d, v * dt); a.x += dx / d * s; a.y += dy / d * s; a.dir = Math.atan2(dy, dx); a.moving = true; wrapAnimal(a); return true; }
  if (!e.flies) {                                       // heron: it lands, and its new home is here
    a.moving = false;
    if (a.alt <= 0.03) { a.alt = 0; a.house = { x: a.x, y: a.y }; a.flight = null; }
    return true;
  }
  if (gameDay() > f.until || !near(e.takesOff + 3, f.fromX, f.fromY)) { a.flight = null; return false; }   // the character left the place it took off from
  a.turn = (a.turn ?? rnd() * TAU) + dt * 0.6 * (a.sem % 2 ? 1 : -1);           // circling over its spot
  [f.x, f.y] = [f.x + Math.cos(a.turn) * 0.25, f.y + Math.sin(a.turn) * 0.25];
  return true;
}
function flightSpot(a, e, [dx, dy]) {                   // a spot away from the character; for a heron, in its own zone
  const r = (e.takesOff + 5) * SQ3, base = Math.atan2(dy, dx);
  for (let k = 0; k < 12; k++) {
    const ang = base + (rnd() - 0.5) * (0.8 + k * 0.25), x = a.x + Math.cos(ang) * r, y = a.y + Math.sin(ang) * r;
    if (e.flies) return [x, y];
    const i = idxAt(x, y);
    if (i !== undefined && zoneOf(a)(i)) return [x, y];
  }
  return null;
}
function stepAnimals(dtStep) {
  if (world.animals.some(a => a.toRemove)) world.animals = world.animals.filter(a => !a.toRemove);   // carcasses consumed, preys eaten
  world.predatorsNow = world.animals.filter(a => SPECIES[a.type].hunt?.preys.size && !a.dead && !a.toRemove && !a.dyingSince && sizeOf(a) >= 0.8);
  for (const a of world.animals) {
    if (a.toRemove) continue;
    if (heldNow(a)) { a.moving = false; continue; }    // in a predator's jaws: it struggles there (struggle.js)
    if (a.led || (a.following && !a.chase)) { followLeader(a, dtStep); continue; }   // on the character's rope (src/player/lasso.js), or a tame one following (taming.js)
    if (lodIsFar) {                                     // far away: wait for its turn, keeping the time it missed
      a.lodSlot ??= Math.floor(Math.random() * FAR_EVERY);
      if ((lodFrame + a.lodSlot) % FAR_EVERY && lodIsFar(a)) { a.lag = (a.lag || 0) + dtStep; continue; }
    }
    const dt = dtStep + (a.lag || 0); a.lag = 0;
    perf.stepped++;                                     // the performance panel (perf.js)
    const e = SPECIES[a.type];
    if (e.takesOff && takeOff(a, e, dt)) continue;                         // birds: they fly off from the character
    if (e.hunt) { updatePredator(a, dt); continue; }
    if (a.dead && e.update) { if (gameDay() - a.deadAt >= CARCASS_DAYS) { a.toRemove = true; fertilize(idxAt(a.x, a.y), a); } continue; }   // a hunted parrot lies there
    if (e.update) { e.update(a, dt); continue; }                            // species with their own behavior (parrot, beehive…)
    if (e.alert && !a.fleeing && !a.dead && !a.dyingSince && !a.goal?.runs && !stunned(a) && !a.tether) {   // a predator hunting nearby: flee
      const d = threatNearby(a, e);
      if (d) fleeFrom(a, e, wrapDelta(a.x - d.x, a.y - d.y), d);
    }
    if (e.needs && playerAround() && !a.fleeing && !a.dead && !a.dyingSince && !a.goal?.runs && !(e.needs.house && a.inShelter) && !stunned(a) && !a.tether && !a.tame)
      reactToPlayer(a, e);                                                                 // wary of the character: go around it, or flee if it is too close
    if (e.fleeing && player.i >= 0 && !a.fleeing) {                                       // small fish: flee at 1 cell
      const [dx, dy] = wrapDelta(a.x - player.x, a.y - player.y);
      if (Math.hypot(dx, dy) < e.fleeing * SQ3) chooseDestination(a, [dx, dy]);
    }
    if (e.nightRest && nightRest(a)) continue;
    if (e.needs && updateWithNeeds(a, dt)) continue;
    if (!a.moving) {
      a.wait -= dt;
      if (a.wait <= 0) chooseDestination(a);
      continue;
    }
    const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy);
    const swims = e.swimSpeed && isWater(terrain(idxAt(a.x, a.y)));
    const v = (a.fleeing ? e.speed * (weak(a) ? 1.7 : 2.4) : e.walk ?? e.speed) * SQ3 * (swims ? e.swimSpeed : 1), av = v * dt;   // calm: walking pace
    if (d > 1e-4) a.dir = Math.atan2(dy, dx);
    if (av >= d) {
      a.x = a.tx; a.y = a.ty; a.moving = false; a.fleeing = false;
      a.wait = e.wait[0] + rnd() * (e.wait[1] - e.wait[0]);
    } else { a.x += dx / d * av; a.y += dy / d * av; }
    wrapAnimal(a);
  }
}
