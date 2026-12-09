// Fletched arrows: wood, a point (sharpened bone or sharp stone) and feathers. Learned with the bow once feathers are known
// (`fletching`). The bow at its best: reach 9, up to 75%. Recovered like the plain ones (content/items/plainArrow.js).
defineItem({
  ammo: { rank: 2, reach: 9, hit: 0.75 },          // what the bow does with them (src/player/capture.js, shot)
  burns: true,                                     // wood and feathers: a spreading fire burns it (lying on the ground)
  id: "arrow", name: "Fletched arrows",
  icon: `<svg viewBox="0 0 24 24"><path d="M4.4 19.6 L18.4 5.6" stroke="#9a6a38" stroke-width="1.5" stroke-linecap="round"/><path d="M18 6 L21.6 2.4 L20.6 7 Z" fill="#e8e2d2" stroke="#8a8270" stroke-width=".5"/><path d="M4.4 19.6 L1.8 18.6 L3.2 16.8 L6 18 Z M4.4 19.6 L5.4 22.2 L7.2 20.8 L6 18 Z" fill="#f2efe6" stroke="#9a948a" stroke-width=".45"/><path d="M8.4 21.4 L22.4 7.4" stroke="#8a5a2b" stroke-width="1.3" stroke-linecap="round" opacity=".85"/><path d="M22 7.8 L23.6 6.2 L23 8.6 Z" fill="#e8e2d2" stroke="#8a8270" stroke-width=".4"/></svg>`,
  recipe: {
    group: "tools",
    station: "bench",                               // made next to a workbench, carrying the knife and the hammer
    requires: "bow && fletching",
    text: "Four arrows with feathers: wood, a point (a sharpened bone or a sharp stone) and feathers. The bow shoots them up to 9 cells, 75% hit chance at most. Recovered from what they hit (most of the time) and picked up where they missed.",
    cost: { wood: 1, arrowhead: 1, feathers: 2 },
    gives: 4,
    time: 4,
    order: 16,
  },
});
