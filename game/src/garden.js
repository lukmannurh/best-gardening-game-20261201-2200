// Sunglow Garden — the garden itself: state, growth, days, weather, money.
// One job: the simulation. Drawing lives in render.js.

import {
  COMBO_BONUS, COMBO_WINDOW, CROPS, CROP_ORDER, DAY_SECONDS, DRY_RATE,
  FERTILISER_BOOST, FERTILISER_PRICE, LAYOUT, NIGHT_GROW_MOISTURE,
  NIGHT_GROWTH, PERFECT_MOISTURE, PERFECT_MULTIPLIER, RAIN_CHANCE,
  START_COINS, TOTAL_DAYS, WATER_AMOUNT, WEED_EVERY,
  seasonBonus, seasonForDay,
} from './config.js';
import { mulberry32, range } from './random.js';
import { sfx } from './audio.js';

export const TOOLS = ['radish', 'tomato', 'sunflower', 'pumpkin', 'water', 'harvest', 'shovel'];

export function createGarden(seed = 7) {
  const rng = mulberry32(seed);
  const plots = [];
  for (let i = 0; i < LAYOUT.rows * LAYOUT.cols; i++) {
    plots.push({ crop: null, progress: 0, moisture: 55, weed: false });
  }
  // The whole season's weather is rolled up front, so the HUD can show a
  // genuine 7-day forecast instead of guessing.
  const forecast = [];
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    forecast[d] = rng() < RAIN_CHANCE ? 'rain' : 'sunny';
  }
  return {
    rng,
    mode: 'title', // title | playing | summary
    day: 1,
    dayTime: 0,
    weather: 'sunny',
    forecast,
    coins: START_COINS,
    earned: 0,
    harvests: 0,
    planted: 0,
    fertiliser: 0,
    perfect: 0,
    combo: 0,
    bestCombo: 0,
    lastHarvestT: -99,
    seeds: { radish: 2, tomato: 1, sunflower: 0, pumpkin: 0 },
    plots,
    tool: 'radish',
    weedTimer: WEED_EVERY,
    particles: [],
    floats: [],
    clouds: [
      { x: 120, y: 84, s: 1.0, v: 6 },
      { x: 620, y: 60, s: 0.7, v: 9 },
      { x: 1020, y: 100, s: 0.85, v: 7 },
    ],
    bees: [
      { x: 300, y: 300, t: 0, s: 1 },
      { x: 900, y: 420, t: 2.4, s: 1.3 },
    ],
    // Two butterflies: they wander the garden and land on ripe sunflowers.
    // flower = plot index they sit on, or -1 while flying.
    butterflies: [
      { x: 420, y: 300, t: 0, s: 1, flower: -1, retarget: 4 },
      { x: 950, y: 380, t: 2.5, s: 0.85, flower: -1, retarget: 7 },
    ],
    // The garden cat, napping on the grass strip left of the beds.
    cat: { x: 74, y: 662 },
    message: '',
    messageT: 0,
    best: 0,
    rating: '',
    time: 0,
  };
}

export function seasonOf(g) {
  return seasonForDay(g.day);
}

export function plotRect(i) {
  const col = i % LAYOUT.cols;
  const row = Math.floor(i / LAYOUT.cols);
  return {
    x: LAYOUT.bedsX + col * (LAYOUT.plotW + LAYOUT.gapX),
    y: LAYOUT.bedsY + row * (LAYOUT.plotH + LAYOUT.gapY),
    w: LAYOUT.plotW,
    h: LAYOUT.plotH,
  };
}

export function plotAt(x, y) {
  for (let i = 0; i < LAYOUT.rows * LAYOUT.cols; i++) {
    const r = plotRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
  }
  return -1;
}

export function stageOf(plot) {
  if (!plot.crop) return -1;
  if (plot.progress >= 1) return 3;
  if (plot.progress >= 0.66) return 2;
  if (plot.progress >= 0.33) return 1;
  return 0;
}

export function isMature(plot) {
  return plot.crop !== null && plot.progress >= 1;
}

export function cropValue(g, key) {
  return Math.round(CROPS[key].value * seasonBonus(CROPS[key], g.day));
}

function toast(g, text) {
  g.message = text;
  g.messageT = 2.4;
}

