// Feathers: cut from birds with the knife (with the meat); getting them teaches fletching (the fletched arrows).
defineItem({
  burns: true,                                     // wood, fiber or hide: a spreading fire burns it (lying on the ground)
  teaches: "fletching",                            // getting them is an experience (content/knowledge/fletching.js)
  id: "feathers", animalPart: { order: 3, field: "feathers", singular: "feather" }, name: "Feathers", icon: "🪶" });
