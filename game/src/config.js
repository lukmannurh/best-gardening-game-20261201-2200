// Sunglow Garden — every tuning number and colour in one place.
// The playfield is a fixed 1280x800 logical area; the renderer scales it
// to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 800 };

/** Seconds of daylight in one day. */
export const DAY_SECONDS = 75;
/** Days in one season run: 7 Spring + 7 Summer + 7 Autumn. */
export const TOTAL_DAYS = 21;
/** Chance a new day is rainy (auto-waters everything). */
export const RAIN_CHANCE = 0.25;
/** Moisture drained per second on a sunny day. */
export const DRY_RATE = 2.2;
/** Moisture added by one watering. */
export const WATER_AMOUNT = 65;
/** Moisture a crop needs at night to grow a stage overnight. */
export const NIGHT_GROW_MOISTURE = 25;
/** Overnight growth for a watered crop, as a share of its full cycle. */
export const NIGHT_GROWTH = 0.34;
/** Seconds between weed sprouts (a weed blocks one empty plot). */
export const WEED_EVERY = 22;

export const START_COINS = 30;

/** Fertiliser: one bag feeds one growing crop for an instant boost. */
export const FERTILISER_PRICE = 6;
export const FERTILISER_BOOST = 0.4;
/** Moisture at harvest for a "Perfect" ★ crop (worth 1.5x). */
export const PERFECT_MOISTURE = 70;
export const PERFECT_MULTIPLIER = 1.5;
/** Seconds between two harvests to keep a combo going; +2 coins per step. */
export const COMBO_WINDOW = 3;
export const COMBO_BONUS = 2;
/** Dusk starts at this share of the day: sun sinks, light turns golden. */
export const DUSK_START = 0.66;

/** Layout: HUD on top, beds in the middle, toolbar at the bottom. */
export const LAYOUT = {
  hudH: 64,
  bedsX: 160,
  bedsY: 92,
  plotW: 150,
  plotH: 118,
  gapX: 12,
  gapY: 14,
  cols: 6,
  rows: 4,
  toolbarY: 692,
  toolbarH: 96,
};

/** The four crops. grow = seconds of watered time to full maturity. */
export const CROPS = {
  radish: {
    key: 'radish', name: 'Radish', price: 4, value: 9, grow: 12,
    seasons: ['Spring'], color: '#e2543e', leaf: '#3f9e4d',
    blurb: 'Fast and cheap — ready in a blink.',
  },
  tomato: {
    key: 'tomato', name: 'Tomato', price: 8, value: 20, grow: 24,
    seasons: ['Spring'], color: '#e84a3a', leaf: '#2f8f3a',
    blurb: 'A steady earner on the vine.',
  },
  sunflower: {
    key: 'sunflower', name: 'Sunflower', price: 10, value: 28, grow: 30,
    seasons: ['Summer'], color: '#f5c542', leaf: '#3d9448',
    blurb: 'Tall, bright, and loved by bees.',
  },
  pumpkin: {
    key: 'pumpkin', name: 'Pumpkin', price: 15, value: 45, grow: 40,
    seasons: ['Summer'], color: '#f08a1d', leaf: '#2e7d32',
    blurb: 'Slow, heavy, and worth the wait.',
  },
};

export const CROP_ORDER = ['radish', 'tomato', 'sunflower', 'pumpkin'];

export const SEASONS = [
  { name: 'Spring', days: [1, 7], color: '#7ec850', sky: ['#bfe8ff', '#e8f7d8'] },
  { name: 'Summer', days: [8, 14], color: '#f2a93b', sky: ['#aee3ff', '#fff3c4'] },
  { name: 'Autumn', days: [15, 21], color: '#d97b2f', sky: ['#cfe4f7', '#ffe8c9'] },
];

export function seasonForDay(day) {
  return SEASONS.find((s) => day >= s.days[0] && day <= s.days[1]) || SEASONS[0];
}

/** Value multiplier for a crop on a given day (season bonus). */
export function seasonBonus(crop, day) {
  const season = seasonForDay(day);
  if (season.name === 'Autumn') return 1.5;
  return crop.seasons.includes(season.name) ? 2 : 1;
}

export const PALETTE = {
  soil: '#6b4a2f',
  soilDark: '#54371f',
  soilWet: '#4a2f1a',
  bedWood: '#8a5a33',
  bedWoodDark: '#6e4525',
  grass: '#69b455',
  grassDark: '#4f9e42',
  hud: '#fff8e7',
  hudEdge: '#d9c49a',
  text: '#3a2a18',
  muted: '#8a6f4d',
  coin: '#f2c94c',
  panel: '#fffdf6',
  toolbar: '#f7ecd2',
  button: '#ffffff',
  buttonSel: '#ffe9a8',
  accent: '#e8821e',
  water: '#4aa8e0',
  ready: '#ffd94d',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'sunglow-garden.best';
