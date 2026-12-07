// Dry grain heads: grain heads dried on a drying rack. Threshed with stones or the hammer in the hand (Ctrl+click on them, as
// when cracking a coconut) each gives 2 grain, some straw (grass) and maybe a seed; the first time teaches threshing.
const THRESH = { take: 1, gives: "grain", amount: 2, also: { grass: [0, 1], seeds: [0, 1] }, time: 1.5, learns: "threshing", doc: "threshes one: 2 grain, some straw and maybe a seed",
  say: ["The grain comes right out", "Grain! Little, but it keeps", "Threshed: grain and straw"] };
defineItem({
  baitPriority: 4, birdBait: true,                 // trap bait for crows only: small mammals ignore it (content/fauna/crow.js)
  accepts: { combine: { stones: THRESH, hammer: THRESH } },
  plant: true,                                      // of plant origin: a wildfire burns it lying on the ground
  fuel: 0.02,
  id: "dryGrainHeads", name: "Dry grain heads",
  icon: `<svg viewBox="0 0 24 24"><g stroke="#8a6a2a" stroke-width="1.1" stroke-linecap="round" fill="none"><path d="M12 23 L12 9"/><path d="M12 23 L7.5 10.5"/><path d="M12 23 L16.5 10.5"/></g><path d="M7 15.5 L17 15.5" stroke="#6b4a1c" stroke-width="1.6" stroke-linecap="round"/><g fill="#c99a3c" stroke="#8a6224" stroke-width=".5"><ellipse cx="12" cy="4" rx="1.6" ry="2.6"/><ellipse cx="12" cy="8" rx="1.6" ry="2.4"/><ellipse cx="6.6" cy="5.4" rx="1.5" ry="2.4" transform="rotate(-20 6.6 5.4)"/><ellipse cx="7.6" cy="9.2" rx="1.5" ry="2.2" transform="rotate(-20 7.6 9.2)"/><ellipse cx="17.4" cy="5.4" rx="1.5" ry="2.4" transform="rotate(20 17.4 5.4)"/><ellipse cx="16.4" cy="9.2" rx="1.5" ry="2.2" transform="rotate(20 16.4 9.2)"/></g></svg>`,
});
