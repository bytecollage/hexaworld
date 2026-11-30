// =====================================================================================
//  ANIMALS: helpers shared by every species (definitions live in content/fauna/)
// =====================================================================================
// grows: animals that grow with age (min = size at birth; days = age at which they reach adult size).
// Small ones (fish, frogs, small mammals) do not grow.
const sizeOf = a => {
  const c = SPECIES[a.type].grows;
  return c ? lerp(c.min, 1, Math.min(1, Math.max(0, (gameDay() - a.born) / c.days))) : 1;
};
const zoneOf = a => {
  const e = SPECIES[a.type];
  if (e.animalZone) return i => e.animalZone(i, a);
  return e.hunt?.wades ? (i => e.zone(i) || (wading(a) && wadable(e, i))) : e.zone;
};
// hunt.wades: n: a land predator that goes into shallow water up to n cells from the shore, only after fish (and to come back out)
const wadable = (e, i) => i !== undefined && terrainHas(terrain(i), "shallow") && world.toLand[i] <= e.hunt.wades;
const wading = a => (a.chaseTarget && FISH.has(a.chaseTarget.type)) || isWater(terrain(idxAt(a.x, a.y)));
// hunt.groundBirds: it also hunts birds standing on the ground (not flying nor perched up a tree)
const onGround = p => BIRD.has(p.type) && (p.alt || 0) <= 0.1;
const huntsIt = (c, p) => p.isNest ? c.preys.has("nest") : c.preys.has(p.type) || (!!c.groundBirds && onGround(p));
const landZone = i => world.outcropAt[i] < 0 && !world.houseAt?.has(i) && !world.fenceAt?.has(i) && (terrainHas(terrain(i), "inland") || world.lakeShore[i] === 1);
