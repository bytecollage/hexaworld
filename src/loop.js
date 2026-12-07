let tPrev = performance.now();
// the performance panel (Options → FPS) and updateFps(): src/ui/perf.js
function loop(t) {
  const t0 = performance.now();
  const dt = Math.min(0.05, (t - tPrev) / 1000); tPrev = t;
  if (gamePaused) { requestAnimationFrame(loop); return; }   // the pause window (src/ui/pause.js): nothing moves
  advanceClock(dt);
  drawClock();
  drawCharacterState();
  updateRegrowth();
  watchSleep();
  watchDawnSave();                                  // src/world/save.js: saves when a new day starts
  if (!simulating) {
    if ((loop.panel = (loop.panel || 0) + dt) > 0.5) {
      loop.panel = 0; perf.slowRuns++;
      timed("slow", () => { updateTrees(); lifeCycle(); updateMoult(); updateWolves(); updateWeather(); updateFires(); updateFellings(); updateCaptives(); updateWear(); updateWildfire(); updateBody(); updateSpoilage(); updateDrying(); updateGarden(); updateKitchens(); updateLead(); updatePens(); updateTaming(); updateDogs(); watchFireForWorkshop(); watchKnowledge(); watchCrops(); });
      if (inHand() === "torch" || hand.item?.living || inventory.some(r => r?.living)) renderInventory();   // flame bar; live animals' health
      if (player.inside && !player.sleeping) renderContainers();     // the sleep button becomes enabled at dusk
      if (openCageRef) renderContainers();                         // the animals' bars and what they eat from the cage's slots
      watchChest();                                                   // an open chest closes when you walk away
      if (basket) renderBasketButton();                               // the basket's wear bar
    }
    timed("sim", () => { updateAnimals(dt, true); samplePopulation(); });   // with level of detail: far animals less often
  }
  updateCharacter(dt);
  updateCameraKeys(dt);                             // Q / E, R / F and the arrows held down: the camera turns, tilts and moves smoothly
  updateZoomReturn();                               // below zoom 30 (clouds) the camera comes back by itself
  if (view.follow && player.i >= 0) {
    const [gx, gy] = nearCamera(player.x, player.y), f = 1 - Math.exp(-dt * 4);
    cam.tx += (gx - cam.tx) * f; cam.ty += (gy - cam.ty) * f; normalizeCamera();
  }
  if (!curtainHidesMap()) timed("draw", draw);                       // under the curtain (sleeping, Next day) only the clock moves
  updateFps(t, performance.now() - t0);
  requestAnimationFrame(loop);
}
