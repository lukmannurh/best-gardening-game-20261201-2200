// Sunglow Garden — every pixel the player (and the judge) sees. One job:
// draw the garden, the HUD, the toolbar, and the screens.

import {
  CROPS, CROP_ORDER, DAY_SECONDS, DUSK_START, FIELD, FONT, LAYOUT, PALETTE,
  TOTAL_DAYS, seasonBonus, seasonForDay,
} from './config.js';
import {
  cropValue, isMature, plotRect, seasonOf, stageOf,
} from './garden.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.32, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCloud(ctx, x, y, s) {
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  circle(ctx, x, y, 22 * s);
  circle(ctx, x + 24 * s, y + 4 * s, 18 * s);
  circle(ctx, x - 24 * s, y + 6 * s, 16 * s);
  ctx.fillRect(x - 34 * s, y - 2 * s, 72 * s, 16 * s);
}

function drawSun(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(t * 0.05);
  ctx.strokeStyle = 'rgba(255, 214, 90, 0.85)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 34, Math.sin(a) * 34);
    ctx.lineTo(Math.cos(a) * 46, Math.sin(a) * 46);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#ffd65a';
  circle(ctx, x, y, 30);
  ctx.fillStyle = '#ffedb0';
  circle(ctx, x, y, 22);
}

