// The four places of the escape as parallax backdrops: the farmyard at sunset (hills, autumn
// trees, the red barn and silo), the old barn inside (plank walls, hay loft, lantern light), the
// farmhouse kitchen (wallpaper, cabinets, a Thanksgiving calendar, the table being set) and the
// pumpkin patch at dusk with the dark woods ahead. Doors between stages split the screen.
import { GROUND_Y, PX_PER_M, STAGES, VIEW } from '../config.js';
import { circle, ellipse, glow, inked, INK, roundRect, bigText } from './paint.js';

const W = VIEW.width;
const H = VIEW.height;

function wrap(value, period) {
  return ((value % period) + period) % period;
}

function sky(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  stops.forEach(([at, color]) => g.addColorStop(at, color));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, GROUND_Y);
}

function hills(ctx, cam, factor, base, amp, color, period = 700) {
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= W + 20; x += 20) {
    const wx = x + cam * factor;
    const y = base - Math.sin(wx / period) * amp - Math.sin(wx / (period * 0.37)) * amp * 0.35;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, GROUND_Y);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function autumnTree(ctx, x, base, size, hue) {
  ctx.fillStyle = '#4a2a17';
  ctx.fillRect(x - size * 0.08, base - size * 1.1, size * 0.16, size * 1.1);
  const colors = [['#c4461b', '#e0782a', '#f2b23d'], ['#a8322a', '#d9582b', '#e8a33d'], ['#d97a1f', '#f2b23d', '#f7d36a']][hue % 3];
  circle(ctx, x - size * 0.35, base - size * 1.05, size * 0.45);
  inked(ctx, colors[0], 2.5);
  circle(ctx, x + size * 0.35, base - size * 1.1, size * 0.48);
  inked(ctx, colors[1], 2.5);
  circle(ctx, x, base - size * 1.45, size * 0.55);
  inked(ctx, colors[2], 2.5);
}

function redBarn(ctx, x, base) {
  const w = 300;
  const h = 190;
  roundRect(ctx, x + w + 10, base - 270, 70, 270, 30);
  inked(ctx, '#c9c2b2', 3);
  ctx.beginPath();
  ctx.moveTo(x - 14, base - h);
  ctx.lineTo(x + w / 2, base - h - 110);
  ctx.lineTo(x + w + 14, base - h);
  ctx.closePath();
  inked(ctx, '#5a2a22', 3);
  ctx.fillStyle = '#a8322a';
  ctx.fillRect(x, base - h, w, h);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, base - h, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let i = 0; i < w; i += 24) ctx.fillRect(x + i, base - h, 3, h);
  ctx.strokeStyle = '#fff3dc';
  ctx.lineWidth = 7;
  ctx.strokeRect(x + 95, base - 130, 110, 130);
  ctx.beginPath();
  ctx.moveTo(x + 95, base - 130);
  ctx.lineTo(x + 205, base);
  ctx.moveTo(x + 205, base - 130);
  ctx.lineTo(x + 95, base);
  ctx.stroke();
  ctx.strokeRect(x + 125, base - 250, 50, 40);
}

function farmyard(ctx, cam, t) {
  sky(ctx, [[0, '#ffcf8f'], [0.55, '#f6a35c'], [1, '#f9cf8e']]);
  glow(ctx, 980, 330, 260, 'rgba(255,240,190,0.9)');
  circle(ctx, 980, 330, 70);
  ctx.fillStyle = '#fff1c4';
  ctx.fill();
  for (let i = 0; i < 4; i += 1) {
    const cx = wrap(i * 420 - cam * 0.04 - t * 8, W + 400) - 200;
    ctx.fillStyle = 'rgba(255,246,228,0.75)';
    ellipse(ctx, cx, 110 + i * 34, 90, 20);
    ctx.fill();
    ellipse(ctx, cx + 50, 98 + i * 34, 60, 18);
    ctx.fill();
  }
  hills(ctx, cam, 0.06, 430, 40, '#d98a52');
  hills(ctx, cam, 0.12, 470, 34, '#b8693a', 520);
  const barnX = wrap(260 - cam * 0.22, 2000) - 400;
  redBarn(ctx, barnX, 520);
  for (let i = 0; i < 7; i += 1) {
    const tx = wrap(i * 260 - cam * 0.35, W + 300) - 150;
    autumnTree(ctx, tx, 560, 82 + (i % 3) * 14, i);
  }
  hills(ctx, cam, 0.5, 575, 10, '#8f9a3a', 260);
  // Fence rails behind the path.
  const off = wrap(-cam * 0.7, 120);
  ctx.fillStyle = '#c58b4f';
  ctx.fillRect(0, 548, W, 9);
  ctx.fillRect(0, 568, W, 9);
  for (let x = off - 120; x < W + 120; x += 120) {
    roundRect(ctx, x, 532, 14, 60, 3);
    inked(ctx, '#d9a066', 2);
  }
  ground(ctx, cam, '#7f8f34', '#b07a45', '#9a663a');
}

