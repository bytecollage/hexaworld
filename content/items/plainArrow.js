// Plain arrows: a stick with a sharp stone tied to it, no feathers. Learned with the bow, so the bow always has something to
// shoot; they fly short and wobble. The bow shoots the best arrows carried (`ammo.rank`: fletched first). A hit leaves the
// arrow in the animal (recovered when its meat is cut, 70%); a miss leaves it on the ground near the target (lost in water).
defineItem({
  ammo: { rank: 1, reach: 6, hit: 0.5 },           // what the bow does with them (src/player/capture.js, shot)
  burns: true,                                     // wood: a spreading fire burns it (lying on the ground)
  id: "plainArrow", name: "Plain arrows",
  icon: `<svg viewBox="0 0 24 24"><path d="M4 20 L18.4 5.6" stroke="#9a6a38" stroke-width="1.5" stroke-linecap="round"/><path d="M18 6 L21.4 2.6 L20.4 7.2 Z" fill="#a8a294" stroke="#6e695e" stroke-width=".5"/><path d="M17.2 5.4 L18.6 6.8" stroke="#c8b48a" stroke-width="1.6"/><path d="M8 22 L22 8" stroke="#8a5a2b" stroke-width="1.3" stroke-linecap="round" opacity=".85"/><path d="M21.6 8.4 L23.4 6.6 L22.8 9.2 Z" fill="#a8a294" stroke="#6e695e" stroke-width=".4"/></svg>`,
  recipe: {
    group: "tools",
    station: "bench",                               // made next to a workbench, carrying the knife and the hammer
    requires: "bow",
    text: "Three arrows without feathers: a stick and a sharp stone. The bow shoots them up to 6 cells, 50% hit chance at most. Fletched arrows (with feathers) fly farther and straighter.",
    cost: { wood: 1, sharpStone: 1 },
    gives: 3,
    time: 3,
    order: 15,
  },
});
