// The original island ecosystem.
defineBiome({
  id: "temperate", name: "Temperate", default: true,
  terrains: { inland: "grass", shore: "sand", shallow: "water", medium: "medium", deep: "deep", lowland: "lowland" },
  noise: { forest: [3, 5], meadow: [4, 4], floral: [5, 3] },
  carcassPlants: { large: ["tallGrass", "tallGrass", "flowers"], small: ["tallGrass", "flowers"] },
  water: "lake",
  seasons: [
  { name: "Spring", icon: "🌸", bg: "#7fbf6a", day: 0.50, dusk: 0.15 },
  { name: "Summer",    icon: "☀️", bg: "#f0b93a", day: 0.62, dusk: 0.12 },
  { name: "Autumn",     icon: "🍂", bg: "#c9743a", day: 0.45, dusk: 0.17 },
  { name: "Winter",  icon: "❄️", bg: "#8fb3d9", day: 0.33, dusk: 0.14 },
],
});