function burst(g, x, y, color, n, speed = 90) {
  for (let i = 0; i < n; i++) {
    const a = g.rng() * Math.PI * 2;
    const v = range(g.rng, speed * 0.3, speed);
    g.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40,
      life: 0, max: range(g.rng, 0.4, 0.8), color, size: range(g.rng, 3, 7),
    });
  }
}

function floatText(g, x, y, text, color) {
  g.floats.push({ x, y, text, color, life: 0, max: 1.1 });
}

export function buySeed(g, key) {
  const crop = CROPS[key];
  if (g.coins < crop.price) {
    toast(g, `Need ${crop.price} coins for a ${crop.name} seed.`);
    sfx.error();
    return false;
  }
  g.coins -= crop.price;
  g.seeds[key] += 1;
  g.tool = key;
  sfx.buy();
  return true;
}

export function buyFertiliser(g) {
  if (g.coins < FERTILISER_PRICE) {
    toast(g, `Need ${FERTILISER_PRICE} coins for a bag of fertiliser.`);
    sfx.error();
    return false;
  }
  g.coins -= FERTILISER_PRICE;
  g.fertiliser += 1;
  g.tool = 'fertiliser';
  sfx.buy();
  return true;
}

/** Feed one growing crop: an instant growth boost, one bag per crop. */
export function fertilise(g, i) {
  const plot = g.plots[i];
  if (!plot.crop) { toast(g, 'Nothing growing here to feed.'); sfx.error(); return false; }
  if (plot.progress >= 1) { toast(g, 'Already ripe — feed a growing crop.'); sfx.error(); return false; }
  if (g.fertiliser <= 0) {
    toast(g, 'No fertiliser — buy a bag below.');
    sfx.error();
    return false;
  }
  g.fertiliser -= 1;
  plot.progress = Math.min(1, plot.progress + FERTILISER_BOOST);
  const r = plotRect(i);
  burst(g, r.x + r.w / 2, r.y + r.h / 2, '#ffd94d', 12, 90);
  floatText(g, r.x + r.w / 2, r.y + 10, 'Fed! +40%', '#2f8f3a');
  sfx.plant();
  return true;
}

export function plant(g, i) {
  const plot = g.plots[i];
  const key = g.tool;
  if (!CROPS[key]) return false;
  if (plot.crop) { toast(g, 'Something already grows here.'); sfx.error(); return false; }
  if (plot.weed) { toast(g, 'Clear the weed first (shovel).'); sfx.error(); return false; }
  if (g.seeds[key] <= 0) {
    toast(g, `No ${CROPS[key].name} seeds — buy one below.`);
    sfx.error();
    return false;
  }
  g.seeds[key] -= 1;
  plot.crop = key;
  plot.progress = 0;
  g.planted += 1;
  const r = plotRect(i);
  burst(g, r.x + r.w / 2, r.y + r.h / 2, '#7ec850', 8, 60);
  sfx.plant();
  return true;
}

export function water(g, i) {
  const plot = g.plots[i];
  if (!plot.crop && !plot.weed) {
    // Watering bare soil still helps: it soaks the bed for the next seed.
    plot.moisture = Math.min(100, plot.moisture + WATER_AMOUNT);
  } else {
    plot.moisture = Math.min(100, plot.moisture + WATER_AMOUNT);
  }
  const r = plotRect(i);
  for (let k = 0; k < 10; k++) {
    g.particles.push({
      x: r.x + 20 + g.rng() * (r.w - 40), y: r.y + 8,
      vx: range(g.rng, -12, 12), vy: range(g.rng, 60, 140),
      life: 0, max: 0.45, color: '#5fb8ec', size: range(g.rng, 2, 4),
    });
  }
  sfx.water();
  return true;
}