function barn(ctx, cam, t) {
  ctx.fillStyle = '#5a341c';
  ctx.fillRect(0, 0, W, GROUND_Y);
  const off = wrap(-cam * 0.5, 64);
  for (let x = off - 64; x < W + 64; x += 64) {
    ctx.fillStyle = (Math.floor((x - off + cam * 0.5) / 64) % 2) ? '#7a4a2a' : '#6e4226';
    ctx.fillRect(x, 0, 62, GROUND_Y);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(x + 62, 0, 2, GROUND_Y);
  }
  // Hay loft and cross beams.
  ctx.fillStyle = '#3e2412';
  ctx.fillRect(0, 150, W, 26);
  ctx.fillStyle = '#e1b04a';
  for (let i = 0; i < 20; i += 1) {
    const hx = wrap(i * 90 - cam * 0.5, W + 200) - 100;
    ellipse(ctx, hx, 140, 60, 24);
    ctx.fill();
  }
  const boff = wrap(-cam * 0.5, 480);
  for (let x = boff - 480; x < W + 480; x += 480) {
    ctx.save();
    ctx.translate(x, 176);
    ctx.strokeStyle = '#3e2412';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(240, GROUND_Y - 176);
    ctx.moveTo(480, 0);
    ctx.lineTo(240, GROUND_Y - 176);
    ctx.stroke();
    ctx.restore();
  }
  // Light shafts through the plank gaps and swinging lanterns.
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#ffe3a0';
  for (let i = 0; i < 4; i += 1) {
    const sx = wrap(i * 380 - cam * 0.3, W + 400) - 200;
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx + 60, 0);
    ctx.lineTo(sx + 260, GROUND_Y);
    ctx.lineTo(sx + 140, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  const loff = wrap(-cam * 0.5, 420);
  for (let x = loff - 420; x < W + 420; x += 420) {
    const swing = Math.sin(t * 2 + x * 0.01) * 0.15;
    ctx.save();
    ctx.translate(x + 200, 176);
    ctx.rotate(swing);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 90);
    ctx.stroke();
    glow(ctx, 0, 110, 110, 'rgba(255,200,100,0.55)');
    roundRect(ctx, -12, 90, 24, 32, 5);
    inked(ctx, '#ffdc8a', 2.5);
    ctx.restore();
  }
  ground(ctx, cam, '#d7a84a', '#8a5a30', '#6e4426');
}

