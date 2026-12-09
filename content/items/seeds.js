// Seeds: from threshing, from a ripe crop (harvested, or gone to seed), dropped by parrots (and crows). They are not of any
// crop in particular: what grows is chosen when one sprouts (src/sim/crops.js). Sown from the hand on free grassland (a
// click) they sprout at once and grow slowly; lying on the ground they rot in 6 days, and half of them sprout then into a
// wild crop. Getting seeds the first time is the gotSeeds experience. They never rot in a slot.
defineItem({
  baitPriority: 6, birdBait: true,                 // trap bait for crows only: small mammals ignore it (content/fauna/crow.js)
  teaches: "gotSeeds",                             // getting them is an experience (src/player/knowledge.js, obtained)
  sprouts: { crop: true, ground: "grass", chance: 2.5 },   // on the ground: 50% sprout (SPROUT_PROB × chance) into a random crop
  rot: 6,                                           // days lying on the ground before they rot (and may sprout)
  plant: true,                                      // of plant origin: a wildfire burns them lying on the ground
  noFire: ["Seeds are for sowing, not for the fire", "I would rather sow them"],
  layer: "low",
  movedByHouse: true,
  harvest: { gives: "seeds", time: 0, amount: () => 1, remove: true },
  id: "seeds", name: "Seeds", groundName: "Seeds",
  icon: `<svg viewBox="0 0 24 24"><g stroke="#6b4a24" stroke-width=".6"><ellipse cx="7" cy="14" rx="2.6" ry="1.7" transform="rotate(-30 7 14)" fill="#b88a4a"/><ellipse cx="12.5" cy="10" rx="2.6" ry="1.7" transform="rotate(20 12.5 10)" fill="#8f6a3a"/><ellipse cx="17" cy="15" rx="2.6" ry="1.7" transform="rotate(50 17 15)" fill="#c9a061"/><ellipse cx="11" cy="17.5" rx="2.4" ry="1.6" transform="rotate(-10 11 17.5)" fill="#a5793f"/><ellipse cx="15.6" cy="6.6" rx="2.2" ry="1.5" transform="rotate(-40 15.6 6.6)" fill="#d4b06a"/></g></svg>`,
  draw(it) {                       // a few seeds scattered on the ground
    const p = it.p, scl = cam.zoom * p[2];
    for (let k = 0; k < 6; k++) {
      const a = hash(it.i, 770 + k) * TAU, d = hash(it.i, 776 + k) * scl * 0.08;
      circle(p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d * 0.6, Math.max(1, scl * 0.018), ["#b88a4a", "#8f6a3a", "#c9a061"][k % 3]);
    }
  },
});
