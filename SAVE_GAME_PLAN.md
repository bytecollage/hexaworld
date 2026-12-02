# Saving the game — plan

Status: **draft for review** (2026-12-01). Nothing here is implemented yet. The decisions of §1 were taken on
2026-12-01; the questions of §14 are still open.

## 1. Decisions

| # | Question | Decision |
|---|---|---|
| 1 | A new world, now that reloading loads the save | A **New world** button in Options → World (§8) |
| 2 | Compression | **From the start** (§5) |
| 3 | Saving when the tab is closed or hidden | **Yes**, besides dawn and going to sleep (§3) |
| 4 | How many saves | **One** for now (plus the automatic backup of §6) |
| 5 | A sign when it saves | **Yes**: "Saved" next to the clock (§7) |
| 6 | A save that cannot be loaded | **Say so**, and keep it (§6) |

## 2. Goal

- The game **saves by itself** in the browser's `localStorage` (a file or a server can come later, §11):
  - **at the start of each day** (dawn: the moment `clock.day` goes up), however the night was spent: playing,
    sleeping, *Next day* or waking up after dying;
  - **when the character goes to sleep** (in the house or the hut, just before the screen goes black);
  - **when the tab is hidden or closed** (another tab, another window, closing the page or the browser).
- When the page opens and there is a save, the game **loads it and goes on in the same state**: the same map, the same
  day and hour, the same plants, animals, buildings, inventory, knowledge and camera.
- It stays a static page opened from `file://`: `localStorage` works there (§10 explains its limits).

## 3. When it saves

| Moment | How it is noticed | State of the character | Notes |
|---|---|---|---|
| **Dawn** | `loop()` keeps the last `clock.day`; when it goes up it saves once in that frame | awake, asleep or just woken | During *Next day* and the night after dying, `simulate()` crosses dawn without drawing: it saves when the simulation ends |
| **Going to sleep** | inside `sleep(house)`, before the curtain comes down | asleep, inside a shelter | The night then passes at ×60 and dawn saves again |
| **Tab hidden or closed** | `visibilitychange` (to `hidden`) and `pagehide` | anything: walking, working, in a struggle | The drawing loop stops while the tab is hidden, so the saved moment is exactly where the game paused |

It does **not** save:
- while the death screen is up (the next save is the dawn after waking);
- in the middle of a simulation (*Next day*, the night after dying): it waits for the end;
- before the first world is ready, or while a save is being loaded;
- twice within 2 seconds (hiding the tab right after dawn saves once);
- on the test map (only the dev tools use it).

### 3.1 Saving in the middle of something

With saves on hiding the tab, the character may be busy. What happens to each thing on loading:

| In progress | On loading |
|---|---|
| Walking (`player.route`, `destination`) | stops where it was |
| A job (`player.job`: gathering, chopping, crafting, building…) | a craft goes back to the **front** of `craftQueue`; any other job is dropped (click again). `player.job` measures its progress with the real clock (`performance.now()`), which means nothing after loading |
| A task on arrival (`player.task`) and Ctrl+click repeats (`player.repeat`) | dropped |
| A struggle with a predator, a shark coming | kept: the animals keep their fields (`heldBy`, `attacksPlayer`…), so the danger goes on |
| Build mode, an open chest or cage, an open menu | closed |
| An axe in flight (`world.flyingAxe`) | lands at once where it was going |

Animals keep their goals and actions as they are (they are plain data with references, §4.4).

## 4. What the game's state is (from the code)

Measured on a radius-100 map, seed 1, with a graph serializer like the one of §4.4:

| Moment | Objects | Animals | JSON | gzip |
|---|---|---|---|---|
| Day 0 | 3,169 | 198 | 0.74 M characters | 0.18 MB |
| Day 60 | 3,184 | 327 | 0.86 M characters | 0.21 MB |

### 4.1 What is saved

