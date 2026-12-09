// Click priority is part of the control scheme. Each verb may decline the target.
const enables = (type, verb) => !!DEF[type]?.tool?.verbs?.includes(verb);
const acceptsVerb = (type, verb) => !!DEF[type]?.accepts?.[verb];
const carriesVerb = verb => enables(inHand(), verb) || inventory.some(r => r && enables(r.type, verb));
const CLICK_VERBS = {
  strike({ px, py, t }) {
    const foe = enables(t, "strike") && attackerAt(px, py);          // a predator attacking the character: strike it with the knife or the axe
    if (foe) { strike(foe, t); return true; }
  },
  leash({ px, py, cell, t }) {                                                      // the lasso's rope (src/player/lasso.js)
    const led = ledAnimal(), mine = animalAt(px, py, a => (a === led || a.tether || a.pen || a.tame) && !a.dead && !a.toRemove, 1.1);
    if (mine && enables(t, "cut")) { walkTo(idxAt(mine.x, mine.y)); player.task = { type: "butcherLed", a: mine }; return true; }   // the knife: butcher it
    if (led && SPECIES[led.type].fitsCage) { const cage = objs(cell).find(o => acceptsVerb(o.type, "openCage")); if (cage) { goAndDo(approachOf([cell]) ?? cell, { type: "intoCage", o: cage }); return true; } }   // a wolf into a cage (dogs.js)
    if (mine && eatsFromHand(mine, t)) { walkTo(idxAt(mine.x, mine.y)); player.task = { type: "handFeed", a: mine }; return true; }   // its food: feed it by hand (taming.js)
    if (mine?.tame && !t && mine !== led) { toggleFollow(mine); return true; }                                                      // a tame one: follow / stay
    if (mine?.tether && !led) { walkTo(idxAt(mine.x, mine.y)); player.task = { type: "untie", a: mine }; return true; }            // a tied one: lead it again
    if (led && postAt(cell)) { goAndDo(approachOf([cell]), { type: "tie", o: postAt(cell) }); return true; }                       // a post: tie it there
    if (led && !blockedForPlayer(cell) && penAt(cell)) { goAndDo(cell, { type: "intoPen", i: cell }); return true; }              // inside a pen: release it there (pen.js)
  },
  lasso({ px, py, t }) {
    if (!enables(t, "lasso")) return;                                                // throw the lasso at a peccary or a deer
    const a = animalAt(px, py, a => !a.dead && !a.led && !a.tether && !BIRD.has(a.type) && !FISH.has(a.type), 1.2);
    if (!a) return;
    if (!lassoable(a)) { notify(SAY_LASSO.notThat); return true; }
    if (SPECIES[a.type].lassoWounded && !a.wounded) { notify(SAY_WOLF.strong); return true; }   // a wolf: only once wounded (wolves.js)
    if (Math.hypot(...wrapDelta(a.x - player.x, a.y - player.y)) > DEF[t].tool.reach * SQ3) notify("Too far: my rope would not reach");
    else throwLasso(a, t);
    return true;
  },
  dismantle({ cell, t }) {
    if (enables(t, "dismantle")) {                                                 // dismantle what was built
      const shelter = world.houseAt.get(cell);
      const o = acceptsVerb(shelter?.type, "dismantle") ? shelter : objs(cell).find(o => acceptsVerb(o.type, "dismantle"));
      if (o) { goAndDo(DEF[o.type]?.shelter ? (adjacent(o) ? player.i : doorOf(o)) : approachOf([cell]), { type: "dismantle", o }); return true; }
    }
  },
  remark({ cell }) {
    const o = objs(cell).find(o => DEF[o.type]?.remark);                    // the gravestone: the character says something about it
    if (o) { notify(DEF[o.type].remark); return true; }
  },
  takeEgg({ cell, t }) {
    const n = !t && objs(cell).find(o => o.isNest && !o.removed);                  // a turtle nest, empty hand: take an egg (products.js)
    if (n) { goAndDo(approachOf([cell]) ?? cell, { type: "takeEgg", o: n }); return true; }
  },
  fertilize({ cell, t }) {
    if (t === "manure" && terrainHas(terrain(cell), "tilled")) { goAndDo(approachOf([cell]) ?? cell, { type: "fertilize", i: cell }); return true; }   // manure on a garden plot
  },
  weave({ cell, t }) {
    if (!t && canWeave(postAt(cell))) { goAndDo(approachOf([cell]), { type: "weave", o: postAt(cell) }); return true; }   // a plain post, once the woven fence is known (garden.js)
  },
  buildShelter({ cell }) {
    if (placementOf(buildMode) === "shelter") {                                    // house or hut: over several cells
      const h = shelterFootprint(buildMode, cell);
      if (!h) { notify(`My ${BUILDS[buildMode].name.toLowerCase()} will not fit there: it needs free ground`); return true; }
      const fromCell = approachOf(h.cells);
      if (fromCell === undefined) { notify(SAY.noWay); return true; }
      goAndDo(fromCell, { type: "buildHouseTask", i: cell, h, what: buildMode }); return true;
    }
  },
  buildPosts({ cell }) {
    if (["fence", "gate"].includes(placementOf(buildMode))) {                  // posts: each click plants one (and joins the nearest)
      const plan = placementOf(buildMode) === "gate" ? { cells: [cell], ok: canPlaceAt(cell) } : fencePlan(cell);
      if (!plan.ok) { notify("A post will not fit there"); return true; }
      const fromCell = approachOf(plan.cells);
      if (fromCell === undefined) { notify(SAY.noWay); return true; }
      goAndDo(fromCell, { type: "posts", cells: plan.cells, what: buildMode }); return true;
    }
  },
  buildWorkbench({ cell }) {
    if (placementOf(buildMode) === "workbench") {                                          // workbench: over the chosen cell and a neighbor
      const f = workbenchFootprint(cell);
      if (!f) { notify("It will not fit there: a workbench needs 2 free cells side by side"); return true; }
      const fromCell = approachOf(f.cells);
      if (fromCell === undefined) { notify(SAY.noWay); return true; }
      goAndDo(fromCell, { type: "placeWorkbench", i: cell, cells: f.cells, what: buildMode }); return true;
    }
  },
  buildChest({ cell }) {
    if (placementOf(buildMode) === "chest") {                                              // chest: in the chosen cell
      if (!canPlaceAt(cell)) { notify("It will not fit there: I need a free spot"); return true; }
      const fromCell = approachOf([cell]);
      if (fromCell === undefined) { notify(SAY.noWay); return true; }
      goAndDo(fromCell, { type: "placeChest", i: cell, what: buildMode }); return true;
    }
  },
  buildFire({ cell }) {
    if (placementOf(buildMode) === "fire") {                               // campfire or bonfire: in the chosen cell
      if (!canPlaceAt(cell)) { notify("It will not fit there: I need a free spot"); return true; }
      const fromCell = approachOf([cell]);
      if (fromCell === undefined) { notify(SAY.noWay); return true; }
      goAndDo(fromCell, { type: "placeFire", i: cell, what: buildMode }); return true;
    }
  },
  burn({ cell, t }) {
    if (enables(t, "burn")) {                                                  // the torch on anything of plant origin: set it on fire
      const o = flammableAt(cell);
      if (o) { const fromCell = approachOf([cell]); if (fromCell === undefined) { notify(SAY.noWay); return true; } goAndDo(fromCell, { type: "ignite", i: cell }); return true; }
    }
  },
  enter({ cell }) {
    const house = world.houseAt.get(cell);                                   // house: enter (from any of its 4 cells)
    if (house && acceptsVerb(house.type, "enter")) { goAndDo(adjacent(house) ? player.i : doorOf(house), { type: "enter", o: house }); return true; }
  },
  release({ px, py, cell, t }) {
    if (LIVE.has(t) && !blockedForPlayer(cell) && !animalAt(px, py, () => true, 0.6)) {   // release a live animal
      goAndDo(cell, { type: "release", i: cell, what: t }); return true;
    }
  },
  openChest({ cell, t }) {
    const big = world.houseAt.get(cell), chest = objs(cell).find(o => acceptsVerb(o.type, "openChest")) ?? (acceptsVerb(big?.type, "openChest") ? big : null);   // chest (or the kitchen, over 2 cells): open it (its slots above the inventory)
    if (chest && !enables(t, "dismantle")) {
      const cells = chest.cells ?? [chest.i];
      if (cells.some(c => player.i === c || world.neighbors[player.i]?.includes(c))) { player.route = []; openChest(chest); return true; }   // already next to it
      goAndDo(approachOf(cells) ?? cell, { type: "openChest", o: chest }); return true;
    }
  },
  useWorkbench({ cell, t }) {
    const bench = world.houseAt.get(cell);                                     // workbench: go next to it and open its menu
    if (acceptsVerb(bench?.type, "useWorkbench") && !enables(t, "dismantle")) {
      if (adjacent(bench)) { player.route = []; openWorkbench(); return true; }
      goAndDo(approachOf(bench.cells), { type: "useWorkbench", o: bench }); return true;
    }
  },
  openCage({ cell }) {
    const cage = objs(cell).find(o => acceptsVerb(o.type, "openCage"));                 // cage: open its panel
    if (cage) { goAndDo(cell, { type: "openCage", o: cage }); return true; }
  },
  bait({ cell, t }) {
    const trap = objs(cell).find(o => acceptsVerb(o.type, "bait"));               // trap: bait it or pick it up
    if (trap) { goAndDo(cell, { type: BAITS.includes(t) && !trap.baitItem && !trap.prey ? "bait" : "pickUpTrap", o: trap }); return true; }
  },
  place({ cell, t }) {
    if (placesOnGround(t) && !blockedForPlayer(cell)) { placeFromHand(cell); return true; }   // put on the ground / plant, in that cell
  },
  sow({ cell, t }) {
    if (seedOf(t) && canPlaceAt(cell) && !blockedForPlayer(cell) && (seedOf(t).crop ? sowsOn(cell) : terrain(cell) === seedOf(t).ground || terrainHas(terrain(cell), "tilled"))) {   // fruit, pine cone, coconut, seeds: sow it there
      goAndDo(approachOf([cell]), { type: "sow", i: cell, what: t }); return true;
    }
  },
  mine({ cell, t }) {
    if (world.outcropAt[cell] >= 0) {                                             // outcrop: with a pickaxe you get stone
      if (!enables(t, "mine")) { notify("I need a pickaxe to break this rock"); return true; }
      goAndDo(walkableNeighbor(cell), { type: "mine", tool: t, y: world.outcrops[world.outcropAt[cell]] }); return true;
    }
  },
  dig({ cell, t }) {
    if (enables(t, "dig")) {                                                      // shovel: dig up small plants
      if (objs(cell).some(diggable)) { goAndDo(cell, { type: "dig", i: cell }); return true; }
      if (canDigPlot(cell)) { goAndDo(approachOf([cell]) ?? cell, { type: "digPlot", i: cell }); return true; }   // free grass, once seeds are known: a garden plot (garden.js)
      if (objs(cell).some(o => TREES.has(o.type) && o.fellAt === undefined)) { notify("My shovel is only good for small plants"); return true; }
    }
  },
  fill({ cell, t }) {
    if (enables(t, "fill") && terrainHas(terrain(cell), "tilled")) {             // jar or canteen on a garden plot: water it (garden.js)
      if (!(hand.item?.water > 0)) { notify(SAY_GARDEN.empty); return true; }
      goAndDo(approachOf([cell]) ?? cell, { type: "waterPlot", i: cell }); return true;
    }
    if (enables(t, "fill") && DEF[t].tool.scoops && TERRAIN[terrain(cell)]?.scoop) {   // jar on mud: scoop it (5 mud; not the canteen)
      goAndDo(approachOf([cell]) ?? cell, { type: "scoop", i: cell }); return true;
    }
    if (enables(t, "fill") && isWater(terrain(cell))) {                          // jar: fresh water from lakes
      if (!world.freshWater[cell]) { notify("Sea water is salty: I need a lake"); return true; }
      goAndDo(blockedForPlayer(cell) ? walkableNeighbor(cell) : cell, { type: "fill" }); return true;
    }
  },
  shoot({ px, py, t }) {
    if (enables(t, "shoot")) {                                                      // spear or bow: at a land animal or a bird on the ground
      const a = animalAt(px, py, a => (HUNTABLE.has(a.type) || onGround(a)) && !a.dead && !(SPECIES[a.type].needs?.house && a.inShelter), 1.2);
      if (a) {
        const arrow = ammoFor(t);
        if (arrow === false) { notify(SAY_ARROWS.none); return true; }               // a bow without arrows
        if (Math.hypot(...wrapDelta(a.x - player.x, a.y - player.y)) <= shotOf(t).reach * SQ3) shoot(a, t); else notify(`Too far: my ${DEF[t].tool.shot || "throw"} would not reach`);
        return true;
      }
    }
  },
  fish({ px, py, t }) {
    if (enables(t, "fish")) {                                                       // spear: catch a fish or a school in the water
      const a = animalAt(px, py, a => FISH.has(a.type) && !a.toRemove, 1.2);
      if (a) {
        if (Math.hypot(...wrapDelta(a.x - player.x, a.y - player.y)) <= DEF[t].tool.reach * SQ3) spearFish(a, t); else notify("Too far to throw my spear");
        return true;
      }
    }
  },
  stun({ px, py, t }) {
    if (enables(t, "stun")) {                      // throw a stone at a small mammal, or at a bird on the ground
      const a = animalAt(px, py, a => (STUNNABLE.has(a.type) || onGround(a)) && !a.dead && !stunned(a) && !(SPECIES[a.type].needs?.house && a.inShelter), 1.1);
      if (a) {
        if (Math.hypot(...wrapDelta(a.x - player.x, a.y - player.y)) <= DEF[t].tool.reach * SQ3) { BIRD.has(a.type) ? stoneAtBird(a, t) : throwStone(a, t); return true; }
        notify("Too far to throw a stone"); return true;
      }
    }
  },
  knock({ cell, t }) {
    if (enables(t, "knock")) {                     // throw a stone at a fruit tree: its fruit falls
      const o = objs(cell).find(o => DEF[o.type]?.tree?.knock && o.fellAt === undefined);
      if (o) {
        const [x, y] = objectSpot(o);
        if (Math.hypot(...wrapDelta(x - player.x, y - player.y)) > DEF[t].tool.reach * SQ3) { notify("Too far to throw a stone"); return true; }
        const why = noFruitToKnock(o);
        if (why) notify(why); else knockFruit(o, t);
        return true;
      }
    }
  },
  takeAlive({ px, py, t }) {
    const at = animalAt(px, py, a => stunned(a) && !a.dead, 1.2);   // a stunned one: knife → meat; otherwise, pick it up
    if (at) { walkTo(idxAt(at.x, at.y)); player.task = { type: enables(t, "finishOff") ? "finishOff" : "takeAlive", a: at }; return true; }
  },
  grab({ px, py, t }) {
    if (!enables(t, "throw")) {                        // frogs and turtles: grabbed by hand
      const r = animalAt(px, py, a => SPECIES[a.type].grab && !a.dead, 1.1);
      if (r) {
        if (blockedForPlayer(idxAt(r.x, r.y)) && !world.neighbors[idxAt(r.x, r.y)].some(j => j !== undefined && !blockedForPlayer(j))) { notify(SAY.noWay); return true; }
        walkTo(blockedForPlayer(idxAt(r.x, r.y)) ? world.neighbors[idxAt(r.x, r.y)].find(j => j !== undefined && !blockedForPlayer(j)) : idxAt(r.x, r.y));
        player.task = { type: "grab", a: r }; return true;
      }
    }
  },
  throw({ px, py, t }) {
    if (enables(t, "throw")) {                        // throw the axe at a nearby animal
      const a = animalAt(px, py, a => HUNTABLE.has(a.type) && !a.dead && !(SPECIES[a.type].needs?.house && a.inShelter), 1.1);
      if (a && SPECIES[a.type].asTarget?.axeOnLand && isWater(terrain(idxAt(a.x, a.y)))) { notify("It is in the water: my axe would sink. Better the spear"); return true; }
      if (a) {
        if (Math.hypot(...wrapDelta(a.x - player.x, a.y - player.y)) <= DEF[t].tool.reach * SQ3) { throwAxe(a, t); return true; }
        notify("Too far to throw my axe"); return true;
      }
    }
  },
  cut({ px, py }) {
    const dead = animalAt(px, py, a => a.dead && !a.toRemove, 1.2);   // a dead animal: cut its meat with the knife (in the hand or carried)
    if (dead) {
      if (carriesVerb("cut")) { walkTo(idxAt(dead.x, dead.y)); player.task = { type: "meat", a: dead }; return true; }
      notify("I need a knife to cut its meat");        // it still walks there (the axe may be lying next to it)
    }
  },
  strip({ cell, t }) {
    if (enables(t, "strip")) {                     // a young tree or a bush: cut some branches without felling it
      const o = stripTarget(cell);
      if (o) {
        if (!stripRested(o)) { notify(`I already cut branches from this ${(DEF[o.type].name || o.type).toLowerCase()}: it has to grow back`); return true; }
        const fromCell = approachOf([cell]); if (fromCell === undefined) { notify(SAY.noWay); return true; }
        goAndDo(fromCell, { type: "strip", i: cell }); return true;
      }
    }
  },
  chop({ cell, t }) {
    if (enables(t, "chop") && treeAt(cell)) { walkTo(cell); player.task = { type: "chop", i: cell }; return true; }
  },
  feed({ cell }) {
    const h = objs(cell).find(o => acceptsVerb(o.type, "feed"));         // campfire or bonfire: feed it
    if (h) { walkTo(cell); player.task = { type: "stoke", o: h }; return true; }
  },
};
const CLICK_PRIORITY = Object.values(CLICK_VERBS);

