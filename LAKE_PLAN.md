# Plan: a guaranteed lake of useful size, near the middle of the continent

Status: **pending** (agreed on 2026-11-30, to be done in its own pull request). Read [ARCHITECTURE.md](ARCHITECTURE.md) and
[BEHAVIOR.md](BEHAVIOR.md) first.

## The problem

Land animals need fresh water to drink: every deer, peccary, small mammal, rabbit, jaguar and fox goes back to the lake
again and again, and the caiman lives in it. On some maps the only lake is a **pond of 2-3 cells**. All the land fauna
then crowds around it (it is the only place to drink), the caiman has no room (its population drops to 0), and the
whole map's ecology depends on a single tiny spot.

## Why it happens

`generate()` in `src/world/generator.js`:

1. Builds the continent and the sea from noise. A small hole in the land that is not joined to the sea becomes fresh
   water (`computeLakes()`: water not connected to the sea).
2. Then, `for (let source = existingSources; source < waterSources; source++)` digs a lake **only if there is no fresh water
   yet** (`existingSources = world.freshWater.some(Boolean) ? 1 : 0`). So any tiny pond left by the noise counts as "the
   lake", and no proper one is dug.
3. When it does dig, it picks **the inland cell farthest from any water** on the whole map
   (`world.toWater[i]` maximum). That cell can be anywhere, often far from the middle, and the radius is
   `min(cellsFor(2), cellsFor(toWater - 2))`, so on a narrow continent it can still be small.

The test map is not affected: it always gets a fixed lake near the center (`world.testMap` branch).

## What to change

1. **Measure the real lake.** After the base terrain is classified, compute the fresh-water bodies (connected components
   of water not joined to the sea) and the size of the largest one, in cells.
2. **Minimum size.** If the largest one is smaller than a minimum, dig a lake anyway:
   - target radius **about 2.5 reference cells** (`cellsFor(2.5)` grid steps, roughly 20 reference cells of water);
   - if the place chosen has less room, shrink the radius, but **never below about 1.5 reference cells**, and if even that
     does not fit, try the next best place rather than dig a pond;
   - small ponds left by the noise stay as extra drinking spots (they no longer count as the lake).
3. **Near the middle.** Choose the place among the inland cells **within the central 40% of the continent's radius**
   (distance to the map center, `wrapDistance(i, idx(0, 0))`, against the continent radius `Rc` already computed in
   `generate()`), taking the one farthest from water there. Only if no cell in that area has enough room, widen the area
   step by step (60%, 80%, the whole map).
   - An alternative to compare: a score `toWater[i] - k · distanceToCenter(i)` over all inland cells (one pass, no
     widening), with `k` tuned so the lake lands near the middle on most seeds.
4. **Shape.** Keep the current round dig (`cellsAround(c, r)` set to the shallow terrain), optionally bent with the existing
   `wobble`/`fine` noise so it does not look like a perfect hexagon.
5. Recompute distances (`recomputeDistances()`) after digging, as now.

## Effects to check

- **Every normal map changes** (terrain, then placement of plants and animals): the fingerprints change for all seeds.
  Regenerate `tools/baseline-quick.json` and `tools/baseline.json` in the same pull request.
- Simulate 2-3 years (156 days) on seeds 1 and 42 and on a few seeds that had a pond as their only lake (look for one with
  the population chart: caimans at 0 and every land animal near one spot). Compare the land animals' numbers and check that
  caimans keep a population.
- The places where animals are placed at the start depend on the lake (`world.lakeShore`, `drinkEdge`, spawners that need
  a forest reaching the lake): check that small mammals, deer and peccaries are still placed in sensible numbers.
- The character's starting spot (`placeCharacter`) and `safeSpot()` (water not far) should still find good cells.
- Update BEHAVIOR.md (the world generation section: the lake's minimum size and place) and ARCHITECTURE.md if the
  generator's description changes.

## Open questions for that pull request

- The minimum and target radius (2.5 reference cells proposed): check with a few maps that it looks right with the
  continent sizes the generator makes.
- Whether very large worlds (bigger radius) should get a bigger lake or a second one (`biome().waterSources` already
  allows more than one source).
