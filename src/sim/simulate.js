// ---- Test: advances the world quickly without drawing (console only: await simulate(days))
async function simulate(days, step = 1, everything = false, onYield = null) {   // onYield: called often, with short pauses, so a clock can be seen moving   // everything: also fires, fellings and captives (the "Next day" button)
  const end = gameDay() + days, speed = clock.speed; let n = 0;
  clock.speed = 1; simulating = true;
  while (gameDay() < end) {
    advanceClock(step); updateAnimals(step); updateRegrowth();
    if (++n % 20 === 0) { updateTrees(); lifeCycle(); updateMoult(); updateWolves(); updateWeather(); samplePopulation(); if (everything) { updateFires(); updateFellings(); updateCaptives(); updateWear(); updateWildfire(); updateBody(); rotPiles(); updateDrying(); updateGarden(); updateKitchens(); updateLead(); updatePens(); updateTaming(); updateDogs(); } }
    if (onYield ? n % 4 === 0 : n % 1500 === 0) { onYield?.(); await new Promise(r => setTimeout(r, onYield ? 30 : 0)); }
  }
  clock.speed = speed; simulating = false;
}
let simulating = false;
// "Next day" (options popup, Time row): the world runs without drawing until the next dawn
async function skipToNextDay() {
  if (simulating) return;
  const b = $("nextDay"); b.disabled = true;
  curtain(true); $("options").classList.remove("visible");
  await new Promise(r => setTimeout(r, 900));         // the screen goes black first
  await simulate(nextDawn() + 0.002 - gameDay(), 1, true, () => drawClock());
  curtain(false); b.disabled = false;
  notify(`A new day, day ${clock.day}`);
}
