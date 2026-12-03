// Fingerprint adapter for the refactored English code. Dev tool only.
const FP_RADIUS = 100;                              // normal maps of the baselines: fixed, whatever the game's default size is
const FP = {
  world: () => ({ cells: world.cells, animals: world.animals.filter(a => !a.toRemove).map(a => ({ type: a.type, dead: !!a.dead, x: a.x, y: a.y })) }),
  terrains: () => TERRAINS,
  terrainAt: i => terrain(i),
  objectsAt: i => objs(i).map(o => ({ type: o.type, ox: o.ox, oy: o.oy })),
  day: () => gameDay(),
  stats: () => ({ deaths: world.deaths, born: world.bornCount, arrived: world.arrived, hunts: world.hunts, misses: world.misses,
                  births: world.births, migrations: world.migrations, seeds: world.seeds, eggsEaten: world.eggsEaten,
                  immigrants: world.immigrants }),
  // the character is taken out of the runs (player.i = -1, the engine's "nobody here"): the fingerprints prove the world,
  // and nothing about the character (its needs, its death, how animals react to it) can move them
  newWorld(seed, test, biome = null) { world.biome = biome; world.testMap = test; world.N = test ? TEST_RADIUS : FP_RADIUS; world.seed = seed; generate(); player.i = -1; player.route = []; },
  simulate: days => simulate(days),
  // the round trip (src/world/save.js): save, make a different world over everything, load the save. Math.random is set
  // aside meanwhile, so both runs draw the same numbers from it
  reload() {
    const text = unpackText(packText(gameText())), random = Math.random;
    Math.random = () => 0.5;
    try { world.seed += 1000; generate(); } finally { Math.random = random; }
    loadGameText(text);
    return text.length;
  },
};