export function harvest(g, i) {
  const plot = g.plots[i];
  if (!isMature(plot)) return false;
  const key = plot.crop;
  let value = cropValue(g, key);
  // A crop harvested while its bed is still well watered is Perfect: ★ 1.5x.
  const isPerfect = plot.moisture >= PERFECT_MOISTURE;
  if (isPerfect) {
    value = Math.round(value * PERFECT_MULTIPLIER);
    g.perfect += 1;
  }
  // Quick successive picks build a combo: +2 coins per step.
  if (g.time - g.lastHarvestT <= COMBO_WINDOW) g.combo += 1;
  else g.combo = 1;
  g.lastHarvestT = g.time;
  g.bestCombo = Math.max(g.bestCombo, g.combo);
  if (g.combo > 1) value += (g.combo - 1) * COMBO_BONUS;
  g.coins += value;
  g.earned += value;
  g.harvests += 1;
  const r = plotRect(i);
  burst(g, r.x + r.w / 2, r.y + r.h / 2, '#ffd94d', 14, 110);
  if (isPerfect && g.combo > 1) floatText(g, r.x + r.w / 2, r.y + 10, `★ Perfect +${value} · combo ×${g.combo}`, '#b8860b');
  else if (isPerfect) floatText(g, r.x + r.w / 2, r.y + 10, `★ Perfect +${value}`, '#b8860b');
  else if (g.combo > 1) floatText(g, r.x + r.w / 2, r.y + 10, `+${value} · combo ×${g.combo}`, '#b8860b');
  else floatText(g, r.x + r.w / 2, r.y + 10, `+${value}`, '#b8860b');
  plot.crop = null;
  plot.progress = 0;
  plot.moisture = Math.max(plot.moisture, 35);
  sfx.harvest();
  sfx.coin();
  return true;
}

export function clearWeed(g, i) {
  const plot = g.plots[i];
  if (!plot.weed) return false;
  plot.weed = false;
  const r = plotRect(i);
  burst(g, r.x + r.w / 2, r.y + r.h / 2, '#4f9e42', 8, 70);
  sfx.weed();
  return true;
}

/** Apply the tool to a plot. Returns true when something happened. */
export function applyTool(g, i) {
  const tool = g.tool;
  if (tool === 'water') return water(g, i);
  if (tool === 'fertiliser') return fertilise(g, i);
  if (tool === 'harvest') {
    if (!isMature(g.plots[i])) {
      toast(g, 'Not ripe yet — water it and wait.');
      sfx.error();
      return false;
    }
    return harvest(g, i);
  }
  if (tool === 'shovel') {
    if (g.plots[i].weed) return clearWeed(g, i);
    if (g.plots[i].crop) {
      toast(g, 'A growing crop stays. Weeds only.');
      sfx.error();
      return false;
    }
    toast(g, 'Nothing to clear here.');
    return false;
  }
  return plant(g, i);
}

function rollWeather(g) {
  // Weather comes from the forecast rolled at garden creation.
  g.weather = g.forecast[g.day] || 'sunny';
  if (g.weather === 'rain') {
    for (const p of g.plots) p.moisture = 100;
    sfx.rain();
  }
}

function endDay(g) {
  // Overnight: watered crops grow a stage, moisture carries, partly spent.
  for (const p of g.plots) {
    if (p.crop && p.moisture >= NIGHT_GROW_MOISTURE) {
      p.progress = Math.min(1, p.progress + NIGHT_GROWTH);
    }
    p.moisture = Math.max(0, p.moisture - 20);
  }
  g.combo = 0;
  g.day += 1;
  g.dayTime = 0;
  if (g.day > TOTAL_DAYS) {
    g.mode = 'summary';
    g.rating = g.earned >= 500 ? 'Legend of Sunglow'
      : g.earned >= 300 ? 'Master Gardener'
      : g.earned >= 150 ? 'Green Thumb'
      : 'Sprout';
    if (g.earned > g.best) g.best = g.earned;
    try { localStorage.setItem('sunglow-garden.best', String(g.best)); } catch { /* no storage */ }
    sfx.win();
    return;
  }
  rollWeather(g);
  g.weedTimer = WEED_EVERY;
  sfx.day();
  toast(g, g.weather === 'rain' ? `Day ${g.day} — rain! The beds water themselves.` : `Day ${g.day} — ${seasonOf(g).name}.`);
}

export function startDay(g) {
  g.mode = 'playing';
  g.day = 1;
  g.dayTime = 0;
  rollWeather(g);
  toast(g, `Day 1 — ${seasonOf(g).name}. Plant something!`);
}

export function restart(g) {
  const fresh = createGarden(7);
  fresh.best = g.best;
  Object.keys(fresh).forEach((k) => { g[k] = fresh[k]; });
  startDay(g);
}

