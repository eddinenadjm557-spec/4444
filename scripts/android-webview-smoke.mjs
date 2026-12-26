import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";

const run = (args) => execFileSync("adb", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const pageErrors = [];

async function connectToApp() {
  let socket = null;
  for (let attempt = 0; attempt < 45; attempt++) {
    const sockets = run(["shell", "cat", "/proc/net/unix"]);
    socket = sockets.match(/@?(webview_devtools_remote_\d+)/)?.[1] ?? null;
    if (socket) break;
    await sleep(1000);
  }
  if (!socket) throw new Error("Android WebView DevTools socket not found.");
  try { run(["forward", "--remove", "tcp:9222"]); } catch {}
  run(["forward", "tcp:9222", `localabstract:${socket}`]);

  let targets = [];
  for (let attempt = 0; attempt < 45; attempt++) {
    try {
      const response = await fetch("http://127.0.0.1:9222/json/list");
      if (response.ok) targets = await response.json();
      if (targets.some((target) => target.type === "page")) break;
    } catch {}
    await sleep(1000);
  }
  if (!targets.some((target) => target.type === "page")) {
    throw new Error("No debuggable Android WebView page appeared after app launch.");
  }

  const connectedBrowser = await chromium.connectOverCDP("http://127.0.0.1:9222");
  const context = connectedBrowser.contexts()[0];
  const activePage = context.pages().find((candidate) => candidate.url().startsWith("file:")) ?? context.pages()[0];
  if (!activePage) {
    await connectedBrowser.close();
    throw new Error("Android WebView has no active page.");
  }
  activePage.on("pageerror", (error) => pageErrors.push(error.message));
  await activePage.waitForFunction(() => !!window.SOVARION?.getState, null, { timeout: 60000 });
  return { browser: connectedBrowser, page: activePage };
}

let browser;
let page;
try {
  ({ browser, page } = await connectToApp());
  await page.waitForFunction(() =>
    !!window.SOVARION_MINISTRIES &&
    !!window.SOVARION_DIPLOMACY &&
    !!window.SOVARION_SYSTEMS &&
    !!window.SOVARION_RESOURCES &&
    !!window.SOVARION_FORCE_COMMAND
  , null, { timeout: 60000 });

  const layout = await page.evaluate(() => ({
    dir: document.documentElement.dir,
    lang: document.documentElement.lang,
    width: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    loadMs: performance.getEntriesByType("navigation")[0]?.domContentLoadedEventEnd ?? 0
  }));
  if (layout.dir !== "rtl" || layout.lang !== "ar") throw new Error("Arabic RTL document configuration failed.");
  if (layout.scrollWidth > layout.width + 8) throw new Error(`Mobile layout overflows horizontally: ${layout.scrollWidth}px > ${layout.width}px.`);
  if (layout.width > 700) throw new Error(`Emulator viewport is not a phone-sized layout: ${layout.width}px.`);

  const initial = await page.evaluate(() => window.SOVARION.getState());
  if (!Number.isFinite(initial.budget) || !Number.isFinite(initial.gdp)) {
    throw new Error("Core game state is missing finite budget/GDP values.");
  }

  await page.locator('[data-tab="economy"]').first().tap();
  await page.locator("#panel button").first().tap();
  const economy = await page.evaluate(() => window.SOVARION.getState());
  if (!(economy.gdp > initial.gdp && economy.budget < initial.budget)) {
    throw new Error("Economy decision did not change GDP and treasury.");
  }

  const ministryBefore = await page.evaluate(() => window.SOVARION_MINISTRIES.getState());
  const ministryCount = await page.locator("#ministryGrid .ministry-card").count();
  if (ministryCount !== 16) throw new Error(`Expected 16 working ministries; found ${ministryCount}.`);
  await page.locator("#ministryGrid .ministry-card button").first().tap();
  const ministryAfter = await page.evaluate(() => ({
    state: window.SOVARION_MINISTRIES.getState(),
    budget: window.SOVARION.getBudget()
  }));
  if (!(ministryAfter.budget < economy.budget && ministryAfter.state.log.length > ministryBefore.log.length)) {
    throw new Error("Ministry funding did not change treasury and ministry records.");
  }

  const dipBefore = await page.evaluate(() => ({
    core: window.SOVARION.getState(),
    state: window.SOVARION_DIPLOMACY.getState()
  }));
  await page.locator("#dipPropose").tap();
  await page.locator("#dipProposals button").first().waitFor({ state: "visible", timeout: 10000 });
  await page.locator("#dipProposals button").first().tap();
  const dipAfter = await page.evaluate(() => ({
    core: window.SOVARION.getState(),
    state: window.SOVARION_DIPLOMACY.getState()
  }));
  if (dipAfter.state.treaties.length !== dipBefore.state.treaties.length + 1 ||
      !(dipAfter.core.tension < dipBefore.core.tension)) {
    throw new Error("Diplomacy treaty acceptance did not affect the campaign state.");
  }

  const researchBefore = await page.evaluate(() => window.SOVARION_SYSTEMS.getResearch());
  const researchBudget = await page.evaluate(() => window.SOVARION.getBudget());
  await page.locator("#researchNext").tap();
  const researchAfter = await page.evaluate(() => window.SOVARION_SYSTEMS.getResearch());
  if (researchAfter[0].progress !== researchBefore[0].progress + 20 ||
      !(await page.evaluate(() => window.SOVARION.getBudget()) < researchBudget)) {
    throw new Error("Research funding did not advance research and debit the treasury.");
  }

  await page.locator("#marketShock").tap();
  const marketTurn = await page.evaluate(() => window.SOVARION_SYSTEMS.getState().turn);
  await page.locator("#next").tap();
  const marketTurnAfter = await page.evaluate(() => window.SOVARION_SYSTEMS.getState().turn);
  if (marketTurnAfter !== marketTurn + 1) throw new Error("Market turn advanced more than once for one month button press.");

  await page.locator("#armsAction").selectOption("buy");
  await page.locator("#armsQuantity").selectOption("1");
  await page.locator("#armsCompliance").evaluate(el => { el.checked = true; el.dispatchEvent(new Event("change", { bubbles: true })); });
  if (!(await page.locator("#armsCompliance").isChecked())) throw new Error("Arms market compliance confirmation could not be selected.");
  const armsBudget = await page.evaluate(() => window.SOVARION.getBudget());
  await page.locator("#executeArmsTrade").evaluate(el => el.click());
  if (!(await page.evaluate(() => window.SOVARION.getBudget()) < armsBudget)) {
    throw new Error("Arms market purchase did not debit the national treasury.");
  }

  const forceBefore = await page.evaluate(() => window.SOVARION_FORCE_COMMAND.getState());
  await page.locator("#fcTrain").tap();
  const forceAfter = await page.evaluate(() => window.SOVARION_FORCE_COMMAND.getState());
  if (forceAfter.exercises !== forceBefore.exercises + 1) throw new Error("Force training command did not update units.");

  const resourceBefore = await page.evaluate(() => window.SOVARION_RESOURCES.getState());
  await page.locator("#rdBuyEquipment").tap();
  const resourceAfter = await page.evaluate(() => window.SOVARION_RESOURCES.getState());
  if (resourceAfter.sites[0].equipment !== resourceBefore.sites[0].equipment + 1) {
    throw new Error("Resource equipment purchase did not update the selected mining site.");
  }

  await page.waitForFunction(() => !!window.SOVARION_MAP_CAMERA?.getScale, null, { timeout: 45000 });
  const zoomBefore = await page.evaluate(() => window.SOVARION_MAP_CAMERA.getScale());
  await page.locator('button[aria-label="تكبير الخريطة"]').tap();
  await page.waitForTimeout(350);
  const zoomAfter = await page.evaluate(() => window.SOVARION_MAP_CAMERA.getScale());
  if (!(zoomAfter > zoomBefore && zoomAfter <= 8)) throw new Error("Touch zoom control did not update the world map camera.");

  await page.locator("#save").tap();
  const beforeSave = await page.evaluate(() => ({
    core: window.SOVARION.getState(),
    ministries: window.SOVARION_MINISTRIES.getState(),
    diplomacy: window.SOVARION_DIPLOMACY.getState(),
    resources: window.SOVARION_RESOURCES.getState(),
    forces: window.SOVARION_FORCE_COMMAND.getState(),
    systems: window.SOVARION_SYSTEMS.getState(),
    statecraft: window.SOVARION_STATECRAFT.getState(),
    command: window.SOVARION_COMMAND.getState(),
    theater: window.SOVARION_THEATER.getState(),
    living: window.SOVARION_LIVING_WORLD.getState(),
    world: window.SOVARION_WORLD.getState("DZA"),
    campaign: JSON.parse(localStorage.getItem("sovarion-campaign-v3")),
    keys: Object.fromEntries(Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i))
      .filter((key) => key?.startsWith("sovarion-")).sort().map((key) => [key, localStorage.getItem(key)]))
  }));
  if (!beforeSave.campaign || beforeSave.campaign.version !== 3) throw new Error("Unified campaign save was not created.");
  if (Object.keys(beforeSave.campaign.modules || {}).length < 8) throw new Error("Campaign archive omitted module save records.");

  // Kill the Android process, relaunch it, and attach to the new WebView.
  await browser.close();
  browser = null;
  page = null;
  run(["shell", "am", "force-stop", "com.sovarion.game"]);
  await sleep(1500);
  run(["shell", "monkey", "-p", "com.sovarion.game", "1"]);
  await sleep(2500);
  ({ browser, page } = await connectToApp());
  await page.waitForFunction(() =>
    !!window.SOVARION_MINISTRIES &&
    !!window.SOVARION_DIPLOMACY &&
    !!window.SOVARION_RESOURCES &&
    !!window.SOVARION_FORCE_COMMAND
  , null, { timeout: 60000 });

  const afterRestart = await page.evaluate(() => ({
    core: window.SOVARION.getState(),
    ministries: window.SOVARION_MINISTRIES.getState(),
    diplomacy: window.SOVARION_DIPLOMACY.getState(),
    resources: window.SOVARION_RESOURCES.getState(),
    forces: window.SOVARION_FORCE_COMMAND.getState(),
    systems: window.SOVARION_SYSTEMS.getState(),
    statecraft: window.SOVARION_STATECRAFT.getState(),
    command: window.SOVARION_COMMAND.getState(),
    theater: window.SOVARION_THEATER.getState(),
    living: window.SOVARION_LIVING_WORLD.getState(),
    world: window.SOVARION_WORLD.getState("DZA"),
    keys: Object.fromEntries(Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i))
      .filter((key) => key?.startsWith("sovarion-")).sort().map((key) => [key, localStorage.getItem(key)])),
    diagnostics: window.SOVARION.getDiagnostics()
  }));
  if (afterRestart.core.turn !== beforeSave.core.turn || Math.abs(afterRestart.core.gdp - beforeSave.core.gdp) > 1e-6) {
    throw new Error("Core campaign state did not survive Android force-stop and relaunch.");
  }
  if (JSON.stringify(afterRestart.ministries.log) !== JSON.stringify(beforeSave.ministries.log)) throw new Error("Ministry save/restore mismatch.");
  if (JSON.stringify(afterRestart.diplomacy.treaties) !== JSON.stringify(beforeSave.diplomacy.treaties)) throw new Error("Diplomacy save/restore mismatch.");
  if (JSON.stringify(afterRestart.resources.sites) !== JSON.stringify(beforeSave.resources.sites)) throw new Error("Resource projects save/restore mismatch.");
  if (JSON.stringify(afterRestart.forces.units) !== JSON.stringify(beforeSave.forces.units)) throw new Error("Force units save/restore mismatch.");
  for (const name of ["systems", "statecraft", "command", "theater", "living", "world"]) {
    if (JSON.stringify(afterRestart[name]) !== JSON.stringify(beforeSave[name])) throw new Error(name + " module save/restore mismatch.");
  }
  for (const [key, value] of Object.entries(beforeSave.keys)) {
    if (afterRestart.keys[key] !== value) throw new Error(`Module storage was not restored: ${key}`);
  }
  if (afterRestart.diagnostics.length) throw new Error("Module turn diagnostics: " + afterRestart.diagnostics.map(x => x.message).join(" | "));
  if (pageErrors.length) throw new Error("WebView JavaScript errors: " + pageErrors.join(" | "));

  const memory = await page.evaluate(() => performance.memory?.usedJSHeapSize ?? null);
  if (memory !== null && memory > 450 * 1024 * 1024) throw new Error(`WebView heap too high: ${Math.round(memory / 1048576)} MB.`);

  console.log(JSON.stringify({
    ok: true,
    platform: "Android Emulator WebView",
    persistence: "passed after Android force-stop and relaunch",
    viewport: { width: layout.width, height: await page.evaluate(() => window.innerHeight), rtl: layout.dir },
    core: { initialTurn: initial.turn, restoredTurn: afterRestart.core.turn },
    passed: ["economy", "16 ministries", "diplomacy treaty", "research", "single monthly market tick", "arms market", "force training", "resource investment", "touch map zoom", "all module save/restore", "RTL phone layout", "native process restart"],
    moduleStorageKeys: Object.keys(afterRestart.keys).length,
    moduleDiagnostics: afterRestart.diagnostics.length,
    heapBytes: memory
  }));
} finally {
  if (browser) await browser.close();
  try { run(["forward", "--remove", "tcp:9222"]); } catch {}
}
