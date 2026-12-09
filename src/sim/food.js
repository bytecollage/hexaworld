// ---- Food: each species has its diet (deer: tall grass; small ones: fruit, berries and flowers)
// what is left to eat, from the `food` trait of its definition: whole (fruit), fruit count (bush) or food units (grass, flowers)
const foodLeft = o => { const f = DEF[o.type]?.food; return !f ? false : f.whole || f.crop ? true : f.from === "fruit" ? o.fruit > 0 : o.food > 0; };   // a crop plant: always (src/sim/crops.js)
// winter browsing: a plant with `browse` and no fruit left feeds the species with `needs.browses` (deer, peccaries) with
// its twigs in winter, one bite every `browse.rest` days
const browsable = o => { const b = DEF[o.type]?.browse; return !!b && seasonIndex() === 3 && !(gameDay() - (o.browsedAt ?? -Infinity) < b.rest); };
const mammalBait = t => !!t.baitItem && !t.prey && !DEF[t.baitItem]?.birdBait;   // grain and seeds draw only crows (content/fauna/crow.js)
const edible = (o, diet) => o.type === "trap" ? (mammalBait(o) && diet.takesBait === true)   // bait: only small ones
  : diet.has(o.type) && (foodLeft(o) || (diet.browses === true && browsable(o)));
const preferenceOf = o => o.type === "trap" ? 0 : DEF[o.type].food.preference;   // lower is eaten first
const hasFood = (i, diet) => objs(i).some(o => edible(o, diet));
const foodAt = (i, diet) => objs(i).filter(o => edible(o, diet))
  .sort((a, b) => preferenceOf(a) - preferenceOf(b))[0];
function eatAt(i, diet, a = null) {              // eats 1 unit of whatever is in the cell; returns whether there was any
  const o = foodAt(i, diet);
  if (!o) return false;
  const f = DEF[o.type].food;
  if (f.crop) { cropBitten(o, a); return true; }   // a crop plant: a sprout is gone, a grown one after its bites (src/sim/crops.js)
  if (f.whole) removeObject(o);
  else if (f.from === "fruit" && !foodLeft(o)) o.browsedAt = gameDay();   // its twigs (winter browsing)
  else if (f.from === "fruit") o.fruit--;
  else if (--o.food === 0) {                      // grass and flowers regrow (on the last day you see them growing back)
    const year = gameYear();
    o.depleted = o.depletedYear === year ? o.depleted + 1 : 1; o.depletedYear = year;
    if (f.overgrazing && o.depleted >= DEPLETIONS_TO_DIE) { removeObject(o); return true; }   // overgrazing: the tuft dies
    regrowLater(o, gameDay() + REGROW_DAYS);         // in winter it waits for spring
  }
  return true;
}
function updateRegrowth() {
  const nowDay = gameDay();
  world.regrowths = world.regrowths.filter(r => {
    if (nowDay < r.at) return true;
    if (!r.o.removed) r.o.food = DEF[r.o.type]?.food?.units ?? 1;
    return false;
  });
}
const blocked = i => i === undefined || isWater(terrain(i)) || world.outcropAt[i] >= 0 || !!world.houseAt?.has(i) || !!world.fenceAt?.has(i);   // cannot be walked on
