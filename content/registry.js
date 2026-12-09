// =====================================================================================
//  CONTENT LIST — the one place to add or remove content.
//  Each file registers one species, plant, item, world feature or structure (see ARCHITECTURE.md).
//  To remove something, delete (or comment out) its line; to add something, create its file and add a line.
//  Order matters: the simulation visits species in this order, and files starting with "_" are shared bases
//  that must come before the files that use them.
// =====================================================================================
const CONTENT = [
  "biomes/temperate/terrains.js", "biomes/temperate/biome.js",
  // "biomes/desert/terrains.js", "biomes/desert/biome.js",   // the desert is disabled for now (its files are kept; see ARCHITECTURE.md)
  // ---- fauna
  "archetypes/landAnimals.js", "fauna/_smallMammal.js",
  "fauna/deer.js", "fauna/coati.js", "fauna/raccoon.js", "fauna/opossum.js", "fauna/armadillo.js",
  "fauna/turtle.js", "fauna/frog.js", "fauna/fish.js", "fauna/school.js", "fauna/whale.js",
  "fauna/rabbit.js", "fauna/peccary.js", "fauna/crab.js", "fauna/parrot.js", "fauna/crow.js", "fauna/beehive.js",
  "fauna/jaguar.js", "fauna/fox.js", "fauna/wolf.js", "fauna/dog.js", "fauna/eagle.js", "fauna/caiman.js", "fauna/shark.js", "fauna/heron.js", "fauna/gull.js", "fauna/vulture.js",
  // the desert (disabled for now):
  // "biomes/desert/fauna/camel.js", "biomes/desert/fauna/jerboa.js", "biomes/desert/fauna/fennec.js",
  // "biomes/desert/fauna/lizard.js", "biomes/desert/flora/cactus.js", "biomes/desert/items/cactusSap.js",
  // "biomes/desert/flora/agave.js", "biomes/desert/items/agaveFiber.js",
  // ---- flora
  "flora/pine.js", "flora/fruitTree.js", "flora/palm.js", "flora/bush.js", "flora/tallGrass.js", "flora/flowers.js",
  "flora/waterLily.js", "flora/lotus.js", "flora/reeds.js",
  "flora/carrotPlant.js", "flora/beetPlant.js", "flora/pumpkinPlant.js", "flora/beanPlant.js", "flora/onionPlant.js", "flora/eggplantPlant.js", "flora/wheatPlant.js",
  // ---- items (on the ground and in the inventory)
  "items/branches.js", "items/stones.js", "items/fruit.js", "items/coconut.js", "items/pineCone.js", "items/groundAxe.js", "items/pile.js",
  "items/berries.js",
  "items/grass.js",
  "items/meat.js",
  "items/hide.js", "items/driedHide.js",
  "items/mud.js",
  "items/feathers.js",
  "items/bones.js",
  "items/rope.js",
  "items/sharpStone.js",
  "items/sharpBone.js",
  "items/tannedHide.js",
  "items/resin.js",
  "items/openCoconut.js",
  "items/charcoal.js",
  "items/torch.js",
  "items/knife.js",
  "items/axe.js",
  "items/hammer.js",
  "items/pickaxe.js",
  "items/shovel.js",
  "items/spear.js", "items/bow.js", "items/plainArrow.js", "items/arrow.js", "items/lasso.js",
  "items/jar.js", "items/canteen.js", "items/roastedMeat.js", "items/roastedFruit.js", "items/manure.js", "items/turtleEgg.js", "items/boiledEgg.js", "items/pineNuts.js",
  "items/grainHeads.js", "items/dryGrainHeads.js", "items/grain.js", "items/flour.js", "items/driedMeat.js",
  "items/seeds.js", "items/carrot.js", "items/beet.js", "items/pumpkin.js", "items/bean.js", "items/dryBeans.js", "items/onion.js", "items/eggplant.js",
  "items/basket.js",
  "items/backpack.js", "items/toolBelt.js", "items/leatherBelt.js",
  // ---- the kitchen's dishes (src/player/kitchen.js)
  "dishes/stew.js", "dishes/coconutCurry.js", "dishes/meatBroth.js", "dishes/vegetableSoup.js", "dishes/flatbread.js", "dishes/porridge.js", "dishes/compote.js", "dishes/infusion.js", "dishes/roast.js", "dishes/ratatouille.js", "dishes/roastedVegetables.js", "dishes/fruitSalad.js", "dishes/messyHash.js",
  // ---- world features
  "world/nest.js", "world/gravestone.js", "world/burrow.js", "world/rockMound.js", "world/monolith.js",
  // ---- structures
  "structures/campfire.js", "structures/bonfire.js", "structures/trap.js", "structures/cage.js", "structures/fence.js", "structures/gate.js", "structures/chest.js", "structures/dryingRack.js", "structures/scarecrow.js", "structures/trough.js", "structures/kitchen.js", "structures/house.js", "structures/hut.js", "structures/workbench.js",
  // ---- knowledge (experiences: learned by doing something)
  "knowledge/crackedCoconut.js", "knowledge/nightOutside.js", "knowledge/drankWater.js", "knowledge/cooking.js", "knowledge/hunting.js", "knowledge/cutGrain.js", "knowledge/threshing.js", "knowledge/gotSeeds.js", "knowledge/gardenRaided.js", "knowledge/crowsRaid.js", "knowledge/fletching.js", "knowledge/tamedAnimal.js", "knowledge/wolves.js",
];
// Classic scripts written during parsing run in order, before main.js (this works when opening index.html from disk).
for (const f of CONTENT) document.write(`<script src="content/${f}"><\/script>`);
