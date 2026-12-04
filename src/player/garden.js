// =====================================================================================
//  THE GARDEN (milestone 1): with the shovel in the hand, once seeds are known (`gotSeeds`), a click on free grassland
//  digs a garden plot: the cell's ground becomes "soil" (painted over its base, like mud). Seeds sown on a plot grow as
//  "plot" crops (src/sim/crops.js): at full pace, but only while the plot is wet. The jar or the canteen in the hand,
//  clicked on a plot, waters it (1 water: wet for PLOT_WET_DAYS); the rain wets them all. A wet plot is drawn darker.
//  Anything can be sown or planted on a plot (seeds, fruit, pine cones, coconuts, berries, saplings: sow and plantSapling
//  accept a "tilled" ground whatever their own). A plot left with nothing on it for PLOT_FALLOW_DAYS turns back into grass.
//  world.plots: Map cell → { dugAt, wetUntil, emptySince }.
//  Fences: a plain fence lets rabbits and small mammals through (`throughFences`, smallLandZone in src/sim/species.js);
//  once a small animal has raided the garden (`gardenRaided`) and the basket is known, the fence's build is upgraded to a
//  woven fence (`build.upgrade`, applyUpgrades) that stops them too, and an empty-handed click on a plain post weaves it
//  with 2 wood.
// =====================================================================================
const SAY_GARDEN = {
  dug: ["A garden plot: now to sow something", "Good soil, ready for seeds", "Dug. Seeds would grow well here"],
  watered: ["Watered", "A drink for the plants", "That should help them grow"],
  empty: ["My jar is empty: I need water from a lake", "No water left to water with"],
  wove: ["Woven tight: nothing small gets through now", "Branches woven between the posts", "That will keep the rabbits out"],
};
const canDigPlot = i => known.has("gotSeeds") && terrainHas(terrain(i), "fertile") && !objs(i).length && world.outcropAt[i] < 0 && !world.houseAt.has(i) && !world.fenceAt?.has(i);
function digPlot(i) {
  if (!canDigPlot(i) || !enables(inHand(), "dig")) return;
  setGround(i, "soil");
  (world.plots ||= new Map()).set(i, { dugAt: gameDay(), wetUntil: -Infinity });
  world.colors[i] = colorOf(i); plotShade.delete(i);
  wearTool(inHand());
  notify(SAY_GARDEN.dug);
}
function waterPlot(i) {
  const r = hand.item;
  if (!terrainHas(terrain(i), "tilled") || !enables(r?.type, "fill")) return;
  if (!(r.water > 0)) { notify(SAY_GARDEN.empty); return; }
  r.water--;
  const p = (world.plots ||= new Map()).get(i) ?? { dugAt: gameDay() };
  p.wetUntil = gameDay() + PLOT_WET_DAYS; world.plots.set(i, p);
  renderInventory(); updateGarden();
  notify(SAY_GARDEN.watered);
}
// ---- slow systems: a wet plot is drawn darker (world.colors; rebuilt with the world, so drawn again after loading)
const plotShade = new Map();                          // cell → whether it is drawn wet now
const PLOT_FALLOW_DAYS = 8;                           // days a plot stays dug with nothing on it before it is grass again
function updateGarden() {
  if (plotShade.colors !== world.colors) { plotShade.clear(); plotShade.colors = world.colors; }   // a new world or a loaded one: draw them all again
  if (!world.plots?.size) return;
  for (const [i, p] of world.plots) {
    if (!terrainHas(terrain(i), "tilled")) { world.plots.delete(i); plotShade.delete(i); continue; }   // painted over (a flood…)
    if (objs(i).length) delete p.emptySince;
    else if (gameDay() - (p.emptySince ??= gameDay()) >= PLOT_FALLOW_DAYS) {   // left empty too long: the grass takes it back
      setGround(i, world.base[i]); world.plots.delete(i); plotShade.delete(i); world.colors[i] = colorOf(i); continue;
    }
    const wet = plotWet(i);
    if (plotShade.get(i) === wet && world.colors[i]) continue;
    plotShade.set(i, wet);
    world.colors[i] = colorOf(i).map(v => Math.round(v * (wet ? 0.7 : 1)));
  }
}
// ---- the woven fence: learned builds may carry an upgrade (`build.upgrade: { requires, cost, label, text, icon }`) that
//      replaces their cost, label, text and icon once known (the fence: woven after the garden was raided)
const BUILD_BASE = {};
function applyUpgrades() {
  for (const [id, b] of Object.entries(BUILDS)) {
    if (!b.upgrade) continue;
    BUILD_BASE[id] ??= { cost: b.cost, label: b.label, text: b.text, icon: RECIPE_ICON[id] };
    b.upgrade.need ??= parseRequires(b.upgrade.requires);
    const up = meetsRequires(b.upgrade.need, knows);
    if (!!b.upgraded === up) continue;
    b.upgraded = up;
    Object.assign(b, up ? { cost: b.upgrade.cost, label: b.upgrade.label, text: b.upgrade.text } : { cost: BUILD_BASE[id].cost, label: BUILD_BASE[id].label, text: BUILD_BASE[id].text });
    RECIPE_ICON[id] = up ? RECIPE_ICON[b.upgrade.icon] ?? BUILD_BASE[id].icon : BUILD_BASE[id].icon;
  }
}
const WEAVE_COST = { wood: 2 };
const canWeave = o => o?.type === "fence" && !o.woven && !!BUILDS.fence?.upgraded;
function weavePost(o) {
  if (!canWeave(o) || o.removed) return;
  if (!hasMaterials({ cost: WEAVE_COST })) { notify(`I need ${recipeText({ cost: WEAVE_COST })} to weave this post`); return; }
  payMaterials({ cost: WEAVE_COST });
  o.woven = true;
  renderInventory();
  notify(SAY_GARDEN.wove);
}
