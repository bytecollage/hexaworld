# Task list

Status: open list (2026-11-30). Each task says why, what, and what it depends on. The buildings and the path of
knowledge are designed in [BUILDINGS_PLAN.md](BUILDINGS_PLAN.md), **under review**: tasks marked *(plan)* wait until
that review is done. When a task is done, move it to "Done" with the pull request.

Sizes: S (an afternoon), M (a day or two), L (several days).

## Ecosystem balance

### E1. Fish that keep their numbers (M)

**Seen** (5-year simulations, seeds 1 and 42, 52-day year):
- Small fish go from 35 to about 46 in the first summer, then **crash to the immigration minimum (5) in the first
  autumn** and stay there for good.
- Once there are only 5, births nearly stop (about 6 a year: two or three pairs).
- In 5 years on seed 1: 233 fish eaten (gulls 102, herons 57, sharks 44, foxes 15, eagles 13, jaguars 2) against 158
  born; schools of fish stay at 2.
- Herons and gulls then live at their own minimum, starving and being replaced by immigrants.

**Why:** fish breed only in spring and summer and by pairs, so a low population cannot come back; their
predators hunt all year.

**Proposal (to tune in simulations):**
1. **More fish and more spawning:** a bigger start (about 1.5×), spawning in spring, summer and autumn, bigger
   litters (fish lay many eggs), a higher carrying capacity.
2. **The open sea refills the coast:** fish arriving from outside every season (not only in spring) up to a larger
   minimum (about 40% of the start instead of 15%), as fish swim in from the ocean.
3. **Less pressure on them:** gulls eat crabs and fish washed up first and fish only when hungry; herons' hunger
   cycle a bit longer.
4. Check that herons and gulls then hold their numbers without immigration.

### E2. Beehives that renew themselves (S)

**Seen:**
- Beehives hold their numbers but do not grow: seed 1 goes 7 → 10 → 7, losing hives to old age (5 in 5 years), fallen
  trees (2) and lack of flowers (2); seed 42 goes 6 → 4 → 10.
- New hives only come from **splitting** (spring, a hive at least a year old with **8 or more flowers within 5
  cells**, 50% chance, up to 1.6× the start), and they never come from outside (`immigrates: false`). A map with
  few flowers near its trees slowly loses them.

**Proposal:**
1. **Swarms:** each spring and summer, if there are fewer hives than at the start, a swarm settles in another adult
   tree with some flowers nearby (anywhere on the map, not only near an existing hive), even if no hive can split.
2. Easier splitting: 6 flowers instead of 8.
3. Check the trend over 5-10 years on several seeds.

### E3. Opossums on some maps (S)

On seed 1 opossums stay at the immigration minimum while the other small mammals do well. Look at where they live
(near fox burrows?) and what kills them.

## World generation

### W1. More lakes and wetlands on bigger maps (M)

**Why:** a normal map always gets exactly one lake and one wetland. When the radius grows (it is fixed at 100 for
now) the land grows with the square of the radius, so a fixed count, or one that grows with the radius, leaves big
maps dry. Water should keep the same density per land area at any size (agreed 2026-12-01: by land area, not by
radius).

