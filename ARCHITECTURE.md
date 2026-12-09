# Architecture — hexaworld

How the code is organized and how to change it. For the game rules, see [BEHAVIOR.md](BEHAVIOR.md).

## Constraints

- **Static page, opened by double-click** (`file://`), no server, no build step, no backend.
- Browsers block ES modules on `file://`, so the code is made of **classic `<script src>` files** that share one global scope. A `const`, `let` or `function` declared at the top of one file is visible in every file loaded after it.
- **Everything is in English**: identifiers, comments, data ids, DOM ids, CSS classes and UI text.

## Folders

```
index.html            page markup + the ordered list of engine scripts
css/game.css          all the styles
img/                  the app icon (icon.svg, and icon-180.png for browsers and phones that want a bitmap)
src/
  core/               hex math (hex.js), $() (dom.js), seeded randomness (random.js), graph search (graph.js)
  registry/           the content registry: define*(), lookup tables, validation; requirement expressions (requires.js)
  world/              world state and wrapping topology (world.js), terrain, generator, vegetation placement,
                      outcrops, objects per cell (cells.js), time and seasons (time.js)
  sim/                simulation: plants (flora.js), food, animal helpers (species.js), spawning, herbivore
                      trips (herbivores.js), needs, generic movement (fauna.js), predators, struggles (struggle.js: predators holding a prey, attacks on the character, health), births and deaths
                      (population.js), moulted feathers under roosts (moult.js), wolf packs (wolves.js), dogs (dogs.js), simulate(days), wildfire (wildfire.js: fire set with the torch, spreading over plants)
  player/             inventory, gathering, crafting and fire, tools, click actions, jobs, capture, building, using the hand
                      on the inventory (combine.js), knowledge moments: pointers and the night outdoors (knowledge.js),
                      the character's body: food, water, mind and health (body.js), food rotting (spoilage.js), the tool belt (belt.js), drying racks (drying.js), the lasso (lasso.js), pens and the trough (pen.js), taming (taming.js), what tame animals give (products.js), the garden: plots, watering, the woven fence (garden.js), the kitchen (kitchen.js),
                      character movement
  render/             camera, scene (ground + depth-sorted elements), drawing primitives, animal and item icons, night, clouds (zoom < 30), character drawing
  ui/                 pause window with the saved maps (pause.js), inventory UI (with the basket's slots), containers (house/chest rows above the inventory), workshop, badges (B), minimap, clock, population chart, notices, loading screen, keeping the computer awake (wakeLock.js), performance panel (perf.js), input
  loop.js             the frame loop
  main.js             boot
content/
  registry.js         THE list of content files (add or remove a line here)
  fauna/              one file per species (+ _smallMammal.js, a shared base)
  flora/              one file per plant
  items/              things on the ground and inventory resources/tools
  world/              world features: nest, burrow, outcrops
  structures/         campfire, bonfire, trap, cage, chest, fence, gate, hut, house, workbench
  knowledge/          experiences, knowledge learned by doing something (cracking a coconut, a night outdoors)
tools/                verification scripts (see "Verifying a refactor")
  elements/           generator of hexaworld.html (see "The element map")
hexaworld.html        the element map: how every element depends on and interacts with the others (generated)
```

## Load order and boot

1. `index.html` loads the engine scripts in the order of the original single file. Keep that order unless you check
   load-time dependencies: a few files run code while loading (for example `const canvas = $("view")`, or adding
   event listeners whose order matters).
2. `content/registry.js` runs next. It writes one `<script>` tag per content file with `document.write`, so the
   content files run in list order **before** `main.js`. This works on `file://`.
3. `main.js` calls `finalizeRegistry()`, which fills the engine's lookup tables from the definitions, and then
   generates the first world and starts `loop()`, inside `withLoading()` (src/ui/loading.js), so the loading screen is
   painted first; after the first frame it hides the screen and drops the workshop ladder. The loading hexagon animates
   only `transform` and `opacity`, which browsers run off the main thread, so it keeps turning during `generate()`.
   If there is a saved game (src/world/save.js) it is loaded instead of generating a world ("Loading the saved game…").
   The promise `booted` resolves when all that is done: dev tools that build their own world (tools/fingerprint.js,
   tools/gallery.js) `await booted` first, or the game's first world could replace theirs. Regenerating a world goes through `withLoading(text, fn)`, which
   shows the screen and lets the browser paint it before the synchronous `generate()` runs.

Content files only *declare* things. Engine code reads definitions at run time, never while loading, so content
can use any engine helper (`landZone`, `sizeOf`, `ctx`, `project`, …) inside its functions.

## Main loop

`loop()` (src/loop.js) runs every frame:

- **Every frame:** advance the clock, regrow plants, move animals, move the character, draw.
  - Animals run in game time and are split into sub-steps of at most 1.5 game seconds.
  - The character always runs in real time.
  - **Level of detail:** in live play (`updateAnimals(dt, true)` from `loop()`), animals farther than about two screen widths from the camera and more than 25 reference cells from the character are updated every `FAR_EVERY` (4) frames, each on its own frame, with the game time they missed (`a.lag`). `simulate()` does not use it, so fingerprints are not affected by it.
