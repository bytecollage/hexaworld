finalizeRegistry();
resizeCanvas();
renderInventory();
// the first world is generated once the loading screen is painted (its hexagon is already turning); when the first frame
// has been drawn everything appears at once, and then the ladder falls
// `booted` resolves then: dev tools (fingerprints, gallery) wait for it before making their own worlds
// a saved game (src/world/save.js) is loaded instead of generating a new world
const booted = new Promise(done => withLoading(hasSavedGame() ? "Loading the saved game…" : "Loading…", () => {
  if (!loadSavedGame()) generate();
  makeAnimalIcons(); requestAnimationFrame(loop);
}, () => { dropLadder(); saveState.ready = true; saveState.lastDay = clock.day; done(); }));
booted.then(startVersionCheck);                      // src/ui/version.js: only does something in the published site
