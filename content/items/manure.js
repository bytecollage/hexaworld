// Manure: left now and then by deer and peccaries in a pen (their `manure` trait, src/player/pen.js); picked up by hand.
// With it in the hand, a click on a garden plot fertilizes it: its crops grow half as fast again for 8 days
// (src/player/garden.js). It never rots.
defineItem({
  plant: true,                                      // of plant origin (dung): a wildfire burns it lying on the ground
  layer: "low",
  noFire: ["That would only smoke", "Not on the fire"],
  id: "manure", name: "Manure",
  icon: `<svg viewBox="0 0 24 24"><ellipse cx="12" cy="19" rx="9" ry="2.6" fill="#4a3220"/><path d="M4.6 18.4 C4 15.6 7 14.4 9 15 C8.4 12.4 11 10.6 13.2 11.6 C13.6 9 17 8.6 17.8 11 C20 11.4 20.6 14.4 19 15.6 C20.4 16.6 19.8 18.8 18 19 Z" fill="#6b4a2c" stroke="#3e2a18" stroke-width=".8"/><path d="M8 16.4 C10 15.6 12 16.4 14 15.6 M10.6 13.4 C12.2 12.8 13.6 13.2 15 12.6" stroke="#8a6640" stroke-width=".7" fill="none"/><path d="M14 9 C14.6 7.4 13.4 6.2 14.2 4.6 M17 9.4 C17.8 8 16.8 6.8 17.6 5.4" stroke="#9a9a8a" stroke-width=".6" fill="none" opacity=".7"/></svg>`,
});
