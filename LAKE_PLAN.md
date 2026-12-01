# Plan: a guaranteed lake of useful size, near the middle of the continent and away from the sea (and a wetland)

Status: **implemented** on 2026-11-30 (`shapeFreshWater` in src/world/generator.js, `floodWetland` in src/sim/weather.js); this document stays as the record of why and how. Not done: a bigger or second lake on very large worlds. Read [ARCHITECTURE.md](ARCHITECTURE.md) and
[BEHAVIOR.md](BEHAVIOR.md) first.

## The problem

Land animals need fresh water to drink: every deer, peccary, small mammal, rabbit, jaguar and fox goes back to the lake
again and again, and the caiman lives in it. On some maps the only lake is a **pond of 2-3 cells**. All the land fauna
then crowds around it (it is the only place to drink), the caiman has no room (its population drops to 0), and the
whole map's ecology depends on a single tiny spot.

Two more problems seen with the weather (rain makes the lakes rise and leaves mud, `src/sim/weather.js`):

- **Lakes right by the sea.** Some lakes (dug or left by the noise) are only a strip of sand away from the sea. When the
  rain raises them they would join it and the lake would turn into sea (salty, no drinking). The weather already refuses
  to flood a cell next to the sea, as a stopgap, but such a lake then barely grows, and its mud and shore look odd
  between the two waters. Lakes should start **well inland**.
- **Ponds of 1-3 cells.** A pond left by the noise counts as the lake (see below): the land fauna crowds around it, and
  with the rain it becomes a big patch of mud with a puddle in the middle.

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
4. **Away from the sea.** Only cells at least **4-5 reference cells from the sea** (`world.toWater` counted against sea
   water only, or a distance to the sea computed once) can hold the lake, so a lake that rises 2 rings with the rain
   still keeps a band of land between it and the coast. Apply the same rule to the noise's own fresh-water holes: one too
   close to the sea is filled back with land (or kept only as a pond, not counted as the lake).
5. **Shape.** Keep the current round dig (`cellsAround(c, r)` set to the shallow terrain), optionally bent with the existing
   `wobble`/`fine` noise so it does not look like a perfect hexagon.
6. Recompute distances (`recomputeDistances()`) after digging, as now.

## A low area that floods with the rain (wetland)

Besides the lake, give each map a **low area**: a shallow basin of land (meadow or reeds, not water) that **fills with
water when it rains and keeps it for a few days**, then dries leaving mud like the lake's shore.

- **Where:** inland, away from the sea and from the lake (or next to it, as its overflow), on flat meadow. A noise
  channel or a second "lowest point" search can pick it; mark its cells in a world field (`world.lowland`, a
  `Uint8Array`) so the weather knows them.
- **With each rain:** its cells (the free ones, as the lake's flooding) turn into shallow water little by little during
  the rain, all of it by the end. It stays **about 3-5 days** (longer than the lake's rise, 1-2), then dries from the
  edges inward; the dried cells become **mud** (scooped with the jar, 5 each) and the mud dries back into meadow after
  `MUD_DAYS`, as on the lake's shore.
- **While it holds water** it counts as fresh water: animals drink there (`world.freshWater`, `drinkEdge`), so in spring
  and summer the fauna spreads over two water points instead of crowding one; frogs can live and breed in it (their
  zone follows `world.lake`), and herons can fish frogs there. When it dries, animals go back to the lake (goals
  through changed cells are already dropped by `groundChanged`).
- Reuse the weather's flood records (`world.weather.floods`: the cell, the ground it had, when the water goes back, when
  the mud dries) and `groundChanged()`; only the choice of cells and the longer stay are new.
- Plants on its cells: like the lake's rise, only free cells flood; tall grass and flowers around it could grow back
  faster after it dries (wet ground), if that is wanted.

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
- The minimum distance to the sea (4-5 reference cells proposed) and the wetland's size and days with water.
- Whether very large worlds (bigger radius) should get a bigger lake or a second one (`biome().waterSources` already
  allows more than one source).
