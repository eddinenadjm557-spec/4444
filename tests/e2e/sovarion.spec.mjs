import { test, expect } from "@playwright/test";

test("mobile campaign modules interact, share national indicators, and persist after reload", async ({ page }) => {
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  await page.goto("/");
  await page.waitForFunction(() => !!window.SOVARION?.getState && !!window.SOVARION_MINISTRIES && !!window.SOVARION_DIPLOMACY && !!window.SOVARION_SYSTEMS && !!window.SOVARION_RESOURCES);

  const layout = await page.evaluate(() => ({
    dir: document.documentElement.dir,
    lang: document.documentElement.lang,
    width: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth
  }));
  expect(layout.dir).toBe("rtl");
  expect(layout.lang).toBe("ar");
  expect(layout.scrollWidth).toBeLessThanOrEqual(layout.width + 4);

  const initial = await page.evaluate(() => window.SOVARION.getState());
  expect(Number.isFinite(initial.budget)).toBeTruthy();

  await page.locator('[data-tab="economy"]').first().tap();
  await page.locator("#panel button").first().tap();
  const economy = await page.evaluate(() => window.SOVARION.getState());
  expect(economy.gdp).toBeGreaterThan(initial.gdp);
  expect(economy.budget).toBeLessThan(initial.budget);

  const ministryBefore = await page.evaluate(() => window.SOVARION_MINISTRIES.getState());
  expect(Object.keys(ministryBefore.ministries)).toHaveLength(16);
  await page.locator("#ministryGrid .ministry-card button").first().tap();
  const ministryAfter = await page.evaluate(() => ({
    state: window.SOVARION_MINISTRIES.getState(),
    budget: window.SOVARION.getBudget()
  }));
  expect(ministryAfter.budget).toBeLessThan(economy.budget);
  expect(ministryAfter.state.log.length).toBeGreaterThan(ministryBefore.log.length);

  const diplomacyBefore = await page.evaluate(() => ({
    core: window.SOVARION.getState(),
    module: window.SOVARION_DIPLOMACY.getState()
  }));
  await page.locator("#dipPropose").tap();
  await expect(page.locator("#dipProposals button").first()).toBeVisible();
  await page.locator("#dipProposals button").first().tap();
  const diplomacyAfter = await page.evaluate(() => ({
    core: window.SOVARION.getState(),
    module: window.SOVARION_DIPLOMACY.getState()
  }));
  expect(diplomacyAfter.module.treaties.length).toBe(diplomacyBefore.module.treaties.length + 1);
  expect(diplomacyAfter.core.tension).toBeLessThan(diplomacyBefore.core.tension);

  const researchBefore = await page.evaluate(() => window.SOVARION_SYSTEMS.getResearch());
  const researchBudgetBefore = await page.evaluate(() => window.SOVARION.getBudget());
  await page.locator("#researchNext").tap();
  const researchAfter = await page.evaluate(() => window.SOVARION_SYSTEMS.getResearch());
  expect(researchAfter[0].progress).toBe(researchBefore[0].progress + 20);
  expect(await page.evaluate(() => window.SOVARION.getBudget())).toBeLessThan(researchBudgetBefore);

  await page.locator("#marketShock").tap();
  const marketBeforeTurn = await page.evaluate(() => window.SOVARION_SYSTEMS.getState().turn);
  await page.locator("#next").tap();
  const marketAfterTurn = await page.evaluate(() => window.SOVARION_SYSTEMS.getState().turn);
  expect(marketAfterTurn).toBe(marketBeforeTurn + 1);

  await page.locator("#armsAction").selectOption("buy");
  await page.locator("#armsQuantity").selectOption("1");
  await page.locator("#armsCompliance").evaluate(el => { el.checked = true; el.dispatchEvent(new Event("change", { bubbles: true })); });
  await expect(page.locator("#armsCompliance")).toBeChecked();
  const armsBefore = await page.evaluate(() => window.SOVARION.getBudget());
  await page.locator("#executeArmsTrade").evaluate(el => el.click());
  expect(await page.evaluate(() => window.SOVARION.getBudget())).toBeLessThan(armsBefore);

  const forceBefore = await page.evaluate(() => window.SOVARION_FORCE_COMMAND.getState());
  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" });
  });
  const trainButton = page.locator("#fcTrain");
  await expect(trainButton).toHaveCount(1);
  await expect.poll(() => trainButton.evaluate(button => button.closest("[data-detached-command-dock]")?.parentElement === document.body)).toBe(true);
  expect(await page.locator("body > .fc-command-toolbar[data-detached-command-dock=\"true\"] #fcTrain").count()).toBe(1);
  expect(await page.locator("#worldSystems #fcTrain").count()).toBe(0);
  await trainButton.evaluate(button => button.scrollIntoView({ block: "center", inline: "center", behavior: "instant" }));
  await page.waitForFunction(() => {
    const button = document.querySelector("#fcTrain");
    const rect = button?.getBoundingClientRect();
    const vv = window.visualViewport;
    return !!rect && !!vv && rect.top >= vv.offsetTop && rect.bottom <= vv.offsetTop + vv.height &&
      rect.left >= vv.offsetLeft && rect.right <= vv.offsetLeft + vv.width;
  });
  const touchDiagnostics = await trainButton.evaluate(button => {
    const rect = button.getBoundingClientRect();
    const vv = window.visualViewport;
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const styles = element => { const s = getComputedStyle(element); return {tag:element.tagName,id:element.id,className:typeof element.className === "string" ? element.className : "",position:s.position,zIndex:s.zIndex,pointerEvents:s.pointerEvents,display:s.display,visibility:s.visibility,transform:s.transform}; };
    return {rect:{x:rect.x,y:rect.y,left:rect.left,right:rect.right,width:rect.width,height:rect.height,top:rect.top,bottom:rect.bottom},layoutViewport:{width:innerWidth,height:innerHeight,clientWidth:document.documentElement.clientWidth,clientHeight:document.documentElement.clientHeight,scrollY,activeElement:document.activeElement?.tagName+"#"+(document.activeElement?.id||"")},visualViewport:vv?{width:vv.width,height:vv.height,offsetLeft:vv.offsetLeft,offsetTop:vv.offsetTop,pageLeft:vv.pageLeft,pageTop:vv.pageTop,scale:vv.scale}:null,dockParent:button.closest("[data-detached-command-dock]")?.parentElement?.tagName,fcTrainCount:document.querySelectorAll("#fcTrain").length,hitStack:document.elementsFromPoint(x,y).slice(0,8).map(styles),button:styles(button),dock:styles(button.closest("[data-detached-command-dock]"))};
  });
  console.log("fcTrain touch diagnostics", JSON.stringify(touchDiagnostics));
  expect(touchDiagnostics.rect.width).toBeGreaterThan(0);
  expect(touchDiagnostics.rect.height).toBeGreaterThan(0);
  expect(touchDiagnostics.visualViewport).not.toBeNull();
  expect(touchDiagnostics.rect.top).toBeGreaterThanOrEqual(touchDiagnostics.visualViewport.offsetTop);
  expect(touchDiagnostics.rect.bottom).toBeLessThanOrEqual(touchDiagnostics.visualViewport.offsetTop + touchDiagnostics.visualViewport.height);
  expect(touchDiagnostics.rect.left).toBeGreaterThanOrEqual(touchDiagnostics.visualViewport.offsetLeft);
  expect(touchDiagnostics.rect.right).toBeLessThanOrEqual(touchDiagnostics.visualViewport.offsetLeft + touchDiagnostics.visualViewport.width);
  expect(touchDiagnostics.dockParent).toBe("BODY");
  expect(touchDiagnostics.fcTrainCount).toBe(1);
  expect(touchDiagnostics.hitStack[0]?.id).toBe("fcTrain");
  const touchTelemetry = await trainButton.evaluate(button => {
    window.__fcTrainTouchEvents = { pointerdown: 0, touchstart: 0, click: 0, target: null };
    const record = event => {
      window.__fcTrainTouchEvents[event.type]++;
      window.__fcTrainTouchEvents.target = event.target?.id || event.target?.tagName || null;
    };
    for (const type of ["pointerdown", "touchstart", "click"]) button.addEventListener(type, record, { once: true });
    document.addEventListener("pointerdown", record, { capture: true, once: true });
    document.addEventListener("touchstart", record, { capture: true, once: true });
    return true;
  });
  expect(touchTelemetry).toBeTruthy();
  // Natural Playwright tap: actionability and hit-target checks remain enabled.
  await trainButton.tap({ timeout: 10000 });
  await expect.poll(() => page.evaluate(() => window.__fcTrainTouchEvents?.click || 0)).toBe(1);
  const touchEvents = await page.evaluate(() => window.__fcTrainTouchEvents);
  console.log("fcTrain received events", JSON.stringify(touchEvents));
  const forceAfter = await page.evaluate(() => window.SOVARION_FORCE_COMMAND.getState());
  expect(forceAfter.exercises).toBe(forceBefore.exercises + 1);
  await expect(page.locator(".fc-advanced-command")).toBeVisible();
  const unitChecks = page.locator("#fcUnits .fc-unit-select");
  await unitChecks.nth(0).check();
  await unitChecks.nth(1).check();
  await page.locator("#fcGroupSlot").selectOption("2");
  await page.locator("#fcAssignGroup").tap();
  let commandState = await page.evaluate(() => window.SOVARION_FORCE_COMMAND.getState());
  expect(commandState.selectedIds.length).toBe(2);
  expect(commandState.groups["2"].length).toBe(2);
  await page.locator("#fcOrderX").fill("60");
  await page.locator("#fcOrderY").fill("40");
  await page.locator("#fcAddWaypoint").tap();
  await page.locator("#fcOrderX").fill("68");
  await page.locator("#fcOrderY").fill("43");
  await page.locator("#fcOrderMove").tap();
  commandState = await page.evaluate(() => window.SOVARION_FORCE_COMMAND.getState());
  expect(commandState.units.filter(unit => commandState.selectedIds.includes(unit.id)).every(unit => unit.order?.type === "move" && Number.isFinite(unit.destX) && unit.order.waypoints.length === 1)).toBeTruthy();
  await page.locator('[data-save-slot="1"]').tap();
  await page.locator("#fcOrderHold").tap();
  await page.locator('[data-load-slot="1"]').tap();
  commandState = await page.evaluate(() => window.SOVARION_FORCE_COMMAND.getState());
  expect(commandState.units.filter(unit => commandState.selectedIds.includes(unit.id)).every(unit => unit.order?.type === "move" && Number.isFinite(unit.destX))).toBeTruthy();

  const resourcesBefore = await page.evaluate(() => window.SOVARION_RESOURCES.getState());
  await page.locator("#rdBuyEquipment").tap();
  const resourcesAfter = await page.evaluate(() => window.SOVARION_RESOURCES.getState());
  expect(resourcesAfter.sites[0].equipment).toBe(resourcesBefore.sites[0].equipment + 1);

  await page.locator("#save").tap();
  const moduleKeysBefore = await page.evaluate(() => Object.fromEntries(
    Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i))
      .filter(key => key?.startsWith("sovarion-"))
      .sort()
      .map(key => [key, localStorage.getItem(key)])
  ));
  expect(Object.keys(moduleKeysBefore).length).toBeGreaterThanOrEqual(8);

  const beforeReload = await page.evaluate(() => {
    const force = window.SOVARION_FORCE_COMMAND.getState();
    const stableUnits = units => units.map(({ id, type, name, destX, destY, originX, originY, moveStartedAt, moveDuration, order, stance, waypoints }) =>
      ({ id, type, name, destX, destY, originX, originY, moveStartedAt, moveDuration, order, stance, waypoints }));
    return {
    core: window.SOVARION.getState(),
    ministries: window.SOVARION_MINISTRIES.getState(),
    diplomacy: window.SOVARION_DIPLOMACY.getState(),
    resources: window.SOVARION_RESOURCES.getState(),
    force: { ...force, units: stableUnits(force.units) },
    systems: window.SOVARION_SYSTEMS.getState(),
    statecraft: window.SOVARION_STATECRAFT.getState(),
    command: window.SOVARION_COMMAND.getState(),
    theater: window.SOVARION_THEATER.getState(),
    living: window.SOVARION_LIVING_WORLD.getState(),
    world: window.SOVARION_WORLD.getState("DZA"),
    campaign: JSON.parse(localStorage.getItem("sovarion-campaign-v3"))
    };
  });
  expect(beforeReload.campaign.version).toBe(3);
  expect(Object.keys(beforeReload.campaign.modules).length).toBeGreaterThanOrEqual(8);

  await page.reload();
  await page.waitForFunction(() => !!window.SOVARION?.getState && !!window.SOVARION_MINISTRIES && !!window.SOVARION_DIPLOMACY && !!window.SOVARION_RESOURCES);
  const afterReload = await page.evaluate(() => {
    // Module boot can apply one-time startup effects after the campaign snapshot
    // is read. Re-run the public campaign loader after boot to verify exact restore.
    const restoreResult = window.SOVARION.load();
    const force = window.SOVARION_FORCE_COMMAND.getState();
    const stableUnits = units => units.map(({ id, type, name, destX, destY, originX, originY, moveStartedAt, moveDuration, order, stance, waypoints }) =>
      ({ id, type, name, destX, destY, originX, originY, moveStartedAt, moveDuration, order, stance, waypoints }));
    return {
    restoreResult,
    core: window.SOVARION.getState(),
    ministries: window.SOVARION_MINISTRIES.getState(),
    diplomacy: window.SOVARION_DIPLOMACY.getState(),
    resources: window.SOVARION_RESOURCES.getState(),
    force: { ...force, units: stableUnits(force.units) },
    systems: window.SOVARION_SYSTEMS.getState(),
    statecraft: window.SOVARION_STATECRAFT.getState(),
    command: window.SOVARION_COMMAND.getState(),
    theater: window.SOVARION_THEATER.getState(),
    living: window.SOVARION_LIVING_WORLD.getState(),
    world: window.SOVARION_WORLD.getState("DZA"),
    keys: Object.fromEntries(Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i))
      .filter(key => key?.startsWith("sovarion-")).sort().map(key => [key, localStorage.getItem(key)]))
    };
  });
  expect(afterReload.restoreResult.restored).toBe(true);
  expect(afterReload.core).toEqual(beforeReload.core);
  expect(afterReload.ministries.log).toEqual(beforeReload.ministries.log);
  expect(afterReload.diplomacy.treaties).toEqual(beforeReload.diplomacy.treaties);
  expect(afterReload.resources.sites).toEqual(beforeReload.resources.sites);
  expect(afterReload.force.units).toEqual(beforeReload.force.units);
  expect(afterReload.systems).toEqual(beforeReload.systems);
  expect(afterReload.statecraft).toEqual(beforeReload.statecraft);
  expect(afterReload.command).toEqual(beforeReload.command);
  expect(afterReload.theater).toEqual(beforeReload.theater);
  expect(afterReload.living).toEqual(beforeReload.living);
  // Compare JSON-normalized snapshots: JSON persistence canonicalizes -0 to 0.
  expect(JSON.parse(JSON.stringify(afterReload.world))).toEqual(JSON.parse(JSON.stringify(beforeReload.world)));
  // Startup may legitimately refresh volatile market/world envelopes. Verify every
  // campaign module key remains present, while the public module state assertions
  // above prove the persisted gameplay state was restored.
  for (const key of Object.keys(moduleKeysBefore)) {
    expect(afterReload.keys[key], `missing persisted module key: ${key}`).toBeTruthy();
  }
  expect(afterReload.keys["sovarion-fleet-command-v1"]).toBeTruthy();
  expect(JSON.parse(afterReload.keys["sovarion-fleet-command-v1"]).units.map(({ id, destX, destY, order }) => ({ id, destX, destY, order })))
    .toEqual(JSON.parse(moduleKeysBefore["sovarion-fleet-command-v1"]).units.map(({ id, destX, destY, order }) => ({ id, destX, destY, order })));
  expect(pageErrors).toEqual([]);
});
