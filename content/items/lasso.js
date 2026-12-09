// Lasso: 3 rope, made anywhere once the trap and the rope are known (catching small animals alive leads to the big ones).
// With it in the hand: click a peccary or a deer (tag `lassoable`) within its reach to throw it; caught, the animal is led
// on a rope behind the character, then tied to a fence post or set free (src/player/lasso.js).
defineItem({
  burns: true,                                     // fiber: a spreading fire burns it (lying on the ground)
  tool: { belt: true, verbs: ["lasso"], wear: 0.02, reach: 4 },
  id: "lasso", name: "Lasso",
  icon: `<svg viewBox="0 0 24 24"><g fill="none" stroke-linecap="round"><ellipse cx="14.5" cy="8.6" rx="6.8" ry="4.6" stroke="#8a6a3c" stroke-width="2.6"/><ellipse cx="14.5" cy="8.6" rx="6.8" ry="4.6" stroke="#d2b37a" stroke-width="1.2"/><path d="M8.4 11 C6 13.4 7.6 16 5.6 18.4 C4.4 19.8 3.4 20.4 2.6 21.4" stroke="#8a6a3c" stroke-width="2.6"/><path d="M8.4 11 C6 13.4 7.6 16 5.6 18.4 C4.4 19.8 3.4 20.4 2.6 21.4" stroke="#d2b37a" stroke-width="1.2"/></g><path d="M7.4 10.2 L10 12" stroke="#5a4322" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  recipe: {
    group: "tools",
    requires: "trap && rope",
    text: "A long rope with a running loop. With it in your hand: click a peccary or a deer up to 4 cells away to throw it: 40% against one walking or grazing, 70% against one standing still or resting (less from afar). Caught, it follows you on the rope: click a fence post to tie it there, click it again to lead it, right click it to set it free. The knife butchers it.",
    cost: { rope: 3 },
    time: 3,
    order: 17,
  },
});
