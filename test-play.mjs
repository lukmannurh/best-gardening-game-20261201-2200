// Sunglow Garden — local playtest + screenshot driver (Node stdlib + ws).
// Usage: node test-play.mjs [shots|play]
//  shots: capture the 4 staged ?shot= scenes to screenshots/ as JPEGs.
//  play:  load the title screen, start a day, buy/plant/water/harvest,
//         and report mode, coins, plots, console errors.
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const WebSocket = require('/home/hatch/workspace/makefun/node_modules/ws');

const CHROME = '/home/hatch/workspace/.cache/puppeteer/chrome/linux-158.0.8127.88/chrome-linux64/chrome';
const ENTRY = '/home/hatch/workspace/makefun/entries/best-gardening-game-20261201-2200';
const BASE = 'http://localhost:8080';
const mode = process.argv[2] || 'shots';
const SHOTS = JSON.parse((await import('node:fs')).readFileSync(`${ENTRY}/shots.json`, 'utf8'));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function launchChrome(port) {
  const proc = spawn(CHROME, [
    '--headless=new', '--no-sandbox', '--disable-dev-shm-usage',
    '--disable-gpu', `--remote-debugging-port=${port}`,
    '--window-size=1280,800', 'about:blank',
  ], { stdio: 'ignore' });
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://localhost:${port}/json/version`);
      if (res.ok) return { proc, version: await res.json() };
    } catch { /* not up yet */ }
    await sleep(250);
  }
  throw new Error('chrome did not start');
}

async function newTarget(port, url) {
  const res = await fetch(`http://localhost:${port}/json/new?${encodeURIComponent(url)}`, { method: 'PUT' });
  return res.json();
}

function connect(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl, { perMessageDeflate: false, maxPayload: 256 * 1024 * 1024 });
    ws.on('open', () => resolve(ws));
    ws.on('error', reject);
  });
}