function kitchen(ctx, cam, t) {
  ctx.fillStyle = '#f2ddb2';
  ctx.fillRect(0, 0, W, GROUND_Y);
  const off = wrap(-cam * 0.6, 48);
  for (let x = off - 48; x < W + 48; x += 48) {
    ctx.fillStyle = '#e8cc98';
    ctx.fillRect(x, 0, 18, GROUND_Y);
    ctx.fillStyle = '#d9582b';
    circle(ctx, x + 33, wrap(x * 3, 120) + 40, 4);
    ctx.fill();
  }
  // Window to the dusk outside, cabinets, calendar, clock.
  const unit = 1000;
  const uoff = wrap(-cam * 0.6, unit);
  for (let x = uoff - unit; x < W + unit; x += unit) {
    roundRect(ctx, x + 80, 150, 220, 170, 6);
    inked(ctx, '#7a4a2a', 4);
    const g = ctx.createLinearGradient(0, 160, 0, 310);
    g.addColorStop(0, '#5a3d6b');
    g.addColorStop(1, '#f08a4b');
    ctx.fillStyle = g;
    ctx.fillRect(x + 92, 162, 196, 146);
    ctx.fillStyle = '#2f2a3a';
    ctx.beginPath();
    ctx.moveTo(x + 92, 308);
    for (let i = 0; i <= 8; i += 1) ctx.lineTo(x + 92 + i * 24.5, 270 - (i % 2) * 22);
    ctx.lineTo(x + 288, 308);
    ctx.fill();
    ctx.fillStyle = '#7a4a2a';
    ctx.fillRect(x + 186, 162, 8, 146);
    ctx.fillRect(x + 92, 232, 196, 8);
    roundRect(ctx, x + 60, 316, 260, 14, 4);
    inked(ctx, '#9a5b2e', 3);
    for (let c = 0; c < 3; c += 1) {
      roundRect(ctx, x + 400 + c * 120, 40, 112, 150, 6);
      inked(ctx, '#8a5530', 3);
      roundRect(ctx, x + 412 + c * 120, 54, 88, 122, 4);
      ctx.strokeStyle = '#5a341c';
      ctx.lineWidth = 3;
      ctx.stroke();
      circle(ctx, x + 496 + c * 120, 120, 5);
      inked(ctx, '#f3c24f', 2);
    }
    roundRect(ctx, x + 790, 210, 120, 140, 6);
    inked(ctx, '#fff8ea', 3);
    ctx.fillStyle = '#b3203a';
    ctx.fillRect(x + 790, 210, 120, 34);
    bigText(ctx, 'NOVEMBER', x + 850, 228, 15, '#fff3dc', { line: 3, shadow: false });
    bigText(ctx, '26', x + 850, 290, 46, '#2a1a12', { stroke: '#fff8ea', line: 1, shadow: false });
    ctx.strokeStyle = '#d0201f';
    ctx.lineWidth = 4;
    ellipse(ctx, x + 850, 290, 38, 28);
    ctx.stroke();
    bigText(ctx, 'DINNER!', x + 850, 334, 15, '#b3203a', { stroke: '#fff8ea', line: 1, shadow: false });
    circle(ctx, x + 650, 270, 34);
    inked(ctx, '#fff8ea', 4);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 650, 270);
    ctx.lineTo(x + 650 + Math.cos(t * 0.5) * 22, 270 + Math.sin(t * 0.5) * 22);
    ctx.moveTo(x + 650, 270);
    ctx.lineTo(x + 650, 252);
    ctx.stroke();
  }
  // Counter along the back wall with Thanksgiving dishes.
  ctx.fillStyle = '#9a5b2e';
  ctx.fillRect(0, 440, W, GROUND_Y - 440);
  ctx.fillStyle = '#e9dcc0';
  ctx.fillRect(0, 426, W, 18);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.strokeRect(-4, 426, W + 8, 18);
  const coff = wrap(-cam * 0.6, 340);
  for (let x = coff - 340; x < W + 340; x += 340) {
    ctx.strokeStyle = '#6e3f1e';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 14, 456, 150, 130);
    ctx.strokeRect(x + 178, 456, 150, 130);
    // Pie, gravy boat, cranberry jar.
    ellipse(ctx, x + 70, 418, 40, 10);
    inked(ctx, '#e0873a', 2.5);
    ellipse(ctx, x + 180, 414, 22, 12);
    inked(ctx, '#fff8ea', 2.5);
    roundRect(ctx, x + 250, 380, 34, 44, 6);
    inked(ctx, '#b3203a', 2.5);
  }
  ground(ctx, cam, null, '#f3e6cc', '#b5461b', true);
}

