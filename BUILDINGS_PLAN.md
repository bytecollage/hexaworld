# Plan: buildings and the path of knowledge

Status: **draft for review** (2026-11-30; review in progress since 2026-12-01: decisions and open points are in
"[Review notes](#review-notes)" at the end). Nothing here is implemented yet unless the table in "Where we are" says so.
The task list (TASKS.md) points here; implement only what has been reviewed. Read [BEHAVIOR.md](BEHAVIOR.md) and
[ARCHITECTURE.md](ARCHITECTURE.md) first.

## The idea

The character starts with bare hands and climbs a path of knowledge: each thing made opens the next, and a few
**buildings** mark the big steps. A building is not only shelter or storage: it is a **station**, a place where new
things can be made, as the workbench already is. Each step should feel earned: it needs what the step before gave
(materials, tools, knowledge) and it changes how the game is played (better food, more storage, stronger tools,
animals, crops).

The steps, in order:

1. **Hands and fire**: gathering, stones, torch, campfire, bonfire.
2. **Crafts**: rope, sharp stone, knife, hammer, tanned hide, resin, basket, jar, hut, fence.
3. **Workbench**: wooden and stone tools and weapons, traps and cages, the chest, the backpack; and the **kitchen**.
4. **Kitchen**: cooked, more nourishing food that keeps longer.
5. **Oven** (after the kitchen, with stones and mud): pottery and **metal**.
6. **Metals**: the metal pickaxe (more stone and more ore) and the **saw**.
7. **House** (back, after the saw) and **workshop**: metal tools, stronger and longer lasting.
8. Two branches that can grow alongside from the workbench on: **animals** (trap → cage → pen → stable) and
   **farming** (gathering seeds → field → granary).

```mermaid
flowchart TD
  hands[Hands and fire] --> crafts[Crafts: rope, sharp stone, knife, hammer, hide, resin]
  crafts --> bench[Workbench]
  bench --> tools1[Axe, shovel, spear, bow and arrows, trap, cage, chest, backpack]
  bench --> kitchen[Kitchen]
  mud[Mud, scooped with the jar] --> oven
  kitchen --> oven[Oven]
  oven --> pottery[Pottery: big vessels, pots]
  oven --> metal[Metal, from rock and charcoal]
  metal --> pickaxe[Metal pickaxe]
  pickaxe --> ore2[More rock]
  metal --> saw[Saw]
  saw --> house[House]
  metal --> workshop[Workshop: metal tools]
  tools1 --> pen[Pen: taming] --> stable[Stable]
  saw --> stable
  bench --> seeds[Seeds] --> field[Field] --> granary[Granary]
  saw --> granary
```

## The rule of knowledge and the milestones (agreed 2026-12-01)

**The whole game grows from one mechanic: knowledge opens possibilities.** Nothing can be made before the character
has learned what leads to it, by doing it. Examples:

- no kitchen before the character has **tried to cook something on a fire**;
- no cage before having made a **trap**;
- no knife before having learned to **sharpen a stone**.

The chain, as it already works today:

1. The game starts with **raw elements**: wood, grass, stones, fruit…
2. They are turned by hand into **crafted elements** (rope, sharp stone…), which give the knowledge to make the first
   **tools** (stone knife and hammer); along another line the character learns **containers** (basket) and **simple
   builds** (fence and gate).
3. All that gives the knowledge for **more complex tools**, but they need the **workbench**: once there is one, the
   axe, the shovel and the spear can be made.

Everything else in this plan must be ordered the same way, logically: each new thing is learned from things made
before it, and every step opens new possibilities in the game.