// ---- what each action does, for the element map: tools/elements/build.js reads this block from the file (between the
//      ACTION_HELP line and its closing "};") without running the game, so it must stay plain data and arrow functions.
//      Nothing in the game uses it. `targets(d, kind)`: a test on a content definition (kind: fauna, flora, item,
//      feature or structure; tags may be arrays or { set }); `also(data)`: ids that are not definitions (the carcass,
//      fresh water). `kinds`: the kinds looked at, in this order (default all). `result` is a text or a function of the
//      content data (extract.js).
//      - tools: one entry per verb that a held thing can have in `tool.verbs` (build.js warns about any verb missing here);
//      - hand: what other held things, or the empty hand, do; `hand: "itself"` means each target is also the thing held;
//        `rows(data)` gives finished rows { hand, targets, result } when hand and target come in pairs.
const ACTION_HELP = {
  tools: {
    chop: { targets: (d, kind) => kind === "flora" && !!d.accepts?.chop, does: "chop", result: "wood and fruit" },
    throw: { targets: (d, kind, tag) => kind === "fauna" && tag("huntable"), does: "throw", result: "hunts an animal" },
    lasso: { targets: (d, kind, tag) => kind === "fauna" && tag("lassoable"), does: "lasso", result: "caught alive: led on a rope, tied to a post or set free" },
    shoot: { targets: (d, kind, tag) => kind === "fauna" && (tag("huntable") || tag("bird")), does: "shoot", result: "hunts an animal (birds on the ground)" },
    fish: { targets: (d, kind, tag) => kind === "fauna" && tag("fish"), does: "fish", result: "one fish: meat" },
    stun: { targets: (d, kind, tag) => kind === "fauna" && (tag("stunnable") || tag("bird")), does: "stun", result: "temporarily stuns (a bird on the ground: hunts it, 20%)" },
    knock: { targets: (d, kind) => kind === "flora" && !!d.tree?.knock, does: "knock", result: "its fruit falls (summer)" },
    cut: { also: () => ["carcass"], does: "cut", result: "meat, hide, bones" },
    strip: { targets: (d, kind) => kind === "flora" && !!d.strip, does: "strip", result: "branches" },
    dismantle: { targets: (d, kind) => kind === "structure" && !!d.accepts?.dismantle, does: "dismantle", result: "recovers materials" },
    mine: { targets: (d, kind) => kind === "feature" && !!d.accepts?.mine, does: "mine", result: "stones" },
    dig: { targets: (d, kind) => kind === "flora" && !!d.plantable, also: data => data.terrain.filter(t => t.fertile).map(t => t.id), does: "dig (free grassland, once seeds are known: a garden plot)", result: "a sapling; a garden plot" },
    burn: { targets: (d, kind) => kind === "flora" || (kind === "item" && d.layer === "low" && !!(d.fuel || d.plant)), does: "burn", result: "starts a wildfire" },
    fill: { also: data => [...new Set(data.biome.map(b => b.water)), ...data.terrain.filter(t => t.tilled).map(t => t.id)], does: "fill (on a garden plot: water it)", result: "fresh water; a watered plot" },
    strike: { targets: (d, kind) => kind === "fauna" && !!(d.hunt?.struggle || d.hunt?.bitesPlayer), does: "strike it while it attacks you", result: "hurts it; it may let go and run" },
    finishOff: { targets: (d, kind, tag) => kind === "fauna" && tag("stunnable"), does: "finish off a stunned one", result: "meat" },
    harvestBoost: { targets: (d, kind) => !!d.harvest?.knife, does: "gather with it in the hand", result: "more, and quicker" },
  },
  hand: [
    { hand: "seed", targets: (d, kind) => kind === "item" && !!d.sprouts, does: "sow it on free ground", file: "src/player/capture.js",
      result: data => data.item.filter(d => d.sprouts).map(d => `${d.id} → ${d.sprouts.plant ?? "a random crop"}`).join(", ") },
    { hand: "sapling", also: () => ["sapling"], does: "replant it", result: "the plant, growing in a day", file: "src/player/capture.js" },
    { hand: "itself", targets: (d, kind) => kind === "structure" && !!d.accepts?.bait, does: "place and bait", result: "catches compatible animals alive", file: "src/player/capture.js" },
    { hand: "hand", kinds: ["item", "flora"], targets: (d, kind) => !!d.harvest, does: "gather", result: "into the inventory", file: "src/player/gathering.js" },
    { hand: "hand", kinds: ["feature"], targets: d => !!d.remark, does: "look at it", result: "the character says something about it", file: "src/player/verbs.js" },
    { hand: "hand", kinds: ["feature"], targets: d => d.id === "nest", does: "take an egg", result: "a turtle egg (one turtle less)", file: "src/player/products.js" },
    { hand: "manure", also: data => data.terrain.filter(t => t.tilled).map(t => t.id), does: "spread it on a garden plot", result: "its crops grow 1.5 times as fast for 8 days", file: "src/player/products.js" },
    { hand: "hand", targets: (d, kind) => kind === "fauna" && !!d.grab, does: "grab it", result: "a live animal", file: "src/player/tools.js" },
    { hand: "hand", targets: (d, kind) => kind === "structure" && !!d.accepts?.feed, does: "feed it", result: "throws one unit of fuel", file: "src/player/work.js" },
    { does: "cook it on the lit fire", file: "src/player/crafting.js",            // food with `cooks` in the hand, on a campfire or bonfire
      rows: data => data.item.filter(d => d.cooks).map(d => ({ hand: d.id, targets: data.structure.filter(s => s.accepts?.feed).map(s => s.id), result: d.cooks })) },
    { hand: "hand", targets: (d, kind) => kind === "structure" && !!(d.accepts?.enter || d.accepts?.openChest || d.accepts?.openCage), does: "enter or open", result: "safety, sleep, storage", file: "src/ui/containers.js" },
    { hand: "hand", targets: (d, kind) => kind === "structure" && !!d.accepts?.useWorkbench, does: "stand next to it", file: "src/ui/workshop.js",
      result: data => "enables, in their own menus: " + [...data.recipes, ...Object.entries(data.builds).map(([id, b]) => ({ id, ...b }))].filter(r => r.station === "bench" && !r.hidden).map(r => r.name.replace(/ \(.*\)/, "").toLowerCase()).join(", ") },
    { does: "Ctrl+click in a slot", slot: true, file: "src/player/combine.js",      // on an inventory or container slot (useHandOn)
      rows: data => [
        ...data.item.flatMap(d => Object.entries(d.accepts?.combine || {}).map(([tool, rule]) => ({ hand: tool, targets: [d.id], result: rule.gives,
          does: (rule.doc || `uses ${rule.take || 1}`) + (rule.learns ? " (the first time, you learn how)" : "") }))),
        ...data.item.filter(t => t.tool?.verbs?.includes("cut")).map(t => ({ hand: t.id, does: "kills a live animal",
          targets: data.fauna.filter(d => (d.tags?.set ?? d.tags ?? []).includes("catchable") || d.grab).map(d => d.id), result: "its meat (with hide and bones)" })),
      ] },
  ],
};
