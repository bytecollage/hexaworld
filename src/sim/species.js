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
  const z = e.animalZone ? (i => e.animalZone(i, a)) : e.hunt?.wades ? (i => e.zone(i) || (wading(a) && wadable(e, i, a))) : e.zone;
  const t = a.tether;                                // tied to a post (src/player/lasso.js): only the cells around it
  if (t) return i => z(i) && wrapDistance(i, t.i) <= t.r;
  return a.pen ? penZone(a, z) : z;                  // in a pen: only its cells (src/player/pen.js)
};
// hunt.wades: n: a land predator that goes into shallow water up to n cells from the shore after fish (and to come back
// out); going after the character (stalking or attacking it) it follows it anywhere in shallow water. In the water it is
// slower (WADE_SPEED, moveToward)
const afterPlayer = a => !!(a.attacksPlayer || a.stalksPlayer);
const wadable = (e, i, a) => i !== undefined && terrainHas(terrain(i), "shallow") && (world.toLand[i] <= e.hunt.wades || (a && afterPlayer(a)));
const wading = a => (a.chaseTarget && FISH.has(a.chaseTarget.type)) || afterPlayer(a) || isWater(terrain(idxAt(a.x, a.y)));
const WADE_SPEED = 0.5;                               // a land animal walking in water moves at half its speed
// hunt.groundBirds: it also hunts birds standing on the ground (not flying nor perched up a tree)
const onGround = p => BIRD.has(p.type) && (p.alt || 0) <= 0.1;
const huntsIt = (c, p) => p.isNest ? c.preys.has("nest") : c.preys.has(p.type) || (!!c.groundBirds && onGround(p));
const smallLandZone = i => landZone(i) || (world.fenceAt?.get(i)?.type === "fence" && !world.fenceAt.get(i).woven && world.outcropAt[i] < 0 && !world.houseAt?.has(i) && (terrainHas(terrain(i), "inland") || world.lakeShore[i] === 1));   // rabbits and small mammals slip through a plain fence post (never a gate, never a woven post: src/player/garden.js)
const landZone = i => world.outcropAt[i] < 0 && !world.houseAt?.has(i) && !world.fenceAt?.has(i) && (terrainHas(terrain(i), "inland") || world.lakeShore[i] === 1);
