const TERRAIN = Object.create(null), BIOMES = Object.create(null), TERRAINS = [];
const isWater = t => !!TERRAIN[t]?.water;
const terrain = i => world.painted.get(i) ?? world.base[i];
const terrainHas = (t, trait) => !!TERRAIN[t]?.[trait];
const biome = () => BIOMES[world.biome] ?? Registry.biomes.find(d => d.default);
const activeInBiome = d => d.biomes ? d.biomes.includes(biome().id) : biome().default;
