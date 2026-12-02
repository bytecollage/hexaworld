# Milestone 0 — Hands, crafts, stone tools, workbench

Status: **done** (2026-12-02): implemented on `feature/milestone-0` (one commit per task, M0.1-M0.9), tested by hand,
new fingerprint baselines recorded, pull request #17 to `release` with its checks green. Added during the manual test
(see *Added during the review* at the end). The details and implementation tasks of milestone 0 of
[BUILDINGS_PLAN.md](BUILDINGS_PLAN.md) (read its sections *The rule of knowledge and the milestones*, *Milestones*
and *Knowledge badges, hints and the menu* first). Nothing here is implemented yet.

## Goal

Milestone 0 is what the game already has, **reorganized under the rule of knowledge**: every thing is learned from
something done before, the player is told when something was learned (a hint in the character's voice, a badge, the
menu rung lit up), and the engine gets the pieces that every later milestone needs:

- **requirements as logical expressions** (`"(a || b) && c"`);
- **experiences**: knowledge that comes from doing something, not only from making it;
- **badges**: every piece of knowledge, shown in a new section (B key);
- **stations by traits**: any station sharing a trait serves the same recipes;
- **light at stations**: working at a station at night needs light.

No new item, plant or animal; costs stay as they are. One change to world generation: **coconuts lying under adult
palms when the world is made** (see *Coconuts at the start*), so the hammer, and with it the workbench, can be
reached from the first days.

## The knowledge tree of milestone 0

Costs are unchanged. "At" is where it is made (a station trait); "carried" are tools that must be carried and are not
spent. Changed rows are in **bold**.

| Thing | Learned from (today) | Learned from (milestone 0) | At | Carried |
|---|---|---|---|---|
| Torch | — | — (known from the start) | | |
| Rope | — | — | | |
| Sharp stone | — | — | | |
| **Campfire** | — | **`torch`** | | |
| Bonfire | campfire | campfire | | |
| Resin | campfire | campfire | fire | |
| Tanned hide | knife + campfire | knife + campfire | fire | |
| Sharpened bone | knife | knife | | |
| Knife | sharp stone | sharp stone | | |
| **Hammer** | knife | **`crackedCoconut`** | | |
| **Jar** | knife | **`crackedCoconut`** (shown once 2 open coconuts are in the inventory: its cost) | | |
| Basket | rope | rope | | |
| **Fence** | rope (carrying axe or knife) | **`rope && knife`** | | **knife** |
| **Gate** | fence (carrying axe or knife) | fence | | **knife** |
| **Hut** | rope + knife | **`nightOutside`** | | |
| Workbench | knife + hammer | knife + hammer | | |
| Axe, trap | knife + rope | knife + rope | bench | knife, hammer (work tools) |
| Spear | sharp stone + rope | sharp stone + rope | bench | work tools |
| Shovel | axe | axe | bench | work tools |
| Cage | trap + axe | trap + axe | bench | work tools |
| **Chest** | workbench + rope (made anywhere) | **`basket`** | **bench** | **work tools** |
| **Backpack** | workbench + tanned hide | **`basket && tannedHide`** | anywhere | |
| Pickaxe, house | (hidden) | stay disabled, shown nowhere, code kept (milestones 4 and 5) | | |

```mermaid
flowchart TD
  torch[Torch] --> campfire[Campfire] --> bonfire[Bonfire]
  campfire --> resin[Resin]
  sharp[Sharp stone] --> knife[Knife]
  knife --> bone[Sharpened bone]
  knife --> hide[Tanned hide]
  campfire --> hide
  coco((Cracked a coconut)) --> hammer[Hammer]
  coco --> jar[Jar]
  rope[Rope] --> basket[Basket]
  rope --> fence[Fence]
  knife --> fence --> gate[Gate]
  night((Awake outdoors at midnight)) --> hut[Hut]
  knife --> bench[Workbench]
  hammer --> bench
  bench -.station.-> axe[Axe, trap, spear, shovel, cage]
  basket --> chest[Chest, at the workbench]
  basket --> backpack[Backpack]
  hide --> backpack
```

## Experiences

Knowledge that comes from an action. Each one is **content**: one file under `content/knowledge/`, listed in
`content/registry.js`, declared with a new `defineKnowledge(def)`:

```js
// Cracked a coconut: learned the first time a coconut is broken open with stones.
defineKnowledge({
  id: "crackedCoconut",
  name: "Cracking coconuts",
  icon: "🥥",
  hint: ["A stone is enough to crack it open", "Hitting things with stones works… I could make a tool for that"],
  reachedBy: "coconut && stones",     // for the validator and the element map: what makes it possible
});
```

| Id | When it is learned | Hint (examples, to write) | Opens |
|---|---|---|---|
| `crackedCoconut` | the first time a coconut is broken open (with stones: the only way until the hammer) | "A stone is enough to crack it open", "I could make a tool for hitting things" | hammer, jar |
| `nightOutside` | the character is **awake outdoors at midnight**: not inside a shelter, not sleeping, not dead | "I need a place to hide at night", "I cannot spend another night out here" | hut |

The engine fires them by id from the action that causes them (`learn("crackedCoconut")` in the coconut's combine,
`learn("nightOutside")` in the night check): the action is a core mechanic, the knowledge's name, icon and hint are
content.

## Hints

Every learning gives the player a clue, in the character's voice (`notify`, first person, a random line of a list).
Two kinds:

1. **The hint of a badge**, said when it is earned (the `hint` of a knowledge definition; for a recipe or build, its
   usual "made" line, `SAY.crafted` and friends).
2. **Pointers** said the first time something happens, before any knowledge, so the player knows where to look:

| Moment (first time) | Lines (examples, to write) |
|---|---|
| Picking up a coconut | "Looks like this has some water inside", "I can hear water inside this", "Maybe I can open this" |
| Opening a coconut (every time) | "This water tastes good", "Fresh water, at last" (it drinks its water) |
| Lighting a torch | "I think I can do it better" (it opens the campfire) |
| Scooping mud | "Maybe I can make something with this mud", "This mud could be shaped into something" |
| Trying to work at a station in the dark | "It is too dark to work here", "I need some light to see what I am doing" |
| Light lost in the middle of a job | "It got too dark to keep working" |

**More pointers** (agreed 2026-12-01: more are needed). Proposal to review: one for each first step of the tree, so
the player always has a clue about what comes next:

| Moment (first time) | Lines (examples, to write) | Leads to |
|---|---|---|
| Gathering wood | "These branches could be useful", "Dry wood… it could burn" | torch |
| The first dusk, without a fire or a torch | "It is getting dark… I need some light" | torch |
| Gathering grass | "I could twist this into something", "These blades are strong" | rope |
| Gathering stones | "A sharp edge could cut things", "If I hit one stone with another…" | sharp stone |
| Making rope | "Now I can tie things together" | basket, fence |
| Making a sharp stone | "With a handle this would cut much better" | knife |
| Gathering pine cones | "They smell of resin… the fire could melt it" | resin |
| Getting a hide | "This hide would rot… unless I dry it by the fire" | tanned hide |
| Getting bones | "I could grind this bone to a point" | sharpened bone |
| Carrying the knife and the hammer together | "With a good table I could make better tools" | workbench |
| Making the basket | "Now I know how to keep things… a box would hold more" | chest, backpack |

**Pointers repeat until their goal is reached** (decided 2026-12-01; the table above is approved): each pointer has
**several lines** (one at random each time, not the same one twice in a row), and it is said **every time its moment
happens until the thing it leads to is learned** (`leadsTo` known); then it stops for good. A pointer whose goal is
already known is never said. To keep it from being tiresome while the player repeats an action (gathering wood again
and again), a pointer waits **10 seconds** (real time) before it is said again (decided 2026-12-01). The moments marked "every time" (opening a coconut: its water) are lines of the action, not pointers, and
always come.

## Coconuts at the start (decided 2026-12-01)

The hammer is learned from cracking a coconut, and the workbench needs the hammer. Palms only drop coconuts in summer
and the game starts in spring, so **every new world starts with coconuts lying on the sand under adult palms**: the
player can crack one in the first days.

- They also prepare **milestone 1**: when the character discovers thirst and drinks at a lake, a hint must lead them
  towards the coconut (its shell can carry water: the jar). That hint is written with milestone 1, where thirst and
  drinking exist ("If only I could carry some water with me…", "A coconut shell could hold water"…).