**Milestones.** The plan is split into **knowledge milestones**, and each milestone is one implementation milestone:
designed, reviewed and built as a whole before the next one starts. Proposed first milestone: **food** (the
character's hunger and eating), **farming** and the **garden**, ending with the **kitchen**. The order of all the
milestones is proposed in the next section.

## Milestones (proposal, 2026-12-01)

Each milestone builds only on what the one before left, and changes how the game is played. The numbers in brackets
(A3, C10…) point to the [Review notes](#review-notes); each milestone lists its own concerns, questions and things to
define, to settle when that milestone is reviewed.

| # | Milestone | Opens | Learned from (what leads into it) |
|---|---|---|---|
| 0 | Hands, crafts, stone tools, workbench | what exists today | — |
| 1 | Food, garden and kitchen | hunger, cooking, seeds, garden, kitchen | fire, knife, shovel, jar, workbench |
| 2 | Hunting and animals | bow and arrows, lasso, pen, taming | rope, hide, bone, feathers, trap, cage, fence; food from 1 |
| 3 | Mud and the oven | rock from outcrops, stored mud, oven, pottery, lightning | the kitchen (1), stones, mud |
| 4 | Metal | smelting, metal pickaxe, saw | the oven (3), charcoal |
| 5 | Worked wood and big buildings | planks, house, stable, granary, forge | the saw (4), taming (2), the garden (1) |
| 6 | Mining | digging the rocky ground of used-up outcrops; brick buildings | the metal pickaxe (4) |

Milestones 2 and 3 could swap: 2 goes first because it needs no new world systems, but 3 first reaches metal sooner.

**Learning by doing, not only by making.** Several pieces of knowledge come from **actions**, not from things made:
cooking on a fire, sowing, gathering charcoal, a failed try at smelting with wood. Today the `known` set only holds
things made (recipes and builds). Proposal: widen it to **experiences** (for example `learn("cookedOnFire")`), which
recipes and builds can `require` like anything made. It would also settle A3 ("having scooped mud" becomes a valid
experience). — **Agreed in principle** (2026-12-01: the hammer is learned from cracking a coconut with stones, the
jar from opening a coconut); the exact mechanism is settled with milestone 0's reorganization.

**Several paths to the same knowledge** (agreed 2026-12-01): a thing may be learned in more than one way (for
example the hammer: from cracking a coconut with stones, or another path). Today `requires` is a list where **all**
are needed.

**Requirements as logical expressions** (agreed 2026-12-01): each element (a piece of knowledge, a resource) is a
true/false value, and a recipe's or build's requirement combines them with **and / or**, so more complex situations
can be written, for example:

```
(knowledge1 || knowledge2) && (resource1 || resource2) && resource3
```

**How it is written** (decided 2026-12-01, the choice left to what is easiest to implement and to add content with):
**a string** in the content file, the way it reads, for example
`requires: "(crackedCoconut || knife) && rope"`.
- It is the easiest to write and to read for whoever adds an element: no nested structures to get right.
- A small shared parser (names, `&&`, `||`, parentheses; `&&` binds tighter than `||`) turns it once into a tree, in
  `finalizeRegistry()`; the same function is used by `tools/validate.js` (every name must be registered, and the
  parentheses must close) and by the element map (`tools/elements/extract.js`), which draws each "or" as alternative
  arrows. A syntax error is reported by the validator, not found while playing.
- A **plain list** stays valid and means "all of them" (`requires: ["knife", "hammer"]` is `"knife && hammer"`), so
  today's content keeps working without changes.

Open (to settle when it is implemented, in milestone 0's reorganization):
- **What a "resource" means in it:** today there are three different things: `requires` (knowledge, never spent),
  `tools` (one of them carried, not spent) and `cost` (spent). A resource in the expression is "carried" (true if
  there is at least one); **what is spent stays in `cost`**. An "or" in what is spent already exists in a simple form:
  material categories (`materials`, `MATERIAL_TYPES`: `fiber` is grass or agave fiber); it could grow from there.
- **What the player is told** when it is false: the hover text and the character's line have to explain an
  expression ("first make a knife, or crack a coconut", "I need rope").
- **Badges:** which part of the expression is a badge (knowledge only, not resources).

### Knowledge badges, hints and the menu (agreed 2026-12-01)

- **Badges:** every piece of knowledge the character gets is a **badge**, shown in a **new section of the game opened
  with the B key** (free today): it shows the badges earned and empty places for the ones still to earn, so the
  player knows there are things left to do (details in MILESTONE_0.md).
- **Every learning gives a hint**, so the player understands that something changed, in the character's voice
  (`notify`, first person). Examples:
  - at the start the player does not know the character needs water: "I need some water", "I'm thirsty"…;
  - picking up a coconut: "I need to crack this open", "Maybe I can open this"…;
  - lighting a torch: "I think I can do it better"…
  Open: a list of lines (`SAY`) per learning, written with each milestone.
- **The menu shows the change:** each learning opens new things in the menu; the **group (rung) that changed gets a
  brief highlight**, and the **badge earned is shown** for a moment. The badges window is new and opens only with
  the B key (no icon on the clock); the test map starts with every badge (see MILESTONE_0.md).
- The hint "I need some water" implies **the character's thirst**, which does not exist today. — **Answered**
  (2026-12-01): thirst comes in **milestone 1**, with hunger (see there).

### Milestone 0 — Hands, crafts, stone tools, workbench (exists)

Details and implementation tasks: [MILESTONE_0.md](MILESTONE_0.md). Implemented on `feature/milestone-0` (2026-12-01),
waiting for the manual test and the fingerprints.

What the game has today, to **reorganize** into clear steps under the rule of knowledge before building on it:

1. **Raw elements and fire:** wood, grass, stones, fruit, berries; torch, campfire → bonfire.
2. **Crafted elements:** rope, sharp stone; with fire: resin, tanned hide; with the knife: sharpened bone.
3. **Stone tools:** knife (from the sharp stone), hammer (from cracking a coconut with stones).
4. **Containers and simple builds:** basket (rope), jar (shown once two open coconuts are in the inventory), fence (rope +
   knife) → gate, hut (after a night spent outside).
5. **Workbench** (knife + hammer): axe, shovel, spear, trap → cage; chest (learned from the basket, made at the
   workbench); backpack (learned from the basket and the tanned hide, made anywhere).

Decisions (2026-12-01):
- **Campfire:** learned from the **torch** (its hint: "I think I can do it better").
- **Coconuts at the start:** every new world starts with coconuts on the sand under adult palms (1-2 under each; palms
  forced so every map has enough: a minimum proportional to the land area), so the hammer (and the workbench) can be
  reached in the first days. Coconuts rot, and sprout, in twice the time of fruit (usable for longer); the young palm
  grows as today. Picking one up the first time hints there is water
  inside; opening it drinks the water ("This water tastes good"). See MILESTONE_0.md.
- **Hammer:** learned after **using stones to crack a coconut** (it may have other paths too).
- **Jar:** the knowledge comes with the same experience as the hammer (**cracking a coconut**); the jar **shows in
  the menu once there are two open coconuts in the inventory** (its cost), as any learned recipe shows once its
  materials are there. No counter is needed.
- **Coconuts** are opened **only with stones** at first, and **later with the hammer**: no longer with the knife, the
  axe or the pickaxe (a change of today's behavior: `accepts.combine` of the coconut).
- **Chest:** **learned from the basket**, **enabled by the workbench**: `station: "workbench"`, made next to one like
  the axe, carrying the knife and the hammer, each job wearing them. The basket is the first container of objects,
  and that is what teaches it.
- **Backpack:** also learned **from the basket**, at the same moment as the chest, but it also needs the **tanned
  hide** learned before (`"basket && tannedHide"`). It needs no heavy work on materials: it is enough to carry the
  rope and the tanned hide, and the character **makes it anywhere** (no station).
- **Hut:** learned from the experience of **a night spent outside a shelter**: it counts when the character is
  **awake outdoors at midnight** (not in a shelter, not sleeping) (now, in milestone 0; it replaces
  "rope + knife"). Its hint gives the reason: "I need a place to hide at night", "I cannot spend another night out
  here"…
- **Fence:** learned from **rope + knife** (rope to tie, the knife to cut and point the posts); built carrying the
  knife. The "axe or knife carried" goes away, since the axe only comes later.
- **Gate:** learned from the **fence**, as today.
- **What counts as light at a station:** inside the light circle of a fire, or the torch in the hand; a lightning
  flash does not count.
- **Light at a station is checked all the time:** if the light goes (the fire goes out, the torch leaves the hand,
  the character walks out of the light) the job is interrupted, as any interrupted job (nothing spent).
- **The workbench's menu group stays empty** until something is found that belongs there.
- **Working at a station at night needs light** (the light of a fire, or the torch in the hand), for every station,
  the workbench included; without it the character says so ("It is too dark to work here", "I need some light to
  see what I am doing"…). This settles C8.
- **Pickaxe and house stay disabled** and shown nowhere (no menu, no element map entry as available), keeping their
  implementation in the code until milestones 4 and 5.
- **Things in use:** **charcoal** is fuel for the campfire and the bonfire (it is used today); **tanned hide** is for
  the backpack. Still with no use: the sharpened bone and feathers (the arrows, milestone 2) and mud (milestone 3; scooping it already gives a hint that it will be useful
  later, see *Oven*).

Concerns, questions and things to define:
- Open: whether sleeping inside the hut later also lifts the mind (milestone 1).
- **Hints for milestone 0:** each existing learning needs its line and badge (water and thirst, coconut, torch,
  fire, rope, sharp stone…): the full list is written when milestone 0 is reorganized.
- **Disabled things in the element map:** the pickaxe and the house are hidden from the game; check that the element
  map (hexaworld.html) does not show them as reachable either.
- **Generic stations** (TASKS B1; agreed 2026-12-01, see *Shared rules for every building*): stations described by
  **traits**, so any station sharing a trait serves the same purpose. Today the rules name the workbench (`STATIONS`,
  `nearWorkbench`, `awayFromBench`, and the lines in `cannotMake` and `whyNot`); they have to be generic before
  milestone 1 adds cooking on the fire and the kitchen.
- **Light at a station:** a behavior change for the workbench, to write in BEHAVIOR.md when implemented.

### Milestone 1 — Food, garden and kitchen

**Why first:** it gives a meaning to everything else: hunting, gathering and storing start to matter.

1. **Real hunger** (the Food ring goes down) and a **gesture to eat**; **thirst** (agreed 2026-12-01): it does not
   make the character hungry, it **lowers health and well-being (the mind ring)**, and it is the first thing the
   character learns ("I need some water", "I'm thirsty").
2. **Cooking on the fire** (`station: "fire"`): roasted meat, roasted fruit: the knowledge "cooking".
3. **Spoilage:** raw food rots; cooked food keeps longer.
4. **Seeds:** wild grain from cutting tall grass with the knife (fruit and berries already sow).
5. **Garden:** learned from the shovel + having sown something; watered with the jar, protected by a fence.
6. **Kitchen** (closes the milestone): learned from the workbench + having cooked on the fire + the jar; stews, dried
   or smoked meat for the winter.

Concerns, questions and things to define:
- **Hunger** (D13): how fast it drops, in game days or real minutes (a day lasts 6 minutes and stands for a week);
  what each food gives; what starving does (health loss? slower work? does the mind ring come in?); does it drop
  while sleeping or inside the house?
- **Thirst** (decided 2026-12-01): **no ring** for water (it is seen through health and mind, and the hints), and the
  character **can die of thirst**. Open: how fast it grows; how the character drinks (a click on a lake's edge,
  water from the jar; the sea is salty); how much health and mind it takes; the death notice.
- **The mind ring (well-being)** (decided 2026-12-01): it goes down with **thirst**, with **attacks by predators**,
  just with **being watched by the jaguar**, with **nights spent outside a shelter** and with **days without
  sleeping**. Open: how much each one takes, what raises it again (sleeping in a shelter, time, fire, cooked food?),
  what a low mind does (slower work, the character's lines, health?), and whether hunger moves it too.
- **Sleep:** "days without sleeping" needs the game to count the days since the character last slept (today sleeping
  is only a way to skip the night): how many days before it hurts the mind, and whether sleeping outside (without a
  shelter) counts.
- **Coconut water:** opening a coconut drinks its water (milestone 0 only says a line); here it also quenches
  thirst.
- **The hint towards the coconut** (decided 2026-12-01): when the character first drinks at a lake, a hint leads them
  to the coconut, whose shell can carry water (the jar): "If only I could carry some water with me…", "A coconut
  shell could hold water"… The coconuts lying under palms at the start (milestone 0) are there for it.
- **The gesture to eat** (A4) — **decided** (2026-12-02): **Enter uses what is in the hand on the character itself**
  (the item's `self` trait). Already in the game since milestone 0 with lines only ("Tasty", a drink from the jar); in
  this milestone eating and drinking feed hunger and thirst. Later **medicines** and other things applied to the
  character use the same key and trait (healing, curing a sickness from raw food…).
- **Sickness from raw food:** yes or no? If yes, what it does and how long it lasts.
- **Does cooked food heal**, or only feed?
- **Cooking on the fire:** a recipe at the fire (one meat → one roasted meat, a few seconds), or putting food on the
  fire by hand like fuel?
- **Spoilage** (C10): the freshness of a stack and how merging works; which foods rot and how fast; whether the chest,
  the house, the cage and trap bait are affected; what rotten food becomes (nothing, compost for the garden?).
- **Seeds:** a new item (wild grain), or is the grain itself the food and the seed? Which plants does the garden
  grow: only grain, or also berries and fruit already sown today?
- **Garden:** a structure over cells (like the workbench) or ground turned with the shovel cell by cell? Does it need
  watering every day, does rain water it, does it follow the seasons (sow in spring, harvest in summer and autumn)?
  Do animals eat it (deer, rabbits) unless it is fenced?
- **Kitchen** (C9): its fire (fed like a campfire, or always lit while used?), footprint, cost, work tools (the
  knife?); which recipes are only possible there; where its recipes show in the menu (a new "Food" group, or inside
  the existing groups like the workbench's, question 5).
- **The hoe and the sickle:** in this milestone (stone ones), or later with metal?
- E15 (cooking on the campfire before the kitchen) and the "learning by doing" proposal are settled here.

### Milestone 2 — Hunting and animals

**Why here:** it needs no new materials (rope, hide, bone, feathers, resin) and it uses the food of milestone 1 to
feed the animals.

1. **Bow and arrows** at the workbench: the sharpened bone and the feathers finally get a use.
2. **Lasso** (rope, after the trap): catches peccaries and deer alive.
3. **Pen:** learned from the fence + the cage + the lasso; a trough; animals slowly become tame if they are fed.

(The stable waits for milestone 5: it needs planks.)

Concerns, questions and things to define:
- **Arrows** (C12): a separate, used-up item (one per shot)? Recovered on a hit, lost on a miss? How many per recipe?
  Does the bow wear by itself?
- **Bow:** its reach (9 cells before) and hit chance against the spear's; does it work against the jaguar and the
  shark as it used to, and on fish?
- **Lasso:** how it is used (thrown at an animal within some cells, like the spear?), its chance, whether the animal
  drags or escapes, and where a caught deer goes: it cannot fit in an inventory slot like a rabbit (led on a rope to
  the pen?).
- **Pen:** is it a new build, or a fenced area with a trough placed inside it (the fence already keeps animals in)?
  How the game knows an area is closed.
- **Taming:** which species (small mammals, rabbits, frogs, turtles, peccaries, deer?), how fast, what happens if
  they go hungry; do tame animals breed in the pen; do predators get into the pen (they do not cross fences today,
  birds fly over)?
- **What tame animals give** before the stable: meat when killed, or something renewable (eggs, wool…)?
- **Fingerprints:** tame animals live in the simulation; anything that changes wild animals' behavior needs new
  baselines.

### Milestone 3 — Mud and the oven

**Why here:** the oven is "mastered fire", the natural step after the kitchen.

1. **Outcrops give rock again** around them (before costs in stones grow).
2. **Mud can be stored.**
3. **Oven:** learned from the kitchen + stones + mud; it burns wood.
4. **Pottery:** clay pot (3 × the jar's water), cooking pot (better stews in the kitchen), larder, bricks.
5. **Lightning in summer storms**: it sets a pine forest on fire and leaves charcoal. Here so that the player has
   **seen** charcoal before needing it.

Concerns, questions and things to define:
- **Rock or stones:** is the rock that outcrops give the existing stones item, or a new item? How often it comes back,
  how much each outcrop holds in total, and what the player sees when one is running out.
- **The oven** (A3 settled: learned from the kitchen, mud only in its cost; a hint line when scooping mud): footprint, cost (how much mud),
  whether it needs to be lit and fed, and how long a firing takes.
- **Pottery:** which pieces exactly, their costs and times; does pottery wear or break?
- **Larder** (C11): a placed build like the chest, where food rots slower, instead of "a slot that keeps food".
- **Bricks:** made here but only used in milestones 5 and 6: keep them for later?
- **Lightning:** what the player sees and hears (flashes, a strike), where it strikes (the tallest pine, an adult pine
  grove), whether it can hit the character, whether the rain puts the fire out, and the rule "second rain of the first
  summer, then every two years" (from the seed, so always the same per world).
- **Fingerprints** (E16): rock coming back and lightning fires change the simulation: new baselines.

### Milestone 4 — Metal

1. **Smelting:** rock + charcoal in the oven gives metal; with wood it does not work, and the character says so: that
   is how they **discover** that charcoal is needed.
2. **First metal tools at the workbench:** pickaxe and saw (this settles A1, the saw ↔ forge cycle).
3. **The pickaxe** gets more rock out of outcrops.

Concerns, questions and things to define:
- **Discovering charcoal:** the failed try with wood (it spends the wood? the rock?) and the line the character says;
  is the knowledge "smelting needs charcoal" an experience that changes the recipe shown?
- **How much rock and charcoal per metal**, and how long it takes.
- **A way to make charcoal on purpose** (a charcoal pit) once the player knows where it comes from, or only from
  burnt trees (lightning and the torch)?
- **The metal pickaxe and the saw at the workbench:** costs, uses, and whether the workbench's work tools (knife and
  hammer) still apply.
- **The old stone pickaxe** (hidden today): removed, or kept as a weaker first pickaxe?

### Milestone 5 — Worked wood and big buildings

1. **Planks** (with the saw).
2. **The house** comes back (planks, maybe bricks).
3. **Stable:** tame animals safe, breeding.
4. **Granary:** the garden's harvest does not rot through the winter.
5. **Forge** (the "workshop", E14): better metal tools (knife, axe, shovel, spear, hoe, sickle) that last longer, work
   faster and hit harder.

Concerns, questions and things to define:
- **Name of the forge** (E14): `forge` or `smithy` instead of `workshop`, which is the code's name for the crafting
  menu.
- **Planks:** sawn from wood in the inventory (a recipe with the saw carried) or by sawing a felled trunk on the map?
- **The house's new recipe** and what happens to houses built before (they keep working).
- **Stable:** footprint, what it protects from, whether animals breed only there, what they give (meat, hide,
  feathers, eggs, manure for the garden?).
- **Granary** against the larder of milestone 3: what each one keeps and how much, so both are worth building.
- **Tool tiers:** a `tier` on the tool trait; how much more uses, speed and strength; does the forge menu share the
  workbench's group (agreed 2026-11-30) and how both are shown?

### Milestone 6 — Mining

Digging the rocky ground left by a used-up outcrop: opening a hole and getting rock out of it. Later, brick buildings.

Concerns, questions and things to define:
- **What a hole is:** a new feature on the map (drawn, blocking?), how much rock it gives, whether it ever runs out,
  whether it can be dug deeper.
- **Mining anywhere** on rocky ground or only where an outcrop was?
- **Which buildings use bricks**, and what they add (lasting longer, safer, warmer?).

## Where we are (2026-11-30)

| Thing | State |
|---|---|
| Fire: torch, campfire, bonfire | done |
| Crafts: rope, sharp stone, sharpened bone, tanned hide, resin | done (the sharpened bone has no use yet) |
| Knife, hammer, basket, jar, hut, fence, gate | done |
| Workbench (2 cells, a station: knife and hammer carried, each job wears both) | done |
| Axe, shovel, spear, trap, cage at the workbench; chest learned from the workbench | done |
| Backpack (learned from the workbench and tanned hide) | done |
| Bow and arrows | out of the game; the arrows will need **feathers** (birds already give them) |
| Pickaxe | in the game but hidden (`recipe.hidden`) until metals |
| House | in the game but hidden (`build.hidden`) until the saw |
| Mud (the jar scoops it after rain) | done; no use yet |
| Charcoal (left by burnt trees) | done; only burns |
| The character's hunger | **not yet**: the Food ring on the clock stays at 100 |
| Workbench menu | exists, empty; the workbench enables recipes in their own menus |

## Shared rules for every building

- **Stations.** A building that makes things is a station, like the workbench: recipes with `station: "<id>"` stay
  in their own menu group (tools, containers, food…) and appear only next to one of those buildings; the station
  may ask for **work tools** carried (and worn by each job). The workbench's mechanics (`STATIONS`,
  `nearWorkbench`, `workTools`) generalize to the kitchen, the oven and the workshop.
- **Stations by traits** (agreed 2026-12-01): a station is described by **traits** in its content file, and a recipe
  asks for a trait, not for a building. **Any station that shares the trait serves the same purpose.** For example
  (to define): a `fire` trait on the campfire, the bonfire, the kitchen's hearth and the oven (resin and tanned hide
  can be made at any of them); a `bench` trait on the workbench and later the forge (the axe can be made at either).
  Each station declares in its file how near the character must be, its name for the character's lines ("I have to
  be at a workbench for that") and its work tools, so a new station needs no engine change. Open: the trait names,
  whether a station may have several traits, and whether a trait can also carry a level (the forge as a better
  bench).
- **Menu.** The workbench and the workshop share one menu group (agreed): the workbench group grows into the
  workshop's when metals arrive, instead of a new rung. The kitchen and the oven could also show their own recipes
  only next to them, in a "Food" and a "Pottery and metal" group (to decide).
- **Footprint.** Buildings take several cells (`world.houseAt` already maps a cell to a multi-cell build): workbench
  2, hut 3, house 13. Each new building gets a footprint that fits what it is.
- **Learning.** Each building is learned from the things before it (`requires`), shows in the build menu only once it
  can be built or was built once, and stays known.
- **Wear.** Everything built lasts some years (`LIFE_DAYS`, in years) and the hammer takes it apart (`recover`).
- **Danger and night.** A building is not a shelter unless it says so (the hut and the house are); working at a
  station at night needs light (agreed 2026-12-01: a new rule, also for the workbench; the character says it is too
  dark).

## The buildings

### Workbench (done)

A rough table over 2 cells, built from Construction after the knife and the hammer. Next to it, carrying the knife and
the hammer: the axe, the shovel, the spear and the trap and the cage (in their own menus). Planned additions:

- **Bow and arrows**: the bow (wood + rope, or tanned hide for the string) and arrows (a stick, a sharp stone or
  sharpened bone tip and **feathers**). Bow and arrows came out of the game earlier; they come back here.
  The sharpened bone finally gets a use (arrow tips).
- **Kitchen**: the workbench is what lets you build it (see below).

### Kitchen

**Why:** food that is cooked is more nourishing, safer and keeps longer. It gives the character's hunger a reason to
care about more than "eat anything".

- **Needs first:** the **character's hunger and nutrition** (Food ring): today it is only shown. A food system: each
  food has a nourishment value; raw meat and fish nourish less (and may make the character sick, to decide), fruit and
  berries little; cooked food much more. Food spoils with time (fresh meat in a few days, fruit sooner; dried or
  smoked food much later).
- **Learned from:** the workbench and the campfire (and a jar, for water).
- **Build:** stones + wood + rope (a stone hearth and a table), 2-3 cells. It has its own fire (fed like the campfire).
- **Station "kitchen":** cooked meat, cooked fish, roasted fruit; **stew** (meat + roots or greens + water from a jar,
  later in a clay pot); **dried / smoked meat** (keeps through the winter). Work tools: the knife.
- **Gameplay:** hunting and gathering feed recipes; winter food becomes a plan (dry meat in autumn).
- **Open:** does raw food make the character sick? How many meals a day? Does cooked food also heal?

### Oven

**Why:** fire hot enough to bake clay and melt metal: the door to pottery and metals.

- **Learned from:** the kitchen (agreed 2026-12-01: "having scooped mud" is **not** a requirement; mud is in its
  cost). **Scooping mud gives a hint** that it will be useful later ("This mud could be shaped into something",
  "Maybe I can make something with this mud"…).
- **Build:** stones + **mud** (lots: a dome of mud over stones), 2 cells.
- **Mud** (agreed 2026-12-01): scooped from **lakes and wetlands**; it **can be stored** (inventory, chest, house) for
  the times without rain.
- **Fuel** (agreed 2026-12-01): it burns **wood or charcoal**. **Wood is enough for clay** (pottery); **metal needs
  charcoal**. The player has to **discover that by themselves** (how the game lets them find out: to define).
- **Station "oven":**
  - **Pottery** (mud): a **clay pot** for water (holds 3 times the jar), **storage jars** (a slot that keeps food
    from spoiling longer), a **cooking pot** (stews in the kitchen), **bricks** (later buildings).
  - **Metal** (agreed 2026-12-01): **rock gathered from the ground** goes into the oven (with charcoal) and gives
    **metal**, with **no kind of metal**: one generic metal, no ore item of its own, no copper/iron/bronze steps.
- **Where the rock comes from** (agreed 2026-12-01):
  - **Outcrops (rock mounds and monoliths) give rock around them naturally** from time to time, when there is none
    left around them: the player picks it up by hand.
  - With the **pickaxe** it is got more easily.
  - These sources are **not infinite**, but they hold **enough rock to carry the game up to mining** (to define):
    when an outcrop is used up, its ground stays **rocky, without the visible outcrop**, and the player can **dig a
    hole with the pickaxe** there and keep getting rock.
  - Open: whether this "rock" is the existing **stones** item or a new item.
- **Where the charcoal comes from** (agreed 2026-12-01): from **burning trees** (it exists today). The player may not
  know how, or never find out, so **summer storms have lightning** (flashes of light during the rain) and now and
  then **a bolt strikes and starts a fire in a pine forest**. Not frequent: in the **second rain of the first summer**,
  and then **every two years**. The burnt pines leave charcoal, and the player learns where charcoal comes from.

### Metals: the pickaxe and the saw

- **Metal pickaxe** (at the workbench or the workshop, with metal): breaks rock off outcrops (it is the hidden
  pickaxe, now made of metal): more rock, so metal stops being scarce; with it the player can also dig into the rocky
  ground left by a used-up outcrop (mining, see *Oven*).
- **Saw** (metal): cuts trunks into **planks**; planks are what bigger buildings need (house, stable, granary).

### House (exists, hidden until the saw)

13 cells, 20-slot storage (100 per slot), safe, sleeping, lasts 5 years. It comes back when the saw is known; its
recipe should then use **planks** (and maybe bricks) instead of only logs.

### Workshop

**Why:** with metal, every tool can be remade better.

- **Learned from:** metal (the first metal made in the oven).
- **Build:** planks + stones + metal, 3-4 cells (an anvil and a forge corner).
- **Station "workshop"** (shares the workbench's menu group): **metal tools**: knife, axe, shovel, spear, arrow tips,
  pickaxe, saw, and later farming tools (hoe, sickle). Metal tools **last much longer** (2-3 times the uses), **work
  faster** (chopping, digging, mining) and **hit harder** (spear, axe: more chance, more damage when fighting off a
  predator). Work tools: the hammer (and tongs, a small metal craft).

### Animals: from the trap to the stable

Today: the **trap** catches small animals alive and the **cage** keeps them (food and water from its slots). The step
between the cage and the stable is **taming**:

- **Pen** (learned from the cage and the fence): a fenced area with a **trough** (food) and water (a jar or a clay
  pot). Animals released in it do not run away; fed every day, they slowly become **tame** (a taming level per
  animal; it drops if they go hungry).
- **Stable** (learned from taming an animal, needs the saw: planks): shelter for tame animals, safe from predators at
  night. Tame animals give something: **peccaries** meat (they breed in the stable), **rabbits** meat and hide, maybe
  **birds** eggs and feathers, **deer** hide and antlers. Manure could later feed the fields.
- **Lasso** (agreed 2026-12-01): made from **rope**; with it the character catches **peccaries and deer** alive (the
  trap only catches small animals).
- **Open:** which species can be tamed (catchable ones today: small mammals, rabbits, frogs, turtles; with the lasso,
  peccaries and deer)? Do tame animals need to be fed by hand every day?

### Farming and the granary

- **Seeds:** cutting tall grass with the knife sometimes gives **wild grain**; fruit, berries, pine cones and
  coconuts already sow.
- **Field** (learned from seeds and the shovel): dug ground where seeds grow faster and give more; it needs water
  (the rain, or a jar or clay pot) and is eaten by animals unless fenced.
- **Granary** (learned from farming, needs planks): storage where food **does not spoil** (or spoils very slowly),
  for the winter.
- **Open:** a hoe and a sickle (stone first, metal later)? Do crops follow the seasons (sow in spring, harvest in
  summer and autumn)? Bread or porridge in the kitchen from grain?

## Systems the buildings need (in order)

1. **Generic stations**: the workbench's station rules for any building (`station`, `workTools`, a menu group shown
   only next to it).
2. **The character's food**: hunger, nourishment per food, eating (click a food in the hand), the Food ring real;
   starving hurts; later sickness from raw food (optional).
3. **Spoilage**: food items carry their age; they rot after some days (fresh meat, fish, fruit); cooking, drying,
   clay jars and the granary slow it down.
4. **Clay and rock**: mud as the oven's material (stored); outcrops that give rock again; lightning fires for
   charcoal; metal (one generic kind) as an item.
5. **Better tools**: metal versions of the tools with more uses, speed and strength (a `tier` on the tool trait).
6. **Planks**: the saw turns wood into planks; bigger buildings use them.
7. **Taming**: a pen, a taming level on animals kept in it, tame animals that stay and breed.
8. **Crops**: seeds, fields that grow with water and seasons, harvest.

## Questions to answer before implementing

1. **Order of the first steps:** kitchen right after the workbench (needs the food system first), or the bow and
   arrows first (no new system needed)?
2. **Food system:** how strict? Meals a day, how fast hunger grows, what starving does (health loss? slower work?).
3. **Sickness from raw food:** yes or no?
4. ~~**Ore source**~~ — answered 2026-12-01: rock from the ground, smelted with charcoal; one generic metal (see *Oven*).
5. **Menus:** kitchen and oven recipes in new groups ("Food", "Pottery and metal") shown only next to them, or inside
   the existing groups like the workbench's?
6. **Taming:** which animals (how they are caught: answered 2026-12-01, the lasso for peccaries and deer).
7. **Farming:** which crop (wild grain from tall grass?), and tools (hoe, sickle).

## Review notes

Points raised in the review of this plan (2026-12-01), checked against the code. Each one says its state: **open**,
or **answered** with the decision (the decision is also written in its section above). They are reviewed group by
group, A first.

### A. Contradictions and circular dependencies

1. **Saw ↔ workshop cycle.** The workshop is built from planks, planks come from the saw, and the plan lists the saw
   (and the pickaxe) among the workshop's recipes. — **Answered in part** (2026-12-01) with a general rule: everything
   is ordered by knowledge, each thing learned from things made before it, in milestones (see *The rule of knowledge
   and the milestones*). Still to settle when the metals milestone is ordered: where the first saw and the first metal
   pickaxe are made (at the workbench or the oven, so they come before the workshop).
2. **Peccaries in the stable** cannot be caught today (only small mammals, rabbits, frogs and turtles). — **Answered**
   (2026-12-01): a **lasso** made from rope catches peccaries and deer (see *Animals*).
3. **"Having scooped mud" as a requirement of the oven:** `requires` only counts things *made* (the `known` set), and
   scooping is not making. Proposal: drop it, since mud is already in the oven's cost. — **Answered** (2026-12-01):
   dropped as a requirement; scooping mud gives the character a line that hints it can be used for something later.
4. **"Eating: click a food in the hand"**: today a click on the hand stores what it holds in the inventory. Eating
   needs another gesture. — **Answered** (2026-12-02): the **Enter** key uses what is in the hand on the character
   (`self` trait); it says a line for now, and feeds hunger and thirst in milestone 1.

### B. Resources the plan takes as plentiful

5. **Stones are finite:** loose stones never come back and the pickaxe is hidden, while the kitchen, oven, workshop,
   house and bonfire all cost stones. — **Answered** (2026-12-01): outcrops give rock around them again from time to
   time, not forever but enough to reach mining; then the rocky ground can be dug with the pickaxe (see *Oven*).
6. **Charcoal only comes from setting a forest on fire**, and smelting needs it. — **Answered** (2026-12-01): lightning
   in summer storms now and then sets a pine forest on fire (second rain of the first summer, then every two years);
   wood is enough for pottery, charcoal is needed for metal, and the player discovers it (see *Oven*).
7. **Mud is seasonal:** rain only in spring and summer, and mud dries after 6 days. — **Answered** (2026-12-01): mud
   from lakes and wetlands can be stored for the dry times.

### C. New mechanics the plan presents as existing

8. **"Working at a station at night still needs light"** is listed as a shared rule, but it does not exist today, not
   even for the workbench: a new rule, or drop it. — **Answered** (2026-12-01): a new rule for every station, the
   workbench included, with a line of the character when it is too dark (see *Milestone 0*).
9. **The kitchen's own fire:** fires burn until dawn today. Is the kitchen fed like a campfire, or has it another
   rule? — **Open.**
10. **Spoilage against stacks:** a stack is `{ type, amount, wear }`. What age has a stack after merging old and fresh
    food? Proposal: a freshness field like `wear` (a merge keeps the older one), counted with `rotDays` (slower in
    winter) as fallen fruit already is. It also touches cages (captives' food) and trap bait. — **Open.**
11. **Storage jars as "a slot that keeps food"** would be a container inside a slot, which does not exist. Simpler: a
    placed larder, like the chest. — **Open.**
12. **Arrows as ammunition:** the `shoot` verb spends nothing. Is an arrow spent per shot, and recovered? — **Open.**

### D. Time scale

13. **"Meals a day", "fresh meat keeps a few days":** a game day lasts 6 real minutes and stands for a week. Hunger and
    spoilage should be written in game days or real minutes, not in meals. — **Open.**

### E. Names and order

14. **"Workshop" is already the code's name for the crafting menu** (`#workshop`, `renderWorkshop`): a building with id
    `workshop` would be confusing. Proposal: call it `forge` or `smithy`. — **Open.**
15. **Cooking on the campfire before the kitchen:** roasting meat and fruit at a fire (`station: "fire"`) gives hunger
    a point from the start; the kitchen adds stews and drying/smoking. It fits the rule of knowledge (no kitchen
    before having cooked on a fire). — **Open** (to settle in the first milestone).
16. **Fingerprints:** anything placed when the world is generated changes the seed's random sequence and needs new
    baselines; rock that outcrops give during the game and lightning fires change the simulation too, so the
    milestones that add them record new baselines. — **Open** (a note for implementation).
