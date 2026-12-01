// Wind-shaped inland sand.
defineTerrain({ id: "dune", name: "Dune", color: [222, 186, 120], level: 6, land: true, inland: true, buildable: true,
  cost: 1.5, walk: 3, shade: ({ fine }) => (fine - 0.5) * 18 });
