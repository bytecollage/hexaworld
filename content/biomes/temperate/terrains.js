// Terrain definitions are ordered as in the original world fingerprints.
defineTerrain({ id: "deep", name: "Ocean", color: [23, 58, 112], level: 0, water: true, cost: Infinity, walk: 0,
  shade: ({ toLand }) => 6 - Math.min(toLand - 6, 14) * 1.8 });
defineTerrain({ id: "medium", name: "Medium depth", color: [42, 104, 171], level: 1, water: true, cost: Infinity, walk: 0,
  shade: ({ toLand, fine }) => 8 - (toLand - 3) * 2.5 + (fine - 0.5) * 6 });
defineTerrain({ id: "water", name: "Shallow water", color: [74, 147, 207], level: 2, water: true, shallow: true, cost: 2.6, walk: 1.7,
  shade: ({ toLand, fine }) => 14 - Math.min(toLand, 4) * 6 + (fine - 0.5) * 8 });
defineTerrain({ id: "sand", name: "Sand", color: [220, 194, 126], level: 3, land: true, beach: true, buildable: true, cost: 1.6, walk: 2.8,
  shade: ({ fine }) => (fine - 0.5) * 14 });
defineTerrain({ id: "grass", name: "Grass", color: [92, 158, 74], level: 4, land: true, inland: true, fertile: true, buildable: true, cost: 1, walk: 4.5,
  shade: ({ toWater, fine }) => 6 - Math.min(toWater, 12) * 1.4 + (fine - 0.5) * 22 });