**Rule: a water budget from the land**
1. Count the continent's land cells after shaping it. `lakes = land / LAND_PER_LAKE`,
   `wetlands = max(1, land / LAND_PER_WETLAND)`. Calibrate both constants so that a radius-100 map gives exactly
   1 lake and 1 wetland (so today's maps and the fingerprint baselines do not change). A seed with a smaller
   continent gets less water.
2. **Fractions**, the same for lakes and wetlands: the whole part gives pieces of normal size; a remainder of
   **0.5 or more** adds one more piece with that fraction of the normal area (0.7 → a lake at 70%); a remainder under
   0.5 is shared among the other pieces, which grow a little. So no piece is tiny (half a lake has a radius of about
   1.8 reference cells, above `LAKE.minRadius` 1.5).
3. **Variety:** each piece gets a size factor 0.8-1.2 from the seed, then they are scaled back so the total stays the
   budget.
4. **Placement, one piece after another:**
   - the first lake where it goes now (central part of the continent, far from the sea);
   - each next lake at the land cell farthest from both the sea and the water already placed (spread over the
     continent, not clustered), keeping `LAKE.seaGap`;
   - each wetland in open land, 8-30 reference cells from its nearest lake and away from the other wetlands;
   - lakes left by the noise that pass the size and sea-distance checks count toward the budget by their area; only
     what is missing is dug.

Expected, with the average land of each size ("1 + 0.6" = one normal piece and one at 60%):

| Radius | Lakes | Wetlands |
|---|---|---|
| 100 | 1 | 1 |
| 150 | 2 (+0.25 shared) | 1 |
| 200 | 4 | 1 + 0.8 |
| 250 | 6 (+0.25 shared) | 2 + 0.8 |
| 300 | 9 | 4 |

**Code:**
- `world.wetland` becomes a list (`world.wetlands`); `floodWetland` (src/sim/weather.js) floods each one.
- `shapeFreshWater` (src/world/generator.js) digs in a loop over the budget, each piece with its own `blobReach`
  outline.
- The `waterSources` fallback in `generate()` (a lake dug at the land cell farthest from the water) folds into the
  same budget.
- BEHAVIOR.md (*World*) and ARCHITECTURE.md (fresh water at generation) describe the rule.
- Check: a radius-100 map unchanged against the baselines; bigger radii by hand (they need `RADIUS_MAX` raised for
  the test).

## Buildings and knowledge *(plan: wait for the review of BUILDINGS_PLAN.md)*

| # | Task | Depends on | Size |
|---|---|---|---|
| B1 | **Generic stations**: the workbench's station rules (`station`, `workTools`, menu group only next to it) for any building | — | M |
| B2 | **Bow and arrows** at the workbench (arrows with feathers and a sharp stone or sharpened bone tip) | — | M |
| B3 | **The character's food**: hunger, nourishment per food, eating, the Food ring real, starving | — | L |
| B4 | **Spoilage**: food rots with time; cooking, drying and storage slow it | B3 | M |
| B5 | **Kitchen** (learned from the workbench and the campfire): cooked food, stews, dried meat | B1, B3, B4 | L |
| B6 | **Oven** (after the kitchen, with stones and mud): pottery (clay pot, storage jars, cooking pot, bricks) | B1, B5 | L |
| B7 | **Ore and metal**: an ore source (bog iron from the wetland's mud?), smelting in the oven with charcoal | B6 | M |
| B8 | **Metal pickaxe** (the hidden pickaxe comes back) and ore veins in outcrops | B7 | M |
| B9 | **Saw and planks** | B7 | M |
| B10 | **House** back in the build menu after the saw, with planks | B9 | S |
| B11 | **Workshop** (shares the workbench's menu group): metal tools with more uses, speed and strength | B1, B7, B9 | L |
| B12 | **Pen and taming** (after the cage and the fence) | B1 | L |
| B13 | **Stable** for tame animals | B9, B12 | M |
| B14 | **Seeds and fields** (wild grain from tall grass; fields that grow with water and seasons) | B3 | L |
| B15 | **Granary**: food that does not spoil through the winter | B4, B9, B14 | M |

The menu: the workbench and the future workshop share one menu group (agreed 2026-11-30): the workbench's group
grows into the workshop's, without a new rung. The code keeps the name `workshop` for the whole crafting menu.

## Tools and documentation

### T1. Verb help generated in the element map (M)

`tools/elements/build.js` writes some of the "what each held thing does" help by hand (`verbDocs` and the `H(...)`
lines). Generate it from the content instead: each verb declares its targets and effect next to its code
(`src/player/verbs.js`) or in the content traits, so a new verb or target appears in hexaworld.html by itself.

### T2. Faster fingerprints (S)

The quick check now takes about 7 minutes (it reaches the first winter of the 52-day year). Look for a shorter case
that still covers a winter, or run the cases in parallel processes (each case is already independent).

## Done (2026-11-30)

- 13-day seasons, ecosystem balance, desert disabled (#5).
- Workbench, Containers menu, backpack; the pickaxe hidden (#6).
- Weather and the moon, rain and mud, lakes inland and the wetland, sharks and jaguars in the water (#7).