- **How many** (decided 2026-12-01): **1-2 under each adult palm**, in free sand cells around it (`addAround`).
- **Enough palms** (decided 2026-12-01): world generation **forces palms** so every normal map has enough of them:
  if the beaches got fewer adult palms than a minimum, more are planted on free beach sand until it is reached.
  The minimum is **proportional to the land area** (decided 2026-12-01; like the water budget of TASKS W1: a
  constant of adult palms per land cell). **The constant is taken from what the generator does today** (decided
  2026-12-01): the average of adult palms per land cell on today's radius-100 maps (measured over several seeds),
  adjusted later if needed. The forced palms are **spread along the coast** (decided 2026-12-01), not grouped.
- **Rotting** (decided 2026-12-01): **coconuts rot in twice the time of fruit** (10 days instead of 5; slower in
  winter, as all fallen fruit). **The sprout appears in twice the time** too: a coconut sprouts into a young palm
  (`sprouts`, 80% on sand × the base 20%) when it rots, so at 10 days instead of 5; the coconut stays usable all that
  time. The young palm then **grows as fast as today** (decided 2026-12-01).
- **Fingerprints:** placing them and forcing palms change world generation (the seed's random sequence), and the
  slower rot and sprouting change the simulation: **new baselines**, recorded in the same pull request.

### Opening a coconut: water inside (decided 2026-12-01)

- **Picking up a coconut the first time** gives a pointer that it can be opened and holds something:
  "Looks like this has some water inside", "I can hear water inside this", "Maybe I can open this"…
- **Opening a coconut** (stones, later the hammer) **drinks its water by default**, with a line: "This water tastes
  good", "Fresh water, at last", "That was refreshing"…; what is left is the open coconut (food, and the jar's
  material), as today.
- In milestone 0 there is no thirst yet: the water is only the line. In **milestone 1** it **quenches thirst** (a
  coconut becomes a small source of water away from the lakes).

## Badges and the menu

- **Badges window (B key)** (decided 2026-12-01): a **new window**, opened and closed **only with the B key** (and
  Esc); **no icon on the clock** or anywhere else. Only one popup open at a time (like options and population). It
  shows every badge earned: its icon, its name and, on hover, its hint and what it opened. Badges are every
  experience plus every recipe and build made (the `known` set).
- **When a badge is earned:** the badge appears for a moment (near the top center, under the notices) and fades out;
  the **rung of the menu that changed** (the group that now shows something new) gets a **brief highlight** (a golden
  pulse of about 1.5 s; a new rung keeps its drop-in).
- Knowledge is kept on death, as today.
- **Test map** (decided 2026-12-01): it starts with **all knowledge learned** and every badge earned.
- **Earned and missing** (decided 2026-12-01): the window shows **both** the badges earned and **empty places for
  the ones still to earn**, so the player knows there are things left to do. An empty place shows the **dark
  silhouette of its icon with a question mark**; on hover it shows **only the badge's name** (no hint: the name is
  enough).

## Light at stations

- A station job (any recipe with `station`, any build with `station`) needs **light**: by day always; at dusk and at
  night, the character must be inside the light circle of a burning fire (`activeLights()`, its light radius) or
  hold a lit torch. A lightning flash does not count.
- It is checked **when the job starts** (it does not start: the "too dark" line) and **all the time while it runs**:
  if the light goes (the fire burns out, the torch leaves the hand, the character is moved out of the light) the job
  is interrupted like any interrupted job (nothing spent, the queue emptied) with the "it got too dark" line.
- Recipes with the `fire` trait are made next to a burning fire, so they always have light.
- Light only rules station jobs: crafting away from a station (rope, knife…) and building (hut, fence) stay as today.

## Implementation tasks

In order; each one leaves the game working. Sizes: S (an afternoon), M (a day or two), L (several days).

### M0.1 Requirement expressions (M)

- **Parser:** a new classic-script file, `src/registry/requires.js`, loaded before `src/registry/registry.js` in
  `index.html`, with `parseRequires(text)` → a tree (`{ any: [...] }`, `{ all: [...] }`, names) and
  `meetsRequires(tree, has)` / `missingRequires(tree, has)`. Names, `&&`, `||`, parentheses; `&&` binds tighter than
  `||`; a plain list means "all of them". It has no other dependency, so the Node tools load the same file.
