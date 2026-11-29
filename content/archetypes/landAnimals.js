// Shared land animal behavior. Species provide their own diet, population and drawing.
const GRAZER = {
  tags: ["huntable", "bigPrey"],
  zone: landZone, step: 3, speed: 2.2, walk: 0.7, wait: [5, 16],
  followsMother: true, restsByDay: true,
};
const CHASE_PREDATOR = {
  tags: ["huntable"],
  zone: i => !blocked(i), step: 2, speed: 1.4, walk: 0.8, wait: [4, 10],
  leavesCarcass: true,
};
const SMALL_GRAZER = {
  tags: ["huntable", "stunnable", "smallPrey"],
  zone: landZone, step: 2, speed: 1.5, walk: 0.8, wait: [3, 10],
};