export function update(g, dt) {
  g.time += dt;
  if (g.messageT > 0) g.messageT -= dt;

  // Ambient drift.
  for (const c of g.clouds) {
    c.x += c.v * dt;
    if (c.x > 1360) c.x = -160;
  }
  for (const b of g.bees) {
    b.t += dt;
    b.x += Math.sin(b.t * 0.9) * 22 * dt;
    b.y += Math.cos(b.t * 1.3) * 14 * dt;
  }

  // Butterflies: wander, then fly to a ripe sunflower and rest on it.
  for (const bf of g.butterflies) {
    bf.t += dt;
    bf.retarget -= dt;
    if (bf.flower >= 0) {
      const p = g.plots[bf.flower];
      if (!p || p.crop !== 'sunflower' || p.progress < 1) {
        bf.flower = -1; // flower picked or gone — take off again
        bf.retarget = 1.5;
      }
    }
    if (bf.flower < 0 && bf.retarget <= 0) {
      bf.retarget = 6 + g.rng() * 4;
      // Prefer a ripe sunflower; otherwise a random spot over the beds.
      const ripe = g.plots
        .map((p, i) => (p.crop === 'sunflower' && p.progress >= 1 ? i : -1))
        .filter((i) => i >= 0);
      if (ripe.length > 0 && g.rng() < 0.7) {
        bf.flower = ripe[Math.floor(g.rng() * ripe.length)];
        bf.tx = undefined;
        bf.ty = undefined;
      } else {
        bf.tx = 200 + g.rng() * 880;
        bf.ty = 180 + g.rng() * 380;
      }
    }
    // Target: the flower head while it has one, else its wander point.
    let tx = bf.tx;
    let ty = bf.ty;
    if (bf.flower >= 0) {
      const r = plotRect(bf.flower);
      tx = r.x + r.w / 2 + 2;
      ty = r.y + r.h - 76;
    }
    if (tx === undefined) { tx = bf.x; ty = bf.y; }
    const dx = tx - bf.x;
    const dy = ty - bf.y;
    const d = Math.hypot(dx, dy);
    if (d > 6) {
      const v = Math.min(52, d * 1.5);
      bf.x += (dx / d) * v * dt;
      bf.y += (dy / d) * v * dt;
    } else if (bf.flower < 0) {
      // Hover in place with a lazy bob while it decides.
      bf.x += Math.sin(bf.t * 1.7) * 10 * dt;
      bf.y += Math.cos(bf.t * 2.3) * 8 * dt;
      if (bf.tx !== undefined && g.rng() < dt * 0.25) bf.retarget = 0.1;
    }
    // else: landed — it sits still on the flower (wings keep fluttering).
  }

  // A combo fades if no harvest follows within the window.
  if (g.combo > 0 && g.time - g.lastHarvestT > COMBO_WINDOW) g.combo = 0;

  // Particles and floating texts always animate.
  for (const p of g.particles) {
    p.life += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 160 * dt;
  }
  g.particles = g.particles.filter((p) => p.life < p.max);
  for (const f of g.floats) {
    f.life += dt;
    f.y -= 34 * dt;
  }
  g.floats = g.floats.filter((f) => f.life < f.max);

  if (g.mode !== 'playing') return;

  g.dayTime += dt;
  const growthRate = g.weather === 'rain' ? 1.5 : 1;
  for (const p of g.plots) {
    if (p.crop && p.progress < 1 && p.moisture > 0) {
      p.progress = Math.min(1, p.progress + (dt / CROPS[p.crop].grow) * growthRate);
    }
    if (g.weather === 'sunny' && p.moisture > 0) {
      p.moisture = Math.max(0, p.moisture - DRY_RATE * dt);
    }
  }

  // Weeds sprout on empty plots.
  g.weedTimer -= dt;
  if (g.weedTimer <= 0) {
    g.weedTimer = WEED_EVERY;
    const empty = g.plots.map((p, i) => (p.crop === null && !p.weed ? i : -1)).filter((i) => i >= 0);
    if (empty.length > 0) {
      const i = empty[Math.floor(g.rng() * empty.length)];
      g.plots[i].weed = true;
      toast(g, 'A weed sprouted! Clear it with the shovel.');
    }
  }

  if (g.dayTime >= DAY_SECONDS) endDay(g);
}

export { CROP_ORDER };
