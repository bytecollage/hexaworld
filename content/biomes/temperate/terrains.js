// Terrain definitions are ordered as in the original world fingerprints.
defineTerrain({ id: "deep", name: "Ocean", color: [23, 58, 112], level: 0, water: true, cost: Infinity, walk: 0,
  shade: ({ toLand }) => 6 - Math.min(toLand - 6, 14) * 1.8 });
defineTerrain({ id: "medium", name: "Medium depth", color: [42, 104, 171], level: 1, water: true, cost: Infinity, walk: 0,
  shade: ({ toLand, fine }) => 8 - (toLand - 3) * 2.5 + (fine - 0.5) * 6 });
defineTerrain({ id: "water", name: "Shallow water", color: [74, 147, 207], level: 2, water: true, shallow: true, cost: 2.6, walk: 1.7,
  shade: ({ toLand, fine }) => 14 - Math.min(toLand, 4) * 6 + (fine - 0.5) * 8 });
defineTerrain({ id: "sand", name: "Sand", color: [220, 194, 126], level: 3, land: true, beach: true, buildable: true, cost: 1.6, walk: 2.8,
  shade: ({ fine }) => (fine - 0.5) * 14 });
defineTerrain({ id: "grass", name: "Grass", color: [92, 158, 74], level: 6, land: true, inland: true, fertile: true, buildable: true, cost: 1, walk: 4.5,
  shade: ({ toWater, fine }) => 6 - Math.min(toWater, 12) * 1.4 + (fine - 0.5) * 22 });
// mud: left on a lake's shore when the water goes back after a rain (src/sim/weather.js); the jar scoops 5 mud from it
// and it dries back into its ground after a few days
defineTerrain({ id: "mud", name: "Mud", color: [116, 88, 56], level: 4,   // between sand and grass: its borders are rounded off like theirs
  land: true, inland: true, cost: 1.8, walk: 2.6, scoop: { gives: "mud", amount: 5 },   // inland: land animals walk on it (and out of it)
  shade: ({ fine }) => (fine - 0.5) * 16 });
// low meadow: the wetland's ground (src/world/generator.js), bare and darker; it floods with the rains (src/sim/weather.js)
defineTerrain({ id: "lowland", name: "Low meadow", color: [122, 140, 78], level: 5,   // below grass: rounded borders
  land: true, inland: true, floods: true, cost: 1.2, walk: 4,   // floods: the rains cover it (no outcrops, no safe spot to wake up in)
  shade: ({ fine }) => (fine - 0.5) * 18 });
// garden plot: grass dug with the shovel (src/player/garden.js); crops sown on it grow at full pace while it is watered.
// tilled, not fertile: grass and flowers do not spread onto it by themselves
defineTerrain({ id: "soil", name: "Garden plot", color: [108, 78, 48], level: 5,   // below grass: rounded borders, like the low meadow
  land: true, inland: true, tilled: true, cost: 1.1, walk: 4,
  shade: ({ fine }) => (fine - 0.5) * 14 });
