// Jar: carries fresh water from lakes.
defineItem({
  tool: { verbs: ["fill"], fill: { amount: 5, resource: "water" }, wear: 0.03 },
  id: "jar", name: "Jar",
  recipe: {
    group: "containers",
    requires: ["knife"],
    text: "Stores and carries water: with it in your hand, click a lake to fill it (5 water). Used for the cage's trough. Made from 2 open coconuts (break whole ones with a tool: Ctrl+click on them).",
    cost: { openCoconut: 2 },
    time: 3,
    order: 15,
  },
});