| Part | Where it lives now | Notes |
|---|---|---|
| Identity | `world.seed`, `world.N`, `world.biome` | plus `SAVE_VERSION`, the date and the day |
| Time | `clock.day`, `clock.t` | `clock.speed` starts at ×1 again |
| Randomness | `animSeed` (src/core/random.js), `world.objSeed` | the world goes on as it would have |
| Ground | `world.base` (one terrain per cell), `world.painted` (rain floods, mud), `world.weather` (`floods`, `done`) | the base is saved whole (§9.2) |
| Outcrops | `world.outcrops` (and which were removed) | `world.outcropAt` is rebuilt from them |
| Fresh water | `world.wetlands` | the lakes are terrain: rebuilt by `recomputeDistances` |
| Every element | `world.objects` (per cell: plants, fruit, piles, nests, builds…), all their fields | `ox`/`oy` come from `sem`: not saved |
| Every animal | `world.animals`, all their fields | references (`mother`, `tree`, `goal`, `chaseTarget`, `heldBy`…) stay references |
| World lists | `trees`, `bushes`, `houses`, `chests`, `cages`, `traps`, `fires`, `workbenches`, `nests`, `regrowths`, `sowings`, `fellings`, `groundFruits`, `sprouts`, `pendingBirths`, `places`, `initialPopulation` | they point to the same objects and animals |
| Seasons and breeding | `breedingSeason`, `breedingRound`, `immigration`, `seasonKey`, `springAssigned`, `lastCycle`, `lastWear`, `wildfire` | |
| Statistics | `deaths`, `births`, `bornCount`, `arrived`, `immigrants`, `hunts`, `misses`, `migrations`, `seeds`, `eggsEaten`, `escapes`, `winterDeaths`, `history` (population chart) | |
| Character | `player`: position, health, `dead`, `sleeping`, `inside`, `house`… | route, job, task and repeat as in §3.1 |
| Belongings | `inventory`, `hand`, `basket`, `basketType`, `basketMadeAt`, `upgrades`, `known`, `craftQueue` | live animals in slots are plain data already |
| Camera | `cam.tx`, `cam.ty`, `cam.rot`, `cam.tilt`, `cam.zoom`, `view.follow` | |

### 4.2 What is not saved (rebuilt when loading)

- The grid: `cells`, `index`, `neighbors`, `mirrors`, `nbFlat` (they depend only on `world.N`).
- What is derived from the ground and the elements: `colors`, `toWater`, `toLand`, `lake`, `lakeShore`, `lakeEdge`,
  `drinkEdge`, `freshWater`, `fine`, `houseAt`, `fenceAt`, `outcropAt`, `forestComp`, `pollination`, `lightsCache`,
  `predatorsNow`, the minimap.
- The interface: open menus, build mode, the open chest or cage, the chart's cursor, the *Fast* checkbox, the FPS
  panel.

### 4.3 The roots are an explicit list

`saveGame()` does not walk all of `world`: it saves the list of §4.1 (`SAVED_STATE` in the module), so caches never
end up in the save by accident. The other side of it: **new state must be added to that list**. Two guards:
- the serializer refuses functions, DOM elements and unknown classes (§4.4), so a cache that holds them fails loudly;
- the round-trip test (§13) fails if anything that affects the simulation is missing.

ARCHITECTURE.md will say it in the place where new world state is described: "add it to `SAVED_STATE`".

### 4.4 A graph serializer, so references survive

Animals and lists point to the same objects (a beehive's `tree`, a fawn's `mother`, `world.trees` and the cell lists
share the same pines). A plain `JSON.stringify` would copy them and break those links.

- Each object or array gets a number the first time it is met; later meetings write `{ "$r": n }`.
- `Set` → `{ "$set": [...] }`, `Map` → `{ "$map": [[k, v]...] }`, typed arrays → `{ "$typed": "Uint8Array", ... }`,
  `Infinity` and `NaN` (JSON loses them; `adultSince: Infinity` exists) → `{ "$num": "Infinity" }`.
- A function, a DOM element or an instance of an unknown class is an error.
- Loading walks the same structure and rebuilds the links.
- Dead references: a removed object that something still points to (`regrowths` checks `o.removed`) is saved with
  `removed: true`, like now.

## 5. Format and compression

### 5.1 Why a synchronous compressor of our own

Saving on `pagehide` (closing the tab) has to finish **before the page goes away**: the browser does not wait for
promises. The browser's `CompressionStream("gzip")` only works asynchronously, so a save when closing could be cut.
A small synchronous compressor in a classic script (an LZ-style one, about a hundred lines, no library) works in
every case, the same way for every save.