- `finalizeRegistry()` parses every `requires` once (recipes and builds) and keeps the tree on the definition.
- `crafting.js`: `learned(r)` uses `meetsRequires(r.requiresTree, id => known.has(id))`; `toLearn(r)` and
  `cannotMake(r)` explain an expression: "first I have to make a knife and a hammer", "first I have to crack a coconut
  or make a knife" (alternatives joined with "or").
- `workshop.js`: `whyNot` and `needsText` ("Learned from: rope and knife", "crack a coconut or make a knife").
- `tools/validate.js`: parse every `requires` (a syntax error is an error), every name must be a product or a
  knowledge; the prerequisite cycle check and the reachability fixed point use the tree (an "or" is reachable when
  one branch is).
- `tools/elements/build.js` / `extract.js`: each name of the expression is a "learn" arrow; the arrows of an "or" are
  marked as alternatives.
- Content: no change needed yet (lists still work). Proof: the quick fingerprints and the element map unchanged.

### M0.2 Knowledge definitions and experiences (M)

- `defineKnowledge(def)` in `src/registry/registry.js`; `finalizeRegistry()` builds `KNOWLEDGE` (id → definition).
  Fields: `id`, `name`, `icon`, `hint` (lines), `reachedBy` (a requirement expression of items, for the tools).
- `learn(id)` (crafting.js) accepts knowledge ids too; when an id is learned for the first time it calls the badge
  hook (M0.6) and says the hint (M0.5).
- New folder `content/knowledge/` with `crackedCoconut.js` and `nightOutside.js`; their lines in
  `content/registry.js`.
- `tools/validate.js`: knowledge fields; a knowledge is reachable when its `reachedBy` is (items reachable);
  `nightOutside` has none (always reachable).
- `tools/elements/`: knowledge appears in the crafting tree as its own kind of node (an experience), with its hint
  as text.
- ARCHITECTURE.md: the new definition kind and the `requires` expressions.

### M0.3 Stations by traits (M) — TASKS B1

- A station structure declares its traits and how it works, in its content file:
  `station: { traits: ["bench"], reach: 1, name: "a workbench", workTools: ["knife", "hammer"], hiddenAway: true }`;
  the campfire and the bonfire: `station: { traits: ["fire"], reach: 2, name: "a lit fire", needsBurning: true }`.
- A recipe or build asks for a trait: `station: "bench"`, `station: "fire"` (the workbench's recipes change their
  value from `"workbench"` to `"bench"`).
- `crafting.js`: `STATIONS`, `nearFire`, `nearWorkbench` and `stationDef` give way to one `atStation(trait)` that
  looks for any built station with that trait within its reach (multi-cell builds through their cells; fires only
  while burning); `missingWorkTools` reads the work tools of the station found; `cannotMake` and `whyNot` use the
  station's `name` ("I have to be at a workbench for that", "go next to a lit fire").
