# Plan: buildings and the path of knowledge

Status: **draft for review** (2026-11-30). Nothing here is implemented yet unless the table in "Where we are" says so.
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
  oven --> metal[Metal, from ore and charcoal]
  metal --> pickaxe[Metal pickaxe]
  pickaxe --> ore2[More stone and ore]
  metal --> saw[Saw]
  saw --> house[House]
  metal --> workshop[Workshop: metal tools]
  tools1 --> pen[Pen: taming] --> stable[Stable]
  saw --> stable
  bench --> seeds[Seeds] --> field[Field] --> granary[Granary]
  saw --> granary
```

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
- **Menu.** The workbench and the workshop share one menu group (agreed): the workbench group grows into the
  workshop's when metals arrive, instead of a new rung. The kitchen and the oven could also show their own recipes
  only next to them, in a "Food" and a "Pottery and metal" group (to decide).
- **Footprint.** Buildings take several cells (`world.houseAt` already maps a cell to a multi-cell build): workbench
  2, hut 3, house 13. Each new building gets a footprint that fits what it is.
- **Learning.** Each building is learned from the things before it (`requires`), shows in the build menu only once it
  can be built or was built once, and stays known.
- **Wear.** Everything built lasts some years (`LIFE_DAYS`, in years) and the hammer takes it apart (`recover`).
- **Danger and night.** A building is not a shelter unless it says so (the hut and the house are); working at a
  station at night still needs light.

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

- **Learned from:** the kitchen, and **having scooped mud** (the jar on mud, after a rain).
- **Build:** stones + **mud** (lots: a dome of mud over stones), 2 cells. Burns **charcoal** best (charcoal from burnt
  trees exists; a way to make it on purpose, a charcoal pit, could come with it).
- **Station "oven":**
  - **Pottery** (mud): a **clay pot** for water (holds 3 times the jar), **storage jars** (a slot that keeps food
    from spoiling longer), a **cooking pot** (stews in the kitchen), **bricks** (later buildings).
  - **Metal**: ore + charcoal → **metal** (one kind for now: iron, or copper first if a bronze step is wanted).
- **Where the ore comes from (to decide):** the pickaxe needs metal, so the first ore cannot need the pickaxe. Options:
  - **bog iron**: scooping mud in the **wetland** sometimes gives an ore lump (real bog iron forms in wetlands: it
    ties the wetland, the mud and the oven together);
  - ore nuggets lying around outcrops, picked by hand or broken off with the hammer (few);
  - later, with the metal pickaxe, **ore veins** in outcrops give much more.

### Metals: the pickaxe and the saw

- **Metal pickaxe** (at the workbench or the workshop, with metal): breaks rock off outcrops (it is the hidden
  pickaxe, now made of metal) and opens **ore veins**: more stone and more ore, so metal stops being scarce.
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
- **Open:** which species can be tamed (catchable ones today: small mammals, rabbits, frogs, turtles; bigger ones
  would need a new way to catch them: a lasso, a bigger trap)? Do tame animals need to be fed by hand every day?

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
4. **Clay and ore**: mud as the oven's material; ore (bog iron first); metal as an item.
5. **Better tools**: metal versions of the tools with more uses, speed and strength (a `tier` on the tool trait).
6. **Planks**: the saw turns wood into planks; bigger buildings use them.
7. **Taming**: a pen, a taming level on animals kept in it, tame animals that stay and breed.
8. **Crops**: seeds, fields that grow with water and seasons, harvest.

## Questions to answer before implementing

1. **Order of the first steps:** kitchen right after the workbench (needs the food system first), or the bow and
   arrows first (no new system needed)?
2. **Food system:** how strict? Meals a day, how fast hunger grows, what starving does (health loss? slower work?).
3. **Sickness from raw food:** yes or no?
4. **Ore source:** bog iron from the wetland's mud, nuggets near outcrops, or both? One metal (iron) or copper then
   iron (a bronze age)?
5. **Menus:** kitchen and oven recipes in new groups ("Food", "Pottery and metal") shown only next to them, or inside
   the existing groups like the workbench's?
6. **Taming:** which animals, and how they are caught (only small ones today).
7. **Farming:** which crop (wild grain from tall grass?), and tools (hoe, sickle).