function patch(ctx, cam, t) {
  sky(ctx, [[0, '#3f2d58'], [0.5, '#a5506a'], [1, '#f08a4b']]);
  for (let i = 0; i < 30; i += 1) {
    const sx = wrap(i * 173 - cam * 0.02, W);
    const sy = (i * 61) % 260;
    ctx.fillStyle = `rgba(255,245,220,${0.4 + 0.4 * Math.sin(t * 2 + i)})`;
    ctx.fillRect(sx, sy, 2.5, 2.5);
  }
  circle(ctx, 260, 140, 46);
  ctx.fillStyle = '#fff4d6';
  ctx.fill();
  glow(ctx, 260, 140, 140, 'rgba(255,240,200,0.35)');
  hills(ctx, cam, 0.08, 440, 36, '#5a3a5a');
  // The woods getting closer: a dark treeline.
  ctx.fillStyle = '#2f2a3a';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  for (let x = 0; x <= W; x += 30) {
    const wx = x + cam * 0.2;
    ctx.lineTo(x, 470 - Math.abs(Math.sin(wx / 47)) * 50 - Math.abs(Math.sin(wx / 113)) * 30);
  }
  ctx.lineTo(W, 520);
  ctx.fill();
  // Corn stalks and pumpkins in rows.
  const off = wrap(-cam * 0.45, 70);
  for (let x = off - 70; x < W + 70; x += 70) {
    ctx.strokeStyle = '#8a7a2a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x + 4, 470);
    ctx.stroke();
    ctx.strokeStyle = '#b5a24a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 2, 520);
    ctx.quadraticCurveTo(x + 26, 500, x + 34, 516);
    ctx.moveTo(x + 3, 495);
    ctx.quadraticCurveTo(x - 22, 476, x - 28, 494);
    ctx.stroke();
  }
  const poff = wrap(-cam * 0.65, 230);
  for (let x = poff - 230; x < W + 230; x += 230) {
    ellipse(ctx, x, 578, 26, 18);
    inked(ctx, '#e8781e', 2.5);
  }
  ground(ctx, cam, '#4f6a2a', '#6b4425', '#553419');
}

/** The path or floor under everyone, scrolling 1:1 with the camera. */
function ground(ctx, cam, grass, soil, accent, tiles = false) {
  if (tiles) {
    const size = 58;
    const off = wrap(-cam, size * 2);
    for (let row = 0; row < 3; row += 1) {
      for (let x = off - size * 2; x < W + size; x += size) {
        const index = Math.round((x - off) / size) + row;
        ctx.fillStyle = index % 2 ? soil : accent;
        ctx.fillRect(x, GROUND_Y + row * size, size, size);
      }
    }
    ctx.fillStyle = '#5a341c';
    ctx.fillRect(0, GROUND_Y - 4, W, 8);
    return;
  }
  ctx.fillStyle = soil;
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = accent;
  const off = wrap(-cam, 90);
  for (let x = off - 90; x < W + 90; x += 90) {
    ellipse(ctx, x + 20, GROUND_Y + 40, 12, 4);
    ctx.fill();
    ellipse(ctx, x + 64, GROUND_Y + 78, 16, 5);
    ctx.fill();
  }
  if (grass) {
    ctx.fillStyle = grass;
    ctx.fillRect(0, GROUND_Y - 6, W, 14);
    const goff = wrap(-cam, 24);
    for (let x = goff - 24; x < W + 24; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y + 8);
      ctx.lineTo(x + 6, GROUND_Y - 14);
      ctx.lineTo(x + 12, GROUND_Y + 8);
      ctx.fill();
    }
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y + 8);
  ctx.lineTo(W, GROUND_Y + 8);
  ctx.stroke();
}

const PAINTERS = { farmyard, barn, kitchen, patch };

export function paintStage(ctx, id, cam, t) {
  PAINTERS[id](ctx, cam, t);
}

/** The backdrop for the camera: one stage, or two split at the door the camera is passing. */
export function drawBackdrop(ctx, cam, t) {
  const leftM = cam / PX_PER_M;
  let index = STAGES.findIndex((s) => leftM < s.to);
  if (index < 0) index = STAGES.length - 1;
  const stage = STAGES[index];
  const next = STAGES[index + 1];
  const splitX = next ? next.from * PX_PER_M - 80 + 80 - cam : Infinity;
  paintStage(ctx, stage.id, cam, t);
  if (next && splitX < W) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(splitX, 0, W - splitX, H);
    ctx.clip();
    paintStage(ctx, next.id, cam, t);
    ctx.restore();
  }
}
