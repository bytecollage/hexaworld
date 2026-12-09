# Game behavior — hexaworld

Living document: it describes the game rules as they are implemented. **Update it with every change.**
For how the code is organized (and how to add or remove a species or plant), see [ARCHITECTURE.md](ARCHITECTURE.md).

Last update: 2026-12-08 (milestone 2, a gravestone with RIP marks where the character last died (only one on the map); a click on it makes the character say something about it. Wolves come every 3 full moons from the 3rd of the game (days 11, 23, 35…), no longer from the second year by chance; they now arrive 15-20 cells away and know where the character is all night: they attack it anywhere in the open (two at most), and the others raid its things within 30 cells of it or of its houses (penned and caged animals, tame animals and dogs, meat on drying racks and on the ground); woven posts and gates break too, in 30 seconds; fire keeps them 3 cells away; with wolves near its house the mind goes down 5 an hour and the character cannot sleep. An animal that can reach no water still goes to eat (and the other way round): penned deer with no water no longer starve next to grass; any animal with nothing else in reach eats and drinks from a trough within 12 reference cells, penned or not, and a tameable animal inside a closed pen belongs to it. A wetland in a pen: land under the rains' water (the wetland, a risen lake) belongs to the pen and does not close it, so a pen keeps its shape while it is flooded and its animals drink at the water's edge, and a fence closed only against that water is open once it dries; animals caught where a whole patch floods at once wade out to the nearest dry cell, never past a post, and a land animal found standing in water (from an older save) wades out too. Hides on the rack: a raw hide hung on the drying rack dries in 2 days, and a dried hide tans into 2 tanned hides (used first when there is one). The dog: a wounded wolf led on the lasso goes into a cage with a click on it (a slot of its own), or is tied to a post; in the cage, fed meat and water, it gains 10 a day; tied, it gains 10 for each day it is fed meat by hand; at 100 it becomes a dog (lighter, a red collar; the Dog badge): one dog follows the character (a click with an empty hand: follow / stay; another dog following stays), the others guard where they stay, keeping crows, rabbits and small mammals 4 cells away; near the character a dog barks when a predator comes within 10 cells; following, it chases an animal the character missed and holds it for 3 seconds; it eats meat or a dish once a day, from the hand or a trough within 3 cells, and after 4 days without food it goes back to the wild; wolves kill dogs. Wolves: at dusk every 3 full moons, from the 3rd of the game (days 11, 23, 35…), a pack of 3-5 wolves comes, 25-35 cells from the character, howling (a new experience, wolves), and they leave at dawn; they go for penned and caged animals first (a plain fence post they push for 10 seconds breaks; woven posts and gates hold), then the character in the open (not inside a house or near a lit fire; two at most, a bite every 2 seconds), then deer, peccaries and rabbits; fire keeps them away and they trample crops; two hits of the spear, an arrow or the axe kill one: the first wounds it (down for 4 seconds, then limping away; at dawn it lies in the nearest wood and leaves healed at the next dusk), and only a wounded wolf can be caught with the lasso; a wolf gives 2 meat, 1 hide and 2 bones. What tame animals give: in its breeding season a pen breeds its tame adult pairs (penned animals no longer breed with the wild ones) while it holds fewer than one animal per 15 cells, and the young are born in the pen half tame (60); deer and peccaries in a pen leave manure now and then (at most 4 lying in a pen), picked up by hand, and manure on a garden plot makes its crops grow 1.5 times as fast for 8 days; an empty-handed click on a turtle nest takes a turtle egg (10 food raw, boiled on the fire 18; an egg in the kitchen, allowed in flatbread and roasted vegetables), one turtle less hatching, and the last one ends the nest; a nest inside a closed fence is safe from foxes. Taming: deer, peccaries, rabbits and the small mammals can be tamed; in a pen each animal gains tameness, +15 for each day it never went hungry or thirsty and −20 for a day it did, +5 more on a day the character came within 3 cells, +10 fed by hand once a day (a click on it with its food in the hand); in a cage small ones gain +8 a day well kept; at 100 it is tame (a badge for each species, in a new Tamed animals group, and the first time a new experience, tamed an animal): it does not run from the character, a click on it with an empty hand makes it follow and another makes it stay (in a pen it stays penned), and its tameness keeps counting, so 5 days without care make it wild again; the knife butchers penned and tame animals too; near tame animals the mind goes up 3 once a day. Pens: the trough (4 wood + 1 rope, Construction, learned from the cage and the fence) is a hollowed log with 6 slots for food and jars of water; inside a closed fence (posts and gates all around, up to 400 cells) it makes a pen; leading an animal with the lasso, a click on a cell inside a pen releases it there, and a live animal carried and released inside one stays too; penned animals stay inside, graze what grows there and drink at water inside, with hunger and thirst at 70% of the pace, and when there is nothing else they go to the trough (what each eats in a cage; deer: grass, flowers, fruit, berries, vegetables and grain; peccaries: fruit, berries, coconut, vegetables, grain, seeds and pine nuts); a gap in the fence lets them out, and a plain fence does not hold rabbits and small mammals (a woven one does); the trough only takes food and jars. The lasso: 3 rope, made anywhere once the trap and the rope are known, hangs from the belt; thrown at a peccary or a deer up to 4 cells away: 40% against one walking or grazing, 70% against one standing or resting, less from afar; caught, it struggles 3 seconds and then follows the character on a rope, one at a time; a click on a fence post or gate ties it there (it stays within a cell of the post and eats and drinks only what is there; a click on it leads it again); a right click on it sets it free; the knife butchers a led or tied animal; it tears free when a predator bites the character or the character dies, and after a day led (while the character is in a house, sleeping too, it waits at the door); a tied animal whose post is gone is loose. Earlier, 2026-12-06: milestone 2, feathers: crows, parrots, gulls and herons drop a feather now and then where they roost (under their tree, or where they rest on the ground; about one every 3 days under a flock's tree, at most 3 lying there), picked up by hand; a trap baited with grain, grain heads or seeds near a crows' tree catches a crow alive (2 feathers with the knife), and small mammals ignore that bait; a trap is baited with what is in the hand when it is a bait; stones thrown at a bird on the ground hit it 20% of the time and hunt it; arrows: the bow is just the Bow and shoots arrows, one per shot; plain arrows (1 wood + 1 sharp stone → 3, learned with the bow) reach 6 cells, up to 50%; fletched arrows (1 wood + 1 sharpened bone or sharp stone + 2 feathers → 4, learned once feathers are known: a new experience, fletching) reach 9, up to 75%; the bow shoots the best ones carried; a hit leaves the arrow in the animal and cutting its meat gives it back 70% of the time; a miss leaves it on the ground near the target (lost in water); without arrows: "I have no arrows"; the bow wears slower; a saved game with the bow gets 8 fletched arrows. Earlier, 2026-12-04: milestone 1, part 3, the kitchen: a mud hearth over 2 cells (6 wood + 10 mud), learned from the workbench, cooking and the jar; 4 ingredient slots and 2 fuel slots; Cook makes a dish from the kinds of ingredients (12 dishes and a messy hash), twice as filling as the ingredients raw, in 10 seconds, burning 2 wood or 1 charcoal; a badge per dish; the medicinal infusion (water + flowers) heals 25, quenches thirst and cures a stomach ache; while cooking the kitchen is a lit fire for the fire recipes; nothing is gathered by itself: a felled tree leaves its wood and fruits on the ground, and the shovel leaves the sapling and what the plant carried (grass, berries, flowers) on the ground; rabbits and small mammals no longer go through gates; a garden plot left empty for 8 days turns back into grass, and anything can be sown or planted on a plot; the same controls everywhere: Ctrl+click on a slot uses what is in the hand on every unit of it, Shift+click on one, and Shift+click on an empty slot puts one unit of the hand there; a jar or canteen on another pours water; Ctrl+Enter uses everything in the hand on the character; a slot dragged onto the character is eaten or drunk, onto a chest, drying rack or cage it goes in; Shift+Tab moves the view from house to house; the belt keeps the tools used last; eating and cooking take the food in the hand; the knife butchers the animal clicked. Earlier, 2026-12-03: the drying rack is built anywhere, not next to a workbench; Ctrl+click goes on gathering things picked up at once (fallen fruit, stones), also when the first one was right next to the character; crows: flocks of 2-4 roosting in trees at the edge of the woods peck seeds and fallen fruit, the grain heads of tall grass and crop sprouts and ripe crops near their tree, and now and then drop seeds far away; they fly off from the character and do not land within 4 reference cells of a scarecrow, a new build (3 wood + 4 grass + 1 rope, lasts 3 years) opened by a new experience, crows in the garden; the garden: once seeds are known, the shovel digs a garden plot on free grassland; seeds sown on a plot grow at full pace while it is watered (the jar or the canteen, one water: wet for a day; the rain waters them all), and a wet plot looks darker; deer, peccaries, rabbits and small mammals eat crops (a sprout at once, a pumpkin in 3 bites), before wild food; a plain fence stops big animals but rabbits and small mammals slip through it; when one raids the garden (a new experience) and the basket is known, the fence becomes a woven fence (3 wood + 1 rope a post) that stops them too, and old posts are woven with an empty-handed click and 2 wood; seeds and crops: seeds are one item, and what a seed grows into is chosen when it sprouts, at random among carrot, beet, pumpkin, bean, onion, eggplant and wheat (rarer ones less often); a few wild crop plants grow in the meadows; seeds come from threshing, from ripe crops and from parrots, which now drop seeds 40% of the time; sown from the hand on free grassland they sprout at once and grow slowly; a crop shows as an unknown sprout until it is grown enough to tell, and the first time the character sees one it says what it is and earns its badge (a new Crops group in the badges); ripe crops give their vegetable and some seeds, and the ones nobody harvests go to seed; new foods: carrot, beet, eggplant 8, pumpkin 20, bean 6 (dry beans on the rack, 40 days), onion 4; getting seeds the first time is a new experience; milestone 1, part 2, grain: from the middle of summer to the end of autumn tall grass goes to seed (golden heads bending on top) and, cut with the knife, also gives 1-2 grain heads; the first ones teach *cutting grain*, which opens the drying rack (4 wood + 2 rope, 6 slots of 20, built anywhere once the workbench is known): grain heads hung on it dry in a day and meat in a day and a half, not while it rains; stones or the hammer thresh dry grain heads into 2 grain and some straw (the first time teaches threshing) and grind grain into flour; grain (3 food) and flour (4) never rot; dried meat gives 25 food and keeps 40 days; the Tools menu is now Tools & Weapons (in the badges too); a new experience, hunting, learned with the first spear hit, opens the bow and arrows at the workbench (2 sharpened bones, 3 wood, 1 tanned hide, 2 rope): reach 9, up to 75% hit; the tool belt (2 slots, at a workbench) and the leather belt (3): one tool a slot, right of the hand, taken in hand with Z, X and C; finding the character moved from C to Tab; rotten food left on the ground decays in 2 days and half the time leaves a flower tuft on fertile ground; opening a cage takes no time; animals in a cage need 30% less food and water; live animals only go in a cage, not in a chest or the house storage; picking up what lies on the ground and entering a house or hut take no time; milestone 1, part 1: the character gets hungry and thirsty: food goes down 25 a day, water (hidden, no ring) 50 a day, half that while sleeping; it drinks by itself at a lake's edge and from the jar or the new canteen (10 water) it carries; thirst lowers the mind; natural healing only while food and water are above 50 (faster above 85); adult pines give pine cones by hand in autumn and winter, and stones crack them into pine nuts that never rot; hunger and thirst can kill; eating gives food (berries 5, fruit and open coconut 10, meat 15, flowers 2 and +5 health); raw meat may give a stomach ache; the mind goes down with thirst, hunger, attacks, the jaguar watching, nights outdoors and days without sleeping, and up when fed and watered, sleeping and by a fire at night; a low mind makes jobs slower; waking up after dying at mind 50, health 50, food 25; the rings flash when they change; food on a lit fire is cooked (roasted meat, roasted fruit), not burned; food rots, with a freshness bar on its slot; cooking saves food that was going bad; Options → Test: No hunger or thirst. Earlier, 2026-12-02: the game saves by itself in the browser at dawn, when going to sleep and when the tab is hidden or closed, and goes on from the save when the page opens; Esc opens a pause window with New game and the last 5 saved maps (play or delete them); in the published game the options (O) and population (P) popups are off; F1 opens the element map in a new tab; a card tells when a new version of the game is published; milestone 0, the rule of knowledge: everything is learned from something done before; experiences learned by doing (cracking a coconut opens the hammer and the jar, a night outdoors opens the hut), the campfire from the torch, the fence and gate with the knife, the chest from the basket at a workbench, the backpack from the basket and tanned hide; coconuts only cracked with stones or the hammer, and their water is drunk; the character's pointers (clues about what to learn next) and hints; badges for every piece of knowledge (B key); working at a station at dusk or night needs light; every map starts with coconuts under its adult palms, with enough palms by its land, and coconuts rot in 10 days; bigger maps get more lakes and wetlands, by the size of their land: one lake per about 17,000 land cells and one wetland per about 38,000, at least one of each, so a radius-100 map keeps exactly one of each; beehives split with 6 flowers nearby (was 8), and when there are fewer hives than at the start, up to 2 swarms settle each spring and summer in free adult trees with flowers nearby; fish keep their numbers: about 1.5 times more small fish at the start, small fish and schools spawn in spring, summer and autumn (small fish 8-14 at a time) up to 3 times their start, and fish swim in from the open sea in every season, winter too, when they drop below 40% of the start; gulls fish only when fairly hungry and herons get hungry a little less often; a simpler options popup: the world's seed, radius and cell count shown, no radius change, new world, biome choice, view controls or terrain brushes; FPS, Fast and Fill inventory grouped under Test; no V / B keys to hide the elements or show the cell edges (reload the page for a new world); dug lakes and the wetland have a rounded, irregular outline, never a hexagon; jaguars follow the character into shallow water when stalking or attacking it; land predators wade at half speed; lakes are dug well inland, near the middle of the continent, and every normal map has a wetland, a low meadow that floods with the rains; a shark sees the character in the water within 8 cells, swims at it and bites it on the next cell, by day too: half the health per bite; weather and the moon: sunny, cloudy and rainy days, a medal on the clock with the weather or the moon's phase; rain in spring and summer makes frogs breed, grass and flowers grow and the lakes rise, turning the sand of their shores into mud that the jar scoops (5 per cell); the moon only changes how dark the night looks for now; the pickaxe is out of the menu for now; new menus: Containers (basket, backpack, jar, cage, chest), Tools only the knife and the hammer, and the workbench, a table over 2 cells built from Construction: next to it, carrying the knife and the hammer (each job wears both), the axe, pickaxe, shovel and spear (Tools) and the trap and cage (Containers) can be made; the backpack, 10 slots for a year, replaces the basket; seasons of 13 days, a day standing for a week: a year is 52 days; lifespans, growth and wear are counted in years; animals breed in rounds of 5 days through their breeding season; immigrants may arrive at the start of any season but winter; fallen fruit keeps 4 times longer in winter; the fruit left on fruit trees falls little by little through the winter; deer and peccaries browse the twigs of bushes in winter; small mammals and rabbits are more lethargic in winter; the desert biome is disabled for now; trees do not sprout in the shade of others; gulls fish only in shallow water; fish spawn in spring and summer; the bow and arrows leave the workshop for now, replaced by a spear of wood, rope and sharp stone that also catches fish and birds on the ground; birds give feathers; birds standing on the ground and awake fly off when the character comes close; stones thrown at a fruit tree in summer or autumn knock its fruit down; fruit trees show flowers in spring (young ones too), yellow fruit turning red at the change to summer and red fruit until early winter, each flower and fruit coming and going at its own moment; fruit bushes ripen their berries little by little from the start of spring and lose them through autumn; grass and flowers do not grow in winter; small mammals and rabbits are lethargic in winter; the fruit left on fruit trees falls to the ground in early winter).

Earlier: 2026-11-29 (smooth camera turn, tilt and pan with Q / E, R / F and the arrows; W A S D walk the character, the arrows move the camera; production queue in the workshop; jaguars and foxes wading into shallow water after fish, jaguars catching birds on the ground; mind, health and food on the clock; houses and huts shown on the map; materials counted across every inventory slot of their type, not just the first one). Earlier, 2026-11-26 (jaguars and caimans struggling with their preys and with the character instead of killing at once, character health, fighting back with the knife or the axe, a bigger continent and islands reachable on foot over shallow water, performance panel with thread load, time per system, objects and memory, containers without a close button and their icon at the right above the basket's, chests that last 2 years, traps lit up under the mouse, piles fully visible without a shadow, Ctrl+click with the hand on container slots, stack limits per slot, a live animal per slot, animals drawn as on the map, piles with their icon, the hut instead of the house, a black screen while sleeping, dying without losing the world, vultures pecking, cages that last 2 years and grow to 10 slots, traps that break after 5 catches and lose their animal after a day, caimans that can be hunted, materials of an open chest or the house counting for crafting, wildfire with the torch, using the hand on the inventory, Ctrl+click repeating any gathering, branches from adult trees, small world while developing (radius 100), basket slots inside the inventory, Ctrl+click to repeat, frogs and turtles caught alive, the knife cutting tall grass and branches, construction icon, loading hexagon turning from the start). Earlier, 2026-11-25 (prey remembering where a predator was, skill tree for crafts and builds, fences needing rope and an axe or a knife, jaguars and caimans attacking when bothered 3 times in a day, loading screen, no empty workshop ladder, animals going around the character instead of fleeing, foxes moving out of its way, jaguars watching it and chasing foxes off).

Earlier: 2026-11-24 (finer grid with one element per cell, placing builds by marking a cell, fences by posts, wear of what is built, house lifespan, wind, calmer animals, prey reacting to predators, gulls, vultures that search and land, Next day button).

---

## 1. Time

- **A day lasts 6 real minutes** at ×1 speed.
- **Day phases:** day → dusk → night (their length depends on the season).
- **Clock** (top left):
  - shows the phase, "Day N" and the season icon;
  - on its left rim, below the season, the **weather medal**: by day the **sun**, the sun with a cloud (cloudy) or the sun with a raining cloud (rainy); at night the **moon, white and in its phase** (new: only its outline; waxing: lit on the right; full; waning: lit on the left), the moon with a cloud or the moon with a raining cloud (on hover: the weather and the moon);
  - on hover: season, day within the season (1-13) and year.
- **Speed control** ("Time" row of the options popup, **O** key, only outside the published game): ×1, ×5, ×20, ×60, ×240.
  - Speeds up everything: clock, needs, plants, and animal movement and waits.
- **Next day** button (same row): the **screen goes black**, only the clock is seen moving on, and the world runs without drawing until the next dawn (everything keeps happening, also at night: outdoors in the dark a jaguar can still find you).
  - At high speed, animals are simulated in short steps (max. 1.5 game seconds) so chases keep working.
  - The character is not sped up.
- **Every new world** starts on Day 1, in spring, at dawn.

## 2. Seasons

4 seasons of 13 days: **a year = 52 days** (each game day stands for a week). Lifespans, growth and the wear of builds are counted in years, so they follow the calendar.

| Season | Day | Dusk | Night | What happens |
|---|---|---|---|---|
| 🌸 Spring | 50% | 15% | 35% | Trees grow (from year 2). Bush berries ripen little by little. Almost all animals are born. Tall grass spreads. Immigrants arrive if needed. Beehives split. |
| ☀️ Summer | 62% | 12% | 26% | More bush berries ripen. Fruit trees and palms drop fruit. Turtle nests, crabs and caimans. Second litters of rabbits and small mammals. |
| 🍂 Autumn | 45% | 17% | 38% | Bushes lose their berries one by one. Some pines sow next to them. |
| ❄️ Winter | 33% | 14% | 53% | Empty bushes (the last berries drop at its start); deer and peccaries browse their twigs. The fruit left on fruit trees falls little by little. Old trees die. Some tall grass and flower tufts dry up; grass and flowers do not grow back until spring. Beehives without flowers die. Animals get hungrier. |

## 2b. Weather and the moon

Every world has its own weather, always the same for the same world (it comes from its seed).
- **Days:** sunny, cloudy or rainy. Cloudy days: about 25% in spring, 15% in summer, 35% in autumn and 40% in winter, and always half a day before a rain and a third of a day after it.
- **Rain:** it rains **once in the first days of spring** and then **2 or 3 more times until the end of summer** (never in autumn or winter). A rain lasts **less than a whole day** (about 8 to 23 hours).
  - The view turns grey and streaks of rain fall (grey on cloudy days too, without rain).
  - **Frogs breed** with every rain (a round like a spring one), and if there are fewer frogs than at the start, **a few come to the lakes** (up to 3 each rain).
  - **Plants grow:** tall grass and flowers waiting to grow back grow back during the rain (not in winter), and some tall grass spreads, as in spring (half as much).
  - **The lakes rise 1 or 2 rings of cells** during the rain (only over free cells: no plant, item or build on them, and **never next to the sea**, so a lake by the coast never joins it and turns salty; land animals step out of the water to the nearest dry cell, across it when a whole patch floods at once, never past a fence post; a land animal found standing in water anyway walks out the same way), and **the sand of their shore (2 cells from the water) turns into mud** while it rains, with whatever lies on it. The water goes back **1 or 2 days after the rain** (the outer ring first), and where it was it leaves **mud** too.
  - **The wetland** fills with water during the rain and keeps it 3-5 days, then dries from its edges into mud (see *World*); land animals in it step out as when the lakes rise. Fenced inside a pen, it is the pen's water while it lasts (see *Pens*).
  - **Mud** (brown ground) stays after the rain and **dries back into its ground** (sand, or grass where the water had covered it) **6 days after the water went back**, if nobody scoops it. With the **jar in the hand**, click a mud cell: the character scoops **5 mud** (1.5 s, a use of the jar) and the cell goes back to its ground. Mud is a **raw material**: the kitchen is built with it (10 mud).
- **Wind:** some days of autumn (about 35%) and winter (about 45%) are **windy**: grass, plants and trees bend much more (only drawn: it is not shown on the weather medal and changes nothing else for now).
- **The moon:** a lunar month lasts **4 days** (a day stands for a week): new, waxing, full, waning. For now it only changes **how dark the night looks**: lighter under a full moon on a clear night (about a third less dark), darker under clouds or rain. It does not change what predators do or the danger of the dark.

## 3. World

- **Biome:** the temperate valley. The desert biome is **disabled for now** (its files are kept under `content/biomes/desert/`, out of `content/registry.js`); there is no biome choice for now.
- **Desert (disabled):** dunes replace inland grassland and oases supply fresh water. Camels and jerboas eat agave, and fennecs hunt jerboas and lizards at night. Cactus sap can be used to make resin. Gathered agave fiber substitutes for grass in workshop recipes that require fiber.

- **Shape:** a big hexagon of hexagonal cells that repeats on its 6 sides (no edges or poles). Radius **100** cells for now (about 30,000 cells): small while the game is being developed, so tests run fast; the final size will be chosen later.
- **There is always a proper lake, well inland:** land animals need it to drink (without it none would be placed).
  - The fresh water the land comes out with is kept only if it is **big enough** (at least a lake 1.5 reference cells across its radius) and **at least 4.5 reference cells from the sea**; smaller ponds, or ones close to the coast, become land again.
  - If none is left, a lake is dug **near the middle of the continent** (in its central 40%, widening the area if it does not fit), as far from the sea as it can, with a **radius of 2.5 reference cells** (less if there is no room, never under 1.5) and an **irregular, rounded outline** (a few broad lobes and bays, up to about 1.45 times the radius in some directions and less in others: never a hexagon). So a lake that rises with the rain never reaches the sea.
  - **Bigger maps get more lakes**, by the size of their land: **one lake per about 17,000 land cells** (a radius-100 map has 15,000-19,000: always one). A remainder of half a lake or more adds a smaller lake with that share of a normal lake's area; a smaller remainder makes the others a little bigger. With two or more, each is 0.8-1.2 times its share (the total stays the same). Lakes the land came out with count as one each. The extra lakes are dug **as far from the sea and from the other water as possible**, so they spread over the continent (about 2 lakes at radius 150, 4 at 200, 6 at 250).
  - The **sand around every lake** follows its water (a lake dug in a meadow gets its own beach, which the rain turns into mud).
- **The wetland:** every normal map also has a **low meadow** of about 2 reference cells of radius (bigger maps more: **one per about 38,000 land cells**, at least one, with the same rule for remainders: 1 at radius 150, about 2 at 200, about 3 at 250; each 8-30 reference cells from its nearest lake and apart from the others), with the same kind of irregular outline as a dug lake (olive-green ground with nothing growing on it), in **open land** (where the forests are thinnest), away from the sea and 8-30 reference cells from the lake. **With every rain it fills with water** (its middle first, then all of it), keeps it **3-5 days** (drying from its edges inward) and leaves **mud** that dries back into low meadow (see *Weather and the moon*). While it holds water animals drink there and frogs can live in it.
- **Cells are small:** about the size of a tall grass tuft or a bush. Distances in this document are in **reference cells** (2.5 cells each), the size the cells used to have; species speeds, sight, fire light and the like are measured in them.
- **Geography:** a big central continent (round with an irregular coast, covering **about half to two thirds of the map**: each world a bit different), the sea as a ring around it, exactly **two small islands** out in that ring and inland lakes (water not connected to the sea). Each island is joined to the continent by a **shelf of shallow water**, so it can be **reached on foot** (wading). The two islands are always far apart (also across the edge, where the world wraps).
- **Terrains:**

| Terrain | Where | Character |
|---|---|---|
| Ocean | open sea | cannot enter |
| Medium depth | about 3-6 reference cells past the coastal strip (irregular edge) | cannot enter |
| Shallow water | 2 reference cells along the coast, the shelves to the islands and all lakes | wades in, slower |
| Low meadow | the wetland (floods with the rains) | normal (animals walk on it too; no outcrops on it) |
| Mud | left by the water on the shores of lakes and the wetland after rain; dries back after a few days | slower (scoop it with the jar); land animals walk on it and out of it |
| Sand (beach) | land next to water | walks slower |
| Grass | the rest of the land | walks fast |

- **Outcrops:**
  - rock mound or monolith on a roundish, irregular patch of rocky ground (about 20 cells), on grassland far from water;
  - cannot be crossed;
  - always have loose stones in 4 cells around them.
- **Smooth borders:** where two terrains meet (grass, sand, shallow, medium and deep water, rocky ground) the border is drawn in soft curves, not along the hexagons; the depth bands of the sea wobble instead of following straight lines.
- **One element per cell:** each cell holds **a single element** (a pine, a tall grass tuft, a fruit, a nest, a burrow, a post…), near its center. So a click on a cell always means one thing. Fruit that falls from a tree lands in a free cell beside it; the plants born from a carcass each take a cell around it.
- **Fill inventory** (🧪 button in the options popup, for testing): tops up the inventory to **a full slot (20) of each natural resource** (wood, stones, grass, berries, flowers, fruit, coconuts, pine cones, hides and bones), without changing the map.
- The **test map** (radius 60, a guaranteed lake, a single tall grass tuft, 10 deer and a few small mammals, no predators) is no longer in the game's menu: only the verification tools use it.
- **No hunger or thirst** (checkbox in the options popup, for testing only; off by default): food and water stay full, so the character never gets hungry or thirsty.
- **Fast** (checkbox in the options popup, for testing only; off by default): every job (gathering, crafting, building, chopping, sowing, feeding a fire…) finishes instantly instead of taking its time. Walking is not affected.
- **A new world:** **New game** in the pause window (Esc; see section 4; each new world gets a new random seed). Reloading the page goes on with the saved game.

## 4. Character and interface

- **The computer stays awake** while the game is open and visible: no screensaver, sleep or lock screen (where the browser supports it: Chrome, Edge, Safari). When you switch to another tab or window it lets the computer sleep again, and asks again when you come back.
- **Loading screen:** while the page loads, and while a new world is generated, a "Loading…" screen covers everything; the clock, the map buttons and the world appear together when the first frame is drawn, and then the workshop ladder (if it has anything) drops.

- **Movement:**
  - walks to where you click: shortest path (A*), smoothed into straight lines;
  - or with the **W A S D** keys held down: straight that way **on the screen** (up, left, down, right, whatever the camera's turn; two keys together go diagonally), sliding along what is in the way. It is a new order, like a click elsewhere: it stops what the character was doing (and empties the production queue), takes it out of the house and drops a pending gathering or repeat;
  - speed depends on terrain (grass > sand > shallow water);
  - cannot enter medium depth, ocean or outcrops.
- **Notifications, on the right of the screen**, of two kinds:
  - **queued text**: the character's thoughts and its clues and hints (these with a golden edge), one under the other on a semi-transparent background, in the order they came (a FIFO queue): each stays **5 seconds** and goes away (at most 4 at once, the next ones wait their turn; a line already shown or waiting is not repeated);
  - **cards**, in the space above the text: a card **slides in from the right**, stays a few seconds and slides away, one at a time (each badge earned; a new version published; the game saved or loaded).
- **New version:** in the published game (not opened from a file), a few minutes after a new version is published a card says **"New version available — Reload the page to play it"** (12 seconds, once per new version). The game checks when it has loaded, every 5 minutes and when its tab is shown again. It never reloads by itself: the player decides when (the game is saved when the tab is closed, so reloading goes on from there). The version (commit and date) is shown only at the foot of the element map page (hexaworld.html).
- **Thoughts** are the character's: short lines in **first person** ("I feel safe here", "I cannot carry any more"). For many moments the character has **several lines and says one at random** each time (entering the house: "Home sweet home", "I feel safe here", "This is my place", "I can get some rest now"; making the basket: "Now I can carry more things"…).
- **Pointers and hints:** the character's thoughts also give **clues about what to learn next** (pointers), each with several lines (one at random, never the same twice in a row), said **every time its moment comes, at most every 10 seconds, until what it leads to is learned**; then never again:

| Moment | Example | Leads to |
|---|---|---|
| Gathering wood | "These branches could be useful" | torch |
| Dusk outdoors, without a fire or a torch (once a dusk) | "It is getting dark… I need some light" | torch |
| Making or carrying a torch | "I think I can do it better" | campfire |
| Gathering grass | "I could twist this into something" | rope |
| Gathering stones | "If I hit one stone with another…" | sharp stone |
| Getting rope | "Now I can tie things together" | basket or fence |
| Getting a sharp stone | "With a handle this would cut much better" | knife |
| Gathering pine cones | "They smell of resin… the fire could melt it" | resin |
| Getting a hide | "This hide would rot… unless I dry it by the fire" | tanned hide |
| Getting bones | "I could grind this bone to a point" | sharpened bone |
| Starting to carry the knife and the hammer together | "With a good table I could make better tools" | workbench |
| Making the basket | "Now I know how to keep things… a box would hold more" | chest or backpack |
| Walking near a coconut lying on the sand (within 3 cells; **each of its 3 lines only once**, at least 90 s apart) | "Coconuts under that palm… I wonder what is inside" | cracking a coconut |
| Picking up a coconut | "Looks like this has some water inside" | cracking a coconut |
| Getting the knife | "This cuts well… but I need something to hit with. Maybe crack something open?" | cracking a coconut |
| Gathering stones while carrying coconuts | "Now I can open those coconut shells" | cracking a coconut |
| Picking up a coconut while carrying stones | "I have stones: I can crack this one open now" | cracking a coconut |
| Scooping mud | "Maybe I can make something with this mud" | (always: mud has no use yet) |

  When an **experience** is learned (see *Workshop*, skills) the character says its **hint** ("I need a place to hide at night"). Pointers and hints go to the queued text notifications, with a golden edge.
- **Badges (B key):** every piece of knowledge is a **badge**: the experiences, every recipe and build made, every crop discovered and every dish cooked. **B** opens a window (B or Esc closes it; it has no icon anywhere) with the badges earned (icon and name; on hover, what it is) and an **empty place for each one still to earn**: a dark silhouette of its icon with a **question mark** (on hover only its name), so you know there are things left to do. When one is earned a **card** slides in at the top right ("New knowledge" and its name and icon).
- **New options flash:** the first time an option shows in the workshop (just learned, its materials gathered, a station reached), its **rung flashes once in gold**, and the **option's icon** flashes too once its menu is open (if the menu is folded, the first time it is opened). Knowledge and badges are kept when you die. The test map knows everything from the start.
- **Hover on a house, a hut, a chest, a cage or a trap:** it lights up (drawn brighter), its cells get a golden outline and the pointer becomes a hand, so you know a click does something with it (open, enter, bait or pick up).
- **What a click means:** the cell under the pointer, except that whatever is drawn standing (a tree, an animal, a build) covers the ground behind it: clicking its drawing means it. The highlighted cell is always the one the click will act on, at any camera tilt. When drawings overlap (two chests side by side, an animal in front of a tree), the one standing on the cell under the pointer wins; otherwise the front one.
- **Gathering:** clicking a cell with something harvestable makes the character walk there and **gather it** (if a tool is in the hand, the click may use it instead; see Workshop):

| Element | Stored as | How much | What remains |
|---|---|---|---|
| Branches | 🪵 Wood | 2-3 (the ones you see) | they disappear |
| Loose stones | 🪨 Stones | 2-3 (the ones you see) | they disappear |
| Bush with fruit | 🫐 Berries | all it has (up to 4) | the bush, which keeps ripening the berries still to come |
| Flowers | 🌼 Flowers | 1 | the stems; they regrow after 2 days (in winter, in spring) |
| Tall grass | 🌾 Grass | what is left (up to 5) | the cut tuft; it regrows after 2 days (in winter, in spring) |
| Axe on the ground | 🪓 Axe | 1 (with its wear) | — |
| Things on the ground (left by a fallen house) | what they are | the whole stack | — |
| Fallen fruit, coconuts and pine cones | 🍎 Fruit · 🥥 Coconuts · 🌰 Pine cones | 1 each | — |

  - What was gathered is **not announced** (the inventory shows it), so the character's pointers are not covered; only "I cannot carry any more" is said when something does not fit. Cutting meat is not announced either.
  - If already on that cell, it gathers without moving.
  - What you gather is no longer there for the animals: you compete with them for berries, flowers and tall grass.
  - **If it does not fit in the inventory, it is not gathered** (it stays on the ground) and a notice appears; chopping or cutting meat do not start without room either.
- **Inventory:** 10 slots in the bottom bar, numbered 1-9 and 0.
- **Slots hold a limited stack:** things of one type pile up in a slot up to a limit, then take another slot: **20** in the inventory (and the hand and the basket's slots), **50** in a chest, **100** in the house, **10** in a cage. **A live animal always takes a whole slot of its own**, and so does each jar (with its own water). Dragging piles up to the destination's limit (the rest stays where it was); what does not fit when gathering is left on the ground beside you as a pile, so nothing is lost. **What you carry of a type counts across all its slots** (and the hand): a recipe or build that needs 25 wood can be made with two slots of 20 and 6, and it takes from each of them.
- **Live animals look the same everywhere:** in slots, cages and traps they are shown with their own drawing from the map.
- **Piles on the ground** (dropped, fallen out of a broken basket, cage or chest, left where you died, charcoal and bones from a fire…) show the **same icon as in the inventory**, fully opaque and without a shadow. When things fall out of something, they land beside it, and if there is no room nearby they look a bit farther (inside the house, at its door).
- **Containers above the inventory:** the house storage (2 rows) and an open chest (1 row) appear as rows of slots **just above the inventory, lined up with its 10 slots**, and an open cage (1 row). The open one's **icon** (chest, cage, house, hut), the size of a slot and with its **life bar**, shows at the **right edge of the screen, just above the basket's icon**; the house and the hut also have a **sleep** button (💤) to the left of their icon. There is **no close button** and no popups: a **click anywhere else on the map** closes them (or leaves the house), and so does **Esc**.
  - **Drag and drop** between any of them, the inventory and the hand (same type: merge; otherwise: swap). **Double click** sends a stack to the other side: from a container to the inventory; from the inventory to the open chest or house. **Live animals only go in the inventory, the hand or a cage**: a chest or the house storage refuses them ("A live animal cannot go in here: it needs a cage").
  - Items are grouped by type and each slot shows its amount; **no amount limit** for now.
  - Tools take their own slot.
  - Resources: wood, stones, berries, flowers, grass, meat, hides, bones, fruit, coconuts, pine cones, saplings and crafts (rope, sharp stone, sharpened bone, tanned hide, resin). Also live animals (coati, raccoon, opossum, armadillo, rabbit).
- **Hand:** the first slot, against the left edge (just the frame), is what the character holds. It is separate from the inventory.
  - **Key 1-0** (or click that slot): what is in that slot goes to the hand and what was in the hand goes to that slot.
  - **Drag a slot onto the map** (from the inventory, the hand or a container): a **trap or cage** is placed there and a **sapling** planted (the character goes and does it); **anything else is dropped** there as a pile. The item goes through the hand (what was in the hand takes its slot).
  - **Drag a slot onto a chest, a drying rack or a cage on the map:** the character walks next to it, **opens it and puts the stack in** (what does not fit stays where it was), straight from the inventory, the hand or another open container. A live animal only goes in a cage, and a drying rack only takes what dries.
  - **Drag a slot onto the character:** it uses all of it on itself, as **Ctrl+Enter** (food eaten, a jar drunk); with **Shift** held, one unit. The stack goes through the hand.
  - **An open chest or cage closes** with any order somewhere else: a click on another place or thing, walking, dropping something, entering the house (and when you walk away from it).
  - **Right click on the map (without dragging) drops what is in the hand** there: the character walks over and leaves the whole stack on the ground as a pile (0.5 s), which frees its slot. Gathering the pile gives it back (tools keep their wear). Live animals are set free instead. Not in water or on outcrops. Dragging with the right button still turns the camera.
  - **Ctrl+click to repeat** (or Cmd+click; on a Mac a Ctrl+click that comes as a right click also counts): the order is carried out and then repeated on the nearest ones within **5 cells** of the first, until there are none left: with the **axe**, any standing tree (chop); with the **shovel**, plants **of that same kind** (dig up); with the **knife** on a tree or bush, plants of that kind whose branches can be cut again; and **gathering** (with the hand or with the knife: tall grass, berries, branches, stones…), the same kind of thing. It stops when there are none left, when nothing more fits in the inventory, when you change what is in the hand, or when you give any other order (a click).
  - **Ctrl+click on a slot of the inventory or of an open container** (chest, house, cage; or Cmd+click) **uses what is in the hand on every unit of that slot**, one after another, until the stack is used up, the hand changes or you give another order (stones on 5 coconuts: the 5 cracked; the knife on a cage slot: each animal of it); only the first one is said. **Shift+click** uses it on **just one** unit. On a slot of the **same thing** as the hand, Shift+click puts one more there and Ctrl+click all that fit. **Shift+click on an empty slot** puts **one unit** of the hand there (to split a stack, or put just one fruit in a cage; a jar or a live animal moves whole). A **jar or canteen on another** pours water into it: Shift+click 1, Ctrl+click all that fits. Each use takes the unit from **that very slot**. In a container, what it gives **stays in that container** (if it does not fit, it goes to the inventory; if it would not fit there either, it is not done): the **knife on a live animal** kills it for its meat (with hide and bones); the **torch on pine cones** melts 2 into 1 resin; **stones or the hammer on a coconut** crack it open (the character drinks its water: "This water tastes good"; the knife, the axe and the pickaxe do not open it). Anything else: the character says it cannot do anything with them. (Each item declares what can be used on it.)
  - **What the hand does depends on what you click.** For example, fruit in the hand: on a trap → bait; on a campfire or bonfire → fuel; on free grassland → it is sown.
  - Click the hand: it is stored in the inventory (a used belt tool hangs on the belt instead: see *Tool belt*).
  - **Enter: use what is in the hand on the character itself.** Food is eaten, one unit **of the stack in the hand** (not another slot of the same food), and gives food (see *The character's needs*); above 95 of food the character is not hungry and does not eat ("I am full"); rotten food is refused ("This is rotten"). The jar or the canteen: a drink (+10 water; or "The jar is empty"); a whole coconut: "I need to crack it open first"; anything else: the character cannot use it on itself. (Later medicines use the same key.) **Ctrl+Enter** does it again and again, until the hand is empty or it cannot go on (full, the jar empty): three fruit in the hand, the three eaten.
  - What the character holds **is visible on the character**: a lit torch held high, axe, knife or the object's icon.
  - With the torch, the slot shows a bar with the flame left.

### Jobs (they take time)
Gathering from plants, building, chopping, cutting meat, finishing off or taking a stunned animal, grabbing a frog or turtle, feeding a fire and cooking on it **are not instant**. **Picking up what lies on the ground** (branches, stones, fallen fruit, coconuts, pine cones, the axe, piles) and **entering a house or hut** and **opening a chest or a cage** happen at once, with no waiting.
- The character stays still working, with a **progress bar** above the head.
- **Animation:**
  - **gather, cut, build:** crouching, with the arm working on the ground; when building, the item appears little by little in front;
  - **chop:** axe blows (the axe swings and strikes, splinters fly) and the tree shakes with each blow; when done, it falls.
- **Durations** (real seconds, measured with the system clock; the character is not sped up by the game clock):

| Job | Duration |
|---|---|
| Gather | things lying on the ground: at once · flowers 0.5 · pine cones from a pine 1 · bush fruit and grass 1.5 |
| Build | rope 2 · torch 2 · sharp stone, sharpened bone, resin, knife 3 · campfire 4 · tanned hide 5 · axe 5 · bonfire 7 |
| Chop | young 3 · adult 5, plus a bit over 1 s of falling before the wood is collected |
| Cut meat | 5 (deer, peccary, jaguar) · 3 (the rest) |
| Finish off / take a stunned animal alive | 1.5 (if it wakes up first, it escapes) |
| Grab a frog or turtle | 1 (if it moves away, it escapes) |
| Feed a fire (campfire or bonfire) | 2 |

- **Materials are spent when the job finishes.** If the job is interrupted (click elsewhere or change what is in the hand) nothing is spent and "Work interrupted" appears.

### Workshop (crafting)
On the left, a **rope ladder hangs from the clock** (from behind it), with one group icon on each rung: **campfire** (Fire), **tanned hide tied with rope** (Crafts), **chest** (Containers: basket, backpack, tool belt, leather belt, jar, cage and chest), **crossed knife and hammer** (Tools & Weapons: knife, hammer, axe, shovel, spear, bow, plain arrows, fletched arrows and lasso; the pickaxe is out of the menu for now) and **two crossed planks with a stone hammer** (Construction: hut, house, fence, gate and workbench). Items marked *(at a workbench)* belong to their own menu but only appear in it next to a workbench (see *Workbench*). A Workbench menu of its own is planned; it is empty for now, so it has no rung. The icons are rustic: stone heads and blades lashed with rope to wooden handles, a coconut-shell jar, a thatched log house.
- When a game starts the ladder **drops down from the clock** with a short fall and bounce.
- **Only what can be made now** (you know how: its skills are learned, and you have its materials) **or is already known** (made at least once) appears. Known things stay even when their materials run out (then grey). A recipe that needs a fire counts as possible when you have its materials (it says to go next to a fire). On the **test map every option is shown** from the start (greyed out when it cannot be made yet).
- A group gets its **rung when it first has something to show**, with a small drop-in animation. While no group has anything to show, **there is no ladder at all**; it drops from the clock when the first rung appears.
- Options that cannot be made yet show a **faded, grey icon on an opaque slot** (the rope does not show through it).
- **Production queue:** clicking a recipe while the character is already making something **queues one more** (one per click, any recipe, in click order); its icon shows a **counter** with how many are left, the one being made included (a folded group shows the total queued in it). The character makes them one after another until the queue is empty. **Right click** on the icon takes one off (never the one being made). Materials are checked when each one starts and spent when it is finished: if they run out, it says what is missing and the rest of that recipe leaves the queue. Interrupting the work (a click on the map, changing what is in the hand…) **empties the queue**, and so does dying. The basket, made only once, is queued at most once. Fires are not queued (their click chooses where to light them).
- **Materials nearby count:** with a **chest open** or while **inside the house**, what they store counts for crafting and building, as if you carried it: no need to move it to the inventory. Materials are taken first from the inventory and the hand, then from the open chest or the house.
- **Skills (learning tree):** each thing can only be made after learning what it comes from: **things made** (at least once) and **experiences**, things the character did (the knowledge stays). A requirement can have several paths ("this or that"). Some also need a **tool carried** (not used up). The hover text lists both, and the reason when it cannot be made ("first: crack a coconut open", "carry a knife"). A new game starts knowing nothing.
- **Experiences:** **cracking a coconut** (the first time one is cracked open, with stones), **a night outdoors** (being awake outside a shelter when the clock passes the middle of the night), **fresh water** (the first drink at a lake: its hint leads to carrying water) **cooking** (the first food roasted on a fire), **cutting grain** (the first grain heads cut with the knife: its hint leads to the drying rack), **threshing** (the first dry grain heads threshed: its hint leads to flour), **seeds** (the first seeds got: with the shovel it opens the garden), **raided garden** (a rabbit or small mammal eating a crop in a garden plot: with the basket it opens the woven fence), **crows in the garden** (a crow eating a crop in a garden plot: it opens the scarecrow) and **hunting** (the first animal or bird on the ground hit with the spear: its hint leads to the bow), **fletching** (the first feathers got: with the bow it opens the fletched arrows).

| Learned from | Opens |
|---|---|
| (nothing) | torch, rope, sharp stone |
| torch | campfire |
| campfire | bonfire, resin |
| rope | basket |
| rope + knife | fence (+ carrying a knife) |
| sharp stone | knife |
| knife | sharpened bone |
| *cracking a coconut* | hammer, jar (shown once 2 open coconuts are at hand) |
| knife + campfire | tanned hide |
| jar + tanned hide | canteen |
| knife + hammer | workbench |
| *a night outdoors* | hut |
| *hunting with the spear* (at a workbench) | bow |
| bow (at a workbench) | plain arrows |
| trap + rope | lasso |
| cage + fence | trough (pens) |
| *tamed an animal* (the first animal tamed) | the stable, later |
| *wolves* (the first pack heard) | — |
| a wolf tamed (cage, or tied and fed by hand) | the dog |
| bow + *fletching* (getting feathers) (at a workbench) | fletched arrows |
| *cutting grain* + workbench | drying rack (built anywhere) |
| *seeds* + shovel | garden plots (the shovel's click on free grassland) |
| *raided garden* + basket | woven fence (the fence's posts, woven) |
| *crows in the garden* | scarecrow |
| workbench + *cooking* + jar | kitchen (its cost needs mud) |
| knife + rope (at a workbench) | axe, trap |
| sharp stone + rope (at a workbench) | spear |
| axe (at a workbench) | shovel |
| trap + axe (at a workbench) | cage |
| basket (at a workbench) | chest |
| basket + tanned hide | backpack (made anywhere) |
| workbench (at a workbench) | tool belt |
| tool belt + tanned hide (at a workbench) | leather belt |
| fence | gate (+ carrying a knife) |

The pickaxe and the house stay out of the game for now (they come back with metals and the saw).

- Clicking one **unfolds its options to the right** (icons only); another click closes it.
- Icons do not change size or position when unfolding. A **click anywhere outside the ladder** folds the open menu.
- The group icon has a golden border if any option can be made.
- Options look grey when materials are missing and have a golden border when there are enough.
- On hover: recipe and what it is for. One click crafts it.
- "Wood" is gathered branches and wood from felled trees.

**Crafts** (second icon, the rope): things made from raw materials that are the materials of more advanced recipes. Each level opens the next: grass → rope → axe, spear, trap, cage, gate, house; stones → sharp stone → knife, axe, spear; meat cutting → hide and bones → tanned hide → house (the sharpened bone goes into the bow and the fletched arrows).

| Craft | Recipe | Used for |
|---|---|---|
| **Rope** | 3 grass | axe, spear, trap, cage, fence, gate, house (it also burns: +0.7 h) |
| **Sharp stone** | 3 stones | knife, axe, spear |
| **Sharpened bone** | 1 bone + 1 stone | the bow, and the point of the fletched arrows (or a sharp stone) |
| **Tanned hide** | 1 hide + 2 grass, **next to a lit campfire or bonfire** (within 2 reference cells); or **1 dried hide + 2 grass → 2 tanned hides** (a hide dried on the drying rack: used first when there is one) | house |
| **Resin** | 2 pine cones, **next to a lit campfire or bonfire** | it burns well (+2.4 h) |

Recipes that need a fire look grey away from one (their tooltip says so) and light up when you stand next to a burning fire.

**Tools & Weapons** (the crossed knife and hammer; the same name heads its group of badges): the knife and the hammer are made anywhere; the axe, shovel, spear, bow and arrows only next to a workbench (below). With metals (milestone #22) the tools and weapons will get better versions. **Fire** keeps the torch, the campfire and the bonfire.

| Slot | Recipe | What it does |
|---|---|---|
| **Torch** | 1 wood + 1 grass | Goes to the hand lit (whatever was in the hand goes to the inventory) and lasts **one night** (0.55 days of flame while held). Gives little light (2.2 cells) and moves with you. |
| **Campfire** | 3 wood | **Choose its cell** (marked green if it fits, red if not): the character goes next to it and lights it there; it **does not move**. Burns until the next dawn and gives a bit more light (3.5 cells). When out, ashes remain for a day. Click it to **feed it** (see *Feeding a fire* below); fed ashes light again. |
| **Bonfire** | 5 stones + 3 wood | Ring of stones in the **cell you choose** (like the campfire); **does not move**. Burns until the next dawn and gives the most light (5.5 cells). When out the stones remain. Click it to **feed it** (see *Feeding a fire* below): it lasts according to what you add, and lights again if it was out. |
| **Knife** | 1 sharp stone + 1 grass | Click a **dead animal** (with the knife in the hand or just carried; without one the character says it needs a knife) → the character goes and **cuts the meat** (deer 4, peccary 3, jaguar 3, fox 2, the rest 1), and with it **hide and bones** (deer, peccary, jaguar: 1 hide + 2 bones; fox, rabbit: 1 + 1; coati, raccoon, opossum, armadillo: 1 bone), and from **birds** 1 meat and **feathers** (vulture, eagle 4; gull, heron 3; parrot 2: for the fletched arrows; the first ones teach *fletching*). Finishing off a stunned animal with the knife gives them too. The carcass disappears. **Without a knife you cannot get the meat.** Also, with the knife in the hand: **tall grass** gives **double the grass in half the time** (and, gone to seed, **grain heads**: see *Drying and threshing*), and a click on a **pine, fruit tree or fruit bush** cuts **branches** without felling it (adult tree 3, young tree 2, bush 1; the same plant again after a day). |
| **Hammer** (after cracking a coconut) | 2 stones + 2 wood | With it in the hand: click something **built** → the character goes and **dismantles** it (hammer blows), recovering its materials (see table below). A fence is dismantled post by post. |
| **Axe** *(at a workbench)* | 1 sharp stone + 2 wood + 1 rope | With it in the hand: click a **tree** → goes and **chops it down**: it falls, it disappears and **leaves on the ground**, to pick up by hand: its wood (5 young / 10 adult) as a pile where it stood, and its fruits around it (fruit tree 5/10 fruit, adult palm 10 coconuts, adult pine 1-2 pine cones), lying like fallen ones (they rot and may sprout; with no room, a pile). Click a land **animal** less than 4.5 cells away → **throws it**: 55% hit chance (more with weak or still animals, less from afar). On a hit it is hunted; on a miss it flees. Either way **the axe leaves the hand and stays on the ground** (next to the dead animal or where it was) and you must go and pick it up. |
| **Pickaxe** *(at a workbench; **not available for now**: out of the menu until later in the game)* | 4 stones + 2 wood | With it in the hand: click an **outcrop** → goes next to it and breaks off rock (3 s): **the stones fall around** and must be picked up. The outcrop **never runs out**. Without a pickaxe, the outcrop gives nothing. |
| **Shovel** *(at a workbench)* | 3 wood + 2 stones | With it in the hand: click a **fruit bush, tall grass or flowers** → digs it up (2 s): the **sapling** stays on the ground where the plant was, and **what it carried beside it** (tall grass: its grass; a bush: its berries; flowers: its flowers), as piles to pick up by hand. With the sapling in the hand, click a grassland cell with room → **replants** it (bush without fruit until next season; grass and flowers take a day to grow). Does not dig up trees. **Once seeds are known**, a click on **free grassland** digs a **garden plot** there (2 s; see *The garden*). |
| **Spear** *(at a workbench)* | 2 wood + 1 rope + 1 sharp stone | With it in the hand: click a land animal **less than 7 cells away** (the axe reaches 4.5) → throws it: up to 65% hit chance, less from afar or if hidden. It also hunts **birds standing on the ground** (a gull resting on the beach at night, a vulture eating at a carcass, a heron in the shallows; not birds flying or perched in a tree): awake, they take off at 3-4 cells, so throw from farther (asleep at night they stay). On a hit it is hunted (the jaguar too) and a bird stays lying on the ground; on a miss it flees (a bird flies off). The meat, with the knife. The spear is **not lost** (it comes back to the hand). **Fishing:** click a **small fish or a school** in the sea, also less than 7 cells away → on a hit you catch **one fish: 1 meat straight to the inventory** (no knife needed; a school loses one fish and goes on, a small fish or the last fish of a school is gone); small fish are harder to hit than schools; on a miss the fish swims away. With the inventory full it is not thrown at fish. The first hit on an animal teaches **hunting**, which opens the bow. |
| **Bow** *(at a workbench)* | 2 sharpened bones + 3 wood + 1 tanned hide + 2 rope (after the hunting experience) | It **shoots arrows, one per shot**: the best ones carried (fletched first). With it in the hand: click a land animal or a **bird standing on the ground** within the arrow's reach (fletched **9 cells**, plain **6**; the spear reaches 7) → shoots: up to **75%** hit chance with fletched arrows, **50%** with plain ones, less from afar or if hidden; the arrow flies straight to it. On a hit it is hunted (the meat, with the knife) and **the arrow stays in it**: cutting its meat gives it back **70%** of the time ("I got my arrow back" / "The arrow broke"). On a miss the animal flees or flies off ("My arrow missed") and **the arrow lands on the ground** near where it was (to pick up), unless it falls in water. Too far: "Too far: my arrow would not reach"; no arrows: "I have no arrows". It does not fish. It wears slower than the spear (the arrows take the cost) and hangs from the belt. A game saved with the bow before the arrows existed gets **8 fletched arrows** on loading. |
| **Trough** *(Construction)* | 4 wood + 1 rope (after the cage and the fence) | A hollowed log on two legs, built in one cell; it opens like a chest with **6 slots** that take only **food and jars of water** ("The trough is for food and jars of water"); it shows green with food, blue with only water. **Inside a closed fence it makes a pen** (see *Pens*). With the hammer, take it apart when it is empty. |
| **Lasso** | 3 rope (after the trap and the rope; made anywhere) | With it in the hand: click a **peccary or a deer up to 4 cells away** → throws it: **40%** against one walking, grazing or fleeing, **70%** against one standing still or resting, less from afar (a wounded wolf, later, +30%). On a miss it runs off ("Missed: it slipped the loop"); other animals: "The lasso is for peccaries and deer"; too far: "Too far: my rope would not reach". **Caught**, it fights the rope for **3 seconds** and then **follows the character** on a rope (drawn from the hand to its neck), keeping a step behind; **only one at a time** ("I am already leading one"). While leading: a click on a **fence post or gate** (any hand) → the character goes there and **ties it**: it stays within **1 cell** of the post, grazes and drinks only what is there, does not flee the character, and a rope joins it to the post; a click on a tied animal (not with the knife) **leads it again**; a **right click on the led animal sets it free** (wild again). The **knife** (in the hand) on a led or tied animal **butchers it**: meat, hide and bones, as when cutting a dead one. **It tears free** and runs when a predator bites the character or the character dies, and after **1 day** led (it has not eaten or drunk); while the character is inside a house (sleeping too) it waits at the door, and the day still counts: tie it to a post before a night's sleep. If the post it is tied to disappears (burnt, broken, taken apart) it is loose. Hangs from the belt; wears with each throw. |
| **Plain arrows** *(at a workbench)* | 1 wood + 1 sharp stone → **3** (after the bow) | Arrows without feathers: the bow shoots them up to **6 cells**, **50%** at most. Enough to hunt birds and get the first feathers. |
| **Fletched arrows** *(at a workbench)* | 1 wood + 1 arrowhead (sharpened bone or sharp stone) + 2 feathers → **4** (after the bow and *fletching*: getting feathers) | The bow at its best: up to **9 cells**, **75%**. |

### Containers
The chest icon. Everything that holds things: carried (basket, backpack, belts, jar) or built (trap, cage, chest).

| Slot | Recipe | How it works |
|---|---|---|
| **Basket** | 6 grass + 2 rope | **5 more inventory slots**, right after the 10 of the bar (separated by a thin line, with a basket-colored border), numbered **1-5** and taken to the hand with **Ctrl+1 … Ctrl+5** (or a click). It does not open or close. Its **icon at the right end of the bar** shows a wear bar (and the days left on hover). **Lasts half a year (26 days)**: when it breaks, **what was in its 5 slots falls beside you** as piles to gather, the inventory goes back to 10 slots, and you can make another one (it stays known in the menu). Only one at a time; a new game starts without it. The backpack replaces it. |
| **Backpack** | 2 tanned hide + 2 rope (after making the basket and tanned hide; made anywhere) | **10 more inventory slots** after the 10 of the bar, taken to the hand with **Ctrl+1 … Ctrl+0**. It **replaces the basket**, keeping what it held (the basket leaves the menu while you carry the backpack). **Lasts a year (52 days)**, twice the basket: then it breaks and what it held falls beside you as piles, and the basket can be made again. Lost if you die. |
| **Tool belt** *(at a workbench)* | 2 rope + 4 grass (after building the workbench) | **2 belt slots right of the hand** (keys **Z** and **X**, or a click), **one tool each**: knife, hammer, axe, pickaxe, shovel, spear, bow or torch (anything else: "Only tools go on the belt"; dragging refuses it too). **Z / X with that slot holding a tool:** the tool goes to the hand, and what the hand held goes back to the belt slot it came from if it is a belt tool and that slot is free (or to the slot just emptied), otherwise to the inventory (with the inventory full nothing changes). **With that slot empty and a tool in the hand:** the tool hangs there (one unit of a stack). Tools on the belt count as carried (the workbench's knife and hammer, "I need … with me") and wear there as usual. The row of inventory slots moves aside so the belt never covers it; when everything does not fit (a backpack and a leather belt on a narrow screen) the whole bar is drawn a little smaller. It does not wear out. **Lost if you die**: its tools fall where you fell, like the rest. Ctrl+click does nothing on a belt slot. **It keeps the tools used last:** a belt tool that has been used (it wore) and leaves the hand (a key 1-0, a click on a slot or on the hand) hangs on the belt instead of going to the inventory: in a free belt slot, or in place of the one used longest ago, which takes the slot the hand's tool would have gone to. Taking a tool off the belt to the inventory is allowed; the belt fills again with the tools used next. |
| **Leather belt** *(at a workbench)* | 1 tanned hide + 1 rope (after the tool belt and tanned hide) | **3 belt slots** (Z, X and **C**). It replaces the tool belt, keeping its tools (the tool belt cannot be made while you wear it, nor the tool belt again). |
| **Jar** | 2 open coconuts (after cracking a coconut) | Stores and carries water; it also **scoops mud** (click a mud cell: 5 mud). With it in the hand: click a **lake** → fills it (5 water; the sea is salty and does not work). Its slot shows the water it holds (💧). Put in a cage's slots, its animals drink from it. When the character is thirsty it drinks from it by itself. |
| **Canteen** | 2 tanned hide + 1 rope + 1 resin (after the jar and tanned hide; made anywhere) | A waterskin: **10 water**, twice the jar (about a day away from a lake). Filled at a lake like the jar (it does not scoop mud); the character drinks from it by itself when thirsty, or with Enter. One per slot, with its own water; it wears when filled, like the jar. |
| **Trap** *(at a workbench)* | 4 wood + 1 rope | When placed it uses **1 fruit or 1 berry as bait** (or grain, grain heads or seeds if that is all you carry; if you have none, it stays unbaited: click it with a bait in the hand to bait it with that one). **Grain, grain heads and seeds are bait only for crows** (small mammals ignore them): crows go for such a trap within 12 cells of their tree, and the one that pecks it is **trapped alive** (a live crow eats seeds, grain, fruit and berries in a cage). **Small mammals** that eat fruit smell the bait 8 cells away and prefer it to other food: when they go in they are **trapped alive** (you see the animal inside and the door closed; a notice if you are close). Click it to **pick it up**: it goes back to the inventory with the animal (alive) and the bait if it was not eaten. |
| **Cage** *(at a workbench)* | 8 wood + 2 rope | **5 slots** for **live animals, food and jars of water**, which can grow to **10**: a **+** button after its last slot adds one for **2 wood + 1 rope** (materials of an open chest or the house count too). Click it → its slots show as a row above the inventory (like a chest; a click elsewhere on the map closes it): **drag** animals, food and jars between it and the inventory (or double click them). Each slot holds **one animal**, or **up to 10** of one kind of food, or one jar. The cage on the map **gets longer** with each slot added, and its animals are drawn inside it. The animals **eat and drink by themselves** from the food and jars in its slots whenever they are hungry or thirsty: food of their diet (fruit and open coconut, berries, flowers; rabbits grass and flowers; frogs flowers or berries; turtles fruit, berries or flowers), one unit at a time, and 1 water from a jar that has some. Each animal stack's slot shows its health bar, and the weakest one's bar shows over the cage; a jar with water shows as a full trough inside. It cannot be picked up for now (the option is off until further notice); with the hammer, empty it first. If it breaks, its animals go free and the rest falls to the ground. |
| **Chest** *(at a workbench)* | 6 wood + 2 rope (after making the basket) | Cheaper than the house, for before you can build one. Built **next to a workbench**, carrying the knife and the hammer (each wears once). **Choose its cell** (green if it fits); built in 5 s and it **stays there** (it cannot be moved or picked up). **Click it** → the character goes next to it and it opens: its **10 slots** appear as a row above the inventory. It closes when you walk away (more than 2 reference cells), when you **click anywhere else on the map**, or with Esc (it has no close button). Its icon, with its life bar, shows at the right above the basket's. It lasts **2 years**; when it breaks, what it held is left on the ground. What you store stays in it; **each chest keeps its own things**. It looks rustic: rough planks between round branch posts and a plank lid tied down with two ropes. |
| **Drying rack** *(Crafts)* | 4 wood + 2 rope (after *cutting grain*, once the workbench is known) | Two crossed pairs of branch poles holding a crossbar, in **one cell you choose**, anywhere, built in 4 s; it stays there. **Click it** → it opens like a chest, with **6 slots of 20**, but it **only takes what dries** (grain heads, meat, beans, hides; anything else: "That does not need drying"). What hangs there **dries over time, not while it rains**; a sand-colored bar at the top of each slot shows how dry it is, and the bundles show on the crossbar. See *Drying and threshing*. It lasts **2 years**; when it breaks, what it held is left on the ground. |

### Workbench
A **rough table over 2 cells** (the cell you choose and a free one next to it), built from the **Construction** menu once you have made the **knife and the hammer**: 8 wood + 2 rope, 6 s. You can build **as many as you want, anywhere** with room; each one **lasts 2 years** (cracks show as it wears) and the hammer takes it apart. Nothing walks through its cells.
- **What it enables:** next to a workbench (within 1 reference cell of either of its cells), the **axe, shovel and spear** (Tools menu), the **trap and cage** (Containers menu) and the **chest** (Containers menu, built in a cell near it) can be made, with their usual skills and materials. **Without a workbench, or away from one, they are not in the menu at all** (even if made before; on the test map too): they appear when the character gets next to one. It does not add them to a menu of its own: **click a workbench** and the character walks next to it, and they light up in their menus.
- **Work tools:** every job there needs the **knife and the hammer carried** (in the inventory or the hand) and **wears both once**. Without one of them those options are grey ("carry a knife and a hammer to work at the workbench").
- **Light:** working at a workbench (or at any station) **at dusk or at night needs light**: the light of a burning fire around the character, or the torch in the hand. Without it the options are grey and the character says "It is too dark to work here"; if the light goes while working (the fire goes out, the torch leaves the hand, the character leaves the light) the job stops ("It got too dark to keep working") and nothing is spent.
- What is made there goes to the inventory, like any recipe; the production queue works too while you stay next to it (walking away drops what is left in the queue).

### Wear: everything built has a useful life
- **Tools and capture items** wear with use. The slot shows a **green bar** with the life left of the unit in use; when it reaches 0, that unit breaks and is lost.

| Item | Uses until it breaks | What wears it |
|---|---|---|
| Axe | 25 | chopping a tree, throwing it |
| Knife | about 33 | cutting meat, finishing off a stunned animal |
| Hammer | 20 | dismantling |
| Pickaxe | 20 | breaking rock off an outcrop |
| Shovel | about 17 | digging up a plant |
| Spear | 40 | each throw (at animals or fish) |
| Jar | about 33 | filling it |
| Trap | **5 catches** | each catch: after the 5th, it falls apart when you pick it up (the animal inside is yours) |

- **The basket and the backpack** wear with time: half a year (26 days) and a year (52 days); then they break and their contents fall beside you.
- **Working at a workbench** wears the knife and the hammer once per job.
- **Structures in the world** wear with time: fence posts and gates 3 years (156 days), **cages, chests and workbenches 2 years (104 days)**, bonfires 4 years (208 days) (traps only wear with catches). Signs of wear (cracks) appear on them; when worn out they **fall apart** and their materials are lost. A broken cage: **its animals escape**, and their **food and jars of water stay on the ground** as piles. A broken chest: **everything it held stays on the ground** as piles, in its cell and around it. An open cage or chest shows its life left as a bar on its icon (at the right, above the basket's; days on hover).
- **A trapped animal escapes** if nobody picks up the trap within **a whole day** of the catch.
- A trap or cage placed from the inventory keeps the wear it had, and takes it back when picked up. A thrown axe keeps its wear on the ground.
- **The house lasts 5 years (260 days).** From its **4th year** it shows signs of decay that grow during that year: darker wood, holes in the thatch and, at the end, it leans. At 5 years it **falls down**: its materials are lost and what was in its storage is left **on the ground**, exposed, where it stood (one pile per stack; live animals kept in it run away). If you were inside, you are left at the door.

### Feeding a fire
- Campfires and bonfires burn for a set time. **Anything of plant origin is fuel:** click a campfire or bonfire and the character throws **one unit** on it (2 s), which adds burning time.
- What is thrown: the fuel **in the hand** (wood, grass, rope, pine cones, resin, charcoal, saplings); with anything else in the hand, wood from the inventory, or grass if there is no wood.
- **Food is not fuel any more: it is cooked.** With **meat** or **fruit** in the hand, a click on a **lit** campfire or bonfire **roasts one** (2 s): **roasted meat** or **roasted fruit** goes to the inventory; **Ctrl+click** cooks the whole stack in the hand, one after another, while the fire burns. The first time teaches **cooking**. An unlit fire: "The fire is out: I have to light it first". Coconuts, open coconuts, berries and flowers do nothing on a fire ("That would only burn on the fire"). Rotten food cannot be cooked; food that was going bad comes out fresher: its freshness becomes 80% + a fifth of what it had (a half-spoiled meat gives a 90% roasted meat).
- Each thing adds a different amount (in game hours, 1 day = 24 h):

| Fuel | Adds |
|---|---|
| Wood | 2.9 h (0.12 days) |
| Charcoal | 3.6 h (0.15 days) |
| Resin | 2.4 h (0.1 days) |
| Pine cone; pine or fruit tree sapling | 1.4 h (0.06 days) |
| Grass; palm sapling | 1.2 h (0.05 days) |
| Bush sapling | 1 h (0.04 days) |
| Rope | 0.7 h (0.03 days) |
| Grain heads, dry grain heads | 0.5 h (0.02 days) |
| Tall grass sapling | 0.7 h (0.03 days) |
| Flower sapling | 0.2 h (0.01 days) |

### Pens
- **What a pen is:** a **trough** inside a **closed fence**: posts and gates all around (lasting water, rocks and houses close it too), enclosing **at most 400 cells**. **Water from the rains** (the wetland, a lake's risen ring) does not close a pen: the land under it belongs to the pen, so a pen keeps its shape flooded or dry and its animals drink at the water's edge while it lasts (3-5 days after each rain of spring and summer); a fence that only met that water is open once it dries. Breeding counts only the pen's dry cells. No new build: any shape of fence. If a post is taken away or breaks and the fence opens, it is no longer a pen and the animals can walk out.
- **Putting animals in:** leading an animal with the lasso, a **click on a cell inside the pen** → the character goes there and **releases it** ("In you go"). A **live animal carried** (a rabbit, a small mammal…) released inside a pen stays in it too.
- **Life in the pen:** penned animals **stay inside** (they never cross the fence), wander, rest, **graze what grows inside** (deer grass, peccaries root) and drink at water inside (a lake or the shore within the fence). Their **hunger and thirst run at 70%** of the pace (as in a cage). **When nothing inside feeds them, they eat from the trough** (one unit of what they eat: deer grass, flowers, fruit, berries, carrot, beet, pumpkin and grain; peccaries fruit, berries, open coconut, vegetables, grain, seeds and pine nuts; small ones what they eat in a cage, not rotten), **and with no water inside they drink from its jars** (1 water a drink). Without food or water they starve or die of thirst as in the wild. **Any animal uses a trough** the same way when nothing else is within its reach, penned or not: a trough within 12 reference cells (a deer tied to a post next to one, an animal cut off inside a fence). **Fenced in:** a deer, peccary, rabbit or small mammal found inside a closed pen (fenced in there, or cut off from its pen for a while and back) belongs to it from then on.
- **Rabbits and small mammals slip through a plain fence**: only a pen whose posts are all **woven** (and gates) holds them.
- An animal that ends up outside its pen (a gap, a plain fence) is wild again.

### Taming
- **Which animals:** deer, peccaries, rabbits and the small mammals (coati, raccoon, opossum, armadillo). Not birds, frogs, fish, turtles or predators.
- **Tameness (0-100):** every animal **in a pen** has one. At each new day, the day before counts **+15** if it never went hungry or thirsty, **−20** if it did; **+5** more if the character came within **3 reference cells** of it that day. **Fed by hand** (a click on it with its food in the hand: the character goes and gives it one unit) **+10**, once a day. About **7 days** of good care tame it.
- **In a cage:** small ones gain **+8** a day well kept (fed and watered by the cage) and −20 a day they went hungry or thirsty. Their tameness goes with them when carried and released.
- **Tame (100):** the first time for each species, its **badge** (group *Tamed animals*), and the first animal tamed teaches the experience **tamed an animal** ("The deer is tame now: it trusts me"). A tame animal **does not run from the character**. A **click on it with an empty hand** makes it **follow** (it walks a step behind, others a step farther), out of the pen too; **another click makes it stay** where it is: inside a pen it is penned again, outside it lives free (still tame). It still needs food and water, and its tameness keeps counting: **5 days without care** and it is **wild again**.
- **Company:** the first time each day the character is near one of its tame animals, **+3 mind**.
- **Butchering:** the **knife** (a click on a penned, tame, led or tied animal) gives meat, hide and bones; the first time, a line ("I raised it… it was for this").

### What tame animals give
- **Breeding in a pen:** penned animals do not breed with the wild ones. In its species' breeding season, a pen breeds its **tame adult pairs** (any two adults of the species), at the wild pace (share of pairs, litter), **while the pen holds fewer than one animal per 15 cells** inside (more: no more young). The young are born **in the pen**, already **half tame** (tameness 60).
- **Manure:** deer and peccaries in a pen leave **manure** now and then (about once every 3 days each; at most 4 lying in a pen), picked up by hand. With it in the hand, a click on a **garden plot** → the character spreads it: the plot's crops grow **1.5 times as fast for 8 days** (they still need water).
- **Turtle eggs:** a click on a **turtle nest** with an **empty hand** → the character takes **1 turtle egg** (each egg taken is one turtle less hatching; the last one taken, the nest is gone). Raw: 10 food (a small chance of a stomach ache); on a lit fire it becomes a **boiled egg** (18 food, keeps 10 days). In the kitchen it is an **egg**, allowed in the flatbread and the roasted vegetables (and anything goes in the messy hash). A **nest inside a closed fence** (posts all around) is **safe from foxes**: protect some nests and take a few eggs each summer.

### Wolves
- **When:** they do not live in the map. At **dusk on a full-moon night** (the moon is full one night in four), **every 3 full moons, from the 3rd of the game**, a pack comes: the 3rd, 6th, 9th… full moon (days 11, 23, 35… of the game, once every 12 days). It comes at the first moment of that dusk or night the game notices (asleep or in fast time too), only once a night.
- **The pack:** **3-5 wolves**, grey, bigger than a fox; they arrive **15-20 cells from the character** and the character hears them howling ("Wolves… I can hear them howling"; the first time, the experience **wolves**). **They know where the character is all night.** At **dawn** they go back the way they came and are gone.
- **What they go for**, in this order:
  1. **the character in the open, anywhere** (a fence or a pen does not protect it): they run to it along a way around fences and water; at most **two wolves at once**, a **bite every 2 seconds** (14 health each), which also lets go of a led animal. Two wolves kill a character at full health in about 7 seconds. Only **a house** or **a lit fire** keeps it safe;
  2. **the character's things** within **30 cells of the character or of one of its houses**, the nearest first:
     - **animals in pens:** a wolf **pushes down a fence post** to get in: a **plain post in 10 seconds**, a **woven post or a gate in 30 seconds** ("The wolves broke through the fence!"); then it kills one and eats it a while;
     - **cages:** after 5 seconds one animal inside is killed;
     - **tame animals and dogs** wherever they are;
     - **meat on a drying rack** (fresh or dried: one slot eaten in 3 seconds, "The wolves are eating my meat!") and **meat lying on the ground** (fresh, roasted or dried);
  3. **deer, peccaries and rabbits** within 15 cells, which flee from them;
  4. with none of these, they **lurk about 5 cells from the character**: around its house or its fire, waiting.
- They **trample** the crops they walk over (a crop where a wolf steps is gone).
- **Fire** keeps them **3 cells away** (or the fire's own reach, if bigger: campfires, bonfires, the torch in the hand): they do not come nearer, and an attack ends when the character is by a fire or gets inside. They wait around it.
- **At the house:** while wolves are within **8 cells** of the character inside a house, they howl at the door: **the mind goes down 5 an hour** and **it cannot sleep** ("The wolves won't let me sleep"; one sleeping wakes up).
- **Fighting them:** the **spear, an arrow or the axe**: **two hits** kill a wolf. After the **first** it is **wounded** ("I wounded it! It is down"): it **lies still for 4 seconds** (time to take the lasso), then gets up **limping at 40% of its speed**, stops attacking and limps away; the pack does not wait for it. At **dawn** a wounded wolf **lies down in the nearest wood** and stays there until the next dusk, when it heals and leaves. The knife or the axe in the hand also strike one that is biting you. A trap does not hold one.
- **The lasso** holds **only a wounded wolf** ("It is too strong for the rope: I would have to wound it first"); lying still it is almost sure (70% + 30%), limping 70%. A second hit would kill it instead.
- **A dead wolf** gives **2 meat, 1 hide and 2 bones** (with the knife).

### The dog
- **From a wolf:** a **wounded wolf** caught with the lasso, led to a **cage** (a click on the cage: it goes into a free slot of its own) or **tied to a post**. In the cage, with **meat** (raw, roasted or dried) and **jars of water** in its slots, it gains **10 tameness a day** well kept (−20 a day without). Tied to a post, it gains **10 for each day it is fed meat by hand** (a click on it with meat in the hand), −20 a day it is not. About **10 days**.
- **At 100 it becomes a dog:** lighter fur, floppy ears and a **red collar**; its name is *Dog*, and the first one earns the **Dog** badge (group *Tamed animals*; the first animal tamed also teaches *tamed an animal*). Out of the cage (released from the hand like any live animal) it is a dog in the world.
- **Follow / stay:** a click on it with an **empty hand** makes it **follow** the character; another click makes it **stay** and **guard** that spot (it wanders within 2 cells). **Only one dog follows**: telling another to follow makes the first one stay where it is.
- **Guarding:** **crows** do not land, and **rabbits and small mammals** run off, within **4 cells** of a dog that stays (a scarecrow for everything small).
- **Warning:** when the character is within 15 cells of a dog, it **barks** when a predator (jaguar, fox, caiman, wolves…) comes within **10 cells** of it ("The dog is barking… something is out there").
- **Hunting:** following, when the character **misses** an animal (spear, arrow, axe) within 8 cells of the dog, the dog **chases it and holds it for 3 seconds** (it stands still: easier to hit).
- **Care:** it eats **once a day**: meat (raw, roasted or dried) or **any dish**, **from the hand** (a click on it with the food) or from a **trough within 3 cells**. After **4 days without food** it goes back to the wild (a wolf again) and leaves. Wolves can kill a dog. It does not die of old age in this milestone.

### Capture: traps and cages
The trap and the cage are in **Containers** and are made next to a workbench. What you make goes to the inventory; with it in the hand, the cell under the mouse is marked (green if it fits, red if not) and a click places it there.
- **How a trap looks:** a box of sticks with its **lid propped open on a stick**; with bait, the **fruit (red) or berries (purple) show at the opening**, and without bait it is empty. When an animal goes in, the **lid falls shut** (a quick swing) and the animal is seen moving inside.
- **Health of live animals:** a captive's **food and water** run out with time; **in a cage they need 30% less** (hunger and thirst go at 70% of the pace, so they eat and drink less and last longer). A **bar** shows what is left of the one that runs out first — **amber** if it needs food, **blue** if it needs water, **red** when it is about to die — on its **slot** (inventory or cage: the weakest one of the stack), and **over a trap with an animal and over a cage** (the weakest one inside).

| Slot | Recipe | How it works |
|---|---|---|

**Captive animals** (in the inventory, in a trap or in a cage):
- They get hungry and thirsty: they **starve** as in the wild (small ones after 5 days, rabbits after 3; slower in winter, when they are lethargic) and **die of thirst after 3 days** without drinking; a notice appears when one dies.
- They can only eat and drink in the cage; not in the inventory or in a trap.
- With a live animal in the hand, click the ground to **release it** (for example, inside a fenced pen).

### Construction: hut, fence, workbench (and the house, later)
The Construction icon (crossed planks). After choosing a build, the next click on the world says where; the character goes and builds it. Materials are paid when each build finishes.

| Build | Cost | How it works |
|---|---|---|
| **Hut** | 12 wood + 20 grass + 3 rope (after a night outdoors) | A **thatched cone over 3 cells** (a triangle of them), with a low doorway on the side facing you. Click it to **enter**: inside you are **safe from predators** (like the house) and from dusk on you can **sleep** until dawn. **No storage.** Lit up under the mouse; a click outside takes you out. Lasts **1 year** (darker in its last season, then it falls down); its life shows as a bar on its icon while you are inside. |
| **House** | (not available for now) | **Out of the build menu until later in the game**: it will come back once metals are conquered and a **saw** can be made. Houses built before keep working: 13 cells, 20-slot storage (100 per slot), safe, sleeping; lasts 5 years, its life shows as a bar on its icon while inside. |
| **Fence** (by posts) | **1 wood + 1 rope per post**, carrying a **knife** (after making rope and a knife) | Each click marks a cell: a **vertical post** at its center. The new post is joined with rails to the **nearest post** (up to 8 cells away, about 3 reference cells), filling the cells in between with posts (all marked green before you click). Keep marking cells until you press Esc, press the icon again or run out of materials. **Big animals do not cross it** (deer, peccaries, land predators): those inside do not get out and those outside do not get in (birds fly over). **Rabbits and small mammals slip through a plain fence** (between its posts; a **gate** stops them, as it stops the big ones). The character does not cross it either. **Woven fence:** once a rabbit or small mammal has raided the garden (the **raided garden** experience) and the basket is known, the same icon (it shows woven branches) plants **woven posts**, **3 wood + 1 rope** each, with branches zigzagging between the rails: nothing small gets through. Posts planted before stay plain: an **empty-handed click on a plain post** weaves it (1.5 s, **2 wood**). With the **hammer** in the hand, click a post to take it out (you recover its wood). |
| **Workbench** | 8 wood + 2 rope (after making the knife and the hammer) | A table over 2 cells next to which the axe, shovel, spear, trap and cage are made (see *Workbench* above). |
| **Scarecrow** | 3 wood + 4 grass + 1 rope (after *crows in the garden*) | A pole with a crossbar for arms, a tattered shirt, a straw head with button eyes and an old hat, in **one cell you choose**, built in 3 s. **Crows do not land within 4 reference cells** of it (about 10 cells), and they never get used to it: it does not need moving. It lasts **3 years**, like a fence post. |
| **Kitchen** | 6 wood + 10 mud (after the workbench, *cooking* and the jar) | A **mud hearth on a wooden frame over 2 cells**, built where you choose (8 s), with a clay pot on top. **Click it** → the character goes next to it and its slots open like a chest's: **4 ingredient slots** (one unit each) and **2 fuel slots** (wood or charcoal, up to 10 each), then a **Cook** button after a vertical line (like the backpack's in the inventory). See *The kitchen*. Lasts **3 years**; the hammer takes it apart when it is empty (3 wood + 5 mud). |
| **Gate** (post) | 2 wood + 1 rope, carrying a **knife** (after making a fence) | A post (with lighter rails) that **only the character passes through**. |

### Inside the house or the hut
- **Click any of its cells** → the character goes to the door and **enters** (day or night). Inside **the character disappears from the map** together with its light (and its torch's), **it is safe** (predators do not attack it), the windows light up, the house glows warmly at night and the chimney smokes.
- On entering, the **house storage: 20 slots** appears as **two rows of 10 just above the inventory**, lined up with it (see Containers). What you store **stays in the house** even if you leave.
- **Drag and drop** (with the mouse): between the storage, the inventory below and the hand. Dropping on a slot of the same type **merges** the stacks; on something else, it **swaps** them. There is always one stack per type (jars go one by one, each with its water). **Double click** a slot to move it to the other side (storage ↔ inventory). Dragging also works outside the house to sort the inventory or put something in the hand. The basket can be open at the same time.
- **Sleep** button (💤, to the left of the house's or hut's icon, at the right above the basket's): only at dusk or at night. The **screen goes black** and only the **clock** is seen moving on (the night runs at ×60); at dawn you wake up and the map comes back. **Leave**: a click on the map outside it (or Esc); there is no close button. The hut has no storage rows: just its icon (with its life bar) and the sleep button.
- A **click on the map outside the house** takes the character out (and then does what that click means: walk, gather…). A click on the house itself does nothing.
- **Live animals cannot be put in the storage** (use a cage). Those already there from an older game still get hungry and thirsty and die just the same.

### Dismantling with the hammer

| What | Takes | You recover |
|---|---|---|
| Fence post | 1 s | 1 wood + 1 rope |
| Gate | 1.5 s | 2 wood + 1 rope (all) |
| Chest | 2 s | 6 wood + 2 rope (all). **Only when it is empty.** |
| Drying rack | 2 s | 3 wood + 1 rope. **Only when it is empty.** |
| Scarecrow | 1 s | 2 wood + 1 rope |
| Kitchen | 3 s | 3 wood + 5 mud. **Only when it is empty.** |
| Workbench | 3 s | 6 wood + 1 rope |
| House | 8 s | 30 wood + 15 stones + 6 rope + 2 tanned hide (all). **Only with the storage empty.** |
| Cage | 3 s | 8 wood + 2 rope, what is in its slots and **its live animals** to the inventory |
| Trap | 1 s | 4 wood + 1 rope, the bait if still there and the trapped animal (alive) |
| Bonfire | 2 s | 5 stones (the wood already burned) |
| Campfire | 1 s | nothing: only ashes |

- If everything does not fit in the inventory, it is not dismantled and a notice appears.

### Hunting and catching without tools

| What | How | Result |
|---|---|---|
| **Small mammals** (coati, raccoon, opossum, armadillo, rabbit) | With **stones in the hand**, click one less than 4.5 cells away: you throw **1 stone**, which is not lost: once it has flown it lands 2-5 cells from where the animal was, to pick up again. 60% hit chance; less if hidden or far | On a hit it is **stunned** for about 30 s at ×1, lying with little stars; on a miss it flees |
| **Birds on the ground** (a crow pecking, a heron in the shallows, a gull resting) | With **stones in the hand**, click one less than 4.5 cells away: you throw **1 stone** (not lost, as above) | **20%** (less from more than 3 cells): it is **hunted** (lying on the ground: the meat and feathers, with the knife); otherwise it flies off ("Missed") |
| **Fruit trees** | With **stones in the hand**, click an adult fruit tree less than 4.5 cells away: you throw **1 stone**, which is not lost: once it has flown it **lands 2-5 cells from the tree**, each stone in a different spot, to pick up again. 70% hit chance (less beyond 3 cells) | On a hit **one fruit falls** beside the tree, to pick up by hand (it rots like any fallen fruit). Only while it shows **ripe (red) fruit** (summer, autumn and the first days of winter): each tree gives **up to 4** a year this way, and once bare it drops no more that year (it shows fewer fruits as they are knocked down). Otherwise no stone is thrown and the character says why (not ripe yet, too young, none left). |
| A **stunned** animal | With the **knife** in the hand, click it | The character goes and kills it: 1 meat |
| A **stunned** animal | Without a knife, click it | The character goes and **puts it alive in the inventory** (to tame it later with cages) |
| **Frogs and turtles** | Click them (without the axe in the hand) | The character goes and grabs them **alive**: they go to the inventory as live animals (they can be set free, or kept in a cage: frogs eat flowers or berries, turtles fruit, berries or flowers). **With the knife in the hand** it gets their **meat** instead (frog 1, young turtle 1, adult 3) |

- If the stunned animal wakes up before you arrive, it escapes: it runs to another forest (the rabbit, to its burrow).
- Predators can also take advantage of a stunned animal.

**Fire keeps predators away:**
- They do not come closer than its radius: torch 2 reference cells, campfire 3, bonfire 4. If they are inside, they move off.
- They do not attack preys that are next to a fire.

### Wildfire
With the **torch in the hand**, click anything **of plant origin** on land (a tree, a bush, tall grass, flowers, reeds, branches, fruit, pine cones, coconuts…): the character goes next to it and **sets it on fire** (1 s).
- **It spreads:** after 2.5 s each burning thing sets fire to others: a **tree**, to everything of plant origin **within 1 cell** around it; **tall grass, bushes, flowers and other small plants**, only to the **cells touching theirs**; things **lying on the ground** (branches, fruit, pine cones, coconuts) burn but **do not spread** it. It stops where there is nothing left to burn (bare ground, sand, water, rocks). Trees burn for 14 s, everything else for 5 s; burning trees go dark and flames rise into their crowns.
- **Campfires and bonfires** can start one too: while lit, a plant in a cell **touching** them may catch fire (about once every 15-20 s on average). Lighting a fire next to plants warns you.
- **It reaches builds and things:** a spreading fire also catches **wooden builds** (workbench, chest, cage, trap, fence posts and gates, hut, house) and **things lying on the ground** that burn (wood, grass, rope, fruit… and wood, fiber or hide crafts: tools, the jar, hides, feathers), in the cells touching what burns. A build burns for 12 s and **burns down**: what it held that does not burn (stones, bones…) is left on the ground, the rest is lost, the animals in it escape; the hut leaves 2 charcoal, the house 6, a workbench, chest or cage 1. The torch still sets on fire only plants and plant things (so a click on your own hut with it in the hand does not burn it). If the hut or the house you are in catches fire, you are put out at its door (woken up if asleep).
- **It burns the character:** standing on a burning cell takes **22 health per second**, within about a cell of one **9 per second** (a red flash and "It burns! I have to get away from the fire"); staying there **kills** ("The fire burned you"). A shelter that is not burning keeps you safe.
- **What it leaves:** the ground is **scorched** (darker; it gets its color back little by little over **10 days**), and each burnt tree leaves **charcoal** (it stays until gathered) to gather (**adult 5, young 2**). Charcoal burns well on a campfire or bonfire (3.6 h per unit).
- **Animals:** of those caught by the flames (within a cell), **60% escape** and the rest **burn**, leaving their **bones** on the ground; carcasses lying there turn into bones too. Animals within **6 cells** of a new flame **run away** from it (prey remember where it was). Birds fly off and fish are safe.
- At night the flames light up their surroundings and keep predators away, like a campfire.
- **Birds that lose their tree** (burnt or felled) move to the nearest standing tree. A predator whose home ends up inside the light of a fire (a campfire, a wildfire, your torch) takes a new home away from it, instead of trying to go back forever.

### The character's needs: food, water, mind and health
Each is a value out of 100. Food, health and mind are the rings on the clock; **water has no ring**: it is felt through the character's lines, the mind and health. They move with game time (at any speed, while sleeping, with Next day), and not while dead.

- **Food** goes down **25 a day** (from full to empty in 4 days: a meal every day or two); **while sleeping, food and water go down at half the pace**. What each food gives (Enter, one unit): **berries 5**, **fruit 10**, **open coconut 10**, **raw meat 15**, **roasted fruit 15**, **roasted meat 35**, **flowers 2** (and **+5 health**), **pine nuts 5**, **grain 3**, **flour 4**, **dried meat 25**, **carrot, beet, eggplant 8**, **pumpkin 20**, **bean and dry beans 6**, **onion 4**. Above 95 the character is not hungry. Lines: hungry below 50 ("I'm getting hungry"), starving below 25, and at 0 ("I need food, I'm getting weak"); each said once when reached, again only after eating.
- **Water** goes down **50 a day**. **At a lake** (standing in fresh water or next to it; not the sea) the character **drinks by itself** to full whenever water is below 85 ("Fresh water"); the first time teaches **fresh water**, whose hint leads to carrying water (a coconut shell, the jar). Away from a lake, below 85 it **sips by itself** from a jar or canteen it carries (inventory, basket, hand): 1 water of the jar = **+10**, from the emptiest one first ("A sip from the jar" the first time; "My water is gone…" when the last runs out). Enter with the jar or the canteen drinks on purpose; **cracking a coconut** gives **+20**. A full jar lasts about a day, a canteen about two. **Below 50** (about a day without drinking) the character says it is thirsty and **the mind goes down 5 a real minute**.
- **Health** heals **40 a day while food and water are both above 50**, **60 a day above 85** (and not sick); below that it does not heal ("I'd heal if I ate and drank something", at most once a day, only when hurt). **Food at 0** takes **30 health a day**, **water at 0** **50 a day** (both add up): "You died of hunger" / "You died of thirst".
- **Stomach ache:** raw meat has a **25%** chance, and food in the red (below 40% fresh) too: **−10 mind**, and **no healing for half a day**.
- **The mind** goes down with **thirst** (5 a real minute), **food at 0** (5 a real minute), each **bite** (−10), a **jaguar starting to watch** the character (−3), **a night outdoors** (−10 when the clock passes the middle of the night outside a shelter) and **days without sleeping** (−10 for each day from the third, "I haven't slept in days"). It goes up **5 a real minute while food and water are above 50** (and not sick), **+30 when waking up in a shelter**, **2 a real minute by a fire at night** and **+5 for each cooked food eaten**. **Below 40** every job takes **1.5 times longer** ("I can't think straight"); back above 85: "I feel like myself again".
- **Waking up after dying:** mind 50, health 50, food 25, water full, cured.

### Spoilage
Food rots, wherever it is: the inventory, the hand, chests, the house, cages and piles on the ground. Each food slot shows a **freshness bar** (like the wear bar of tools) colored **green** (85% or more), **yellow** (60%), **orange** (40%) or **red**; hover: how fresh it is. **Days until rotten:** open coconut 2, raw meat 3, roasted fruit 4, fruit and berries 5, roasted meat 8, dried meat 40, eggplant 4, bean 6, carrot, beet and onion 20, pumpkin and dry beans 40 (others, like flowers, grain, flour and seeds, do not rot). **In winter** it rots 4 times slower (a winter day counts a quarter, as fallen fruit).
- Putting two stacks of the same food together gives the **average freshness by units** (10 fresh + 1 old stay almost fresh).
- **In the red** (below 40%): eating it gives **half its food** and may give a stomach ache ("It tasted off…").
- **Rotten** (0%): it stays in its slot, darkened, with an empty bar; it cannot be eaten or cooked (it can be dropped). Caged animals do not eat rotten food.
- **Rotten food on the ground decays.** A pile of food on the ground looks dull and dark once it is rotten, and **2 days later** (winter days count a quarter) it is gone. On grass, **half the time a flower tuft grows** where it lay: it opens a day later (in winter, in spring). Rotten food kept in a slot does not decay: drop it to get rid of it.
- **Cooking** saves food that was going bad: see *Feeding a fire*.

### The kitchen
- **Slots:** 4 **ingredient** slots against the left of the row, **one unit each** (they do not all have to be filled), and against the right 2 **fuel** slots for **wood or charcoal** (up to 10 each; marked with a flame). Anything else is refused ("That does not go in a dish", "Only wood or charcoal for the hearth"). Dragging, double click and Shift+click work as with a chest; double click sends fuel to the fuel slots and food one unit per free ingredient slot.
- **Kinds of ingredients:** **meat** (raw, roasted, dried), **vegetable** (carrot, beet, pumpkin, bean, dry beans, onion, eggplant), **fruit** (fruit, berries, roasted fruit), **coconut** (an open coconut), **grain**, **flour**, **flowers**, and **water**: a **jar or canteen with water** in an ingredient slot counts as one water; cooking spends 1 water and the jar stays.
- **Cook** (the button at the end of the row, golden when it can cook): it looks only at the **kinds** present (how many slots each kind takes changes only the food) and makes the first dish whose rule matches:

| Dish | Needs | May also have | Keeps (days) |
|---|---|---|---|
| Stew | meat + vegetable | water, flour, grain | 4 |
| Coconut curry | coconut + meat or vegetable | water | 4 |
| Meat broth | water + meat | — | 2 |
| Vegetable soup | water + vegetable | flour, grain | 2 |
| Flatbread | flour + water | — | 15 |
| Porridge | water + grain or flour | fruit | 2 |
| Compote | fruit + water | coconut | 10 |
| Medicinal infusion | water + flowers | — | 3 |
| Roast | meat | — | 8 |
| Ratatouille | 2 different vegetables or more | — | 4 |
| Roasted vegetables | a vegetable | — | 4 |
| Fruit salad | 2 different fruits or more (a coconut counts) | — | 1 |
| *Messy hash* | anything that matches none of them | | 2 |

- **What it takes:** the ingredients go into the pot at once (the slots empty), and it burns **1 charcoal** (first) **or 2 wood**. Without enough fuel, or with nothing to cook, or with something **rotten** in it, the button stays grey and says why.
- **Time:** about **10 seconds** (game time: it goes on while you walk away, sleep or skip the day). The fire mouth glows and steam rises from the pot; the button shows the progress. **One unit of the dish** appears in the first ingredient slot ("I made a stew!" the first time, nearby); with every slot taken, it is left beside the kitchen.
- **Food:** **twice what its ingredients give raw** (water gives none): meat + carrot + water → stew of 46. Freshness: **80% + a fifth of the worst ingredient's**. Warm dishes (all but the compote, the fruit salad, the infusion and the messy hash) lift the mind a little, like cooked food.
- **The medicinal infusion** (water + flowers), drunk with Enter: **+25 health**, **+30 water** and it **cures the stomach ache**.
- **Badges:** each dish is a badge the first time it is cooked (a **Dishes** group in the badges window, silhouettes for the rest). No recipe book: experiment.
- **A lit fire:** while it cooks, the kitchen counts as a **lit fire** for the fire recipes (resin, tanned hide) within 2 reference cells. (Roasting with a click stays at the campfire and the bonfire.)
- The **mud** pointer ("Maybe I can make something with this mud") now leads to the kitchen.

### Drying and threshing
- **Grain heads** come from tall grass gone to seed, cut with the knife (see *Tall grass*). Fresh, the seeds do not come out ("If I dried these, the seeds might come out"). The first ones teach **cutting grain**, which (with the workbench known) opens the **drying rack**, built anywhere.
- **On the drying rack** (only there): **grain heads → dry grain heads in 1 day**, **beans → dry beans in 1 day**, **meat → dried meat in 1.5 days**, **hides → dried hides in 2 days** (a whole stack at once; game days, at any speed, while sleeping and with Next day). **While it rains nothing dries.** Food goes on rotting while it hangs; dried meat comes out as fresh as cooked food would (80% + a fifth of the meat's freshness), and **rotten meat does not dry**. Putting more on a stack that is half dry gives the average by units.
- **Threshing:** with **stones or the hammer** in the hand, **Ctrl+click** a stack of dry grain heads (inventory or an open container, as when cracking a coconut): 1.5 s, one head → **2 grain**, **0-1 grass** (straw) and **0-1 seeds**. On a drying rack, the grain and the straw go to the inventory (the rack keeps only what dries). The first time teaches **threshing**.
- **Grinding:** the same with **grain**: 2 s, one grain → **1 flour**.
- **Grain** (3 food) and **flour** (4 food, an ingredient of the kitchen to come) never rot. **Dried meat** gives **25 food** and keeps **40 days** (in winter 4 times longer): food for the winter. A **dried hide** tans into **2 tanned hides** instead of 1 (see *Tanned hide*).

### Night
- At night the screen darkens:
  - at dusk, little by little;
  - in the middle of the night, a lot;
  - at dawn, the light comes back.
- Without fire, the character barely sees around (1 reference cell).
- Fires open circles of light with a flickering warm glow.
- **The torch only burns in the dark:** by day, in the hand, it does not wear out.
- **Being without light is dangerous:** in full night and outside the light of any fire (or without a torch in the hand):
  - an adult **jaguar** less than 9 cells away goes after the character, into shallow water too (wading at half its speed: the water does not save you from it, only slows it). First the notice "Something is following me in the dark… I need a fire" appears, then it stalks, charges and, if it reaches it, **attacks it** (see Attacks and struggles);
  - a **caiman** attacks if the character is on the shore or inside its lake, next to it: 40% per attempt; on a miss, a warning appears.
  - Lighting a fire or taking out the torch keeps them away **before** they attack; once the attack has started, fire no longer stops it.
- **Sharks attack in the water, by day too:** an adult shark **sees the character in the water** (wading) within **8 cells**, as it sees its preys: "A fin is coming toward me in the water…" appears and it **swims at it** at hunting speed. On the same cell or a cell next to the character it **bites: half the health (50)**, with the red flash and "The shark bit me! I have to get out of the water". Then it backs off and comes again while it can reach the character: **two bites kill**. It cannot go into shallow water: it circles at its edge, so getting farther than a cell from it toward the shore, or out of the water, saves you (once attacking, after 10 s blocked it gives up); fire and light do not matter. The knife or the axe in the hand fight it off as with the jaguar.
- **Attacks and struggles (jaguar, caiman):** nothing dies at once.
  - The character has **100 health** (shown by the heart on the clock's right), which **heals by itself slowly** (40 a day, 60 when well fed) **only while food and water are both above 50** (see *The character's needs*). Each **bite** of a jaguar or a caiman takes **30**, with a **red flash** on the screen and a notice that says how bad it is: the fourth bite kills.
  - Once a predator has bitten the character **it does not give up**: after each bite it **backs off 2-3 cells** (facing the character, a moment at most 2.5 s), then **rushes in again** and bites (it runs much faster than the character), over and over. Fire no longer scares it away. The ways out: **getting into a shelter** (hut or house: it prowls off), **fighting back**, or getting where it cannot follow (the caiman cannot leave its shore, the jaguar does not wade into water): after 10 s out of its reach it gives up.
  - **Fighting back:** with the **knife** or the **axe** in the hand, **click the predator** attacking you (within about 1.5 cells; the axe is not thrown): 75% to hit, the knife takes **35** of its 100 health and the axe **50**. Badly hurt (below 50) it often **runs off wounded**; at 0 it **dies** (its meat can be cut). The bow still works as always (an arrow can kill it outright).
  - **Preys:** when a jaguar or a caiman catches a prey it **holds it**: the prey **thrashes** in its jaws and the predator **bites every few seconds** (35 the jaguar, 40 the caiman; more to weak preys) until it dies. At each bite the prey may **tear free** (big and healthy ones, deer and peccaries, far more often than small or weak ones) and run off wounded; the jaguar **chases it again** (a fresh sprint) and keeps attacking until it kills it or tires; the caiman cannot follow. A wounded prey (below 50 health) counts as **weak** until it heals (about 60 a day). Other predators (fox, eagle, heron...) still kill at once.
- **Death:** "You died" appears with the cause. **The map does not change**: everything you carried (inventory, hand and the basket's slots) is **left as piles where you fell** (live animals run off; the basket is lost), a **gravestone** marks the spot (a grey slab with RIP on it; **only one on the map**: it moves to each new death, to the nearest free land cell when the spot is taken or under water; a click on it, with anything in the hand, makes the character say something like "This place gives me the chills" or "Looks like someone died around here"), and your builds, chests, cages and their contents stay. **Wake up the next day**: the screen goes black, the clock runs to the next dawn and you wake up in a **safe place** of the same map (a meadow with no predators around, away from where you fell), with **mind 50, health 50 and food 25**, not thirsty and cured of a stomach ache. What you had learned is kept.
- **It scares animals:** see §6.
- **Population chart (P key; off in the published game, only in a copy opened from a file or a local server):**
  - a mini-chart per species and per plant type (30 in total), with the current number and its evolution since day 1 (one sample every quarter of a day);
  - on hover, every chart marks the same day and its value.
- **Clock:** on its rim, the season (top left), the **compass** (bottom left; click: point north) and, to its right, the **map icon** and the **find-the-character icon** (target). On its right rim, from the season's height down, three medals show **the character's state**, each out of **100**: **mind** (a brain seen from the side), **health** (heart) and **food** (stomach). The ring around each icon is its bar: it fills with the value and is **green** from 85 to 100, **yellow** from 60 to 84, **orange** from 40 to 59 and **red** below 40 (hover: the exact number). A ring **flashes in gold** when its value jumps (eating, drinking, a bite: 3 points or more at once) or when it changes color; the slow drift alone does not flash. Their rules: *The character's needs*.
- **Camera:** it follows the character by default (every new world starts following). Dragging the view, the **arrow keys** (held down they **move it smoothly**, easing in and out; two together go diagonally) or a click on the map stop following (W A S D walk the character instead); **Q and E** held down **turn the camera smoothly** (about 100° a second) to one side or the other, and **R and F tilt it smoothly** (about 45° a second, between flat and 72°), both easing in and out; the **target icon** or the **Tab** key bring the camera back to the character and follow it again. **Shift+Tab** moves the view to the nearest house or hut (it stops following); pressed again within 20 s, to the next one, nearest first, round and round ("I have no house or hut yet" without one).
- **Zoom** (mouse wheel, + and − keys): rests between 120 (closest) and **30** (farthest), because the view costs too much to draw farther out (drawing time grows with the area seen: zoom 30 ≈ 30 ms per frame in the worst case, zoom 6 was over 200 ms). For a wide view use the map (M).
  - **Clouds:** you can push the zoom out to 20, but past 30 clouds start to appear (each at its own zoom, high above the ground, drifting slowly), and at 20 only clouds and a pale sky are seen (the world is not drawn then). They darken at night like everything else.
  - When you stop zooming (¼ s without wheel or +/−), the camera **comes back to 30 by itself in 1 second**.
- **Performance panel** (Options → Test → FPS, off by default): top right, refreshed every 0.5 s; orange below 50 fps, red below 30. Its lines:
  1. Frames per second, milliseconds of work per frame, **how busy the game's thread is** (work ÷ time between frames: the measure of its CPU load, since the browser does not give the real CPU use) and the zoom.
  2. Where the time goes: the animals' simulation and the drawing (ms per frame), and the slow systems (trees, fires, wear… run every 0.5 s: ms per run).
  3. Animals alive, how many are simulated per frame (far ones less often) and how many things are drawn.
  4. What exists in the world: trees, other plants, things on the ground, nests and burrows, builds.
  5. JS memory (Chrome and Edge only), the system's **CPU pressure** (low, moderate, high, critical; only where the browser offers it), browser tasks over 50 ms in the last 10 s (Chrome) and the cores of the computer. The game runs on **a single thread**.
- **Saving the game:** the game **saves by itself** in the browser: **at dawn** (when a new day starts, also after sleeping, *Next day* or waking up after dying), **when the character goes to sleep**, **when the tab is hidden or closed**, when the pause window opens and before another map is played or started. A card says **"💾 Game saved — Day N, season"** at dawn (the other saves are silent; going to sleep too, since dawn saves right after). It does not save while the death screen is up (the next dawn after waking does), on the test map, or twice within 2 seconds (dawn, sleep, hidden tab).
  - **Opening the page** goes on with the map played last ("Loading the saved game…", then a card **"📂 Game loaded · saved 10:51 AM — Day N, season"**, with the hour of that save (its date if it is not from today); the same when another map is played): the same map, day and hour, plants, animals, builds, inventory, hand, backpack, knowledge, production queue, clues already used up and camera. Whatever the character was doing when it saved stops: walking stops where it was, a job is dropped (a craft being made goes back to the front of the production queue), build mode and an open chest or cage are closed; a struggle with a predator goes on; a stone in flight lands at once. Saved while sleeping, it goes on sleeping. The speed starts at ×1.
  - **Without a save** (the first time, or after clearing the browser's data) a new world starts, and it becomes a saved map at its first save. The published game and each copy opened from a file have **separate saves** (Chrome keeps them per file path: moving the folder starts without saves).
  - **The save before** is kept for each map: if the last save is damaged, the one before is loaded (its card says "Damaged save: the one before"). A save from another version that cannot be loaded is kept aside, never overwritten, and leaves the list. If the browser's storage is full: "I could not save the game (the browser's storage is full)", and the game goes on.
  - **Two tabs:** when another tab with the game saves, this one says "The game is open in another tab: this one no longer saves" and stops saving.
- **Pause window (Esc):** **Esc** first closes what is open (a chest or cage, build mode, the badges, options or population window) or leaves the house or hut; with nothing open it opens the pause window, and **the game stops** (the clock, the animals, the character) until **Esc** again. Only Esc works while paused. Its title is "Game paused"; in it, the saved maps and, under them, New game (on the right):
  - **New game:** a new map, Day 1 at dawn in spring, an empty inventory and hand, no backpack, nothing known, an empty production queue, the character at full health. The map in play is saved first and stays in the list; the new one is saved at once. It asks for a second click ("Sure? Click again", 4 seconds).
  - **Saved maps:** up to **5**, the last played first, each with a small picture of the map (with the character as a red dot), its day and season, its seed and when it was last played. **Play** saves the map in play and goes on with that one; **Delete** (a second click to confirm) removes it for good. The map in play shows "Playing now" and cannot be deleted.
  - **With 5 maps saved** New game is disabled: "5 maps saved: delete one to start a new game".
- **Element map (F1 key):** opens the element map page (hexaworld.html: how to play, every element and what it is made from) in a new tab.
- **Options popup (O key; off in the published game, only in a copy opened from a file or a local server, for testing: so there the speed stays ×1):** World (shows *Seed …, Radius …, … cells*), Test (FPS, Fast, Fill inventory) and Time (speed and Next day). Without controls in it: the camera follows the character until it is dragged or panned (**Tab** or the target icon: back to following); walking is always smoothed into straight lines. O or Esc closes it; only one popup (options or population) is open at a time.
- **Map:** with the icon or the **M** key it unfolds in the center like a **parchment with burnt edges**. It shows the whole world, the visible area, the character (red dot) and **every house and hut you built** (a small dark house with a white outline and a lit door), so the safe places are easy to find; click the map to go there.

## 5. Plants

### Trees: pine, fruit tree, coconut palm

| | Pine | Fruit tree | Palm |
|---|---|---|---|
| Where | grassland; forms dense **groves** (a grove cell has at least 2 standing pines in it and its 6 neighbors) | grassland, scattered | beach only |
| Lives | 15-25 years (780-1300 days) | 8-14 years (416-728 days) | 10-18 years (520-936 days) |
| When chopped, young / adult | 5 / 10 wood | 5 / 10 wood, 5 / 10 fruit | 5 / 10 wood |
| Fruits | 1-2 pine cones **only when an adult is chopped or dies** | 1-2 fruits at its foot, in summer | 1-2 coconuts at its foot, in summer |

- **Size:**
  - young = base size;
  - adult = twice as tall as the character.
- **Map start:** 50% young (less than a year old) and 50% adult (from 1 year to almost their life expectancy).
- **Palms at the start:** every normal map has **at least one adult palm per about 735 land cells** (about 23 on a radius-100 map, the average the beaches give); if it got fewer, more adult palms are planted spread along the beaches, by the water. And **every adult palm starts with 1-2 coconuts** lying on the sand beside it, so a coconut can be cracked in the first days.
- **Growth:**
  - none grows in the first spring;
  - from the second spring on, at the start of every spring, **30% of the remaining young trees** grow;
  - each tree starts at a different moment and **takes a full day** to grow (you see it grow little by little);
  - it always finishes within the spring;
  - while growing it still counts as young.
- **Fruit and coconuts in summer:**
  - only mature adults drop them: about a third of a year (18 days) after finishing growing;
  - once every summer, each tree at a different moment;
  - they fall in a free cell beside the tree;
  - young palms have no coconuts;
  - **without bees nearby** (see Beehives), a fruit tree drops 0-1 fruits instead of 1-2;
  - in summer and autumn the character can knock a fruit tree's fruit down with **stones** (see Hunting and catching without tools).
- **What a fruit tree shows through the year:** each flower and each fruit comes and goes **at its own moment**, so they appear, ripen and fall **little by little**, not all at once.
  - **flowers** (white, all alike): they open one by one during the **first day and a half of spring** and fade one by one toward its end (from about day 2.5 to day 3.75 of the season). **Young trees flower too**, and so do adults not yet mature enough to bear fruit, but they bear **no fruit**;
  - **fruit** (mature adults only): each one sets **yellow** (unripe) as the flowers fade, at the end of spring;
  - it turns **red** (ripe) around the change from spring to summer (from day 4 of spring to day 1 of summer), so for a while the tree shows both colors;
  - **summer and autumn:** red fruit; fewer as stones knock it down (its own summer drop does not empty it);
  - **winter:** the fruits fall one by one **through the winter** (almost to its end), landing **at its foot as fruit on the ground** (food for animals, to gather by hand; it rots and may sprout like any fallen fruit), and then it has none.
  - Fallen fruit is red (ripe).
- **Death:**
  - **only in winter**: the winter in which they reach their age, each at a different moment (2-3% of trees per winter);
  - **you see them fall**: they rotate on their base in a bit over 1 s (at ×1), stay lying and faded for **5 days** and then disappear;
  - **their fruits stay beside them**:
    - fruit tree: 2-3 fruits (1 if young);
    - adult palm: 1-2 coconuts;
    - adult pine: 1-2 pine cones;
    - young palms and pines leave nothing;
  - a fallen pine no longer counts for the grove (gives no shelter).
- **Natural pine sowing:** every autumn, 3% of adult pines sprout a young pine in a free neighboring cell.
- **Wind:** a single wind blows over the whole valley; it turns now and then (about 3 times a day), so everything bends the same way and, after a while, toward another. It blows hardest in autumn, then winter, spring and least in summer, with gusts. **Tall grass** bends a lot; **palms** a little; **pines** and **fruit trees** very little.

### Fruit, coconuts and pine cones on the ground

- **Coconuts fall and are gathered whole.** To use them they must be **cracked open**: with **stones** (or, later, the **hammer**) in the hand, **Ctrl+click** the coconuts in the inventory (or in a chest, the house or a cage: they stay there) → the character **drinks its water** ("This water tastes good": **+20 water**) and keeps an **open coconut** (1.5 s). The first one cracked teaches the hammer and the jar. Open coconuts are the material of the **jar** (2) and are **food**: trap bait, and food for caged animals that eat fruit.
- Pine cones lie on the ground: a tapering cone covered in a lattice of woody scales with pale tips. **In autumn and winter an adult pine gives 2 cones by hand** (click it with nothing usable in the hand; again 5 days later). With **stones or the hammer** in the hand, **Ctrl+click** pine cones in the inventory → **2 pine nuts** each (1.5 s): food (5) that **never rots**, a winter store from the start.
- They **rot after 5 days** (coconuts after **10**, so they are usable longer); in winter the cold keeps them, and they rot **4 times slower** (a winter day counts a quarter).
- When rotting they can sprout into a young plant in their own cell:
  - fruit → fruit tree: 20%;
  - pine cone → pine: 20%;
  - coconut → palm: 16% (only on sand).
- **Shade:** a fruit, coconut or pine cone **does not sprout** if more than two trees stand within **3 cells** of it (the tree it fell from may be that one): young trees need light. So woods do not grow denser and denser; they spread at their edges, and seeds carried away (parrots) start new trees. Sowing by hand is not affected.
- The sprout **takes a day** to reach young size; meanwhile it has no fruit. During the first half of that day it is a **seedling** (a thin stem with two leaves), then a small tree that keeps growing.
- **Sowing by hand:** with fruit, a pine cone, a coconut or berries in the hand, click a free cell of the right ground (grassland; sand for coconuts) → the character sows it (1 s): one unit is spent and it **always sprouts** there (fruit → fruit tree, pine cone → pine, coconut → palm, berries → fruit bush), then grows like any other sprout. A sown bush is a seedling for half a day, then grows to full size by the end of the day; it has no berries until the next season. The cell is marked green while hovering; red on the wrong ground (then the click just walks).
- **Parrots disperse seeds:** now and then they drop a fruit 5-15 cells away from the fruit tree where they ate (it then rots and may sprout like the others).

### Fruit bush
- It does not grow or drop fruit.
- Its berries **ripen one by one**, each at its own moment: **4** over the first three days of spring and another **4** over the first three days of summer (**2** each time if there are no bees nearby). It holds what has ripened and not been eaten or gathered.
- In **autumn** it **loses them one by one**, each at its own moment; the last ones drop **at the start of winter**.
- In winter they are empty.
- A newly planted or sown bush only gets the berries still to ripen that year; a new game starts in spring with the bushes empty, filling up over the first days.

### Tall grass
- Meadows of tufts, one per cell. Each tuft has **5 units** of plant food.
- At 0 it looks trimmed and **regrows after 2 days** (on the second day you see it growing back).
- **It does not grow in winter:** a tuft that would grow back (or be born from a carcass, or be planted) during winter **waits for spring** and grows back over its first days.
- **Overgrazing:** a tuft eaten down to 0 **21 times in the same year** dies.
- **Spreads:** every spring, 6% of the tufts sprout into a neighboring meadow cell.
- **Seeds in the soil:** every spring new tall grass sprouts in about 1% of the empty meadow (per reference cell).
- **Winter:** 5% of the tufts dry up.
- **Gone to seed:** from the **middle of summer to the end of autumn** an uncut tuft carries **golden grain heads** bending on top of its blades (each tuft from its own day, the first ones in the middle of summer). Cut **with the knife** then, besides the grass it gives **1-2 grain heads** (without the knife, or out of season, only grass). Nearby, until threshing is known, the character says now and then "The grass has gone to seed", "Those golden heads… there must be grain in them" (at most every 30 s). A tuft cut down loses its heads until it grows back; **crows peck them off** too (that tuft has none until the next season).

### Flowers
- 1 unit of food. When eaten, the stems remain and they regrow after 2 days.
- **They do not grow in winter:** like tall grass, they wait for spring to grow back.
- In winter 2% dry up.

### Seeds and crops
- **Seeds** are a single item, not of any crop in particular: **what a seed grows into is chosen when it sprouts**, at random among the crops, the rarer ones less often (weights: carrot and beet 3, bean 2.5, onion and wheat 2, pumpkin and eggplant 1.5).
- **Where seeds come from:** threshing dry grain heads (0-1 a head), a ripe crop when harvested (a wild one 1, otherwise 0-2), a crop nobody harvested going to seed, and **parrots** (40% of what they drop).
- **Seeds on the ground** rot in **6 days** (winter days count a quarter) and **half of them sprout then into a wild crop** if they lie on grassland. Picked up, they never rot. Getting seeds the first time teaches **seeds** (an experience).
- **Sowing:** with seeds in the hand, click a **free grassland cell**: the character goes there and sows one; a sprout comes up at once. Sown like this they grow **at 60% of the pace** and give **one less**, watered only by the rain (a garden plot will do better).
- **Wild crops:** a few grow in the meadows when a world is made (about 20-35 on a normal map, at any stage).
- **Growing:** each crop grows only in **its seasons** (in the others it waits): **carrot** 4 days, **beet** 5, **bean** 5, **onion** 6 (spring to autumn); **pumpkin** 8 (summer and autumn); **eggplant** 6 (only summer); **wheat** 6 (spring and summer). Until it has grown **35%** it looks like an **unknown sprout** (two little leaves); after that it shows what it is.
- **Discovery:** the first time the character comes within 2 reference cells of a crop grown enough to tell, it says what it is ("A carrot!", "A pumpkin vine!") and earns its **badge** (the badges window has a **Crops** group, with a silhouette for each one still to find).
- **Harvest:** click a **ripe** one (by hand, 1.5 s): carrot 2-3 carrots, beet 2, pumpkin 1, bean 4-6, onion 2-3, eggplant 2, wheat 2-3 **grain heads**; a wild one gives less (the lowest, minus one, at least 1). The plant is gone.
- **Going to seed:** a ripe crop nobody harvests is gone **8 days** later and leaves **1-2 seeds** around it: the wild crops keep themselves.
- What they look like ripe: carrot tops with an orange shoulder, beet leaves on red stems over a red root, a pumpkin vine with a big orange pumpkin (green while it swells), a bean bush with hanging pods, onion tubes over a white bulb, an eggplant bush with purple fruits, golden wheat with its heads.
- **The vegetables:** carrot, beet and eggplant **8 food**, **pumpkin 20**, **bean 6**, **onion 4**; they keep carrot, beet and onion **20 days**, pumpkin **40**, bean **6** (on a drying rack beans become **dry beans** in a day: 6 food, **40 days**), eggplant **4**.

### The garden
- **Digging a plot:** with the **shovel** in the hand, once **seeds** are known, click a **free grassland cell** (no plant, no build): the character digs it (2 s, the shovel wears) into a **garden plot**, dark earth. Grass and flowers do not spread onto plots by themselves. **A plot left with nothing on it for 8 days turns back into grass.**
- **Sowing:** seeds in the hand, click a plot (as on grassland). **Anything can be sown or planted on a plot**, whatever ground it usually needs: fruit (a fruit tree), pine cones (a pine), coconuts (a palm), berries (a bush) and saplings (tall grass, flowers, bushes, trees) grow there as they would elsewhere. A seed that falls on a plot (a parrot, a crop going to seed) sprouts there too. Crops in a plot grow at **full pace** (grassland: 60%) and give their full harvest, **but only while the plot is wet**: a dry plot stops (nothing dies).
- **Watering:** with the **jar or the canteen** (with water) in the hand, click a plot: 1 s, **1 water**, and it stays **wet for a day**; **while it rains, every plot is wet**. A wet plot is drawn darker. With an empty jar: "My jar is empty: I need water from a lake".
- **Crows** peck crop sprouts and ripe crops, and seeds on the ground: a **scarecrow** keeps them off (see *Crow*).
- **Animals eat crops:** deer (carrot, beet, bean, wheat), peccaries (carrot, beet, onion), rabbits (carrot, beet, bean) and small mammals (pumpkin, bean, eggplant) go for crop plants **before wild food**, wild ones too. A **sprout** is gone at the first bite; a grown plant after one bite (a **pumpkin** after **3**). A **plain fence** keeps the big ones out; **rabbits and small mammals slip through it**: the first time one eats a crop in a plot, the character learns **raided garden**, which (with the basket) opens the **woven fence** (see *Fence*). Baited traps around the garden help too.

### Aquatic plants
- Water lilies, lotuses and reeds, **only in lakes**.

### Loose stones
- Scattered at random over grassland and sand, and always in 4 cells next to each outcrop.
- Gathered as stones.

### Branches
- Dry branches lying on the ground, on grassland.
- Scattered at random, mostly in and around forests (probability per reference cell of grassland):

| Where | Probability |
|---|---|
| Inside a grove | 12% |
| 1 cell away | 10% |
| 2 cells away | 5% |
| Far from forests | 0.6% |

- A normal map has about 140, most of them in forests or right next to them.
- Gathered as wood.

## 6. Animals

### 6.1 Life cycle (every species)

- **Age:** every animal has an age; when the map is created they get varied ages.
- **Old age:** each animal lives a random number of days within its species' range.
  - Mammals (deer, small ones, rabbits, peccaries, jaguars, foxes) **lie down and wait for death** for half a day and leave a carcass.
  - The rest (fish, frogs, birds, turtles, crabs, caimans, sharks…) simply disappear.
- **Births:** each species breeds in its seasons (table 6.2).
  - Breeding comes in **rounds of 5 days** through each breeding season (a 13-day season: rounds of 5, 5 and 3 days, the last one counting 3/5). In each round a percentage of the **adult pairs** (adults ÷ 2) not already expecting has a litter, born during that round. Animals eat and are eaten every day, so births keep the same pace per day whatever the length of the seasons.
  - Animals that do not grow can breed from half a year old (26 days).
  - The young are born next to their mother; if the mother dies before giving birth, they are not born.
- **They only breed when well fed:** species that eat in the game do not breed if they have been really hungry in the last 3 days (predators: if they have not eaten for a while).
- **Carrying capacity:** no species breeds if it (with the young about to be born) already exceeds a multiple of its initial population (table 6.2). It is the limit of what the valley can sustain.
- **Immigration:** if, at the start of a season (not winter), a species has dropped below a minimum (2 individuals or 15% of its initial population), **adults arrive from outside the valley** at the places where that species lived. It prevents extinctions by bad luck when very few are left. **Small fish and schools** swim in from the open sea up to **40%** of their start, at the start of **every** season, winter included.
- **Harsher winter:** in winter animals get hungry 30% more often (predators 20%).
- **Winter lethargy:** small mammals (coati, raccoon, opossum, armadillo) and rabbits are lethargic in winter: they get hungry and starve at **25%** (small mammals) and **15%** (rabbits) of the usual pace, so they last the whole winter (20 days) without food (with no berries, no growing grass or flowers, they would not last otherwise). Deer slow down too, at **50%** (6 days without food).
- **Safe in the den:** in winter a lethargic small mammal resting hidden in its forest cannot be found by any predator, not even the fox (rabbits are always safe inside their burrow).
- **Winter browsing:** deer and peccaries eat the **twigs of bushes** without fruit in winter: a bite every 3 days from each bush (deer, only when very hungry and with no grass in sight, as with their other second foods).
- **Fruit through the winter:** the fruit left on fruit trees falls little by little through the winter and keeps 4 times longer on the ground, so there is some food until spring.

### 6.2 Species summary

| Species | Lives in | Eats | Lives (years) | Breeds (share of pairs per round) | Litter | Cap |
|---|---|---|---|---|---|---|
| Deer | grassland, herds of 3-5 | tall grass; carrot, beet, bean and wheat plants (when very hungry: flowers and fruit) | 7-10 | spring, 30% of pairs | 1-2 | ×1.5 |
| Peccary | grassland, herds of 4-6 | fruit, bushes, tall grass; carrot, beet and onion plants | 6-9 | spring, 40% | 2-3 | ×2 |
| Rabbit | burrows in meadows | tall grass and flowers; carrot, beet and bean plants | 1.5-2.5 | spring and summer, 60% | 2-5 | ×3 |
| Coati, raccoon, opossum, armadillo | hidden in forests | fruit, bushes, flowers; pumpkin, bean and eggplant plants | 2-3 | spring and summer, 80% | 2-4 | ×4 |
| Turtle | beach and sea | — | 20-30 | summer, 40% (nest) | 3-5 eggs | ×1.6 |
| Frog | lakes | — | 1.5-2.5 | spring, 80%, and with every rain | 3-6 | ×1.6 |
| Crab | sea beach shoreline | — | 2-3 | summer, 50% | 2-4 | ×1.5 |
| Small fish | shallow and medium water | — | 1.5-2.5 | spring, summer and autumn, 90% (spawns in shallow water) | 8-14 | ×3 (the young of a round only fill up to it) |
| Fish school | shallow and medium water | — | 3-5 | spring, summer and autumn, 80% | 1-3 schools | ×3 (the young of a round only fill up to it) |
| Whale | ocean | — | 30-40 | spring, 15% | 1 | ×1.5 |
| Parrot | fruit trees and palms | tree fruit | 10-15 | spring, 40% | 1-2 | ×1.6 |
| Crow | adult trees at the edge of the woods, by meadows, flocks of 2-4 | seeds and fruit on the ground, grain heads, crop sprouts and ripe crops | 6-10 | spring, 50% | 2-4 | ×1.6 |
| Beehive | adult trees with flowers nearby | flowers | 5-8 | splits in spring; swarms in spring and summer if fewer than at the start | — | ×1.6 |
| Jaguar | forests | deer, peccaries, coatis, armadillos, rabbits | 10-14 | spring, 50% | 1-2 | ×1 |
| Fox | burrow at the forest edge | small mammals, rabbits, frogs, crabs, eggs; fruit if there are no preys | 4-6 | spring, 60% | 2-4 | ×1.5 |
| Eagle | nest in an adult pine | small mammals, rabbits, frogs, fish, schools and crabs in sight | 15-20 | spring, 30% | 1 | ×1.5 |
| Caiman | big lakes | whatever drinks on its shore; deer and peccaries only if weak | 20-30 | summer, 30% | 1 | ×1 |
| Shark | medium and ocean | turtles, schools, small fish | 20-30 | spring, 20% | 1 | ×1.5 |
| Heron | shallow water and shores | small fish, schools, frogs, crabs | 7.5-11 | spring, 40% | 1-2 | ×2 |
| Gull | sea beaches | small fish, schools, crabs | 5-8 | spring, 40% | 1-2 | ×1.6 |
| Vulture | adult trees | carcasses | 15-20 | spring, 30% | 1 | ×2 |

**Grow with age:** deer (born at 55%, adult at 1 year), peccary (50%, 9 months), turtle (35%, 2 years), whale (50%, 2 years), jaguar (50%, 1 year), caiman (40%, 2 years). The rest do not grow.

### 6.3 Fleeing

| Animals | Wary of the character closer than (they run at half of it) | Flee from a predator hunting them closer than |
|---|---|---|
| Deer | 3 cells | 3 cells |
| Peccaries | 3 | 2.5 |
| Rabbits | 2.5 (except inside the burrow) | 3 |
| Small mammals | 2, even when hidden | 2 |
| Small fish, schools | 1 | 1.5 |
| Frogs | — | 1.2 |
| Turtles, crabs | — | 1 |

- **The character makes them wary, not panicked.** Within the distance in the table:
  - on their way to drink, eat, rest or shelter they **keep their goal and look for a way around** the character (their routes never take them closer to it than they already are); if there is no way around, they stop, watch and try again a moment later;
  - drinking or eating, they carry on, watchful;
  - idle, they **walk** a few steps away; lying down or hidden among the pines, they stay still;
  - only when the character comes **within half of that distance** do they run, as before.
  - When they choose where to drink, eat or shelter with the character nearby, they pick places away from it. Rabbits always go straight to their own burrow.
  - When the character is inside the house they ignore it.
- **Birds fly off from the character:** a bird **standing on the ground and awake** (a vulture eating at a carcass, a heron in the shallows by day) takes off when the character comes closer than **3 cells** (gull, parrot) or **4 cells** (eagle, vulture, heron). A bird **flying, perched in a tree** (an eagle or vulture on its tree, a parrot in a fruit tree) **or asleep** (outside its hours: a gull resting on the beach at night, a heron at night) does not. It flies some 8-9 cells away from the character and **circles there** until the character leaves the place it took off from, or for about half a minute; then it goes back to what it was doing, and if the character is still there it takes off again. The **heron** flies off low and **lands** at a new spot of shallow water or shore, which becomes its new home. Inside a house or hut the character does not scare them.
- **Foxes are not afraid of the character**, but closer than 3 cells they trot a few cells out of its way (if they are not chasing a prey), and stay there a while.
- **Jaguars:** in daylight (or near light) a jaguar that is not hungry **stands still and watches** the character closer than 6 cells, facing it ("A jaguar is watching me…"); the character can **walk away freely**. **Coming closer than 2.5 cells** to it (walking toward it, or while it watches) makes it **attack** at once (it charges; see Attacks and struggles); if it is the jaguar that wanders that close to a character who is not coming at it, it slinks off. A hungry jaguar ignores the character and hunts. In the dark it is still dangerous (see Night).
- **Do not bother a jaguar or a caiman.** Each time the character **walks toward** an adult and gets closer than **4 cells (jaguar)** or **3 cells (caiman)** counts as an approach. It counts again only after moving away (about 5 cells from a jaguar, 4 from a caiman), or after the jaguar has slunk off from you, and at most once every few seconds; passing by or an animal coming to you does not count. On the **2nd approach in the same day** it warns you ("The jaguar growls at me…", "The caiman hissed at me…"); on the **3rd** it **attacks, even by day**: for about 10 s the jaguar charges and the caiman lunges to the edge of its shore; if it reaches the character (the caiman bites from 1.2 cells) **the attack begins** and it does not stop (see Attacks and struggles). Before it reaches you, a fire near it, getting into a shelter or keeping out of its reach saves you. The count starts again every day.
- **Hunting a caiman:** with the **spear** (it is hard to hit: about 40% of the throws at 3 cells), or the **axe** only when it is **on land** (in the water the axe would sink, and the character says so). A **missed shot or throw bothers it** like an approach (the 3rd bother of the day makes it attack). Dead, it floats belly up, pale; the knife gets **3 meat, 1 hide and 2 bones**.
- **Jaguars chase foxes off:** a fox that comes within 3 cells of an adult jaguar gets a short charge and runs away fast, leaving whatever it was eating.
- **Any land predator nearby is a threat**, hunting or not: deer, peccaries and the others move away when a jaguar, fox or caiman comes within their alert distance, even if it is only strolling. Birds of prey only scare them when they dive at something.
- A **sleeping** or resting animal rarely notices it (about a third of the distance); one **drinking or eating** notices it later (60%). A predator lying still is noticed later (70%), and one eating later still (50%).
- **Caimans:** animals do not go to drink at the shore right next to a caiman they can see; they look for another spot of the lake.
- **Stealth:** a hunting eagle, fox, shark, gull and heron get closer unseen (the heron is barely noticed).
- **Fear memory:** after fleeing from a predator an animal remembers where it was for about **3 game hours**: its trips go around that spot, and if it is hidden (burrow, grove) it **stays hidden** unless thirst or hunger become pressing. A **very thirsty or hungry** animal takes the risk: it only runs from a predator that is actually coming for it, not from one resting or strolling nearby. (Before, a fox lurking by a burrow made the rabbit come out, see it, run back in and come out again endlessly.)
- **How they flee:**
  - small mammals: run to another forest that takes them away from the threat;
  - rabbits: to their burrow;
  - the rest: in the opposite direction.
- Young, old, dying and hungry animals flee more slowly.

### Movement
- **Thirst or hunger first:** an animal that is both goes for the one that presses more; when it can reach no water (fenced in a pen with no water and an empty trough, for example) it goes to eat all the same, and the other way round, so it never starves next to food for want of a drink.
- Animals are **unhurried**: they walk at a calm pace (much slower than when they flee or hunt) and stand still for a good while between walks. Small ones (rabbits, coatis…) walk faster than deer and peccaries.
- Frogs stay still most of the time (a hop every 8-30 s); fish drift slowly with pauses; bees fly out a few at a time, stay a while on the flowers and come back.

### 6.4 Deer
- **Drinking:** only at lakes, never at sea. It gets thirsty about 2.5 times a day; it always drinks at dusk and on waking → **at least twice a day**.
- **Food:** it gets hungry about 1.6 times a day (**at least once a day**). It eats **tall grass** (1 unit per meal).
  - If it sees no tall grass (within 12 cells) and is **very hungry**, it eats **flowers or fruit**.
  - **Winter:** it browses the twigs of bushes without fruit (when very hungry, as above), and it slows down: hunger and starving go at half pace.
  - If it is not very hungry, it goes farther to look for tall grass.
- **Night shelter:**
  - at dusk it drinks (and eats if somewhat hungry) and goes to the nearest grove (one animal per cell);
  - there it **lies down** and comes out at dawn;
  - it only comes out if it is extremely thirsty or hungry.
- **Daytime rest:** on average every 0.3 days it lies down for a while (20-60 s at ×1) next to a lake or in a nearby grove.
- **Fawns:**
  - follow a reference adult: free up to 3 cells, they catch up if they stray farther, and at times they stick close to it;
  - at night, always next to it;
  - they eat and drink when it does;
  - when they become adults they become independent;
  - every herd starts with at least one adult.
- **Births:** every spring **30% of the pairs** have **1 or 2 fawns** (sometimes twins), if well fed.
- **Life expectancy:** **7-10 years (364-520 days)**; when its time comes it lies down and waits for death for half a day.
- **Migration:** if there are more than 10 deer within 6 reference cells, one leaves for an area with tall grass and no deer (12-40 reference cells away).
- **Death by starvation:** after 3 days without eating.

### 6.5 Peccary
- Omnivore in herds, it competes with deer for fruit and tall grass.
- It behaves like the deer: drinks at lakes, shelters in groves at night.
- It dies after 4 days without eating.

### 6.6 Rabbit
- Lives in groups in a **burrow** (a visible hole in the meadow).
- Eats and drinks once a day and dies after 3 days without eating (in winter it is lethargic: hunger and starving go at 15%, so it lasts 20 days).
- Inside the burrow it is not visible and **it is safe** (neither the character nor predators reach it).
- Comes out to eat and drink.
- If scared, it runs to its burrow.
- The young share their mother's burrow.

### 6.7 Small mammals: coati, raccoon, opossum, armadillo
- When the map is created: 1-3 per forest (forests smaller than a reference cell get none), already hidden.
- They eat and drink about **once a day**; they starve after **5 days without eating** (in winter they are lethargic: hunger and starving go at 25%, so they last 20 days).
- **Hidden:**
  - more than 90% of the time, almost transparent;
  - they only come out to eat, drink or **move to another forest** (every 1-2 days);
  - at night they wait for daytime to eat or drink.
- **Cover:** hidden among the pines only the fox finds them, and it finds them twice as hard to catch.
- **Armadillo:** its armor makes it twice as hard to catch.

### 6.8 Turtle
- **On land:** they stay within 3 cells of water.
- **At sea:** depending on their size. They do not enter lakes.

| Size | How far they go |
|---|---|
| Young | shallow water |
| Medium (70% or more) | medium depth |
| Adult | ocean |

- In the water they swim 3 times faster.
- At night adults can sleep in the water; the rest go back to the shore.
- **Nests:** in summer females lay a **nest of 3-5 eggs** on the beach next to the sea.
  - It looks like a sand mound with eggs.
  - The eggs hatch after 8 days (about two months) and the hatchlings are born at 35% size.
  - **Foxes** eat the nests.

### 6.9 Frog, crab, fish and whales
- **Frog:** only in lakes; it strays at most 1 cell from the water. At night it goes back to the lake and stays still.
- **Crab:**
  - on the shoreline of sea beaches (sand next to water and the first water cell);
  - walks sideways;
  - prey of foxes, eagles and herons.
- **Fish:**
  - only **small fish and schools**, in shallow and medium sea water: there are no big or deep-sea fish, so the ocean has only sharks, whales and turtles;
  - there are no fish in lakes;
  - at night they stay still;
  - schools can come up to the shore;
  - in spring and again in summer small fish and schools **spawn in shallow water**;
  - herons, eagles and gulls only catch them in **shallow water**: medium depth is their refuge (sharks hunt there);
  - the character catches them with the **spear** (one fish, 1 meat, per hit).
- **Whale:** ocean only, it spouts every few seconds and keeps swimming at night.

### 6.10 Parrot
- Lives in an adult fruit tree or palm. Bright green with a yellow head, big enough to stand out over the canopy.
- **By day:** flies from fruit tree to fruit tree (within 12 cells of its tree) and perches to eat.
- **Seeds:** when leaving, it sometimes drops a seed far away: **40% of the time seeds** (which may become a wild crop, see *Seeds and crops*), otherwise a fruit (which may become a fruit tree).
- **At night:** perched on its tree.
- **Without a tree:** if its tree dies, it looks for another nearby; without fruit trees nearby it dies after 4 days.

### 6.10b Crow
- **Flocks of 2-4** live in an adult tree at the **edge of the woods, near meadows** (with tall grass around); the young share their mother's tree. Black, a bit smaller than a parrot.
- **By day** they fly out, within 12 cells of their tree, to whatever they spot: **seeds** and **fallen fruit** on the ground, the **grain heads** of tall grass gone to seed, **crop sprouts** and **ripe crops** (wild ones and the garden's). They land and peck for a while (about 10 s): seeds and fruit are gone, a tuft loses its grain heads until the next season, a crop is bitten as by any animal (a sprout is gone, a pumpkin takes 3 bites). With nothing in sight they perch on their tree for a while.
- **Seeds:** after pecking, now and then (15%) they drop a seed 5-15 cells away.
- **Scarecrow:** they **do not land within 4 reference cells** of one (what they were flying to, they leave), and they do not get used to it.
- **The character:** standing on the ground and awake, they fly off when it comes within **3 reference cells**. Hunted with the spear, the bow or a stone (20%) on the ground: 1 meat and **2 feathers**.
- **Traps:** a trap baited with **grain, grain heads or seeds** within 12 cells of their tree draws them: the crow that pecks it is **caught alive**.
- **Feathers:** each crow drops a feather under its tree now and then (about one every 9 days; a flock of three, one every 3 days), at most 3 lying around the tree. Parrots under their fruit tree, and gulls and herons where they rest on the ground (never into the water), do the same.
- **At night:** perched on their tree. Without a tree nearby they die after 4 days.
- The first time a crow eats a crop **in a garden plot**, the character learns **crows in the garden**, which opens the **scarecrow**.

### 6.11 Beehives (bees)
- Honeycomb hanging from an adult tree with flowers nearby. In spring and summer, by day, you see bees going back and forth to the flowers.
- **Pollination:** fruit trees and bushes with a beehive within ≤6 cells and flowers within ≤3 give all their fruit; otherwise half or less.
- **Cycle:**
  - in spring, a beehive older than a year with many flowers nearby (≥6 within 5 cells) can split into another beehive in a nearby tree (up to 1.6 times the hives of the start);
  - **swarms:** at the start of spring and of summer, if there are fewer hives than at the start, up to **2 swarms** from outside settle in free adult trees with flowers nearby (≥3 within 3 cells), anywhere on the map;
  - in winter it dies if it has few flowers nearby (<4);
  - it also dies if its tree falls or of old age (5-8 years).

### 6.12 Predators

| Predator | Hunts | When | How |
|---|---|---|---|
| **Jaguar** | deer and peccaries (healthy ones only when very hungry; prefers weak ones), coatis, armadillos, rabbits, **small fish and schools** (wading), **birds on the ground** (gulls resting on the beach, vultures at a carcass, herons ashore: not flying ones nor those perched up a tree) | always | stalks and, at 2.5 cells, charges very fast for about 10 s; 30% chance to grab a healthy adult, much more weak or sleeping ones; then the **struggle**: it holds and bites it until it dies or tears free (and chases it again) |
| **Fox** | small mammals (hidden ones too), rabbits outside the burrow, frogs, crabs, nests, **small fish and schools** (wading) | dusk and night | sneaks up and runs; if it finds no preys, it eats fruit from the ground |
| **Eagle** | small mammals, rabbits, frogs, fish and schools in shallow water and crabs **in sight** (not hidden ones) | by day | circles high over its nest and dives as soon as it is a bit hungry and sees one |
| **Gull** | small fish and schools (in shallow water only), crabs | by day | circles over the coast and dives for them; at night rests on the beach |
| **Caiman** | whatever drinks or steps on the shore next to it; deer and peccaries only when weak | always | still on the lake shore, lying in wait; 25% chance to grab it per attack, then it holds and bites it (the prey may tear free) |
| **Shark** | turtles, schools, small fish (it finds them in medium water); **the character in the water** (it sees it within 8 cells; half its health per bite) | always | chase in the water; you see its fin |
| **Heron** | small fish, schools, frogs, crabs | by day | approaches very slowly unnoticed and pecks with its neck (long reach) |
| **Vulture** | carcasses | by day | soars in wide circles (6 reference cells) searching; when it sees a carcass (up to 14 reference cells) it glides there, **spirals down**, lands beside it and eats for a while; several vultures can share one While eating it **pecks** (the head going down to the carcass and up, on its bare neck) and now and then half opens its wings. |

- **Wading:** the jaguar and the fox go into **shallow water up to 2 cells from the shore** (reference cells, as everywhere in these rules) to chase small fish and schools, never into medium or deep water; a fish that swims farther out is lost, and they walk back to land. They only go into the water after fish (or to come back out of it), and the jaguar also **after the character**: stalking or attacking it, it follows it **anywhere in shallow water** (not into medium or deep water). **In the water they are slower: half their speed** (any land predator wading). Caught by a jaguar, a fish or a bird goes through the struggle like any prey.
- **Hunger:**
  - they get hungry every 2.5-12 days depending on the species (jaguar 8, caiman 12, fox 2.5, eagle 6, gull 4, shark 5, heron 2.5, vulture 5); the eagle starts hunting at half that hunger, the gull a bit earlier, and the vulture searches for carrion whenever it is slightly hungry;
  - they die if they go much longer without eating;
  - a small prey barely sates a jaguar or a caiman;
  - after eating they rest.
- **Home:** when resting or outside their hours they go back home (forest, burrow, nest, the shore of their lake).
- **Preys:** big ones (deer, peccary) leave a carcass; small ones are eaten whole (from a school they take a few fish).
- **Jaguar and caiman young:** follow their mother and eat from what she hunts.
- **Initial number:** in proportion to their preys.
  - jaguars: 1 per 20 deer (min. 2);
  - foxes: 1 per 25 small preys (min. 4);
  - eagles: 1 per 25 (min. 2);
  - caimans: 1 in each big lake (max. 3);
  - sharks: according to the ocean;
  - herons: according to the shores;
  - gulls: 1 per 60 reference cells of sea beach (min. 4);
  - vultures: 3.

### 6.13 Carcasses
- They disappear **after 2 days** (sooner if vultures arrive).
- Plants are born in free cells around it:
  - **deer, peccary or jaguar:** 2 tall grass tufts and 1 flower tuft (only 1 grass tuft if vultures ate them);
  - **small mammal, rabbit or fox:** 1 grass or flower tuft (sometimes nothing if vultures came by).
- The new plants take a day to grow.

## 7. Interactions

- **Food chain:**
  - tall grass → deer, rabbits, peccaries;
  - flowers, bushes and fruit → small mammals, peccaries, very hungry deer, parrots;
  - herbivores and small ones → jaguar, fox, eagle, caiman;
  - fish, frogs and crabs → heron, eagle, shark;
  - carcasses → vultures and fertilizer for the soil.
- **Bees connect flowers and fruit:** without flowers there are no beehives, and without beehives fruit trees and bushes give less fruit.
- **Parrots move the forest:** their seeds make fruit trees appear far from the existing ones.
- **Pines give shelter:** groves are where deer and peccaries sleep and small mammals live; inside, only the fox hunts them.
- **Lakes are essential:** the only place where land animals drink; also the caiman's territory.
- **The forest regenerates:** old trees die in winter and leave their fruits; uneaten fruit, coconuts and pine cones sprout; pines sow in autumn.
- **Tall grass balances itself:** it grows in spring, partly dries in winter and dies if overgrazed.
- **Seasons set the food:** plenty in spring and summer, autumn reduces it, winter is the hard season.
- **Population control:** predators, food (they only breed when well fed), old age, carrying capacity and immigration. With the 52-day year, 3-year simulations on several maps keep every species: small mammals and rabbits peak in summer and drop to their lowest at the end of winter; deer, peccaries and big predators stay stable. Since 2026-12-01 (5-year simulations, seeds 1 and 42) small fish swing with the seasons between about 50 and 150 without needing immigrants, and herons (4-5) and gulls (5-7) hold their numbers without starving. Opossums stay low on some maps.
- **The character scares animals:** a scared animal may not reach the food if the character is next to it.

## 8. To do / ideas

- Inventory limit.
- Use meat, berries and flowers (eat, cook on the fire…).
- Tame the animals in the cage or the pen (breeding, meat, eggs…).
- Character needs (hunger, thirst, sleep) to give a use to meat, fruit and water.
- Diseases when animal density is too high.
- The simulation is only bit-for-bit reproducible with the JIT disabled (see ARCHITECTURE.md): find and remove the floating-point operation whose result depends on the V8 tier.
