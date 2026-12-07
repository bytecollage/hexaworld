// Dried hide: a raw hide hung on the drying rack for 2 days (src/player/drying.js). Tanned, a dried hide gives 2 tanned
// hides instead of 1 (the tanned hide's recipe, `alt`): drying first is better, not required.
defineItem({
  burns: true,                                     // hide: a spreading fire burns it (lying on the ground)
  id: "driedHide", name: "Dried hide",
  icon: `<svg viewBox="0 0 24 24"><path d="M6 3.5 C9 5.5 15 5.5 18 3.5 C18 6.5 19.5 7.6 21 8.6 C19 11 19 13.6 21 15.8 C19.2 16.8 18 18 18 20.5 C15 18.6 9 18.6 6 20.5 C6 18 4.8 16.8 3 15.8 C5 13.6 5 11 3 8.6 C4.5 7.6 6 6.5 6 3.5 Z" fill="#c9a272" stroke="#7a5a32" stroke-width="1"/><path d="M6 3.5 L6 20.5 M18 3.5 L18 20.5" stroke="#8a6a3c" stroke-width=".8" opacity=".6"/><path d="M8.6 8.6 C10.6 9.6 13.4 9.6 15.4 8.6 M8.2 12 C10.6 13 13.4 13 15.8 12 M8.6 15.4 C10.6 16.4 13.4 16.4 15.4 15.4" stroke="#9a7848" stroke-width=".7" fill="none"/></svg>`,
});