| | `CompressionStream` (gzip) | Our own LZ compressor |
|---|---|---|
| Works when closing the tab | not reliably (asynchronous) | **yes** (synchronous) |
| Size at radius 100 (0.86 M characters of JSON) | about 0.21 MB, 0.28 M characters in base64 | expected about 0.15 M characters written as UTF-16 (15 bits per character) |
| Code | none, but asynchronous everywhere | about 100 lines, to test well |
| Time | fast (native) | to measure: expected 50-150 ms per save |

**Proposal:** our own synchronous compressor, writing UTF-16 text directly (`localStorage` counts characters, so packing
15 bits per character is the cheapest). Its first job is a test: compress and decompress the saves of several maps
and days, and check that the result is identical.

### 5.2 Storage keys

| Key | Holds |
|---|---|
| `hexaworld.save` | the current save |
| `hexaworld.save.prev` | the save before it (§6) |
| `hexaworld.save.meta` | small and readable without decompressing: `{ version, savedAt, day, season, seed, N, size }` |

The save itself: a header `{ version, savedAt, length, check }` and the compressed snapshot. `length` and `check` (a
quick sum of the decompressed text) detect a save that was cut or damaged.

### 5.3 Size

At radius 100 a save is expected to take about 0.15-0.3 M characters; with the backup, under 0.6 M of the 5 M a site
gets. A radius-200 map (4 times the land) would still fit. The round-trip test prints the size, to watch it as
content grows.

## 6. Versions, damage and the backup

- **Each write** first moves the current save to `hexaworld.save.prev`, then writes the new one. If the write fails
  (full storage), the old save is back in place and a notice says so (§7).
- **Loading** tries `hexaworld.save`; if it is damaged (wrong length or check, does not decompress), it tries
  `hexaworld.save.prev`, and says so: "The last save was damaged: I went back to the one before (day N)".
- **`SAVE_VERSION`** goes up when the format changes (not for every game change). A list of small migrations
  (`MIGRATIONS[n]`: upgrades a version-n snapshot to n+1) keeps older saves working.
- **A save that cannot be loaded** (too old, or both copies damaged): a notice says "The saved game is from an older
  version and could not be loaded; a new world has started", and that save is **kept** under
  `hexaworld.save.old` (only the last one of these), so it is not overwritten at the next dawn and could be recovered
  by a later version.
- **Content that changed:** an element or species no longer registered is dropped when loading (as `addObject` and
  `createAnimal` already do), with a count in the console; a new field takes its default; a recipe or build no longer
  known is removed from `known` and `craftQueue`.

## 7. What the player sees

- **"Saved"** next to the clock for about 2 seconds after each save (small, unobtrusive, like the weather medal).
- **Could not save:** a notice, "I could not save the game (the browser's storage is full)". The game goes on.
- **Loading at startup:** the "Loading…" screen says "Loading the saved game…" and then, as a notice, "Day N, spring
  (saved at …)".
- **Damaged or old save:** the notices of §6.

## 8. New world

- **Options → World:** a **New world** button next to *Seed …, Radius …, … cells*. The first click turns it into
  **"Sure? Click again"** for 4 seconds; the second click starts the new world (no browser dialogs, they would block
  the page).
- A new world is **a new game**: a new random seed, Day 1 at dawn in spring, an empty inventory and hand, nothing
  known, no basket or backpack, an empty production queue, the character at full health. (Before, the old *New world*
  only reset the belongings when the biome changed.)
- The current save is moved to `hexaworld.save.prev` (so a mistaken click can still be undone by hand, §11) and the
  new world is saved at once.
- The code needs a `resetGame()` that clears the belongings and the character (the old `resetUpgrades()`, removed with
  the menu, did part of it).

## 9. Loading

### 9.1 At startup

`main.js`: during the "Loading…" screen, if `hexaworld.save` (or its backup) loads, the game goes on from it;
otherwise `generate()` as now. The random seed for a new world is only drawn when there is no save.

### 9.2 Rebuilding the world without generating it

The saved terrain is used as it is; the generator is not run again. Old saves keep working when the generator changes
(as it did with the lakes this week), and loading does not place plants and animals only to throw them away.

