// A dry island with inland oases.
defineBiome({
  id: "desert", name: "Desert",
  terrains: { inland: "dune", shore: "sand", shallow: "water", medium: "medium", deep: "deep" },
  noise: { forest: [3, 5], meadow: [4, 4], floral: [5, 3] },
  carcassPlants: { large: ["agave"], small: ["agave", "agave"] },
  water: "oasis",
  waterSources: 3,
  seasons: [
  { name: "Spring", icon: "🌸", bg: "#7fbf6a", day: 0.55, dusk: 0.15 },
  { name: "Summer",    icon: "☀️", bg: "#f0b93a", day: 0.65, dusk: 0.12 },
  { name: "Autumn",     icon: "🍂", bg: "#c9743a", day: 0.50, dusk: 0.17 },
  { name: "Winter",  icon: "❄️", bg: "#8fb3d9", day: 0.45, dusk: 0.14 },
],
});