- **Every 0.5 s:** the slower systems: trees and bushes (`updateTrees`), the life cycle (`lifeCycle`), fires, fellings, captives and wear (`updateWear`).
- **Performance panel** (src/ui/perf.js, Options → Test → FPS): `loop()` times the animals (`timed("sim", …)`), the slow systems and the drawing into `perf`; `stepAnimals` counts the animals it really updates (`perf.stepped`) and `draw()` the things it draws (`drawStats.items`). `updateFps()` writes the panel every 0.5 s (counting the world's objects then). Timing only reads the clock, so fingerprints are not affected.
- **`simulate(days)`** (src/sim/simulate.js) does the same without drawing. It is used from the console and by the verification tools. `skipToNextDay()` (the **Next day** button) uses it with fires, fellings, captives and wear included.

State lives in a few global objects:

| Object | What it holds |
|---|---|
| `world` | Cells, terrain, objects per cell, animals, statistics. |
| `clock` | Time of day, day number, speed. |
| `player` | The character's position, route, task and job. |
| `cam` | Camera target, turn, tilt and zoom. |
| `view` | src/ui/input.js: `follow` (the camera follows the character; dragging or panning stops it, C resumes). |
| `inventory`, `hand` | The inventory slots (10, `SLOTS`, plus the basket's or backpack's while it lasts: `inventory.length` grows) and the hand slot. |

Cells are indexed by an integer `i`. Every coordinate is valid, because `canon()` folds it into the original hexagon (the world wraps around).

### Grid scale: world units and reference cells

- **World units are fixed.** Positions (`a.x`, `a.y`), drawings, species speeds (`speed * SQ3`), sight and flee distances, fire light… are in world units, where `SQ3` is the spacing of a **reference cell** (the cell size the game was designed with).
- **The grid is `CELL_SCALE` (2.5) times finer** (`src/core/hex.js`): a cell has radius `CELL_R` world units and holds **one element** (`MAX_PER_CELL = 1`). `toPixel`/`toHex`/`CORNERS` already include the scale.
- Anything **counted in cells** must be converted:

| Helper | Use |
|---|---|
| `cellsFor(n)` | n reference cells → grid steps (e.g. comparing with `wrapDistance`, which returns grid steps). |
| `distances(cond)` | BFS distance in **reference cells** (rounded up), so thresholds like `toWater === 1` keep meaning "right next to it". `stepDistances(cond)` gives raw grid steps. |
| `findRoute(from, target, zone, maxSteps)`, `flowersNear(i, r)` | Their limits are in reference cells; they scale internally. |
| `smoothNoise(layer, passes)` | Passes are in reference cells: it runs `CELL_AREA` times more, so blobs keep their size. |
| `CELL_AREA` | Divide per-cell probabilities and "one per N cells" spawn counts by it, so densities per area stay the same. |
| `addAround(i, type)` | Puts an element in cell i or in a free cell around it (fruit falling beside a tree, plants around a carcass). |
| `cellsAround(i, r)` | The cells within r grid steps (outcrops take an irregular, roundish part of `cellsAround(anchor, 3)`). |

- `isGrove(i)`: at least 2 standing shelter trees in the cell and its 6 neighbors. `world.lakeShore` is the land strip 1-2 steps from a lake; `world.lakeEdge` the cells touching it (where animals drink).

## Drawing

`draw()` (src/render/scene.js) paints the ground hexagons, then three layers:
- **flat** (things on or under the water);
- **low** (things lying on the ground);
- **standing** (trees, animals, character, buildings), sorted back to front by screen height.

Each element calls `DRAW[type](it)`. `it` carries `x, y` (ground), `p` (projected point), `o` (the cell object) or `a` (the animal), and `fog`.

**Ground:** the cell loop only collects the visible cells; `drawGround()` fills them from the lowest terrain to the highest (`groundLevel`: deep, medium, shallow, sand, grass, rocky). Each cell rounds its corners where terrains meet: the only highest cell at a corner cuts it with a curve, and the middle one draws a lobe into the corner of the only highest or only lowest neighbor, so borders run through the edge midpoints in soft arcs without seams.

Standing trees are drawn with a skew toward the wind (`windBend(it)` × their `tree.sway`); `frameWind` is updated once per frame.

**Picking:** `draw()` remembers the screen box of every standing element (`rememberPickables`). `pickAt(sx, sy)` returns the frontmost element under the pointer (a tree, an animal, a build) or, if none, the ground point. Clicks and the hover highlight use it.

**Placement preview:** `placementPreview()` returns the cells the next click would build on (house, fence posts, fires, a trap/cage/sapling in the hand) and whether they fit; `drawPlacementPreview()` marks them green or red.

**Drawings must turn with the camera.** Build them from points in the world rather than from screen offsets, using the helpers in `src/render/primitives.js`:

| Helper | What it does |
|---|---|
| `projectUp(x, y, z)` | Projects a ground point raised `z` height units (the same scale as `sizes(it)[1]`). |
| `bodyPoint(x, y, d, u, v, z)` | A point of something facing direction `d`: `u` forward, `v` to its left, `z` up. |
| `bodyEllipsoid(x, y, d, u, v, z, L, W, H)` + `ctx.fill()` | A body part as an ellipsoid; its outline foreshortens correctly. |
| `ellipsoidPath(C, axes)` | The same, from any three screen axis vectors (tilted parts). |
| `groundEllipse(x, y, rx, ry, ang)` | An ellipse lying on the ground (shadows, leaves, fish). |
| `sideSeen(d, nu, nw)` | Whether a side with that outward normal faces the camera (to skip hidden walls). |
| `stickBox(...)` | A box of sticks (trap, cage): its back sides, then what is inside, then the sides facing the camera. |
| `small(it, …)`, `bird(it, …)` | Templates for small four-legged animals and birds, built along `a.dir`. |

Draw order for a body that faces away from the camera: head first, then body, then tail. Fallen trees are drawn with an affine transform (`scene.js`), so they lie toward a fixed direction in the world.

`tools/gallery.sh <out-prefix> [rot …]` renders a frozen test scene at several camera turns:

| Option | Scene |
|---|---|
| (default) | Coatis and foxes facing 8 directions, fallen pines and a house. |
| `GALLERY_SET=2` | Deer, jaguars, herons, eagles, a parrot, a cage and a trap. |
| `GALLERY_FOCUS=cage` | A close-up of the named object. |

Use it to check a drawing from every side.

## The content registry

Every species, plant, item, world feature and structure is **one file** that calls one of:

`defineFauna(def)` · `defineFlora(def)` · `defineItem(def)` · `defineFeature(def)` · `defineStructure(def)` · `defineKnowledge(def)` · `defineSpawner(step)`

`finalizeRegistry()` (src/registry/registry.js) builds the engine's tables from the definitions:

| Table | Built from |
|---|---|
| `SPECIES` | Every fauna definition, in registration order. The simulation iterates it, so order matters. |
| `DRAW` | Each definition's `draw(it)`. |
| `ICONS`, `RESOURCE_NAME` | `icon` and `name`, `live`, `sapling`. |
| `SINGULAR`, `MEAT`, `CAPTIVE_DIET` | `name.one`, `meat`, `live.diet`. |
| Tag sets: `HUNTABLE`, `STUNNABLE`, `LIVE`, `BIG`, `FLAT`, `FISH`, `AQUATIC`, `BIRD` | `tags`. |
| `LOW`, `HOUSE_REMOVABLE`, `GATHER_DURATION` | `layer: "low"`, `movedByHouse`, `harvest.time`. |
| `TREES`, `TREE_LIFE`, `FRUIT_OF`, `FRUIT_ON_FALL` | `tree`. |
| `PLANTABLE` | `plantable`. |
| `FUEL` | `fuel` and `sapling.fuel` (days of fire one unit adds). |
| `POPULATION_SERIES` | Every fauna definition, plus objects with `chart`. |
| `RECIPES`, `BUILDS` | `recipe` and `build`; each gets `need`, its `requires` parsed into a tree (`parseRequires`, src/registry/requires.js). |
| `KNOWLEDGE` | `defineKnowledge`: experiences, `{ id, name, icon, todo, hint, reachedBy }`. |

`validateRegistry()` warns in the console about references to content that is not registered (a prey, a food, a fruit, a leaf), for example after removing a species.

### Fauna fields

| Field | Meaning |
|---|---|
| `id`, `name: { one, many }` | Id used everywhere; display names. |
| `tags` | `huntable` (axe/spear), `stunnable` (stones), `catchable` (taken alive), `smallMammal` (spawned together, see `_smallMammal.js`), `smallPrey` (counted to size fox/eagle populations), `bigPrey` (leaves a carcass when hunted), `fish`, `underwater`, `drawnInWater`, `pollinator`, `bird` (a land predator with `hunt.groundBirds` catches it when it stands on the ground). |
| `zone(i)`, `animalZone(i, a)` | Cells it can be in; `animalZone` overrides per individual (turtles go deeper as they grow). |
| `step`, `speed`, `walk`, `wait: [min, max]`, `flies` | Movement: reference cells per hop, reference cells per second (fleeing and hunting are relative to `speed`), calm walking pace (wandering, trips to eat and drink, strolls; defaults to `speed`), seconds between hops, flying. |
| `life: { min, max }`, `grows: { min, days }` | Lifespan in days; size at birth and age when fully grown. Write them in years (`7 * YEAR_DAYS`), so they follow the calendar (`SEASON_DAYS` in src/world/time.js; the element map's extractor reads it too). |
| `breed: { seasons, pct, litter, food, cap, nest, spawning, maturity }` | Breeding: seasons (0-3), share of pairs per round, litter size, only when well fed, carrying capacity × initial population (counting the young about to be born), lays a nest (turtle), spawns in shallow water (fish), age able to breed for species that do not grow (default `MATURITY_DAYS`, half a year). `rain`: also a breeding round of that weight with every rain (frogs). `capFills`: the young of a round only fill what is left up to the cap (without it, a round that starts under the cap may overshoot it; fish). Breeding comes in rounds of `BREED_ROUND_DAYS` (5) through each of its seasons (`breedRound`, src/sim/population.js); a pair already expecting does not breed again in the next round. |
| `alert`, `fleeing`, `defense` | Distance at which it notices a hunting predator; distance at which it flees from the character; catch-probability factor (armadillo 0.5). |
| `takesOff` | Birds: reference cells at which one standing on the ground (`onGround`) and awake (inside its `hunt.active` hours) flies off from the character (`takeOff` in `src/sim/fauna.js`, before its own update): it circles at a spot away from it until the character leaves; a bird without `flies` (heron) lands there and makes it its home. |
| `needs: { thirst, hunger, dies, diet, hungryDiet, hidden, house, fleeing, winterRest, browses }` | Animals that eat and drink in the game: days until thirsty/hungry, days to starve, what they eat (ids of plants and items with `food`), what they eat when very hungry, hides in forests, lives in a burrow, distance at which the character makes them wary (`reactToPlayer`, src/sim/herbivores.js: they run only within half of it; otherwise trips are re-planned around the character with `avoidingPlayer`, which every `planTrip` route uses). After fleeing from a predator (`fleeFrom`, `fleeToOtherForest`) the animal keeps `a.fear` (where, until when): `avoidingFear` takes that spot out of its routes, it stays in its shelter while afraid unless thirst or hunger reach `PRESSING`, and a desperate animal only flees from a predator that is chasing something (`threatNearby`). A diet `Set` with `takesBait: true` is attracted by trap bait. `winterRest`: winter lethargy, the share of the usual pace at which it gets hungry and starves in winter (small mammals, rabbits 0.3).; `winterRest`: lethargic in winter (hunger and starving at that share of the usual pace; hidden ones resting in their den are safe from every predator then, see `visibleTo`); `browses`: in winter it also eats the twigs of plants with `browse` that have no fruit left. |
| `hunt: { preys, cycle, dies, active, mode, view, attack, huntSpeed, success, restTime, chaseTime, radius, sates, stealth, reach, onlyWeak, onlyShore, attackRadius, hungryBig, threatensPlayer, struggle, findsHidden, fishInShallowOnly, fallbackFood, wades, groundBirds }` | Predators. `mode`: `chase` \| `ambusher` \| `scavenger`. `active`: `day` \| `night` \| `always`. `threatensPlayer`: `stalk` (jaguar) \| `shore` (caiman). `struggle: { bite, preyBite, every, reach, kills }` (jaguar, caiman): it grabs a prey and bites it every `every` game seconds until it dies or tears free, and once it bites the character it keeps attacking it (src/sim/struggle.js; health: `hpOf(a)`, `playerHealth()`). `huntsFrom`: hunger at which it starts hunting (default 1). `soar`: radius of its circles over home (birds). `perch`: altitude when resting at home at night (0: on the ground). `view` is also the vulture's search radius. `wades: n` (jaguar, fox): it goes into shallow water up to n reference cells from the shore, only while chasing a fish of its `preys` or to come back out (`zoneOf`, `wadable` in src/sim/species.js). `groundBirds`: it also hunts any `bird` standing on the ground, altitude ≤ 0.1 (`huntsIt`).; `threatensPlayer: "water"` with `bitesPlayer: { bite, reach, kills }` (shark): it sees the character in the water within `view` and swims at it; on its cell or a next one it bites, by day too (`threatenPlayer`, crafting.js; `playerBite`, struggle.js), without the prey struggle. |
| `nearPlayer: { retreat, watch, pace, says }` | Predators that are not hunting: closer than `retreat` reference cells they trot off (`pace` × speed); closer than `watch`, when not hungry, they stand still facing the character (`says`: notice lines). Fox and jaguar. |
| `provoke: { radius, times, charge, reach, warn, attacks, kills }` | Predators: each time the character walks toward it and gets within `radius` reference cells counts as an approach (again only after leaving 1.3 × radius or after it slinks off, and at least `APPROACH_GAP` seconds apart); `reach`: biting distance while charging (caiman, from the edge of its terrain); the one before the last of the same day warns, the last makes it charge at `charge` × speed for 10 s, by day too, killing the character on contact (`provoked()`, crafting.js). Jaguar, caiman. |
| `asTarget: { hit, axeOnLand }` | How the character hunts it: factor on the spear and axe hit chance (fish use it too); the axe only on land. A miss also calls `annoy()` if it has `provoke` (caiman). |
| `chasesOff: { ids, radius }` | Predators: a rival of those species within `radius` gets a short charge and runs away (`a.evade`). Jaguar → fox. |
| `hide`, `bones`, `feathers` | Hides, bones and feathers (birds) given (with the meat) when it is cut with the knife: each is the `animalPart.field` of an item. |
| `meat`, `live: { icon, name, diet, needs }`, `grab: { meat(a) }` | Meat when cut (default 1); live captive (icon, inventory name, diet in a cage, and `needs` as a captive for species without `needs`); caught by hand (frog, turtle): alive, or `grab.meat(a)` meat with the knife in the hand. |
| `bigCarcass`, `leavesCarcass` | Its carcass grows more plants; a predator that leaves a carcass (others vanish). |
| `followsMother`, `restsByDay`, `migrates` | Deer behaviors: young follow an adult, daytime rests, leaving crowded areas. |
| `nightRest: "water" \| "lake" \| "beach"`, `swimSpeed` | Where it stays still at night; speed factor in water. |
| `immigrates: false` | Not brought back by immigration (at the start of every season but winter). |
| `immigration: { minimum, winter }` | Immigration brings it back up to `minimum` × its start (default `IMMIGRATION_MINIMUM`, 0.15); `winter`: in winter too (fish, schools: from the open sea). |
| `spawn: { phase, normalOnly, run(ctx) }` (or a list) | How it is placed in a new world (see below). |
| `draw(it)` | How it is drawn. `it.a` is the animal; `it.p` its projected point; use helpers from `src/render/primitives.js` (`small`, `bird`, `fishSilhouette`, `groundEllipse`, `shadow`, …). |

**Hooks:** functions the engine calls if a definition has them.

| Hook | When it is called |
|---|---|
| `update(a, dt)` | Replaces the generic movement for that species (parrot, beehive). |
| `onBorn(child, mother)` | After a birth, and with `mother = null` for an immigrant. |
| `onSeasonStart(seasonIdx, nowDay)` | At the start of each season (beehives split or die). |
| `homeLost(a)` | Checked by the life cycle; returning true means the animal dies because its home is gone (the beehive's tree fell). |

### Plants, items, features and structures

| Field | Meaning |
|---|---|
| `name`, `groundName`, `icon` | Display name (for items, the inventory name), name when lying on the ground, inventory icon. |
| `layer: "low" \| "flat"` | Drawn flat on the ground without depth sorting / flat on the water under everything. |
| `chart` | Label in the population chart. |
| `remark` | Lines the character says when the thing is clicked, with anything in the hand (the gravestone, content/world/gravestone.js; the `remark` verb in src/player/verbs.js). |
| `tree: { life, fruit, fallFruit, fallCount, shelter, sows, sway, knock, crop }` | Trees: lifespan, fruit dropped in summer, fruit left when it dies (and how many), what chopping gives besides wood, counts for groves, autumn sowing chance, how much it bends with the wind. `knock: { max, chance }`: stones thrown at it knock its ripe fruit down, up to `max` a year (`knockFruit`, src/player/tools.js); `crop(o, T)`: the flowers and fruit (`{ flowers, fruits: [{ k, ripe }] }`) it shows now (or at moment `T` of the year, in seasons), each at its own moment, used by its drawing, by `knock` (only ripe fruit falls) and by `dropWinterFruit` (src/sim/flora.js: the fruit it loses in winter lands on the ground) (fruitTree.js). |
| `harvest: { gives, time, amount(o), ready(o), remove, take(o), stack(o) }` | What gathering it gives: item id, seconds, how many, whether it is ready, and whether the object is removed or changed (`take`). `stack(o)` instead gives back a whole inventory stack (the `pile` left by a fallen house). |
| `food: { whole \| from: "fruit" \| units, preference, overgrazing }` | How animals eat it: whole (fruit), fruit by fruit (bush) or by units (grass 5, flowers 1); lower `preference` is eaten first; overgrazing kills it. |
| `berries: { perSeason, withoutBees }` | Bush berries: `perSeason` (or `withoutBees` without bees nearby) ripen one by one over the first days of spring and again of summer, and drop off one by one through autumn (`updateBerries`, src/sim/flora.js; `o.fruit` is what it holds now). |
| `browse: { rest }` | In winter, with no fruit left, browsers (`needs.browses`) eat its twigs: one bite, then it rests `rest` days (`browsable`, src/sim/food.js). |
| `restsInWinter` | Plants that do not grow in winter (grass, flowers): `regrowLater(o, day)` (src/sim/flora.js) moves a growth that would fall in winter to the first days of spring. Every regrowth goes through `regrowLater`. |
| `driesInWinter`, `spreads`, `springSeeds` | Winter death chance; spring spreading chance; spring sprouting chance in empty meadows. |
| `plantable`, `sapling: { icon, name, ground }`, `movedByHouse`, `leaf`, `sprouts: { plant, ground, chance }`, `outcrop` | Dug up with the shovel; sapling item; pushed aside by a house; drawn on top of another plant's leaf; what a rotting fruit may sprout into (and what it is sown as from the hand); an outcrop kind. |
| `harvest.knife: { more, faster }` | With the knife in the hand: the harvest gives `more` × the amount in `faster` × the time (tall grass). |
| `strip: { gives, amount, adultAmount, time, rest }` | With the knife: a click cuts `amount` of `gives` from the plant without removing it (`adultAmount` from an adult tree; `stripNow`, tools.js), again after `rest` days (pine, fruit tree, bush). |
| `accepts.combine: { <hand item>: { take, gives, amount, time } }` | Items: Ctrl+click on a stack of it (in the inventory or an open container; the result stays in that container) with that item in the hand turns `take` of it into `amount` of `gives`, with the notice `say` (pine cones + torch → resin; coconut + a tool → open coconut; `useHandOn`, combine.js); `also: { <item>: n or [min, max] }` gives more besides (threshing: straw). On a drying rack, what does not dry goes to the inventory (`giveTo`). The knife on any live animal is a rule of the engine. |
| (captives) | `captiveHealth(ind)` (capture.js): food/water left of a live animal and which runs out first; `healthBar(r)` for inventory slots and `worldBar()` (primitives.js) over traps and cages. |
| `hoverable: true` | Structures: lit up (drawn brighter, with a golden outline on its cell) when the mouse is over it, and the pointer becomes a hand (chest, cage, trap; the house and the hut always are). |
| `fuel` | Days of fire one unit adds when thrown on a campfire or bonfire (anything of plant origin; saplings use `sapling.fuel`). |
| `rot` | Fallen fruit: days on the ground before it rots (and may sprout); default 5 (`ROT_DAYS`), coconut 10. |
| `tree.startFruit: [min, max]`, `tree.minimum` | A new normal world starts with that many of its fruit under each adult (`startFruit`, placement.js); and has at least `minimum` adults per land cell, planted evenly along the cells its first placement rule accepts (`forcePalms`). Palm: 1-2 coconuts, 0.00136. |
| `pointers: [{ on, lines, leadsTo, carrying, when }]` | Items, structures and flora: the character's clues about what to learn next (src/player/knowledge.js). `on: "get"` when it gets that item (`obtained()` from `store`, `toHand`, a carried container; with `carrying`, only while it also carries that), `"carry"` when it starts carrying all of `carrying` (an expression), `"dusk"` at dusk outdoors without light (once a dusk), `"near"` when one lies within `reach` reference cells of the character (`watchKnowledge`; with `when(o)`, only one for which it is true: tall grass gone to seed). `wait`: its own seconds between two times; `once: true`: each line is said once, in order, and then it is done. `leadsTo`: an expression (default the definition itself; `""` none): said each time its moment comes, at most every `POINTER_WAIT` (10) real seconds, until it is known. |
| `self: { uses, food, heal, sick, cooked, say, water, quench, empty, refuse }` | Items (and flora, flowers): what **Enter** does with it in the hand, on the character itself (`useOnSelf`, combine.js; `eat`, body.js): spend `uses`, give `food`, `heal` health, a `sick` chance of a stomach ache (raw meat), `cooked` lifts the mind; or drink `water` from it (the jar, the canteen: `quench` water for the character; `empty` when there is none); or `refuse` (a whole coconut). Medicines will use it too. |
| `spoils` | Food: days until it is rotten (src/player/spoilage.js). |
| `ingredient` | Items (and flowers): its kind in the kitchen: meat, vegetable, fruit, coconut, grain, flour, flowers (src/player/kitchen.js). |
| `dish: { needs, allows, priority, fallback, doc }` | Items (content/dishes/): a dish of the kitchen; `needs` kinds (`"a\|b"` either, `"kind*2"` two different things of it), `allows` others, the first by priority wins; `fallback` when none matches. |
| `self.cures`, `self.quench` (food) | The infusion: cures the stomach ache; a drink besides its food. |
| `moults: true` | Birds: drop a feather now and then where they roost (src/sim/moult.js, `updateMoult()` in the slow systems and both `simulate` modes, so the fingerprints include it): under `a.house` when it is a tree, otherwise where it stands on the ground; at most `MOULT.cap` lying near. |
| `birdBait: true` | Items: a trap baited with it draws crows (content/fauna/crow.js, `crowFood`); with `baitPriority` it is also a bait for small mammals. |
| `storage: { trough: true }`, `penDiet` | A structure that opens like a chest and makes a pen when a closed fence surrounds it (src/player/pen.js: `penOf` flood-fills from its cell, cached `PEN.every` ms, not saved; `penAt(i)`). A penned animal has `a.pen` = the trough: `zoneOf` adds `penZone` (open pens and, for `throughFences` species, pens with a plain post do not hold); `updateWithNeeds` runs its needs at `CAGE_NEEDS`, and `planTrip` falls back to the goal types `trough` / `troughDrink` (eat one unit of `captiveDiet`, which `penDiet` fills for wild species, or one jar water). `storageRefusal(o, r)` is what a rack or a trough does not take. |
| `tames: { becomes, cage, byHand }`, `fitsCage` | A tamed animal that turns into another species (`becameTame`: the wolf becomes the dog, in the world or in a cage slot); `cage`: tameness a day well kept in a cage; `byHand`: tied to a post, only days fed by hand count. `fitsCage`: led on the lasso, a click on a cage puts it there (`intoCage`, src/sim/dogs.js). Dogs (src/sim/dogs.js): own `update` (`updateDog`: guard spot, scaring small raiders, `barkAtPredators`, `chase` from `missedThrow` → `dogChase`), `dogScares` (crows' `scaredAt`), `updateDogs()` (slow systems: 4 days without food → a wolf leaving). |
| `toughness`, `lassoWounded` | Fauna (the wolf): hits to kill it, the first ones wound (`woundOrKill`, called by `shoot` and `throwAxe`: `a.wounded`, `a.downUntil`, `a.woundDay`); the lasso holds it only wounded. Wolves (src/sim/wolves.js) have their own `update` (`updateWolf`: goals pen/cage/prey, `wolfAttack` on the character, `wolfGo` along `findRoute` around fences, water and fire, `breakPost`, `trampleCrops`); `updateWolves()` (slow systems and both `simulate` modes, so the fingerprints include them from the second year) brings a pack at a full-moon dusk and sends them off at dawn. |
| `manure` (days) | Fauna: in a pen it drops manure about once every that many days (src/player/products.js, `dropManure` from `updatePens`); products.js also has pen breeding (`penBreed` from `breedRound`, `bornInPen` from `giveBirth`), fertilized plots (`plots` entries' `fertileUntil`, read by `updateCrops`) and turtle eggs (`takeEgg`; `nestFenced` keeps foxes off nests inside a closed fence: `fillPen` with a post on its border). |
| `tames: { icon }` | Fauna: it can be tamed (src/player/taming.js): `updateTaming()` (slow systems, `simulate`) counts the days of penned or tame animals into `a.tameness`; `tameCaged` does it for cage individuals (`individualOf` / `freeIndividual` carry it); `a.tame`, `a.following` (moved by `followLeader`). Its badge is its own id, in the group "Tamed animals" (src/ui/badges.js). |
| `tags: ["lassoable"]` | Fauna: the lasso catches it (src/player/lasso.js). A caught animal is `led` (player.led points to it; `followLeader` moves it in `stepAnimals` instead of its own behavior) or tied: `a.tether = { i, r }` makes `zoneOf` keep it within r cells of the post, and it does not react to the character; `updateLead()` (slow systems, `simulate`) lets the rope go (the character dead, a day led, the post gone). |
| `ammo: { rank, reach, hit }` | Items: arrows. A tool with `tool.ammo` (the bow) spends one per shot, the highest rank carried, and shoots with its reach and hit (src/player/capture.js, `ammoFor`, `shotOf`). |
| `recipe.alt: { cost, gives }` | Another way to make a recipe's item (the tanned hide from a dried hide gives 2): `hasMaterials` accepts either, `payMaterials` uses the alt first when it can be paid and returns what it paid with, and `craftNow` stores its `gives`. |
| `dries: { into, days }` | Items: on a drying rack it becomes `into` after `days` of drying (src/player/drying.js; grain heads, meat). |
| `teaches` | Items: getting one the first time is that experience (`obtained()`, knowledge.js; grain heads → `cutGrain`). |
| `storage: { slots, cap, dries, kitchen, say }` | Structures that open like a chest (`accepts.openChest`, placement `"chest"`): their slots and per-slot limit (default 10 of 50), `dries: true` for a drying rack (it takes only items with `dries`, `refusesRack`), and the line said when it is built. |
| `harvest.knife.also: { gives, amount: [min, max], when(o) }` | Flora: cut with the knife, it also gives that (tall grass gone to seed: grain heads). `harvest.also` (same shape; `amount` may be a function of the object): given with any hand (a crop's seeds). |
| `crop: { gives, amount, grows, seasons, weight, found }` | Flora: a crop plant (src/sim/crops.js): what a ripe one gives and how many, days of growth, the seasons it grows in, its weight when a seed picks a crop, the lines said when it is first recognized (and its badge). |
| `sprouts.crop: true` | Items (seeds): lying on the ground, it sprouts into a random crop (`newCrop`); sown from the hand, a crop sown on free grassland. |
| `disperses.seeds` | Fauna (parrot): share of the drops that are seeds instead of `disperses.fruit`. |
| `food.crop`, `crop.bites` | Flora (crop plants): eaten by the species whose diet names it (`eatAt` → `cropBitten`, crops.js): a sprout at once, a grown one after `bites` (default 1). |
| `throughFences` | Fauna: slips through a plain fence (rabbits, small mammals: their zone is `smallLandZone`, species.js). |
| `raids` | Fauna: the experience it teaches when it eats a crop in a garden plot (`cropBitten`; rabbits and small mammals `gardenRaided`, crows `crowsRaid`). |
| `scares: { birds }` | Structures: crows do not land within that many reference cells (the scarecrow; listed in `world.scarers` by `addObject`; content/fauna/crow.js). A build with placement `"chest"` and no `accepts.openChest` is just placed (no slots). |
| `build.upgrade: { requires, cost, label, text, icon }` | Builds: once `requires` is known, the build takes that cost, label, text and icon (`applyUpgrades`, garden.js, from `renderWorkshop`): the woven fence. |
| `tilled` (terrain) | The garden plot's ground (`soil`): seeds sprout on it as `"plot"` crops; not `fertile`, so grass does not spread onto it. |
| `tool.belt` / `recipe.belt` | Items: `tool.belt: true` lets it hang from the tool belt; a recipe with `belt: n` makes a belt of `n` slots (src/player/belt.js). |
| `fromRot` | Flora: chance that it grows where rotten food on fertile ground decays (src/player/spoilage.js). |
| `cooks`, `noFire`, `plant` | Food: what a click on a lit fire with it in the hand roasts it into (fruit → roasted fruit, meat → roasted meat; `cookOnFire`, crafting.js); the line said instead when it cannot be cooked (coconut, berries); of plant origin: a wildfire burns it lying on the ground although it is not `fuel`. |
| `accepts.combine.*.learns`, `.quench` | The knowledge a combine rule teaches (the coconut: `crackedCoconut`); water it gives the character (the coconut's: 20). |

### Spawning

`placeAnimals()` (src/sim/spawnFauna.js) runs every spawn step sorted by `phase`. The phases keep the original order, so a seed always generates the same world.

A step's `run(ctx)` gets these helpers and land facts:

| Helper | What it does |
|---|---|
| `ctx.of(cond)` | Cells that meet `cond`. |
| `ctx.add(type, i, jitter)` | Animal with a random age. |
| `ctx.adult(a)` | Makes the animal an adult. |
| `ctx.pick(list)` | A random element. |
| `ctx.count(type)`, `ctx.countTag(tag)` | How many animals of that species or tag exist. |
| `ctx.sow(type, every, cond)` | Spreads `cells / every` animals over the cells that meet `cond`. |
| `ctx.grass`, `ctx.inForest()` | Grassland and groves that reach a lake. |
| `ctx.withLake`, `ctx.compD` | The connected land areas, and which of them reach a lake. |
| `ctx.testMap` | Whether this is the test map. |

`normalOnly: true` skips the step on the test map.

## How to add a species

1. Create `content/fauna/<id>.js` with `defineFauna({ id, name, zone, step, speed, wait, life, breed, …, spawn, draw })`.
   - Copy the closest existing species as a starting point:

     | Kind of species | Start from |
     |---|---|
     | Grazer | `deer.js` |
     | Hidden forest mammal | `coati.js` |
     | Predator | `fox.js` |
     | Sea animal | `fish.js` |
     | Bird | `parrot.js` or `eagle.js` |
   - Pick a spawn `phase` that does not clash with others. The order only matters for reproducing old worlds.
2. Add `"fauna/<id>.js"` to `CONTENT` in `content/registry.js`. Its position is the order in which the simulation visits it.
3. If predators should hunt it, add its id to their `hunt.preys`.
   - If it should eat plants, give it `needs.diet`.
   - Only plants and items with a `food` trait can be eaten.
4. Add it to BEHAVIOR.md.

Plants follow the same pattern with `defineFlora` in `content/flora/`. `generate()` always leaves a lake: if the terrain has none, it digs one at the land cell farthest from the water (spawning land animals needs a lake). Where plants appear in a new world is decided by
the vegetation rules in `src/world/placement.js`: add a rule there for a new plant to appear on its own.

## How to remove something

Delete (or comment out) its line in `content/registry.js`. The engine skips unregistered types: `addObject()` and `createAnimal()` return `null`, and missing drawings are not drawn. `validateRegistry()` lists in the console the references to it that are now dangling, such as preys and diets. Clean those up if you want silence.

## What still names content in the engine

These are deliberate. They are core game mechanics, not species.

- **Core resources of the player's crafting and tools.** Actions use `branches`, `stones`, `grass`, `berries`, `fruit`, `coconut`, `pineCone`, `hide`, `bones`, `feathers` and the crafts (`rope`, `sharpStone`, `sharpBone`, `tannedHide`, `resin`) by id (recipes, bait, stoking the bonfire, throwing stones).
- **Stations, by traits:** a structure declares `station: { traits, reach, name, workTools, lit, hiddenAway }` (campfire and bonfire: `fire`, lit; workbench: `bench`, the knife and the hammer, hidden away); a recipe or build asks for a trait (`station: "fire"`, `station: "bench"`) and **any station sharing it serves**. Built stations are listed in `world.stations` (`addObject`); `stationNear(trait)` finds one within its `reach` reference cells of any of its cells (a `lit` one only while it burns), `atStation(r)`, `workToolsOf(r)` / `missingWorkTools(r)` (carried; each job wears them: `craftNow`, `payBuild`), `stationName(trait)` for the lines. `hiddenAway`: its recipes and builds leave the menu away from it (`awayFromStation`). **Light:** a station job needs `stationLit()` (by day, or `characterLit()`, or the torch in the hand), checked by `canMake`/`canBuild` and every frame of the job (`updateWork`: `SAY.darkStop`).
- **The character's body** (src/player/body.js): `player.food`, `player.water` (no ring), `player.mind`, `player.health` (0-100) and the `BODY` rates (half while sleeping; healing above 50, faster above 85). `updateBody()` runs with the slow systems and in `simulate(…, everything)` (Next day, sleeping, waking up after death), counting the game time since `player.bodyAt`; it does nothing without a character (`player.i < 0`, the fingerprint runs), while dead or on the test map. Health changes only through `hurtPlayer(n)` / `healPlayer(n)` (`playerHealth()` reads it; the character's natural healing is in `updateBody`, the animals' is still computed on the fly by `hpOf`). Drinking: `drinkByItself()` at a lake (`atFreshWater`) or from a carried vessel; eating: `eat(self, stack)` from `useOnSelf`. The mind: `moveMind(d)`, called by the bite (struggle.js), the jaguar's watch (predators.js), the night outdoors (knowledge.js) and waking up (`sleptWell`, building.js); `jobPace()` slows `work()`.
- **Spoilage** (src/player/spoilage.js): a food stack carries `fresh` and `freshAt`; `freshness(r)` counts `rotDays()` since then over its `spoils`; `stampFresh(r)` (called by `addStack` and `store`) stamps new stacks; `mergeInto(into, from, m)` merges two stacks (wear and freshness, weighted by units) and is used by `addStack`, `store` and dragging (`moveBetween`); `freshBar(r)` draws the slot's bar; `updateSpoilage()` (slow systems) redraws the slots when a bar would change by a pixel. Piles of food on the ground are listed in `world.foodPiles` (`addObject`; rebuilt from the map if a save lacks it); `rotPiles()` (slow systems and `simulate(…, everything)`) removes them `DECAY_DAYS` after they rotted and, on fertile ground, may grow the flora with `fromRot` (its chance) in their place.
- **Water vessels:** items whose tool fills with water (`tool.fill.resource: "water"`: the jar, the canteen) are `isVessel(type)`: one per slot, each with its own `water` (`single`, `addStack`), shown with 💧; `tool.scoops` (the jar only) also scoops mud.
- **Stacks:** `STACK_LIMIT` and `capOf(list)` (player/inventory.js) give a list's per-slot limit (inventory 20, chest 50, house 100, cage 10); `addStack(list, r)` puts a stack in, piling up with its type and then taking free slots, and leaves in `r` what did not fit; live animals and jars are `single` (one per slot). `store`, `storeStack`, `storeIndividual`, `moveBetween`, `quickMove` and `mergeSame` go through them; `store` leaves what does not fit on the ground (`dropStack`, world/cells.js: a pile as close as there is room).
- **Shelters:** a structure with `shelter: { life, decayFrom, storage, nightOnly }` (house, hut) is built over cells (`SHELTERS`, `shelterFootprint`, `buildShelter`), listed in `world.houses`/`world.houseAt`, entered, slept in, worn and collapsed the same way. `BUILDS[id].hidden` keeps the house out of the menu. `world.houseAt` maps every cell of a multi-cell build to it: the workbench (2 cells, `build.placement: "workbench"`, `workbenchFootprint`/`placeWorkbench` in building.js, listed in `world.workbenches`) uses it too, so its cells are blocked, hovered and dismantled like a shelter's, without being one.
- **Curtain** (src/ui/loading.js): `curtain(down)` puts a black screen over everything but the clock (sleeping, Next day, waking up after death); the map is not drawn while it is down. `simulate(..., onYield)` pauses briefly every few steps so the clock is seen moving.
- **Death** (crafting.js): `killPlayer` drops what you carry (`dropBelongings`); `wakeAfterDeath` runs to the next dawn and puts you in `safeSpot()` of the same map.
- **Animal icons** (src/render/animalIcons.js): at boot each catchable species is drawn with its `draw` on the map canvas and copied to a small canvas (`ANIMAL_ICON`); slots use it as an image (`animalIconHTML`), cages and traps draw it (`drawAnimalIcon`). `drawItemIcon` draws any item's inventory icon in the world (piles).
- **Materials:** `hasMaterials(r)` uses `available(t)`: the inventory and the hand plus an open chest or the house the character is in (`nearbyStores`); `materialPayment(r)` reserves exact ingredients first and resolves category costs against the registered items. Exact IDs take precedence over category names. Costs are paid with `spendMaterial(t, n)` (own things first). Opening or closing them re-renders the workshop.
- **Skills:** a recipe or build is declared on its content definition and indexed as `RECIPES` or `BUILDS` by `finalizeRegistry()`. Each may have `requires` and `tools: [ids]` (one of them carried, not used up). `requires` is a **requirement expression**, written as it reads: names (things made, or knowledge ids), `&&`, `||` and parentheses (`"(crackedCoconut || knife) && rope"`); a plain list means all of them. `parseRequires` (src/registry/requires.js, shared with tools/validate.js and the element map) turns it once into `need`; `learned(r)` is `meetsRequires(r.need, knows)` against the `known` set (things made and experiences); `learnWords(r)` explains what is missing ("first I have to crack a coconut open or make a knife"; a knowledge's `todo`). `canMake`/`canBuild` check them; `cannotMake(r)` gives the reason in the character's voice; the workshop (`recipeShown`, `whyNot`, `needsText`) shows only learned things and lists both in the hover text.
- **Knowledge and badges:** `learn(id)` adds a thing made or an experience to `known`; the first time, a knowledge's `hint` is said (`notifyHint`) and `badgeEarned(id)` (src/ui/badges.js) shows the badge as a card (`notifyCard`). The workshop flashes a rung the first time one of its options shows in the menu (`everShown`, in `renderWorkshop`), and the option's icon too once its menu is open (`unseenOptions`). Experiences are fired by the engine where they happen: a combine rule's `learns` (combine.js) and `watchKnowledge()` (knowledge.js, slow systems: the night outdoors when the clock passes the middle of the night, carry and dusk pointers). The badges window (B) lists `allBadges()`: knowledge, then every recipe and build not hidden, in the ladder's order. The test map calls `learnEverything()`.
- **Player structures.** Fire, trap, cage, fence and house logic lives in `src/player/` (crafting.js, capture.js, building.js). Their content files only hold the name and the drawing. Fence posts and gates are cell objects listed in `world.fenceAt`; a post cell is blocked for animals (`blocked`, `landZone`) and, unless it is a gate, for the character.
- **Wading** (src/sim/species.js): `hunt.wades: n` lets a land predator into shallow water up to `n` cells from the shore after fish, and anywhere in shallow water while it goes after the character (`afterPlayer`: `stalksPlayer` or `attacksPlayer`); `moveToward` (predators.js) slows any land predator in water to `WADE_SPEED` (half).
- **Fresh water at generation** (`shapeFreshWater`, src/world/generator.js; normal maps only, the test map keeps its fixed lake): noise lakes are kept only if as big as a lake of `LAKE.minRadius` and `LAKE.seaGap` reference cells from the sea; otherwise one is dug (radius `LAKE.radius`; dug patches use `blobReach`, a plane distance divided by a slow 2-3-5 lobe wave around the center, so their outline is irregular instead of a hex-grid hexagon, reaching at most `BLOB_STRETCH` × the radius) in the central part of the continent, as far from the sea as it can; the number of lakes and wetlands follows the land (`LAND_PER_LAKE`, `LAND_PER_WETLAND`; `waterPieces(budget, salt)` turns a budget into piece shares: whole pieces, a remainder ≥ 0.5 as one smaller piece or shared among the others, a 0.8-1.2 factor each when there are two or more; a piece's radius is the normal radius × √share; kept noise lakes count as whole pieces), the extra lakes going to the land cell farthest from all water; wetlands of the biome's `lowland` terrain are placed in open land (lowest forest noise) away from the sea, 8-30 reference cells from the nearest lake and apart from each other (`world.wetlands = [{ center, radius, salt }]`); the sand around the water is then reclassified. The weather floods every wetland during each rain (`floodWetland`, which measures each with the same `blobReach`), keeps it `WETLAND_DAYS` and dries it from the edges, leaving mud.
- **Weather** (`src/sim/weather.js`): `rainsOfYear(year)` (from the seed: one rain early in spring, 2-3 more until the end of summer), `weatherAt(d)`/`weatherNow()` (sunny, cloudy, rainy), `moonPhase()` (`MOON_DAYS` = 4). `updateWeather()` runs with the slow systems (and in `simulate`): when a rain starts, `rainStarts` (frogs: `rainBreeding` in population.js for species with `breed.rain`; regrowths of `restsInWinter` plants hurried; extra `spreads`), `floodRing` raises the lake over free `lakeEdge` cells not touching the sea (`world.painted`, remembering the ground in `world.weather.floods`) and `muddyShore` turns the beach of `lakeShore` into the `mud` terrain; the water goes back to mud and the mud dries back after `MUD_DAYS`. `groundChanged(cells)` recomputes distances and lakes and drops animal goals through changed cells. A terrain with `scoop: { gives, amount }` (mud) is scooped by a tool with the `fill` verb (the jar: `scoopMud`). Drawing only: `skyDarkness()` (night.js) lightens the night under a full moon and darkens it under clouds (the rules keep `darkness()`), `drawWeather()` the grey veil and the rain; `drawWeatherMedal()` (clock.js) the medal, with `weatherIcon()` (SVG: sun or moon in its phase, cloud, rain); `windyAt(d)` (autumn and winter) only makes `updateWind()` (primitives.js) blow harder.
- **Carried containers:** a recipe with `container: n` adds `n` slots to the inventory instead of giving an item (basket 5, backpack 10), and `lasts` years. Only one is carried (`basket` slots, `basketType`, `basketMadeAt` in crafting.js): a bigger one replaces it keeping what it held, and a container no bigger than the carried one is not shown or made (`carriedFits`). `basketLife()`/`basketWear()`/`basketBreaks()` (durability.js) handle its end.
- **Crops** (src/sim/crops.js): crop plants are flora with `crop`, listed in `world.crops` (`addObject`; scanned from the map at generation and for older saves). A plant carries `grown` (days), `growAt` and `how` (`"wild"` or `"field"`, the pace in `CROP_PACE`); `updateCrops()` (in `updateTrees`, so in every `simulate`) adds the time in its seasons, and removes a ripe one `SEED_DAYS` after it ripened, dropping seeds (`world.groundFruits`, where `sprouts.crop` makes a new crop when they rot). Plants placed at generation get a random stage on their first update. `pickCrop(r)` chooses a crop by `crop.weight` (deterministic `hash` in the world, `Math.random` when the character sows). `watchCrops()` (slow systems) teaches a crop (its badge, `allBadges` group "Crops") when the character comes near one grown `RECOGNIZE`. Drawing helpers for the plants: `cropSprout`, `cropStems`, `blob`, `cropGround`.
- **The kitchen** (src/player/kitchen.js): a chest-like build over 2 cells (`storage.kitchen`, placement `"workbench"`: `placeWorkbench` gives it a storage when it `openChest`s and lists it in `world.chests`). Slots 0-3 are ingredients (cap 1), 4-5 fuel (cap 10): `capZ(z, k)`, `kitchenRefuses(k, r)` and `kitchenAddStack` (called by `addStack` for a kitchen's list) keep them. `dishFor(stacks)` matches the kinds (`kindOf`: an item's `ingredient`, a vessel with water) against the dishes' `dish.needs`/`allows` by `priority` (fallback: `dish.fallback`). `cook(o)` takes the ingredients and the fuel and sets `o.cooking = { dish, food, fresh, until }` and `o.burnsUntil` (a lit fire station while it cooks); `updateKitchens()` (slow systems, `simulate(…, everything)`) puts the dish in. Dish stacks carry `food` (`eat` reads `r.food ?? self.food`; `mergeInto` averages it). Each dish is a badge (`allBadges`, group "Dishes").
- **The garden** (src/player/garden.js): `digPlot(i)` paints the cell `soil` (`setGround`, like mud) and records it in `world.plots` (cell → `{ dugAt, wetUntil }`); `waterPlot(i)` spends a water of the hand's vessel; `plotWet(i)` (crops.js) is true while `wetUntil` is ahead or it rains, and `"plot"` crops grow only then. `updateGarden()` (slow systems and `simulate(…, everything)`) turns a plot empty for `PLOT_FALLOW_DAYS` back into its base ground and darkens wet plots in `world.colors` (`plotShade` resets when the colors are rebuilt). Posts carry `woven`; `weavePost(o)` weaves a plain one (2 wood) and `plantPosts` plants woven ones once `BUILDS.fence.upgraded`.
- **Drying** (src/player/drying.js): drying racks are chest-like structures (listed in `world.chests`, zone `"chest"` when open) whose `storage.dries` is set. Each stack on one carries `dried` (days); `updateDrying()` (slow systems and `simulate(…, everything)`) adds the game time since the rack's `dryAt` unless `rainAt(now)`, and turns a stack that has dried its `days` into its `into` (food: freshness 0.8 + 0.2 × it; rotten stacks do not dry). `mergeInto` averages `dried` by units; `dryBar(r)` draws the slot's bar.
- **Controls on slots** (src/player/combine.js): `useHandOn(k, z, mode)`: mode `"all"` (Ctrl+click) repeats on that very stack after each job, `"one"` (Shift+click) once; a vessel on a vessel pours (`pourWater`); `moveFromHand(z, k, n)` puts units of the hand into a slot (Shift+click on an empty one). `useOnSelf(all)` (Enter, Ctrl+Enter) calls `useOnSelfOnce` until it cannot go on; `spendHand` takes from the hand's own stack. Dropping a dragged slot on the map (`dropOnWorld`, actions.js): on the character (`onCharacter`) it goes through the hand and `useOnSelf`; on a container (`containerAt`) `dropIntoContainer` walks there with an `insertInto` task holding the source list itself, which opens it and `addStack`s the stack in. Shift+Tab: `nextHouse()` (input.js).
- **The tool belt** (src/player/belt.js): a recipe with `belt: n` gives `n` belt slots instead of an item (tool belt 2, leather belt 3; a bigger one keeps the tools, `beltFits` hides one no bigger). They live in `hand.belt` (saved with `hand`, with `hand.beltType` and `hand.fromBelt`, the slot the hand's tool came from), drawn right of the hand as zone `"belt"` (capacity 1, `refusesBelt` lets in only items whose `tool.belt` is true). `useBelt(k)` (keys Z X C, a click) swaps with the hand; `toBeltFromHand()` (from `swapSlot` and `storeHand`) hangs a used tool (`usedAt`, set by `wearTool`) on the belt, in place of the one used longest ago; `amountOf`, `stackOf` and `wearTool` count belt tools as carried; `dropBelt` on dying.
- **Workshop groups** (`WORKSHOP_GROUPS`, src/ui/workshop.js): fire, crafts, containers, tools, construction and workbench, by the `group` of each recipe or build (builds default to construction). Recipes and builds at a `hiddenAway` station (`station: "bench"`) belong to their own group (axe, pickaxe, shovel and spear in tools; trap, cage and chest in containers) but are left out of the menu away from a workbench (`awayFromStation`, also on the test map). The workbench group is empty for now (a rung appears only with something to show, and only next to a workbench); clicking a workbench walks the character next to it (`useWorkbench` verb, `openWorkbench()`). (The workbench is not a workshop: "workshop" is still the code's name for this crafting menu.)
- **Wear** (`src/player/durability.js`): uses per tool (`WEAR_PER_USE`), lifespans of structures (`LIFE_DAYS`: cages, chests and workbenches, listed in `world.cages`, `world.chests` and `world.workbenches`, 2 years), the house's 5 years (`HOUSE_LIFE`); `updateWear()` runs with the slow systems. Inventory stacks and built objects carry `wear` (0 new … 1 broken).
- **The vegetation placement rules** (`src/world/placement.js`) and the test map setup.
- **Carcasses fertilizing tall grass and flowers** (`src/sim/needs.js`).
- **Dragging to the map:** a slot dropped on the canvas calls `dropOnWorld()` (actions.js): the stack goes to the hand, then `placeFromHand()` (trap, cage, sapling) or `dropAction()`. `closeContainersExcept(cell)` (containers.js) closes an open chest or cage on any order elsewhere (containers have no close button; their icon and the sleep button are drawn in `.containerSide`, at the right above the basket's).
- **Wildfire** (src/sim/wildfire.js): `ignite(o)` sets fire to anything of plant origin (flora, or items with `fuel`); burning objects carry `o.onFire` and are listed in `world.wildfire`; `updateWildfire()` (slow systems) spreads them (`spreadCells`: trees within a reference cell, other plants to the touching cells, items nowhere), lets lit campfires and bonfires set fire to a touching plant, and burns them out; `drawWildfire()` draws the flames after the scene. Charcoal and bones are left as `pile` objects.
- **Beehive and parrot hooks.** They refer to their own id inside their own files.

## Verifying a refactor

The simulation is deterministic for a given seed, so a "fingerprint" of a run can prove that a change did not alter behavior. It records:

- terrain;
- objects per type, with a position hash;
- animals per species (alive/dead), with a position hash;
- deaths per cause, births and hunts.

| Command | What it does |
|---|---|
| (note) | Normal maps in the fingerprints are always radius 100 (`FP_RADIUS` in tools/fp-adapter-new.js), whatever the game's default size. **The runs have no character** (`FP.newWorld` sets `player.i = -1`, the engine's "nobody here"): the fingerprints prove the world, and nothing about the character (its needs, its death, how animals react to it) moves them. |
| `FP_QUICK=1 tools/fp-all.sh index.html tools/fp-adapter-new.js /tmp/fp.json` | Quick check (about 5 min): seed 1 normal map for 42 days (into its first winter), test map for 104 days (2 years), and the save's round trip (seed 1 normal map stopped at day 30.4, without and with saving and loading). |
| `tools/fp-all.sh index.html tools/fp-adapter-new.js /tmp/fp.json` | Full check (about 13 min): 2 normal maps up to 120 days, 2 test maps up to 200 days, and the save's round trip on the seed-777 test map stopped at day 100.6. |
| `node tools/compare-fp.js /tmp/fp.json tools/baseline-quick.json` | Compares a quick run with its baseline. |
| `node tools/compare-fp.js /tmp/fp.json tools/baseline.json` | Compares a full run with its baseline. |
| `tools/smoke.sh index.html /tmp/shot.png` | Loads the real page, saves a screenshot and prints script errors and registry warnings. |

The baselines were recorded again on 2026-12-03 without the character in the runs (milestone 1, task 0: before, the character stood still where the world put it and the animals around it reacted to it). The round-trip cases were added to the baselines on 2026-12-02 (saving the game; the other cases did not change). The current baselines were recorded on 2026-12-01 from `index.html` (milestone 0: coconuts under the adult palms at the start, palms forced by land area, coconuts rotting in 10 days; the rest of milestone 0 was checked not to change them; then the wetland fix: low meadow and mud walkable for land animals, which changes the normal maps only) with normal maps of radius 100 (`FP_RADIUS`): quick run about 5 min, full run about 13 min on a Mac, with the cases in parallel (2026-12-01).

Notes on the tools:

- They are **dev tools** (Node + headless Chrome), not part of the game. They use Chrome at its macOS path; set `CHROME` (and `CHROME_FLAGS`) to use another one, as GitHub Actions does.
- **On GitHub** (`.github/workflows/fingerprints.yml`, check **Seeds**): every pull request to `release` runs the quick check against `tools/baseline-quick.json`, and fails on any difference (the differences are in the run's summary); it is required to merge (see "Branches and releases"). By hand (Actions → Fingerprints → Run workflow) you choose quick or full, and with **update** the result is committed to that branch as the new baseline. Each run keeps its `fp-result.json` and the comparison as a downloadable artifact.
- They run Chrome with **`--js-flags=--jitless`**. With V8's JIT, long runs drift after a few dozen game days, and the drift depends on the code's bytes (even a renamed string changes it). This points to some floating-point operation whose result depends on the compiler tier. With the interpreter only, results are exact and comparable.
- **Each case runs in its own headless Chrome, all at the same time** (`FP_JOBS=n` limits how many at once; `FP_JOBS=1` runs them one after another). Separate processes with the interpreter only give exactly the same result as one at a time (checked on 2026-12-01 against both baselines); what is not reproducible is running several cases in one page. The run prints each case's time; the slowest case sets the total (the quick check's normal map, about 5 min).
- **Behavior changes need new baselines.** After an intended change, record new ones by running the full and quick commands on the new code and copying the output over the baseline files, or run the GitHub workflow by hand with **update** on the branch.

Other dev-only files in `tools/`:

| File | What it is |
|---|---|
| `fingerprint.js`, `fp-adapter-new.js`, `run-fp.sh` | The pieces the commands above use. |

The desert biome is disabled for now, and its baseline was removed. When it comes back, record one with `FP_BIOME=desert node --jitless tools/fingerprint-node.js > tools/baseline-desert.json` (always with the same Node version) and add its step back to the workflow.

## Biomes and player verbs

- `defineTerrain()` registers color, rendering level, movement and terrain capabilities. The biome supplies the terrain IDs used by generation, the vegetation noise channels, water-source count and seasonal light.
- **The desert is disabled for now:** its files stay under `content/biomes/desert/`, commented out in `content/registry.js`. Shared elements may still name it in `biomes` and in placement terrains (`dune`): `tools/validate.js` accepts the ids of a biome folder left out of the registry. There is no biome choice (New game, in the pause window, uses the default biome). To bring it back, uncomment its lines.
- `defineBiome()` registers a world preset. Definitions with `biomes` opt into those presets. Definitions without biome membership default to the temperate world for placement and spawning. Crafting remains shared.
- `src/player/verbs.js` dispatches clicks in priority order. The held item declares `tool.verbs`; targets use `accepts` or an existing trait such as `harvest`, `grab` or `plantable`. Work and arrival checks run through the existing task system. Its `ACTION_HELP` block documents each verb for the element map.
- Placement rules are indexed by terrain. The primary pass stops at the first matching rule, then checks the fallback rules if the cell is still free. Grove, outcrop and test-map passes follow.
- `node tools/validate.js` checks content before the element map is generated. `node tools/new-element.js fauna example --like deer --biome desert` scaffolds an editable definition from a registered file.

## The element map

`hexaworld.html` is a static page (open it by double-click) that shows the crafting tree, where each resource comes
from, the ecosystem, what each held thing does and **how to play** (the goal, the mouse and the keys, the inventory and the hand,
Ctrl+click combinations, the workshop and stations), with a card per element and its picture as the game draws it. The
"How to play" tab is written in `tools/elements/template.html` (update it when a control changes); its list of Ctrl+click
combinations comes from the content (`accepts.combine`).
It is **generated**; never edit it by hand. The comment at its top explains it.

| Command | What it does |
|---|---|
| `node tools/elements/build.js` | Rewrites `hexaworld.html` and its classic-script assets under `docs/elements/` from the content definitions (`tools/elements/extract.js` reads them without a browser), `RECIPES` and `BUILDS`. |
| `tools/elements/capture.sh` | Draws every animal, plant and world feature with the game (headless Chrome, fixed seeds in each biome, no wind) and saves them with the inventory and workshop icons in `tools/elements/pictures.json`. Run it when a drawing or an icon changes. |

- The page layout is `tools/elements/template.html`.
- **"In your hand" comes from `ACTION_HELP`** at the end of `src/player/verbs.js`: plain data next to the verbs' code (the game does not use it). Each tool verb (`tool.verbs`) and each other held-thing action declares its targets as a test on a content definition (`targets(d, kind, tag)`), extra ids (`also`), what it does and what it gives. `build.js` reads that block without running the game and warns about any tool verb with no entry; add one when you add a verb.
- **On GitHub** (`.github/workflows/elements.yml`, check **Element map**): every pull request to `release` validates the content, regenerates the map and fails if the committed `hexaworld.html`, `docs/elements/` or `pictures.json` differ from the generated ones (the generation date does not count); the run's summary lists the relations that change. So regenerate and commit the map in the same pull request as the content change. Run by hand on a working branch, it regenerates the map (optionally the pictures too) and commits it there.
- **Disabled things are shown nowhere:** a recipe or build with `hidden` (the pickaxe and the house for now) is left out of every list of the map (nodes, relations, rows, pictures; `DISABLED` in build.js), and the build stops with an error if a disabled id is still in the data (a new list that does not go through that filter). Write content texts (`text`) without naming disabled things either.
- The map reads interaction and ecology traits from content. Felling yields, dismantling times and returns, animal-part yields, wildfire residues and water capacity are declared on the corresponding definitions.

## Saving the game

`src/world/save.js` saves the game in `localStorage` and loads it when the page opens (the rules are in BEHAVIOR.md, *Saving the game*).

- **What is saved:** `world` whole except `WORLD_REBUILT` (the grid, distances to water and land, lakes, colors, the noise of the ground's colors and drawing caches, rebuilt by `rebuildWorld()` with `buildGrid()`, `recomputeDistances()` and `updateScorched()`), plus the globals of `gameRoots()`: `player` (without its orders in progress, `PLAYER_DROPPED`), `inventory`, `hand` (with the belt), `upgrades`, `known`, `craftQueue`, the workshop's `everShown`, stones in flight (`pendingStones`), the clock, `animSeed`, the carried container, the camera, the pointers' state, `duskSaidDay`/`nightClock` and the speed before sleeping.
- **Adding state:** a new field of `world` is saved by itself; if it is derived (rebuilt from other state), add it to `WORLD_REBUILT` and rebuild it in `rebuildWorld()`. State kept anywhere else (a `let` or `const` of a module that changes during play) must be added to `gameRoots()` and restored in `applyGame()` (a `const` array, Set or object: as a target of `decodeGraph`, refilled in place). Never keep a function, a DOM element or a class instance in saved state: saving fails loudly.
- **Format:** `encodeGraph` (src/core/serialize.js) writes JSON that keeps shared references (`$id`/`$r`), Sets, Maps, typed arrays and non-finite numbers, and writes registered definitions as names (`$def`); `packText` compresses it synchronously (LZ77, two ASCII characters per UTF-16 unit for literals), so a save on closing the tab finishes. The stored text is a header `{ version, savedAt, length, check }`, a newline and the packed snapshot. A radius-100 map at day 30 is about 0.1 M characters (JSON about 1.1 M).
- **Maps and keys:** up to `MAX_MAPS` (5) saved maps. `hexaworld.maps` is the index `{ current, maps: [{ id, seed, N, day, season, savedAt, thumb }] }` (`thumb`: a 120×110 JPEG of the minimap's ground, `mapThumb()`); each map is under `hexaworld.map.<id>` with `.prev` (the one before, written first on each save); `hexaworld.map.old` holds a save that could not be loaded, kept aside; `hexaworld.meta` holds the tab that saved last (the two-tabs check). A game with no `current` becomes a new map at its first save (there is always room: New game is refused with 5).
- **Versions:** `SAVE_VERSION` goes up when the format changes (not with every game change); `MIGRATIONS[n](data)` turns a version-n save into n+1 (it may add `data.misc.gifts`, stacks given to the character after loading: version 2 gives 8 fletched arrows to a save that knows the bow). Content removed since the save is dropped on loading (`dropUnregistered`).
- **Moments:** `watchDawnSave()` (loop.js, every frame: the day went up and no simulation is running), `sleep()` (building.js), `visibilitychange`/`pagehide`, opening the pause window, and before `playMap()`/`startNewWorld()`. `canSave()`: never on the test map, while dead, during `simulate()` or before the world is ready.
- **Pause window** (src/ui/pause.js): Esc with nothing else open (input.js) → `openPause()`; `gamePaused` stops `loop()` (it only asks for the next frame) and every key but Esc. It lists `savedMaps()` and calls `startNewWorld()` (`resetGame()`: the character and its belongings as at the start, from `PLAYER_START`; `generate()` with a new seed; saved at once as a new map), `playMap(id)` (`loadMap`) and `deleteMap(id)` (never the current one). Buttons that cannot be undone ask for a second click (`confirmClick`), no browser dialogs.
- **Round trip** (tools): a fingerprint case with `splitAt` stops its run there; with `reload` too it saves the game, generates another world over everything and loads the save (`FP.reload()`, tools/fp-adapter-new.js). Its snapshots must be the same as the case without `reload`: both are in the baselines, so the **Seeds** check fails if anything that affects the simulation is not saved or not restored.

## Branches and releases

```
work branch ──PR──▶ release ──PR──▶ main ──▶ GitHub Pages (https://bytecollage.github.io/hexaworld/)
```

- **Every change goes in a pull request to `release`**, from a work branch. It can be merged when its required checks pass:
  - **Seeds** (`fingerprints.yml`): the quick fingerprints match their baseline. After a change of behavior made on purpose, commit new baselines in the same pull request (see "Verifying a refactor").
  - **Element map** (`elements.yml`): the content is valid and the committed element map is the generated one.
- **`main` only accepts pull requests from `release`**: the check **Only from release** (`release-only.yml`) fails for any other source branch. Merging to `main` publishes the game: the workflow **Publish** (`pages.yml`, GitHub Pages' source is "GitHub Actions") copies `main` as it is (no build step) and adds `version.js` (`const GAME_BUILD = { hash, date, title }`: the commit, its date and the merged pull request's title) and `version.json` (the same data). Those two files exist only in the published site, never in the repository.
- **Version check:** `index.html` loads `version.js` (missing from `file://` or a local copy: nothing happens), and `src/ui/version.js`, once the world is ready, fetches `version.json` (`no-store`, plus a query string past the CDN) every 5 minutes and when the tab becomes visible again; a different hash shows a card ("New version available"), once per new build. It never reloads: the player decides when. The Pages CDN keeps files about 10 minutes, so the notice may come that late. The version itself is shown only in the footer of the element map (`hexaworld.html` loads `version.js` too).
- **Production:** `PRODUCTION` (src/ui/version.js) is true in the published site: served over http(s) with a `GAME_BUILD` (only the published site has one; a stray `version.js` next to a copy opened from a file does not count). There the options (O) and population (P) popups do not open (src/ui/input.js) and the inventory's tooltip leaves them out; a copy opened from a file or a local server has everything, for testing.
- Both branches are protected on GitHub: no direct pushes, merges only through pull requests with those checks green.

## Conventions

- One content file per species, plant, item, feature or structure. Start it with a one-line comment saying what it is.
- Engine code asks for traits, not ids: add a field to the definition and read it.
- Update BEHAVIOR.md with every behavior change, and regenerate the element map (`node tools/elements/build.js`) when content or its relations change.
- Messages to the player go through `notify()` (src/ui/notice.js) and are written in the character's voice (first person). For a moment with several lines, add a list to `SAY` and call `notify(SAY.key)` (an entry may be a function of extra arguments: `notify(SAY.crafted, name)`). Notifications (src/ui/notice.js) appear on the right, of two kinds: **queued text** (`#hints`: `notify` for thoughts, `notifyHint` for clues and hints, with a golden edge), a FIFO queue where each stays `TEXT_MS` (5 s), at most `TEXT_SHOWN` (4) at once, a text already shown or waiting not repeated; and **cards** (`#cards`, above the text: `notifyCard({ icon, label, title })`), sliding in from the right one at a time for `CARD_MS`, or `ms` if given (badges earned; a new version published).
- New knowledge (an experience) is a file under `content/knowledge/` with `defineKnowledge({ id, name, icon, todo, hint, reachedBy })`, listed in `content/registry.js`; the engine fires it with `learn(id)` where it happens (a combine rule's `learns`, or a moment in src/player/knowledge.js), and recipes and builds name it in their `requires`.
