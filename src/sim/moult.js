// =====================================================================================
//  MOULTED FEATHERS (milestone 2): a bird whose species has `moults` drops a feather now and then where it roosts: under
//  its tree (crows, parrots: `a.house`) or where it stands on the ground (gulls and herons resting on the beach or the
//  shore; never into water). Each bird about one every MOULT.every days (a flock of three: one every 3 days under its
//  tree); at most MOULT.cap feathers lying within MOULT.near cells of the spot. Picked up by hand like stones.
// =====================================================================================
const MOULT = { every: 9, cap: 3, near: 2 };
function updateMoult() {
  const now = gameDay(), dt = Math.max(0, now - (world.moultAt ?? now));
  world.moultAt = now;
  if (!dt) return;
  for (const a of world.animals) {
    if (a.dead || a.toRemove || !SPECIES[a.type].moults || rnd() >= dt / MOULT.every) continue;
    const tree = typeof a.house === "object" && a.house && !a.house.removed ? a.house.i : undefined;   // a roost tree (other species keep a cell number as `house`)
    const roost = tree ?? (onGround(a) ? idxAt(a.x, a.y) : -1);
    if (!(roost >= 0) || isWater(terrain(roost))) continue;
    const lying = cellsAround(roost, MOULT.near).reduce((n, j) => n + objs(j).filter(o => o.type === "pile" && o.stack?.type === "feathers").length, 0);
    if (lying < MOULT.cap) dropStack(roost, { type: "feathers", amount: 1 });
  }
}
