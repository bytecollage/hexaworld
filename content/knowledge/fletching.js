// Fletching: learned the first time feathers are got (the feathers item `teaches` it: cut from a bird, picked up under a
// roost). With the bow it opens the fletched arrows at the workbench.
defineKnowledge({
  id: "fletching",
  name: "Fletching",
  icon: "🪶",
  todo: "get some feathers",                       // for "first I have to …"
  hint: ["Feathers… tied to an arrow they would make it fly straight", "Fletched arrows would reach farther",
         "With feathers, wood and a point I could make better arrows at the workbench"],
  reachedBy: "feathers",
});
