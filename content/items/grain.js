// Grain: threshed out of dry grain heads. Little food raw, but it never rots: a winter store. Ground again with stones or the
// hammer (Ctrl+click on it) it gives flour, an ingredient of the kitchen. (The seeds come with the garden.)
const GRIND = { take: 1, gives: "flour", amount: 1, time: 2, doc: "grinds one into flour", say: ["Flour!", "Ground into flour", "A little flour"] };
defineItem({
  baitPriority: 5, birdBait: true,                 // trap bait for crows only: small mammals ignore it (content/fauna/crow.js)
  ingredient: "grain",                               // its kind in the kitchen (src/player/kitchen.js)
  self: { uses: 1, food: 3, say: ["Hard and dry, but it is food", "Crunchy little grains", "Not much, but it keeps"] },   // Enter: eaten, 3 food (src/player/body.js)
  accepts: { combine: { stones: GRIND, hammer: GRIND } },
  plant: true,                                      // of plant origin: a wildfire burns it lying on the ground
  noFire: ["Too small to roast on the fire", "The grains would fall into the fire"],
  id: "grain", name: "Grain",
  icon: `<svg viewBox="0 0 24 24"><ellipse cx="12" cy="18.5" rx="9.5" ry="3.6" fill="#a5782f"/><g fill="#e3bd5e" stroke="#9a7228" stroke-width=".55"><ellipse cx="8" cy="15.2" rx="2.1" ry="1.4" transform="rotate(-25 8 15.2)"/><ellipse cx="12" cy="13.6" rx="2.1" ry="1.4" transform="rotate(15 12 13.6)"/><ellipse cx="16" cy="15.4" rx="2.1" ry="1.4" transform="rotate(30 16 15.4)"/><ellipse cx="10" cy="17.4" rx="2.1" ry="1.4" transform="rotate(40 10 17.4)"/><ellipse cx="14.2" cy="17.6" rx="2.1" ry="1.4" transform="rotate(-15 14.2 17.6)"/><ellipse cx="11.6" cy="10.6" rx="2.1" ry="1.4" transform="rotate(-35 11.6 10.6)"/><ellipse cx="6.4" cy="18.6" rx="2" ry="1.3" transform="rotate(10 6.4 18.6)"/><ellipse cx="17.8" cy="18.8" rx="2" ry="1.3" transform="rotate(-30 17.8 18.8)"/></g></svg>`,
});