- `workshop.js`: `awayFromBench` becomes "a recipe of a station with `hiddenAway` is not shown away from it" (the
  fire's recipes stay shown greyed, as today).
- **Builds with a station:** `canBuild` checks `atStation` and the work tools, and wears them when the build is done
  (needed by the chest). `tools/validate.js` accepts `station` on builds.
- `world.fires` and `world.workbenches` stay as they are; the station lookup iterates the lists of the structures
  that declare `station` (done: a `world.stations` list, filled by `addObject`).
- Proof: quick fingerprints and the element map unchanged (the element map shows the same stations).

### M0.4 The new tree (S)

Content changes only (and their texts):
- `hammer.js`: `requires: "crackedCoconut"`; `jar.js`: `requires: "crackedCoconut"`.
- `coconut.js`: `accepts.combine` only `stones` and `hammer` (no knife, axe or pickaxe); the combine calls
  `learn("crackedCoconut")` (a `learns: "crackedCoconut"` field on the combine rule, read by `useHandOn` in
  combine.js, so the engine names no knowledge); its `say` becomes a list of drinking lines ("This water tastes
  good"…), and in milestone 1 the rule also gives water to drink (a `drinks` field).
- `fence.js`: `requires: "rope && knife"`, `tools: ["knife"]`; `gate.js`: `tools: ["knife"]`.
- `hut.js`: `requires: "nightOutside"`.
- `chest.js`: `requires: "basket"`, `station: "bench"`.
- `backpack.js`: `requires: "basket && tannedHide"`.
- `campfire.js`: `requires: "torch"` (decided 2026-12-01).
- Texts (`text` of each recipe and build, and the coconut's comment) updated.

### M0.5 Night outside, pointers and hints (M)

- **Night outside:** in the slow systems (`loop.js`, every 0.5 s) and in `simulate()` with the character: when the
  clock passes the **middle of the night** (halfway between the end of dusk and dawn, from `season()`), if the
  character is not dead, not inside, not sleeping: `learn("nightOutside")`.
- **Pointers:** lines in `src/ui/notice.js` (`SAY.firstCoconut`, `SAY.firstTorch`, `SAY.firstMud`, `SAY.tooDark`,
  `SAY.darkStop`…), each with several lines; a pointer is said each time its moment happens while its `leadsTo` is
  not known, with a wait between two of them (`pointerSaidAt`, per pointer). Pointers about content (gathering wood,
  grass, stones, pine cones; getting a hide or bones; making rope, a sharp stone, the basket) are declared on the
  content itself (a `pointer: { lines, leadsTo }` field on the item or recipe, said when it is gathered, cut or made,
  until `leadsTo` is known), so the engine names no item; the others (the first
  dusk, the knife and the hammer carried together, the dark) are engine moments. Hooks: gathering (gathering.js),
  cutting an animal (the knife), `craftNow`, `scoopMud`, the slow systems (dusk).
- The hint of each knowledge said by `learn()` (M0.2).

### M0.6 Badges section and the menu highlight (M)

- `index.html`: a `#badges` popup (like `#population`), with no icon or button anywhere; `css/game.css`: the popup,
  the earned badge that appears and fades, and the rung pulse.
- `src/ui/badges.js` (new, loaded after `workshop.js`): `renderBadges()` from `known` (knowledge definitions and
  recipes/builds, with their icons: `RECIPE_ICON`, `ICONS`); `badgeEarned(id)` shows the badge for a moment and marks
  the rungs whose shown options changed (`renderWorkshop` compares what each group shows before and after) for the
  pulse.
- `input.js`: the **B** key → `togglePopup("badges")` (Esc closes it, like the others).
- Test map: every knowledge and recipe/build in `known` from the start.
- BEHAVIOR.md: the badges section and the B key.

### M0.7 Light at stations (S)

- `crafting.js`: `stationLit()` (by day true; otherwise inside the light of `activeLights()` or the torch in the
  hand); `canMake`/`canBuild` check it for station jobs (`cannotMake`: the "too dark" line).
- `work.js`: while a station job runs, if `stationLit()` turns false, `cancelWork(SAY.darkStop)`.
- BEHAVIOR.md (*Workbench*, *Workshop*): the rule.

### M0.8 Documentation, element map and checks (S)

- **BEHAVIOR.md:** the skills table (*Workshop*), the coconut (only stones, then the hammer), the jar, the hammer, the
  fence and gate (the knife), the hut (a night outside), the chest (at the workbench, from the basket), the backpack
  (from the basket and tanned hide), the light at stations, the badges and hints; the "Last update" line.
- **ARCHITECTURE.md:** `requires` expressions, `defineKnowledge`, stations by traits, the badges file; the content
  folders list (`content/knowledge/`).
- **TASKS.md:** B1 done with milestone 0; a line pointing to this file.
- **BUILDINGS_PLAN.md:** milestone 0 marked done, with the pull request.
- `node tools/validate.js`, `node tools/elements/build.js` (and `tools/elements/capture.sh` if an icon changes),
  `tools/smoke.sh index.html <shot.png>` (no script errors or registry warnings).
- **Fingerprints:** the tasks that only change what the character does (M0.1-M0.8) must leave the baselines
  **unchanged** (any difference is a bug to look at); the coconuts at the start (M0.9) change world generation, so
  **new quick and full baselines** are recorded after M0.9, last, and committed in the same pull request.
- One pull request to `release` (work branch → `release`), with the regenerated element map.

### M0.9 Coconuts at the start (S)

- **Forced palms:** after the vegetation placement (`src/world/placement.js`), if there are fewer adult palms than
  the minimum, plant more on free beach sand (a `minimum` on the palm's placement, so the engine names no plant); the
  minimum is proportional to the land area (a constant per land cell, calibrated on radius-100 maps).
- **Coconuts at the start:** 1-2 in free sand cells around each adult palm (a `startFruit: [1, 2]` field on the palm's
  `tree` trait).
- **Slower rot:** a `rot` field on fallen fruit (days; coconut 10, fruit keeps the shared 5) read by `updateTrees`
  (src/sim/flora.js) instead of the fixed `ROT_DAYS`; the sprout comes when it rots (so at 10 days), and the palm's
  growth is unchanged.
- BEHAVIOR.md (*Fruit, coconuts and pine cones on the ground*, *World*).
- Record new fingerprint baselines (quick and full) and commit them.

### Order and dependencies

| Task | Depends on | Size |
|---|---|---|
| M0.1 Requirement expressions | — | M |
| M0.2 Knowledge and experiences | M0.1 | M |
| M0.3 Stations by traits | — | M |
| M0.4 The new tree | M0.1, M0.2, M0.3 | S |
| M0.5 Night outside, pointers, hints | M0.2 | M |
| M0.6 Badges and menu highlight | M0.2 | M |
| M0.7 Light at stations | M0.3 | S |
| M0.9 Coconuts at the start | — | S |
| M0.8 Docs, element map, checks | all | S |

M0.1 and M0.3 can go in parallel; M0.1 and M0.3 are refactors and are proven with the fingerprints alone before the
behavior changes of M0.4-M0.7. M0.9 goes last, since it is the only one that changes the baselines.

## Concerns and open questions

1. ~~The campfire from the torch?~~ — decided 2026-12-01: yes, `requires: "torch"`.
2. ~~Coconuts gate the hammer~~ — decided 2026-12-01: coconuts on the ground at the start (see *Coconuts at the
   start*): 1-2 under each adult palm, palms forced on every map (a minimum proportional to the land area), rot and
   sprout in twice the time (the palm grows as today); the constant of palms per land area taken from today's
   generator, adjusted later.
3. ~~Test map~~ — decided 2026-12-01: it starts with all knowledge learned.
4. ~~Pointers~~ — decided 2026-12-01: the list in *Hints* is approved; several lines per pointer, repeated until its
   goal is learned, with 10 seconds between two repetitions.
5. **Badges and things made before milestone 0:** there is no saved game, so nothing to migrate.
6. **The "fire" trait** on the campfire and the bonfire only for now; the kitchen's hearth and the oven join it in
   milestones 1 and 3.
7. ~~The fence and gate built with the knife carried~~ — decided 2026-12-01: yes; without a knife they cannot be built.
8. **Sleeping in the hut and the mind** is decided with milestone 1 (well-being).
9. ~~The badges' icon on the clock~~ — decided 2026-12-01: none; the window opens only with the B key, and it shows
   the earned badges and empty places for the missing ones (a dark silhouette of the icon with a question mark; its
   name on hover, no hint).

## Added during the review (2026-12-02)

Things asked for while testing milestone 0 by hand, in the same pull request:

- **Notifications on the right**: queued text (thoughts and clues, 5 s each, FIFO) and cards (badges earned); nothing
  at the top center; no "I got …" lines.
- **More clues toward the coconut**: walking near one (each line once, 90 s apart), getting the knife, gathering stones
  while carrying coconuts and the other way round.
- **Workshop**: a new option flashes its rung and its icon once, the first time it shows.
- **Thrown stones** (at fruit trees and animals) land 2-5 cells away after their flight, each in its own spot.
- **Wildfire** reaches wooden builds and burnable things on the ground, burns the character nearby (it can die), and
  scorched ground gets its color back in 10 days (the charcoal stays).
- **Fix**: the wetland's low meadow had its traits inside a comment and mud was not walkable, so animals got trapped
  there and starved (new fingerprint baselines for the normal maps).
- **Enter** uses what is in the hand on the character itself (`self` trait): eating and drinking say a line for now
  (hunger, thirst and medicines in milestone 1).
- **New game icon** (a hut, a pine and a fruit bush); the element map gets a How to play tab (first), a table of
  Ctrl+click combinations, hides disabled things (pickaxe, house) with a guard in its build, and a cleaner header.
- **Lightning storms** stay for milestone 3.
