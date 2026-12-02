// Sunglow Garden — the game loop and the clicks. One job: wire input,
// garden, audio and render together, and stage ?shot= scenes.

import { FIELD, LAYOUT, TOTAL_DAYS } from './config.js';
import {
  applyTool, buyFertiliser, buySeed, createGarden, plotAt, restart, startDay, update,
} from './garden.js';
import { createInput, takeClick, takeKey } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { ensureAudio, isMuted, sfx, toggleMute } from './audio.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 7);

const canvas = document.getElementById('game');
canvas.width = FIELD.width;
canvas.height = FIELD.height;
const ctx = canvas.getContext('2d');
const input = createInput(canvas);

let g;
let staged = false;
if (shot) {
  g = stageShot(shot, seed);
  staged = true;
} else {
  g = createGarden(seed);
  try {
    const best = Number(localStorage.getItem('sunglow-garden.best') || 0);
    if (best > 0) g.best = best;
  } catch { /* no storage */ }
}
// Debug handle for the local playtest driver (not part of the game UI).
window.__garden = g;

function seedButtonAt(x, y) {
  const keys = ['radish', 'tomato', 'sunflower', 'pumpkin'];
  let bx = 24;
  for (const key of keys) {
    if (x >= bx && x < bx + 148 && y >= LAYOUT.toolbarY + 12 && y < LAYOUT.toolbarY + 84) {
      return key;
    }
    bx += 158;
  }
  return null;
}

function toolButtonAt(x, y) {
  const tools = ['water', 'harvest', 'shovel', 'fertiliser'];
  let bx = 24 + 4 * 158;
  for (const tool of tools) {
    if (x >= bx && x < bx + 108 && y >= LAYOUT.toolbarY + 12 && y < LAYOUT.toolbarY + 84) {
      return tool;
    }
    bx += 118;
  }
  return null;
}

function endDayButtonAt(x, y) {
  return x >= FIELD.width - 150 && x < FIELD.width - 24
    && y >= LAYOUT.toolbarY + 12 && y < LAYOUT.toolbarY + 84;
}

function handleClick(p) {
  ensureAudio();
  if (g.mode === 'title') {
    startDay(g);
    sfx.day();
    return;
  }
  if (g.mode === 'summary') return;

  // Toolbar first.
  if (p.y >= LAYOUT.toolbarY) {
    const seedKey = seedButtonAt(p.x, p.y);
    if (seedKey) {
      // Clicking a seed you already hold selects it; clicking again buys more.
      if (g.tool === seedKey && g.seeds[seedKey] > 0) {
        sfx.click();
        return;
      }
      if (g.seeds[seedKey] > 0 && g.tool !== seedKey) {
        g.tool = seedKey;
        sfx.click();
        return;
      }
      buySeed(g, seedKey);
      return;
    }
    const tool = toolButtonAt(p.x, p.y);
    if (tool) {
      if (tool === 'fertiliser') {
        // Same pattern as seeds: select what you own, buy when you are out.
        if (g.tool === 'fertiliser' && g.fertiliser > 0) { sfx.click(); return; }
        if (g.fertiliser > 0 && g.tool !== 'fertiliser') {
          g.tool = 'fertiliser';
          sfx.click();
          return;
        }
        buyFertiliser(g);
        return;
      }
      g.tool = tool;
      sfx.click();
      return;
    }
    if (endDayButtonAt(p.x, p.y)) {
      // End the day early: jump to the overnight step.
      g.dayTime = 999;
      sfx.day();
      return;
    }
    return;
  }

  // Garden beds.
  if (p.y > LAYOUT.hudH) {
    const i = plotAt(p.x, p.y);
    if (i >= 0) applyTool(g, i);
  }
}

function handleKeys() {
  const map = { 1: 'radish', 2: 'tomato', 3: 'sunflower', 4: 'pumpkin' };
  for (const [k, tool] of Object.entries(map)) {
    if (takeKey(input, k)) {
      if (g.mode === 'playing') {
        if (g.tool === tool && g.seeds[tool] > 0) { /* already selected */ }
        else if (g.seeds[tool] > 0) g.tool = tool;
        else buySeed(g, tool);
        sfx.click();
      }
    }
  }
  if (takeKey(input, 'w') && g.mode === 'playing') { g.tool = 'water'; sfx.click(); }
  if (takeKey(input, 'h') && g.mode === 'playing') { g.tool = 'harvest'; sfx.click(); }
  if (takeKey(input, 'x') && g.mode === 'playing') { g.tool = 'shovel'; sfx.click(); }
  if (takeKey(input, 'f') && g.mode === 'playing') {
    if (g.tool === 'fertiliser' && g.fertiliser > 0) { /* already selected */ }
    else if (g.fertiliser > 0) g.tool = 'fertiliser';
    else buyFertiliser(g);
    sfx.click();
  }
  if (takeKey(input, 'm')) toggleMute();
  if (takeKey(input, ' ') && g.mode === 'playing') { g.dayTime = 999; sfx.day(); }
  if (takeKey(input, 'enter') && g.mode === 'title') { startDay(g); sfx.day(); }
  if (takeKey(input, 'r') && g.mode === 'summary') restart(g);
  if (takeKey(input, 'r') && g.mode === 'playing' && g.day > TOTAL_DAYS) restart(g);
}

let last = performance.now();
let frames = 0;
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  frames += 1;

  const click = takeClick(input);
  if (click) handleClick(click);
  handleKeys();

  if (!staged) {
    update(g, dt);
  } else if (frames === 2) {
    // Staged scenes render one settled frame, then stop the clock.
    update(g, 0.016);
  }
  render(ctx, g, input);

  if (staged && frames === 3) {
    document.title = 'shot-ready';
    return; // freeze the staged frame for the screenshot
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