1. `buildGrid(N)`: the grid part of `generate()` (cells, index, neighbors, mirrors), split out into its own function.
2. Restore `world.base`, `painted`, `weather`, `outcrops`, `wetlands`, objects, animals, lists, statistics, character,
   belongings and camera.
3. Rebuild what is derived: `recomputeDistances()`, `houseAt`/`fenceAt` from the buildings, `outcropAt` from the
   outcrops, `colors`, `forestComp`, `updatePollination()`, `renderMinimapBase()`.
4. Draw the interface: `renderInventory()`, `renderWorkshop()`, the clock.

`generate()` becomes `buildGrid()` + its terrain part + `placeElements()`/`placeAnimals()`/`placeCharacter()`, with
the same results (the fingerprints prove it).

The terrain is written compactly: a table of terrain ids and one character per cell (about 30 k characters at radius
100, less after compression).

## 10. Limits of `localStorage` from `file://`

- Chrome keeps it **per file path**: moving or renaming the game's folder starts without a save. Firefox and Safari
  may treat every `file://` page as one site. The live version on GitHub Pages has its own save, separate from the
  local one.
- Clearing the browser's data deletes it.
- **Two tabs** with the game would overwrite each other's save. Each tab writes its id into `hexaworld.save.meta`; a
  tab that sees (through the `storage` event) another tab's save shows "The game is open in another tab: this one no
  longer saves" and stops saving.

These are reasons for an **Export / Import** of the save as a file later (§11).

## 11. Later (not in this plan)

- Export the save as a file and import it (a download and a file picker: they work from `file://`).
- Several slots, or one save per seed.
- A way to restore `hexaworld.save.prev` or `.old` from the options.

## 12. Steps

| # | Step | Size |
|---|---|---|
| 1 | Split `generate()` into `buildGrid()`, the terrain and the population (no behavior change: fingerprints match) | S |
| 2 | The graph serializer and the synchronous compressor, with a dev test (references, Sets, Maps, typed arrays, `Infinity`; compress → decompress identical on real saves; time and size) | M |
| 3 | `saveGame()` / `loadGame()` over `SAVED_STATE`, rebuilding what is derived; §3.1 for things in progress | M |
| 4 | The moments of §3 (dawn, sleep, hidden/closed tab), the 2-second guard, the "Saved" sign | S |
| 5 | Keys, backup, damage check, versions and the notices of §6-7; two tabs (§10) | S |
| 6 | Loading at startup; *New world* and `resetGame()` (§8) | S |
| 7 | The round-trip test (§13), in the fingerprint tools and the Seeds check | M |
| 8 | BEHAVIOR.md (*Saving*), ARCHITECTURE.md (the module, `SAVED_STATE`, how to add new state, migrations) | S |

## 13. How to prove it works

- **Round trip:** a fingerprint case that runs seed 1 for 30 days, saves, loads the save into a fresh page and runs
  10 more days must give **the same fingerprint** as 40 days without stopping. Any piece of state left out (or a link
  copied instead of kept) makes them differ.
  - The fingerprint pages replace `Math.random` with a seeded one; a few player actions use it (releasing an animal,
    replanting, waking up somewhere safe after dying), and `a.lodSlot` too (saved with the animal). The test carries
    that seed across the reload as well, so both runs draw the same numbers.
  - It also prints the save's size and the time to save and to load.
- **Mid-day:** the same with a save at day 30.4 (the middle of a day, as when hiding the tab).
- **Damage:** a test that cuts the saved text and checks that the backup is loaded with its notice.
- **By hand:** build a hut, fill a chest, cage an animal, start a craft queue, sleep, reload the page: everything is
  where it was, the hut and the chest keep their remaining life, the queue goes on. Then hide the tab while walking
  and reload: the character is where it stopped.

## 14. Open questions

1. **Where the "Saved" sign goes:** under the clock's medal, or as a small floppy-disk / tick icon that fades?
2. **Restoring the backup by hand** (§11) now or later? A hidden way (a key in Options) would make a mistaken
   *New world* recoverable from the start.
3. **The test map:** never saved (only the tools use it), agreed?
