// Sunglow Garden — deterministic staged scenes for the screenshots. One job:
// put the garden in a fixed, photogenic state for each ?shot= name.

import { CROPS } from './config.js';
import { createGarden, startDay } from './garden.js';
import { mulberry32 } from './random.js';

/**
 * Build a garden staged for a screenshot.
 * shot: title | start | play | cover | end
 * Returns the garden; render() then draws one frame of it.
 */
export function stageShot(shot, seed = 7) {
  const rng = mulberry32(seed);
  const g = createGarden(seed);
  g.mode = 'playing';
  g.time = 1.2;

  if (shot === 'title') {
    g.mode = 'title';
    g.time = 0.52; // pulse at full brightness for the start button
    return g;
  }

  if (shot === 'start') {
    // Day 1, fresh beds: a few seeds just planted, can in hand.
    startDay(g);
    g.day = 1;
    g.weather = 'sunny';
    g.coins = 22;
    g.seeds = { radish: 3, tomato: 2, sunflower: 1, pumpkin: 0 };
    const plant = (i, key, progress, moisture) => {
      g.plots[i].crop = key;
      g.plots[i].progress = progress;
      g.plots[i].moisture = moisture;
    };
    plant(0, 'radish', 0.05, 80);
    plant(1, 'radish', 0.1, 80);
    plant(6, 'tomato', 0.02, 75);
    plant(7, 'tomato', 0.08, 75);
    plant(13, 'sunflower', 0.04, 70);
    g.tool = 'water';
    return g;
  }

  if (shot === 'play') {
    // Day 4, Spring: mixed stages, some thirsty, one weed, rain coming.
    startDay(g);
    g.day = 4;
    g.weather = 'sunny';
    g.dayTime = 38;
    g.coins = 41;
    g.earned = 63;
    g.harvests = 4;
    g.seeds = { radish: 2, tomato: 3, sunflower: 1, pumpkin: 1 };
    const plant = (i, key, progress, moisture) => {
      g.plots[i].crop = key;
      g.plots[i].progress = progress;
      g.plots[i].moisture = moisture;
    };
    plant(0, 'radish', 0.9, 45);
    plant(1, 'radish', 1, 40);
    plant(2, 'tomato', 0.55, 60);
    plant(3, 'tomato', 0.3, 20);
    plant(6, 'tomato', 0.8, 50);
    plant(7, 'sunflower', 0.45, 65);
    plant(8, 'sunflower', 0.7, 55);
    plant(12, 'pumpkin', 0.35, 70);
    plant(13, 'pumpkin', 0.2, 15);
    plant(14, 'radish', 0.6, 48);
    g.plots[19].weed = true;
    // A butterfly rests on the ripe sunflower at plot 7; one drifts nearby.
    g.butterflies[0] = { x: 399, y: 248, t: 1.1, s: 1, flower: 7, retarget: 6 };
    g.butterflies[1] = { x: 700, y: 300, t: 2.2, s: 0.85, flower: -1, retarget: 6 };
    g.fertiliser = 1;
    g.tool = 'harvest';
    g.message = '';
    g.messageT = 0;
    return g;
  }

  if (shot === 'cover') {
    // Day 9, Summer: lush beds, several ripe crops, full inventory.
    startDay(g);
    g.day = 9;
    g.weather = 'sunny';
    g.dayTime = 30;
    g.coins = 87;
    g.earned = 214;
    g.harvests = 11;
    g.seeds = { radish: 4, tomato: 3, sunflower: 2, pumpkin: 2 };
    const plant = (i, key, progress, moisture) => {
      g.plots[i].crop = key;
      g.plots[i].progress = progress;
      g.plots[i].moisture = moisture;
    };
    plant(0, 'radish', 1, 55);
    plant(1, 'tomato', 1, 50);
    plant(2, 'sunflower', 1, 60);
    plant(3, 'pumpkin', 0.85, 70);
    plant(4, 'tomato', 0.7, 45);
    plant(5, 'radish', 0.5, 40);
    plant(6, 'pumpkin', 1, 65);
    plant(7, 'sunflower', 0.9, 58);
    plant(8, 'tomato', 0.4, 75);
    plant(9, 'radish', 0.25, 80);
    plant(12, 'sunflower', 1, 62);
    plant(13, 'pumpkin', 0.6, 68);
    plant(14, 'tomato', 1, 52);
    plant(18, 'radish', 0.75, 48);
    plant(19, 'sunflower', 0.55, 72);
    plant(20, 'pumpkin', 0.3, 78);
    // A butterfly rests on the ripe sunflower at plot 2; one drifts by plot 12.
    g.butterflies[0] = { x: 561, y: 116, t: 0.6, s: 1, flower: 2, retarget: 6 };
    g.butterflies[1] = { x: 300, y: 400, t: 2.8, s: 0.85, flower: -1, retarget: 6 };
    g.fertiliser = 2;
    g.tool = 'water';
    g.message = '';
    g.messageT = 0;
    return g;
  }

  if (shot === 'end') {
    // Day 21 summary screen.
    startDay(g);
    g.day = 21;
    g.weather = 'sunny';
    g.mode = 'summary';
    g.earned = 486;
    g.harvests = 34;
    g.perfect = 12;
    g.bestCombo = 5;
    g.planted = 41;
    g.coins = 96;
    g.rating = 'Master Gardener';
    g.best = 486;
    g.time = 0.52; // pulse at full brightness for the restart button
    g.message = '';
    g.messageT = 0;
    return g;
  }

  return g;
}

export { CROPS };
