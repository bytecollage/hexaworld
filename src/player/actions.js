function goAndDo(i, task) { if (i === undefined) return; walkTo(i); player.task = task; }
// right click: the character goes there and drops what is in the hand (a pile on the ground; live animals are set free)
function dropAction(cell) {
  if (cell === undefined || cell < 0 || isWater(terrain(cell)) || world.outcropAt[cell] >= 0) { notify("I cannot leave things there"); return; }
  goAndDo(blockedForPlayer(cell) ? walkableNeighbor(cell) : approachOf([cell]) ?? cell, { type: "drop", i: cell, what: inHand() });
}
const placesOnGround = t => acceptsVerb(t, "place") || !!t?.startsWith("sapling_");
function placeFromHand(cell) {                       // the trap, cage or sapling in the hand goes to that cell (the character goes and does it)
  const t = inHand();
  if (!canPlaceAt(cell)) { notify("It will not fit there: I need a free spot"); return; }
  goAndDo(approachOf([cell]), { type: t.startsWith("sapling_") ? "plantSapling" : "place", i: cell, what: t });
}
// an inventory (or container) slot dragged onto the map: traps, cages and saplings are placed there; anything else is dropped there
function dropOnWorld(from, sx, sy, shift = false) {   // shift: on the character, only one unit
  if (player.dead || player.sleeping) return;
  if (onCharacter(sx, sy)) {                       // dropped on the character: used on itself (eaten, drunk…), all of it (Shift: one)
    if (from.z !== "hand") { const r = readSlot(from.z, from.k); moveBetween(from, { z: "hand", k: 0 }); if (hand.item !== r) return; }
    useOnSelf(!shift); return;
  }
  const pk = pickAt(sx, sy); if (!pk) return;
  const cell = pk.cell ?? idx(...toHex(pk.x, pk.y));
  const box = containerAt(cell, pk);
  if (box) { dropIntoContainer(from, box); return; }   // a chest, a drying rack or a cage: the character goes, opens it and puts it in
  if (from.z !== "hand") {                         // it goes to the hand (what was there takes its slot)
    const r = readSlot(from.z, from.k);
    moveBetween(from, { z: "hand", k: 0 });
    if (hand.item !== r) return;                   // it could not (the belt refuses what the hand held): nothing is dropped
  }
  if (player.inside && !player.sleeping) leaveHouse();
  closeContainersExcept(cell);
  player.task = null; player.repeat = null;
  if (placesOnGround(inHand()) && !blockedForPlayer(cell)) placeFromHand(cell); else dropAction(cell);
}
function onCharacter(sx, sy) {                     // is this screen point on the character's figure?
  if (player.i < 0 || player.inside) return false;
  const p = project(player.x, player.y); if (!p) return false;
  const scl = cam.zoom * p[2];
  return Math.abs(sx - p[0]) < scl * 0.35 && sy > p[1] - scl * 1.05 && sy < p[1] + scl * 0.15;
}
const opensAsBox = o => !!o && (acceptsVerb(o.type, "openChest") || acceptsVerb(o.type, "openCage"));
const containerAt = (cell, pk) => opensAsBox(pk.what?.o) ? pk.what.o : objs(cell).find(opensAsBox) ?? (opensAsBox(world.houseAt.get(cell)) ? world.houseAt.get(cell) : null);
function dropIntoContainer(from, o) {              // dragged onto a container in the world: walk there, open it and put the stack in
  const r = readSlot(from.z, from.k); if (!r) return;
  const cage = acceptsVerb(o.type, "openCage");
  if (r.living && !cage) { notify(["A live animal cannot go in here: it needs a cage", "Not in here: live animals go in a cage"]); return; }
  const why = storageRefusal(o, r); if (why) { notify(why); return; }   // a rack, a trough (pen.js)
  if (player.inside && !player.sleeping) leaveHouse();
  player.task = null; player.repeat = null;
  const at = approachOf(o.cells ?? [o.i]); if (at === undefined) { notify(SAY.noWay); return; }
  goAndDo(at, { type: "insertInto", o, src: from.z === "hand" ? "hand" : zoneList(from.z), k: from.k, r });   // the source list itself: it may close on the way
}
function insertInto(t) {                           // on arrival (finishTask): open it, and the stack goes in (what does not fit stays where it was)
  const { o, r } = t;
  if (o.removed || !(t.src === "hand" ? hand.item === r : t.src?.[t.k] === r)) return;   // it is not there any more
  if (acceptsVerb(o.type, "openCage")) openCage(o); else openChest(o);
  const moving = { ...r, living: r.living && [...r.living] }, left = addStack(o.storage, moving);
  const placed = r.amount - (left ? left.amount : 0);
  if (!placed) { notify("It is full"); return; }
  if (left) { r.amount = left.amount; if (r.living) r.living = left.living; }
  else if (t.src === "hand") hand.item = null; else t.src[t.k] = null;
  renderInventory(); renderContainers();
}
function clickAction(px, py, cell) {
  const t = inHand();
  const context = { px, py, cell, t };
  for (const verb of CLICK_PRIORITY) if (verb(context)) return true;
  return false;
}
function finishTask() {                            // on arrival: chop, cut meat or stoke the bonfire
  const t = player.task; player.task = null;
  if (!t) return;
  if (t.type === "chop" && (player.i === t.i || world.neighbors[player.i]?.includes(t.i))) chop(t.i);
  if (t.type === "meat" && !t.a.toRemove && Math.hypot(...wrapDelta(t.a.x - player.x, t.a.y - player.y)) < 1.6 * SQ3) cutMeat(t.a);
  if (t.type === "stoke" && (player.i === t.o.i || world.neighbors[player.i]?.includes(t.o.i))) stoke(t.o);
  const close = t.a && !t.a.toRemove && Math.hypot(...wrapDelta(t.a.x - player.x, t.a.y - player.y)) < 1.6 * SQ3;
  if (t.type === "finishOff" || t.type === "takeAlive") {
    if (!close || !stunned(t.a)) notify("It woke up and got away!");
    else if (t.type === "finishOff") killWithKnife(t.a); else takeAlive(t.a);
  }
  if (t.type === "grab") { if (close) grab(t.a); else notify(SAY.gotAway); }
  const atPlace = i => player.i === i || world.neighbors[player.i]?.includes(i);
  if (t.type === "openChest" && (t.o.cells ?? [t.o.i]).some(atPlace)) openChest(t.o);
  if (t.type === "tie" && atPlace(t.o.i)) tieTo(t.o);                                          // the lasso (lasso.js)
  if (t.type === "untie" && close && t.a.tether) { leadAnimal(t.a); notify("Come along"); }
  if (t.type === "butcherLed" && close) butcherLed(t.a);
  if (t.type === "handFeed" && close) feedByHand(t.a);                                          // taming.js
  if (t.type === "takeEgg" && atPlace(t.o.i)) takeEgg(t.o);
  if (t.type === "intoCage" && atPlace(t.o.i) && ledAnimal()) intoCage(ledAnimal(), t.o);       // dogs.js                                     // products.js
  if (t.type === "fertilize" && atPlace(t.i)) fertilizePlot(t.i);
  if (t.type === "intoPen" && atPlace(t.i)) releaseIntoPen(t.i);                                // a pen (pen.js)
  if (t.type === "insertInto" && (t.o.cells ?? [t.o.i]).some(atPlace)) insertInto(t);   // a stack dragged onto a container in the world
  if (t.type === "placeWorkbench" && t.cells.some(atPlace)) work("build", BUILDS[t.what].time, () => placeWorkbench(t.i, t.what), { recipe: t.what, at: t.i });
  if (t.type === "useWorkbench" && !t.o.removed && adjacent(t.o)) openWorkbench();
  if (t.type === "placeChest" && atPlace(t.i)) work("build", BUILDS[t.what].time, () => placeChest(t.i, t.what), { recipe: t.what, at: t.i });
  if (t.type === "openCage" && atPlace(t.o.i)) openCage(t.o);   // opening it takes no time, like a chest
  if (t.type === "bait" && atPlace(t.o.i)) work("gather", 0.5, () => { if (bait(t.o)) notify("The trap is baited"); });
  if (t.type === "pickUpTrap" && atPlace(t.o.i)) work("gather", 1, () => pickUpTrap(t.o));
  if (t.type === "place" && atPlace(t.i)) work("build", t.what === "cage" ? 2.5 : 1.5, () => place(t.what, t.i), { recipe: t.what, at: t.i });
  if (t.type === "plantSapling" && atPlace(t.i)) work("gather", 1.5, () => plantSapling(t.what, t.i));
  if (t.type === "drop" && (atPlace(t.i) || player.i === t.i)) work("gather", 0.5, () => dropHand(t.what, t.i));
  if (t.type === "sow" && atPlace(t.i)) work("gather", 1, () => sow(t.what, t.i));
  if (t.type === "dig" && atPlace(t.i)) work("gather", 2, () => dig(t.i));
  if (t.type === "digPlot" && atPlace(t.i)) work("gather", 2, () => digPlot(t.i));
  if (t.type === "waterPlot" && atPlace(t.i)) work("gather", 1, () => waterPlot(t.i));
  if (t.type === "weave" && atPlace(t.o.i)) work("build", 1.5, () => weavePost(t.o));
  if (t.type === "ignite" && atPlace(t.i)) work("build", 1, () => { const o = flammableAt(t.i); if (o && enables(inHand(), "burn")) { ignite(o); notify(SAY.fireStarted); } });
  if (t.type === "strip" && atPlace(t.i)) { const o = stripTarget(t.i); if (o) work("gather", DEF[o.type].strip.time, () => stripNow(t.i)); }
  if (t.type === "mine" && t.y.cells.some(atPlace)) work("chop", DEF[t.y.type].accepts.mine.time, () => mine(t.y, t.tool), { currentTool: t.tool });
  if (t.type === "fill") work("gather", 1, fillJar);
  if (t.type === "scoop" && (atPlace(t.i) || player.i === t.i)) work("gather", 1.5, () => scoopMud(t.i));
  if (t.type === "buildHouseTask" && t.h.cells.some(c => world.neighbors[player.i]?.includes(c))) work("build", BUILDS[t.what || "house"].time, () => buildShelter(t.what || "house", t.i), { recipe: t.what || "house" });
  if (t.type === "posts" && t.cells.some(atPlace)) work("build", BUILDS[t.what].time * t.cells.length, () => plantPosts(t.cells, t.what), { recipe: t.what, at: t.cells[t.cells.length - 1] });
  if (t.type === "placeFire" && atPlace(t.i)) work("build", DEF[t.what].recipe.time, () => lightFireAt(t.what, t.i), { recipe: t.what, at: t.i });
  if (t.type === "enter" && adjacent(t.o)) enterHouse(t.o);   // entering takes no time
  if (t.type === "dismantle" && (t.o.cells ? adjacent(t.o) : (atPlace(t.o.i) || player.i === t.o.i))) work("chop", DEF[t.o.type].accepts.dismantle.time, () => dismantle(t.o));
  if (t.type === "release" && (atPlace(t.i) || player.i === t.i)) work("gather", 0.5, () => releaseAnimal(t.what, t.i));
}