/** Draw one crop at (cx, baseY) with the given stage 0..3. */
function drawCrop(ctx, crop, stage, cx, baseY, t, thirsty) {
  const wilt = thirsty ? 0.55 : 1;
  ctx.save();
  ctx.translate(cx, baseY);
  if (thirsty) ctx.globalAlpha = 0.75;

  if (stage === 0) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -10); ctx.stroke();
    leaf(ctx, 0, -10, 12, -0.7, crop.leaf);
    leaf(ctx, 0, -10, 12, 0.7, crop.leaf);
  } else if (stage === 1) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -18); ctx.stroke();
    leaf(ctx, 0, -8, 16, -0.9, crop.leaf);
    leaf(ctx, 0, -12, 16, -0.3, crop.leaf);
    leaf(ctx, 0, -12, 16, 0.5, crop.leaf);
    leaf(ctx, 0, -16, 14, 1.0, crop.leaf);
  } else if (stage === 2) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -26); ctx.stroke();
    for (const a of [-1.1, -0.5, 0.2, 0.9, 1.3]) {
      leaf(ctx, 0, -14 - Math.abs(a) * 4, 20 * wilt, a, crop.leaf);
    }
    // Buds.
    ctx.fillStyle = crop.color;
    circle(ctx, -12, -30, 4);
    circle(ctx, 10, -34, 4);
    circle(ctx, 0, -40, 4.5);
  } else {
    // Mature: full plant + fruit, distinct per crop.
    if (crop.key === 'radish') {
      ctx.fillStyle = '#c9402f';
      ctx.beginPath(); ctx.ellipse(0, -6, 15, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = crop.color;
      ctx.beginPath(); ctx.ellipse(0, -8, 13, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.ellipse(-5, -12, 4, 6, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = crop.leaf; ctx.lineWidth = 3.5;
      for (const a of [-0.9, -0.3, 0.3, 0.9]) {
        ctx.beginPath(); ctx.moveTo(0, -16); ctx.quadraticCurveTo(a * 14, -30, a * 18, -38); ctx.stroke();
      }
    } else if (crop.key === 'tomato') {
      ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-6, -30); ctx.moveTo(0, 0); ctx.lineTo(8, -32); ctx.stroke();
      leaf(ctx, -4, -18, 20, -1.0, crop.leaf);
      leaf(ctx, 4, -22, 20, 0.8, crop.leaf);
      leaf(ctx, 0, -30, 18, 0.1, crop.leaf);
      ctx.fillStyle = crop.color;
      circle(ctx, -12, -26, 8);
      circle(ctx, 10, -30, 8);
      circle(ctx, 0, -40, 8.5);
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      circle(ctx, -14, -29, 2.5);
      circle(ctx, 8, -33, 2.5);
      circle(ctx, -2, -43, 2.5);
    } else if (crop.key === 'sunflower') {
      ctx.strokeStyle = crop.leaf; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(2, -52); ctx.stroke();
      leaf(ctx, 0, -22, 22, -0.9, crop.leaf);
      leaf(ctx, 2, -30, 22, 0.7, crop.leaf);
      const sway = Math.sin(t * 1.4) * 0.06;
      ctx.save();
      ctx.translate(2, -58);
      ctx.rotate(sway);
      ctx.fillStyle = crop.color;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 15, Math.sin(a) * 15, 8, 4.5, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#7a4a21';
      circle(ctx, 0, 0, 11);
      ctx.fillStyle = '#5d3717';
      circle(ctx, -3, -3, 2); circle(ctx, 4, 2, 2); circle(ctx, 0, 5, 2);
      ctx.restore();
    } else { // pumpkin
      ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-26, -12, -40, -4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(26, -14, 42, -6); ctx.stroke();
      leaf(ctx, -22, -10, 20, -0.7, crop.leaf);
      leaf(ctx, 22, -12, 20, 0.7, crop.leaf);
      ctx.fillStyle = crop.color;
      ctx.beginPath(); ctx.ellipse(0, -8, 22, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d96f0e'; ctx.lineWidth = 2;
      for (const dx of [-10, 0, 10]) {
        ctx.beginPath(); ctx.ellipse(dx, -8, 4, 15, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.beginPath(); ctx.ellipse(-8, -14, 6, 4, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = crop.leaf; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, -22); ctx.quadraticCurveTo(4, -30, 10, -30); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawButterfly(ctx, bf) {
  const landed = bf.flower >= 0;
  const flap = landed ? Math.sin(bf.t * 3) * 0.25 : Math.sin(bf.t * 18) * 0.9;
  const s = bf.s;
  ctx.save();
  ctx.translate(bf.x, bf.y);
  ctx.scale(s, s);
  // Wings: orange upper, pale lower, fluttering around the body.
  ctx.fillStyle = '#f08a1d';
  ctx.save(); ctx.rotate(-0.5 - flap * 0.5);
  ctx.beginPath(); ctx.ellipse(-5, -4, 7, 5, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.rotate(0.5 + flap * 0.5);
  ctx.beginPath(); ctx.ellipse(5, -4, 7, 5, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#fff3c4';
  ctx.save(); ctx.rotate(-0.4 - flap * 0.4);
  ctx.beginPath(); ctx.ellipse(-4, 3, 5, 3.5, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.rotate(0.4 + flap * 0.4);
  ctx.beginPath(); ctx.ellipse(4, 3, 5, 3.5, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Body + antennae.
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, 6); ctx.stroke();
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(0, -6); ctx.quadraticCurveTo(-3, -10, -5, -11); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -6); ctx.quadraticCurveTo(3, -10, 5, -11); ctx.stroke();
  ctx.restore();
}

function drawCat(ctx, cat, t) {
  const { x, y } = cat;
  const breathe = Math.sin(t * 1.2) * 1.5;
  const tailSway = Math.sin(t * 0.9) * 4;
  ctx.save();
  ctx.translate(x, y);
  // Tail, curled around the body, tip flicking.
  ctx.strokeStyle = '#d97b2f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(26, 2);
  ctx.quadraticCurveTo(40, 6, 34 + tailSway, -6);
  ctx.stroke();
  ctx.fillStyle = '#e8821e';
  circle(ctx, 34 + tailSway, -6, 3.5);
  // Body: a curled loaf, tabby stripes.
  ctx.fillStyle = '#e8821e';
  ctx.beginPath(); ctx.ellipse(0, 0, 30, 17 + breathe, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c96a2e';
  ctx.lineWidth = 2.5;
  for (const dx of [-16, -6, 4, 14]) {
    ctx.beginPath(); ctx.moveTo(dx, -12); ctx.lineTo(dx + 2, 8); ctx.stroke();
  }
  // Head tucked against the body, ears up, eyes closed.
  ctx.fillStyle = '#e8821e';
  circle(ctx, -24, -8, 12);
  ctx.beginPath(); ctx.moveTo(-34, -16); ctx.lineTo(-30, -26); ctx.lineTo(-25, -17); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-20, -18); ctx.lineTo(-16, -27); ctx.lineTo(-12, -17); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2a93b';
  ctx.beginPath(); ctx.moveTo(-32, -17); ctx.lineTo(-30, -23); ctx.lineTo(-27, -18); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-19, -18); ctx.lineTo(-17, -24); ctx.lineTo(-14, -18); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(-27, -8, 2.5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  ctx.beginPath(); ctx.arc(-19, -8, 2.5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  // Sleepy "z" drifting up.
  const zp = (t * 0.35) % 1;
  ctx.save();
  ctx.globalAlpha = 0.9 * (1 - zp);
  ctx.fillStyle = '#3a2a18';
  ctx.font = `bold ${Math.round(11 + zp * 5)}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('z', -24 + zp * 8, -26 - zp * 18);
  ctx.restore();
  ctx.restore();
}

function drawWeed(ctx, cx, baseY) {
  ctx.strokeStyle = '#2c6b2f';
  ctx.lineWidth = 3;
  for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.quadraticCurveTo(cx + a * 12, baseY - 18, cx + a * 20, baseY - 30 - Math.abs(a) * 4);
    ctx.stroke();
  }
  ctx.fillStyle = '#c94f43';
  circle(ctx, cx - 8, baseY - 26, 3);
  circle(ctx, cx + 9, baseY - 30, 3);
}

function drawSparkle(ctx, x, y, r, t) {
  const p = (Math.sin(t * 3 + x) + 1) / 2;
  ctx.save();
  ctx.globalAlpha = 0.35 + p * 0.65;
  ctx.fillStyle = '#ffe27a';
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
  ctx.restore();
}

function drawWaterCan(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Body.
  ctx.fillStyle = '#4aa8e0';
  rr(ctx, -14, -12, 26, 24, 6);
  ctx.fill();
  ctx.fillStyle = '#3a8cc4';
  rr(ctx, -14, 4, 26, 8, 4);
  ctx.fill();
  // Spout.
  ctx.strokeStyle = '#4aa8e0';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(12, -4); ctx.lineTo(26, -14); ctx.stroke();
  ctx.fillStyle = '#7cc4ec';
  circle(ctx, 28, -16, 5);
  // Handle.
  ctx.strokeStyle = '#2f7fb5';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-14, -8); ctx.quadraticCurveTo(-26, -8, -24, 4); ctx.stroke();
  // Highlight.
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  rr(ctx, -10, -9, 8, 4, 2);
  ctx.fill();
  ctx.restore();
}

function drawShovel(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-8, -18); ctx.lineTo(8, 10); ctx.stroke();
  ctx.fillStyle = '#9aa3ab';
  ctx.beginPath();
  ctx.moveTo(8, 10); ctx.lineTo(20, 4); ctx.lineTo(24, 18); ctx.lineTo(12, 24);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawHand(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#f2c48d';
  rr(ctx, -10, -8, 20, 18, 7);
  ctx.fill();
  ctx.fillStyle = '#f2c48d';
  for (let i = 0; i < 4; i++) {
    rr(ctx, -10 + i * 5.5, -16, 4.5, 12, 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCoin(ctx, x, y, r) {
  ctx.fillStyle = PALETTE.coin;
  circle(ctx, x, y, r);
  ctx.fillStyle = '#d9a521';
  ctx.beginPath(); ctx.arc(x, y, r * 0.7, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#b8860b';
  ctx.font = `bold ${Math.round(r * 1.1)}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('¢', x, y + 1);
}

function drawFeedBag(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Burlap sack.
  ctx.fillStyle = '#b98a4e';
  ctx.beginPath();
  ctx.moveTo(-12, -6);
  ctx.quadraticCurveTo(-14, 12, -8, 14);
  ctx.lineTo(8, 14);
  ctx.quadraticCurveTo(14, 12, 12, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a1763f';
  ctx.fillRect(-12, -2, 24, 4);
  // Tied top.
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-10, -6); ctx.lineTo(10, -6); ctx.stroke();
  // Sprout poking out.
  ctx.strokeStyle = '#3f9e4d';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, -14); ctx.stroke();
  leaf(ctx, 0, -14, 10, -0.7, '#3f9e4d');
  leaf(ctx, 0, -14, 10, 0.7, '#3f9e4d');
  ctx.restore();
}

export function render(ctx, g, input) {
  const W = FIELD.width;
  const H = FIELD.height;
  const season = seasonOf(g);
  const t = g.time;

  // --- Sky ---
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, season.sky[0]);
  sky.addColorStop(0.55, season.sky[1]);
  sky.addColorStop(0.55, '#cfe8a8');
  sky.addColorStop(1, '#8fbf6a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Hills.
  ctx.fillStyle = '#7cc36a';
  ctx.beginPath();
  ctx.moveTo(0, 430);
  ctx.quadraticCurveTo(320, 360, 640, 420);
  ctx.quadraticCurveTo(960, 470, 1280, 400);
  ctx.lineTo(1280, 800);
  ctx.lineTo(0, 800);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8fd07e';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(400, 420, 800, 470);
  ctx.quadraticCurveTo(1100, 505, 1280, 465);
  ctx.lineTo(1280, 800);
  ctx.lineTo(0, 800);
  ctx.closePath();
  ctx.fill();

  // Sun + clouds. Near dusk the sun sinks down the right edge (clear of
  // the beds, so it stays visible) and the light turns golden.
  const dayFrac = g.dayTime / DAY_SECONDS;
  const sink = Math.max(0, (dayFrac - DUSK_START) / (1 - DUSK_START));
  if (g.weather === 'sunny') drawSun(ctx, 1140 + sink * 60, 96 + sink * 280, t);
  else {
    ctx.fillStyle = 'rgba(120,130,150,0.25)';
    ctx.fillRect(0, 0, W, 150);
  }
  for (const c of g.clouds) drawCloud(ctx, c.x, c.y, c.s);

  // Fence removed: it read as a broken "#" where the beds cut it.
  // A row of small tulips decorates the grass strip below the beds.
  if (g.mode === 'playing') {
    const tulipColors = ['#e2543e', '#f2a93b', '#e88bb0', '#f5c542'];
    for (let i = 0; i < 9; i++) {
      const tx = 130 + i * 132;
      if (tx > 470 && tx < 810) continue; // keep the toast lane clear
      const tc = tulipColors[i % tulipColors.length];
      ctx.strokeStyle = '#3f9e4d';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(tx, 676); ctx.lineTo(tx, 652); ctx.stroke();
      ctx.fillStyle = tc;
      circle(ctx, tx, 646, 7);
      circle(ctx, tx - 5, 650, 5);
      circle(ctx, tx + 5, 650, 5);
    }
  }

  // Bees.
  for (const b of g.bees) {
    const bx = b.x + Math.sin(b.t * 2) * 8;
    const by = b.y + Math.cos(b.t * 2.6) * 6;
    ctx.fillStyle = '#3a2a18';
    circle(ctx, bx, by, 3.5 * b.s);
    ctx.fillStyle = '#ffd94d';
    ctx.fillRect(bx - 2, by - 3, 4, 6);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(bx - 3, by - 5, 4, 2.5, -0.5, 0, Math.PI * 2); ctx.stroke();
  }

  if (g.mode === 'title') {
    renderTitle(ctx, g);
  } else {
    renderGarden(ctx, g, t);
    renderHud(ctx, g, t);
    renderToolbar(ctx, g);
    renderToast(ctx, g);
    if (g.mode === 'summary') renderSummary(ctx, g);
  }

  // Particles + floating texts on top of everything in the garden.
  if (g.mode !== 'title') {
    for (const p of g.particles) {
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.max);
      ctx.fillStyle = p.color;
      circle(ctx, p.x, p.y, p.size);
    }
    ctx.globalAlpha = 1;
    for (const f of g.floats) {
      ctx.globalAlpha = Math.max(0, 1 - f.life / f.max);
      ctx.fillStyle = f.color;
      ctx.font = `bold 22px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }

  // Tool cursor.
  if (g.mode === 'playing' && input.x >= 0 && input.y > LAYOUT.hudH) {
    drawToolCursor(ctx, g, input, t);
  }
}

function renderGarden(ctx, g, t) {
  // Beds: one wooden frame per row.
  for (let row = 0; row < LAYOUT.rows; row++) {
    const y = LAYOUT.bedsY + row * (LAYOUT.plotH + LAYOUT.gapY) - 8;
    const x = LAYOUT.bedsX - 10;
    const w = LAYOUT.cols * (LAYOUT.plotW + LAYOUT.gapX) - LAYOUT.gapX + 20;
    ctx.fillStyle = PALETTE.bedWood;
    rr(ctx, x, y, w, LAYOUT.plotH + 16, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.bedWoodDark;
    rr(ctx, x + 5, y + 5, w - 10, LAYOUT.plotH + 6, 9);
    ctx.fill();
  }

  for (let i = 0; i < g.plots.length; i++) {
    const p = g.plots[i];
    const r = plotRect(i);
    // Soil, darker when wet.
    const wet = p.moisture / 100;
    ctx.fillStyle = wet > 0.55 ? PALETTE.soilWet : wet > 0.25 ? PALETTE.soil : PALETTE.soilDark;
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    // Furrows.
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 3;
    for (const fy of [r.y + 30, r.y + 60, r.y + 90]) {
      ctx.beginPath(); ctx.moveTo(r.x + 10, fy); ctx.lineTo(r.x + r.w - 10, fy); ctx.stroke();
    }
    // Wet sheen.
    if (wet > 0.6) {
      ctx.fillStyle = 'rgba(90,160,220,0.18)';
      rr(ctx, r.x + 6, r.y + 6, r.w - 12, r.h - 12, 6);
      ctx.fill();
    }
    const cx = r.x + r.w / 2;
    const baseY = r.y + r.h - 18;
    if (p.weed) drawWeed(ctx, cx, baseY);
    if (p.crop) {
      const crop = CROPS[p.crop];
      const stage = stageOf(p);
      const thirsty = p.moisture < 25 && stage < 3;
      drawCrop(ctx, crop, stage, cx, baseY, t, thirsty);
      if (thirsty) {
        ctx.fillStyle = '#4aa8e0';
        ctx.font = 'bold 20px ' + FONT;
        ctx.textAlign = 'center';
        ctx.fillText('💧', r.x + r.w - 16, r.y + 22);
        ctx.strokeStyle = '#e2543e';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(r.x + r.w - 28, r.y + 8); ctx.lineTo(r.x + r.w - 4, r.y + 26); ctx.stroke();
      }
      if (isMature(p)) {
        drawSparkle(ctx, r.x + 18, r.y + 20, 7, t);
        drawSparkle(ctx, r.x + r.w - 18, r.y + 44, 6, t + 1.2);
        ctx.fillStyle = 'rgba(58,42,24,0.85)';
        rr(ctx, cx - 34, r.y + 2, 68, 20, 10);
        ctx.fill();
        ctx.fillStyle = PALETTE.ready;
        ctx.font = `bold 12px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('READY', cx, r.y + 13);
      } else if (stage >= 0) {
        // Growth bar.
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        rr(ctx, cx - 30, r.y + r.h - 10, 60, 6, 3);
        ctx.fill();
        ctx.fillStyle = '#8fd07e';
        rr(ctx, cx - 30, r.y + r.h - 10, 60 * p.progress, 6, 3);
        ctx.fill();
      }
    } else if (!p.weed) {
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.font = `13px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('empty bed', cx, r.y + r.h / 2);
    }
  }

  // The garden cat naps on the grass strip, left of the beds.
  if (g.mode === 'playing') drawCat(ctx, g.cat, t);
  // Butterflies drift over the beds and rest on ripe sunflowers.
  if (g.mode === 'playing') {
    for (const bf of g.butterflies) drawButterfly(ctx, bf);
  }

  // Dusk tint: a warm wash over the garden as the day ends.
  const dayFrac = g.dayTime / DAY_SECONDS;
  if (dayFrac > DUSK_START) {
    const a = ((dayFrac - DUSK_START) / (1 - DUSK_START)) * 0.2;
    ctx.fillStyle = `rgba(255, 140, 60, ${a.toFixed(3)})`;
    ctx.fillRect(0, LAYOUT.hudH, FIELD.width, FIELD.height - LAYOUT.hudH);
  }

  // Rain overlay.
  if (g.weather === 'rain') {
    ctx.strokeStyle = 'rgba(140,190,235,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const rx = ((i * 173 + t * 320) % 1320) - 20;
      const ry = ((i * 97 + t * 520) % 820) - 20;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 16); ctx.stroke();
    }
  }
}

function renderHud(ctx, g, t) {
  ctx.fillStyle = PALETTE.hud;
  ctx.fillRect(0, 0, FIELD.width, LAYOUT.hudH);
  ctx.fillStyle = PALETTE.hudEdge;
  ctx.fillRect(0, LAYOUT.hudH - 3, FIELD.width, 3);

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillText('🌻 Sunglow Garden', 16, 26);
  ctx.font = `13px ${FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('plant · water · harvest', 16, 48);

  // Day + season.
  const season = seasonOf(g);
  ctx.fillStyle = season.color;
  rr(ctx, 300, 10, 150, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `bold 17px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`Day ${Math.min(g.day, TOTAL_DAYS)} / ${TOTAL_DAYS}`, 375, 25);
  ctx.font = `13px ${FONT}`;
  ctx.fillText(season.name + (g.weather === 'rain' ? ' · 🌧 rain' : ' · ☀ sunny'), 375, 43);

  // Calendar strip: 21 day dots coloured by season.
  const calX = 470;
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 12px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('Season · forecast', calX, 16);
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    const s = seasonForDay(d);
    const dx = calX + (d - 1) * 17;
    ctx.fillStyle = s.color;
    circle(ctx, dx + 6, 38, d === g.day ? 8 : 5.5);
    if (d === g.day) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(dx + 6, 38, 8, 0, Math.PI * 2); ctx.stroke();
    }
    if (d < g.day) {
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(dx + 2, 38); ctx.lineTo(dx + 10, 38); ctx.stroke();
    }
  }
  // Forecast row: sun / rain for the next 7 days, under the same dots.
  for (let d = g.day; d <= Math.min(TOTAL_DAYS, g.day + 6); d++) {
    const dx = calX + (d - 1) * 17 + 6;
    if (g.forecast[d] === 'rain') {
      ctx.strokeStyle = '#4aa8e0';
      ctx.lineWidth = 1.8;
      for (const off of [-4, 0, 4]) {
        ctx.beginPath(); ctx.moveTo(dx + off, 52); ctx.lineTo(dx + off - 1, 58); ctx.stroke();
      }
    } else {
      ctx.fillStyle = '#ffcf4d';
      circle(ctx, dx, 55, 4);
      ctx.strokeStyle = '#e8a93b';
      ctx.lineWidth = 1.4;
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + 0.4;
        ctx.beginPath();
        ctx.moveTo(dx + Math.cos(a) * 5.5, 55 + Math.sin(a) * 5.5);
        ctx.lineTo(dx + Math.cos(a) * 7.5, 55 + Math.sin(a) * 7.5);
        ctx.stroke();
      }
    }
  }

  // Daylight bar.
  const dlX = 850;
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 12px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('Daylight', dlX, 16);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  rr(ctx, dlX, 28, 130, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#ffcf4d';
  rr(ctx, dlX, 28, 130 * Math.min(1, g.dayTime / DAY_SECONDS), 10, 5);
  ctx.fill();

  // Coins + harvest + score.
  let hx = 1010;
  drawCoin(ctx, hx, 32, 13);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 19px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(String(g.coins), hx + 18, 33);
  ctx.font = `13px ${FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('coins', hx + 18, 52);

  ctx.fillStyle = '#c96a2e';
  ctx.font = `bold 19px ${FONT}`;
  ctx.fillText(`🧺 ${g.harvests}${g.combo > 1 ? ` ×${g.combo}` : ''}`, 1120, 26);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `13px ${FONT}`;
  ctx.fillText(`score ${g.earned}`, 1120, 48);
}

function renderToolbar(ctx, g) {
  const y = LAYOUT.toolbarY;
  ctx.fillStyle = PALETTE.toolbar;
  ctx.fillRect(0, y, FIELD.width, LAYOUT.toolbarH);
  ctx.fillStyle = PALETTE.hudEdge;
  ctx.fillRect(0, y, FIELD.width, 3);

  ctx.textBaseline = 'middle';
  // Seed buttons.
  let x = 24;
  const bw = 148;
  const bh = 72;
  for (const key of CROP_ORDER) {
    const crop = CROPS[key];
    const sel = g.tool === key;
    ctx.fillStyle = sel ? PALETTE.buttonSel : PALETTE.button;
    rr(ctx, x, y + 12, bw, bh, 12);
    ctx.fill();
    ctx.strokeStyle = sel ? PALETTE.accent : '#d9c49a';
    ctx.lineWidth = sel ? 3 : 1.5;
    rr(ctx, x, y + 12, bw, bh, 12);
    ctx.stroke();
    // Seed icon, scaled to fit the button (full mature art is too tall).
    ctx.save();
    ctx.translate(x + 30, y + 68);
    ctx.scale(0.52, 0.52);
    drawCrop(ctx, crop, 3, 0, 0, 0, false);
    ctx.restore();
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 15px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(crop.name, x + 52, y + 32);
    drawCoin(ctx, x + 60, y + 58, 8);
    ctx.font = `bold 13px ${FONT}`;
    ctx.fillText(String(crop.price), x + 72, y + 58);
    const bonus = seasonBonus(crop, g.day);
    if (bonus > 1) {
      ctx.fillStyle = '#2f8f3a';
      ctx.fillText(bonus === 2 ? '×2' : '×1.5', x + 96, y + 58);
    }
    // Owned seeds badge.
    ctx.fillStyle = '#2f8f3a';
    circle(ctx, x + bw - 16, y + 24, 13);
    ctx.fillStyle = '#fff';
    ctx.font = `bold 14px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(String(g.seeds[key]), x + bw - 16, y + 25);
    x += bw + 10;
  }

  // Tool buttons: water, harvest, shovel, feed.
  const tools = [
    { key: 'water', label: 'Water', hint: 'W' },
    { key: 'harvest', label: 'Harvest', hint: 'H' },
    { key: 'shovel', label: 'Shovel', hint: 'X' },
    { key: 'fertiliser', label: 'Feed', hint: 'F · ¢6' },
  ];
  for (const tool of tools) {
    const sel = g.tool === tool.key;
    ctx.fillStyle = sel ? PALETTE.buttonSel : PALETTE.button;
    rr(ctx, x, y + 12, 108, bh, 12);
    ctx.fill();
    ctx.strokeStyle = sel ? PALETTE.accent : '#d9c49a';
    ctx.lineWidth = sel ? 3 : 1.5;
    rr(ctx, x, y + 12, 108, bh, 12);
    ctx.stroke();
    if (tool.key === 'water') drawWaterCan(ctx, x + 54, y + 40, 1.1);
    if (tool.key === 'harvest') drawHand(ctx, x + 54, y + 44, 1.1);
    if (tool.key === 'shovel') drawShovel(ctx, x + 54, y + 42, 1.1);
    if (tool.key === 'fertiliser') drawFeedBag(ctx, x + 54, y + 40, 1.1);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 14px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(tool.label, x + 54, y + 72);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `11px ${FONT}`;
    ctx.fillText(`[${tool.hint}]`, x + 54, y + 24);
    // Owned fertiliser bags, same badge style as the seed buttons.
    if (tool.key === 'fertiliser') {
      ctx.fillStyle = '#2f8f3a';
      circle(ctx, x + 108 - 16, y + 24, 13);
      ctx.fillStyle = '#fff';
      ctx.font = `bold 14px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(String(g.fertiliser), x + 108 - 16, y + 25);
    }
    x += 108 + 10;
  }

  // End Day button.
  const ex = FIELD.width - 150;
  ctx.fillStyle = '#e8821e';
  rr(ctx, ex, y + 12, 126, bh, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `bold 17px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('End Day', ex + 63, y + 42);
  ctx.font = `12px ${FONT}`;
  ctx.fillText('[Space]', ex + 63, y + 64);
}

function renderToast(ctx, g) {
  if (g.messageT <= 0 || !g.message) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, g.messageT);
  ctx.font = `bold 16px ${FONT}`;
  const w = ctx.measureText(g.message).width + 32;
  ctx.fillStyle = 'rgba(58,42,24,0.88)';
  rr(ctx, FIELD.width / 2 - w / 2, 636, w, 34, 17);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(g.message, FIELD.width / 2, 654);
  ctx.restore();
}

function renderTitle(ctx, g) {
  // Decorative beds behind the panel.
  ctx.fillStyle = 'rgba(255,248,231,0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.save();
  ctx.globalAlpha = 0.9;
  // The crop row sways gently, like a breeze over the garden.
  const swayX = Math.sin(g.time * 0.8) * 6;
  const swayY = Math.cos(g.time * 0.6) * 3;
  for (let i = 0; i < 6; i++) {
    const crop = CROPS[CROP_ORDER[i % 4]];
    drawCrop(ctx, crop, 3, 240 + i * 160 + swayX, 640 + swayY, 0, false);
  }
  ctx.restore();

  ctx.fillStyle = 'rgba(255,253,246,0.94)';
  rr(ctx, 290, 130, 700, 420, 20);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hudEdge;
  ctx.lineWidth = 2;
  rr(ctx, 290, 130, 700, 420, 20);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#2f8f3a';
  ctx.font = `bold 64px ${FONT}`;
  ctx.fillText('🌻 Sunglow Garden', 640, 210);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `22px ${FONT}`;
  ctx.fillText('Plant it. Water it. Watch it grow.', 640, 262);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `16px ${FONT}`;
  ctx.fillText('21 days. Three seasons. One little garden, all yours.', 640, 292);

  ctx.fillStyle = PALETTE.text;
  ctx.font = `16px ${FONT}`;
  ctx.fillText('Click a seed to buy it, click a bed to plant.', 640, 340);
  ctx.fillText('Water keeps crops growing — dry crops wait. Feed (F) boosts one crop.', 640, 366);
  ctx.fillText('Harvest ripe crops for coins. Season favourites pay double.', 640, 392);

  const pulse = 0.65 + Math.sin(g.time * 3) * 0.35;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#e8821e';
  rr(ctx, 490, 430, 300, 54, 14);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillText('Click to start', 640, 458);
  ctx.restore();

  ctx.fillStyle = PALETTE.muted;
  ctx.font = `14px ${FONT}`;
  ctx.fillText('Keys: 1–4 seeds · W water · H harvest · X shovel · F feed · Space end day · M mute', 640, 516);
  if (g.best > 0) {
    ctx.fillStyle = '#b8860b';
    ctx.font = `bold 16px ${FONT}`;
    ctx.fillText(`Best score: ${g.best}`, 640, 540 - 20);
  }
}

function renderSummary(ctx, g) {
  ctx.fillStyle = 'rgba(40,30,15,0.45)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, 390, 170, 500, 400, 20);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hudEdge;
  ctx.lineWidth = 2;
  rr(ctx, 390, 170, 500, 400, 20);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#2f8f3a';
  ctx.font = `bold 40px ${FONT}`;
  ctx.fillText('Season complete!', 640, 220);
  ctx.fillStyle = '#b8860b';
  ctx.font = `bold 26px ${FONT}`;
  ctx.fillText(`🏅 ${g.rating}`, 640, 262);

  ctx.fillStyle = PALETTE.text;
  ctx.font = `19px ${FONT}`;
  const harvestLine = `Harvests: ${g.harvests}`
    + (g.perfect > 0 ? ` · ★ ${g.perfect} perfect` : '')
    + (g.bestCombo > 1 ? ` · best combo ×${g.bestCombo}` : '');
  ctx.fillText(harvestLine, 640, 316);
  ctx.fillText(`Coins earned: ${g.earned}`, 640, 348);
  ctx.fillText(`Seeds planted: ${g.planted}`, 640, 380);
  ctx.fillText(`Score: ${g.earned}`, 640, 412);
  if (g.best > 0) {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `15px ${FONT}`;
    ctx.fillText(`Best score: ${g.best}`, 640, 444);
  }

  const pulse = 0.65 + Math.sin(g.time * 3) * 0.35;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#e8821e';
  rr(ctx, 520, 480, 240, 50, 14);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillText('Press R to play again', 640, 506);
  ctx.restore();
}

function drawToolCursor(ctx, g, input, t) {
  const x = input.x;
  const y = input.y;
  ctx.save();
  if (g.tool === 'water') {
    drawWaterCan(ctx, x + 8, y - 6, 1.0);
    if (input.down) {
      ctx.strokeStyle = 'rgba(90,170,230,0.8)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const dx = 30 + i * 5;
        const dy = ((t * 300 + i * 37) % 40);
        ctx.beginPath(); ctx.moveTo(x + dx, y + 4 + dy); ctx.lineTo(x + dx - 2, y + 12 + dy); ctx.stroke();
      }
    }
  } else if (CROPS[g.tool]) {
    const crop = CROPS[g.tool];
    ctx.globalAlpha = 0.85;
    drawCrop(ctx, crop, 3, x, y - 10, t, false);
    ctx.globalAlpha = 1;
  } else if (g.tool === 'harvest') {
    drawHand(ctx, x, y, 1.0);
  } else if (g.tool === 'shovel') {
    drawShovel(ctx, x, y, 1.0);
  } else if (g.tool === 'fertiliser') {
    drawFeedBag(ctx, x, y, 1.0);
  }
  ctx.restore();
}