let id = 0;
const pending = new Map();
function send(ws, method, params = {}) {
  const mid = ++id;
  return new Promise((resolve, reject) => {
    pending.set(mid, { resolve, reject });
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
}

async function evalJs(ws, expression) {
  const r = await send(ws, 'Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error('eval failed: ' + JSON.stringify(r.exceptionDetails).slice(0, 400));
  return r.result.value;
}

const errors = [];
async function attach(ws) {
  ws.on('message', (data) => {
    const msg = JSON.parse(data.toString());
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      errors.push('exception: ' + JSON.stringify(msg.params.exceptionDetails).slice(0, 500));
    } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      errors.push('console.error: ' + JSON.stringify(msg.params.args).slice(0, 300));
    } else if (msg.method === 'Network.loadingFailed') {
      errors.push('network failed: ' + JSON.stringify(msg.params).slice(0, 300));
    }
  });
  await send(ws, 'Runtime.enable');
  await send(ws, 'Page.enable');
  await send(ws, 'Network.enable');
  await send(ws, 'Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
}

async function click(ws, x, y) {
  await send(ws, 'Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await send(ws, 'Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  await sleep(120);
}

async function key(ws, k, code, keyCode) {
  // Hold the key down long enough for at least one game frame to see it:
  // back-to-back down/up can both land between frames on slow software
  // rendering and the press is lost.
  await send(ws, 'Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: keyCode });
  await sleep(200);
  await send(ws, 'Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: keyCode });
  await sleep(120);
}

async function main() {
  const port = 9333;
  const { proc } = await launchChrome(port);
  const results = {};
  try {
    if (mode === 'shots') {
      for (const s of SHOTS) {
        const target = await newTarget(port, `${BASE}/${s.query}`);
        const ws = await connect(target.webSocketDebuggerUrl);
        await attach(ws);
        for (let i = 0; i < 60; i++) {
          await sleep(200);
          try {
            if ((await evalJs(ws, 'document.title')) === 'shot-ready') break;
          } catch { /* still loading */ }
        }
        await sleep(300);
        const shot = await send(ws, 'Page.captureScreenshot', { format: 'jpeg', quality: 82 });
        writeFileSync(`${ENTRY}/screenshots/${s.name}`, Buffer.from(shot.data, 'base64'));
        console.log(JSON.stringify({ shot: s.name }));
        ws.close();
      }
    } else if (mode === 'play') {
      const target = await newTarget(port, `${BASE}/?seed=7`);
      const ws = await connect(target.webSocketDebuggerUrl);
      await attach(ws);
      await sleep(1200);
      results.title = await evalJs(ws, 'document.title');
      results.mode0 = await evalJs(ws, 'window.__garden.mode');
      // Click to start.
      await click(ws, 640, 458);
      await sleep(300);
      results.mode1 = await evalJs(ws, 'window.__garden.mode');
      results.day1 = await evalJs(ws, 'window.__garden.day');
      // v2 state: forecast pre-rolled, butterflies + cat present.
      results.forecastLen = await evalJs(ws, 'window.__garden.forecast.length');
      results.weatherIsForecast = await evalJs(ws, 'window.__garden.weather === window.__garden.forecast[window.__garden.day]');
      results.butterflies = await evalJs(ws, 'window.__garden.butterflies.length');
      results.catX = await evalJs(ws, 'window.__garden.cat.x');
      // Buy + plant a radish in plot 0 (seed button ~x=98, plot 0 centre ~235,151).
      await click(ws, 98, 740); // select radish (owns 2 already -> selects)
      await click(ws, 235, 151);
      results.plot0 = await evalJs(ws, 'JSON.stringify(window.__garden.plots[0])');
      results.seedsAfterPlant = await evalJs(ws, 'JSON.stringify(window.__garden.seeds)');
      // Water it (tool button water ~x=710). Force low moisture first so
      // the delta is measurable even on a rainy day.
      await evalJs(ws, 'window.__garden.plots[0].moisture = 20');
      await click(ws, 710, 740);
      const mBefore = await evalJs(ws, 'window.__garden.plots[0].moisture');
      await click(ws, 235, 151);
      const mAfter = await evalJs(ws, 'window.__garden.plots[0].moisture');
      results.moistureBefore = mBefore;
      results.moistureAfter = mAfter;
      // Force maturity, harvest with H key + click.
      await evalJs(ws, 'window.__garden.plots[0].progress = 1');
      await sleep(150);
      await key(ws, 'h', 'KeyH', 72);
      const coinsBefore = await evalJs(ws, 'window.__garden.coins');
      await click(ws, 235, 151);
      results.coinsBeforeHarvest = coinsBefore;
      results.coinsAfterHarvest = await evalJs(ws, 'window.__garden.coins');
      results.harvests = await evalJs(ws, 'window.__garden.harvests');
      // --- v2: fertiliser ---
      // Feed button ~x=1064: buy one bag (coins 48 -> 42), then replant plot 0.
      await click(ws, 1064, 740);
      results.fertiliserAfterBuy = await evalJs(ws, 'window.__garden.fertiliser');
      results.coinsAfterFeedBuy = await evalJs(ws, 'window.__garden.coins');
      results.toolAfterFeedBuy = await evalJs(ws, 'window.__garden.tool');
      await click(ws, 98, 740); // select radish again (1 seed left)
      await click(ws, 235, 151); // plant plot 0 again
      await key(ws, 'f', 'KeyF', 70); // select fertiliser
      await click(ws, 235, 151); // feed it: progress 0 -> 0.4
      results.progressAfterFeed = await evalJs(ws, 'window.__garden.plots[0].progress');
      results.fertiliserAfterFeed = await evalJs(ws, 'window.__garden.fertiliser');
      // --- v2: Perfect harvest (moisture >= 70) + combo ---
      // Reset the combo clock so the Perfect value is exact: 9 x2 Spring x1.5 = 27.
      await evalJs(ws, 'window.__garden.lastHarvestT = -99');
      await evalJs(ws, 'window.__garden.plots[0].progress = 1; window.__garden.plots[0].moisture = 80');
      await key(ws, 'h', 'KeyH', 72);
      await click(ws, 235, 151);
      results.coinsAfterPerfect = await evalJs(ws, 'window.__garden.coins');
      results.perfectCount = await evalJs(ws, 'window.__garden.perfect');
      results.comboAfterPerfect = await evalJs(ws, 'window.__garden.combo');
      // Two more ripe plots right away: combo 2 (+29) then combo 3 (+31).
      await evalJs(ws, `window.__garden.plots[1].crop = 'radish'; window.__garden.plots[1].progress = 1; window.__garden.plots[1].moisture = 80`);
      await click(ws, 397, 151);
      results.coinsAfterCombo2 = await evalJs(ws, 'window.__garden.coins');
      results.comboAfter2 = await evalJs(ws, 'window.__garden.combo');
      await evalJs(ws, `window.__garden.plots[2].crop = 'radish'; window.__garden.plots[2].progress = 1; window.__garden.plots[2].moisture = 80`);
      await click(ws, 559, 151);
      results.coinsAfterCombo3 = await evalJs(ws, 'window.__garden.coins');
      results.comboAfter3 = await evalJs(ws, 'window.__garden.combo');
      results.bestCombo = await evalJs(ws, 'window.__garden.bestCombo');
      // --- v2: dusk tint + sinking sun render without errors ---
      await evalJs(ws, 'window.__garden.dayTime = 70');
      await sleep(400);
      // End the day.
      await click(ws, 1193, 740);
      await sleep(400);
      results.dayAfterEnd = await evalJs(ws, 'window.__garden.day');
      results.modeAfterEnd = await evalJs(ws, 'window.__garden.mode');
      // --- v2: summary + restart (R) ---
      await evalJs(ws, 'window.__garden.day = 21; window.__garden.dayTime = 999');
      await sleep(400);
      results.modeSummary = await evalJs(ws, 'window.__garden.mode');
      results.ratingSummary = await evalJs(ws, 'window.__garden.rating');
      await key(ws, 'r', 'KeyR', 82);
      await sleep(300);
      results.modeAfterRestart = await evalJs(ws, 'window.__garden.mode');
      results.dayAfterRestart = await evalJs(ws, 'window.__garden.day');
      // Restart check on summary is covered by shots; verify no errors so far.
      ws.close();
    }
    results.errors = errors;
    console.log(JSON.stringify(results, null, 2));
  } finally {
    proc.kill();
  }
  if (errors.length > 0) process.exitCode = 1;
}

await main();
