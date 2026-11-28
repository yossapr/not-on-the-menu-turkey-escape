// The course's things drawn in code: hay bales, fences, crates, laundry lines, barn beams, mud,
// pitchforks, the oven and its flame blast, carving knives (thrown, falling, stuck), the knife rack,
// pans, pots, rolling pins, pumpkins, a scarecrow, a wheelbarrow, cover to hide in, corn, pie, the
// golden feather, the stage doors and the woods at the finish.
import { GROUND_Y, OVEN, PALETTE, FONT } from '../config.js';
import { circle, ellipse, glow, inked, INK, roundRect, shadowOval, bigText } from './paint.js';
import { drawCarvingKnife } from './farmerArt.js';
import { drawPeekingEyes } from './turkeyArt.js';

function hayBale(ctx, x, y, w, h) {
  roundRect(ctx, x, y, w, h, 12);
  inked(ctx, '#e7b84f', 3);
  ctx.strokeStyle = '#b98a2e';
  ctx.lineWidth = 2;
  for (let i = 8; i < w - 4; i += 9) {
    ctx.beginPath();
    ctx.moveTo(x + i, y + 4);
    ctx.lineTo(x + i - 3, y + h - 4);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a3a1b';
  ctx.fillRect(x + w * 0.22, y, 6, h);
  ctx.fillRect(x + w * 0.72, y, 6, h);
  ctx.strokeStyle = '#f6dc8d';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 10 + i * (w / 6), y + 1);
    ctx.lineTo(x + 4 + i * (w / 6), y - 7);
    ctx.stroke();
  }
}

function crate(ctx, x, y, w, h) {
  roundRect(ctx, x, y, w, h, 4);
  inked(ctx, '#b0753c', 3);
  ctx.strokeStyle = '#7a4a22';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + 6, y + 6);
  ctx.lineTo(x + w - 6, y + h - 6);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);
}

export function drawOven(ctx, x, y, phase, phaseTime, t, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const w = OVEN.width;
  const h = 96;
  const top = -h;
  const hot = phase === 'warn' ? 0.5 + 0.5 * Math.sin(t * 30) : phase === 'blast' ? 1 : 0;
  if (hot > 0) glow(ctx, w / 2, top + 50, 150, 'rgba(255,120,30,0.65)', hot);
  // Back panel with clock and knobs.
  roundRect(ctx, 6, top - 40, w - 12, 44, 8);
  inked(ctx, '#e9dcc0', 3);
  for (let i = 0; i < 4; i += 1) {
    circle(ctx, 26 + i * 22, top - 20, 7);
    inked(ctx, '#3a2a22', 2);
  }
  circle(ctx, w - 26, top - 20, 11);
  inked(ctx, '#fff8e6', 2);
  // Body: cream enamel with copper trim.
  roundRect(ctx, 0, top, w, h, 10);
  inked(ctx, '#f1e4c6', 3.5);
  ctx.fillStyle = '#c8763a';
  ctx.fillRect(4, top + 4, w - 8, 8);
  // Burners on the top edge.
  for (let i = 0; i < 2; i += 1) {
    ellipse(ctx, 40 + i * 70, top - 2, 20, 5);
    inked(ctx, '#3a2a22', 2);
  }
  // Door: the left side drops open when it blasts (the flame comes out at the turkey).
  const open = phase === 'blast' ? Math.min(1, phaseTime / 0.1) : 0;
  roundRect(ctx, 14, top + 20, w - 28, h - 30, 8);
  inked(ctx, open ? '#2a160d' : '#4a2c1e', 3);
  const windowGlow = phase === 'closed' ? 'rgba(255,140,40,0.35)' : phase === 'warn' ? `rgba(255,${120 + hot * 80},40,${0.6 + hot * 0.4})` : '#fff0a0';
  roundRect(ctx, 30, top + 32, w - 60, h - 56, 6);
  inked(ctx, windowGlow, 2.5);
  ctx.fillStyle = '#c0c6cc';
  roundRect(ctx, 34, top + 22, w - 68, 6, 3);
  ctx.fill();
  // Little legs.
  ctx.fillStyle = INK;
  ctx.fillRect(10, -6, 12, 8);
  ctx.fillRect(w - 22, -6, 12, 8);
  if (phase === 'blast') drawFlameJet(ctx, 0, -OVEN.flameHeight / 2 - 2, OVEN.flameLength * open, OVEN.flameHeight, t);
  if (phase === 'warn') {
    ctx.save();
    ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 30);
    ctx.fillStyle = 'rgba(255,70,30,0.35)';
    ctx.fillRect(-OVEN.flameLength, -OVEN.flameHeight, OVEN.flameLength, OVEN.flameHeight);
    ctx.setLineDash([12, 8]);
    ctx.strokeStyle = '#ff3b30';
    ctx.lineWidth = 4;
    ctx.strokeRect(-OVEN.flameLength, -OVEN.flameHeight, OVEN.flameLength, OVEN.flameHeight);
    ctx.restore();
  }
  ctx.restore();
}

function drawFlameJet(ctx, x, y, length, height, t) {
  if (length <= 4) return;
  ctx.save();
  ctx.translate(x, y);
  const layers = [
    ['#d6271a', 1],
    ['#ff7a1a', 0.78],
    ['#ffd23a', 0.52],
    ['#fff4c0', 0.28],
  ];
  for (const [color, k] of layers) {
    ctx.beginPath();
    ctx.moveTo(4, -height * 0.5 * k);
    const n = 7;
    for (let i = 1; i <= n; i += 1) {
      const u = i / n;
      const wob = Math.sin(t * 25 + i * 1.7) * 8 * k;
      ctx.lineTo(-length * u * (0.7 + 0.3 * k), -height * 0.5 * k * (1 - u * 0.4) + wob);
    }
    ctx.lineTo(-length * (0.75 + 0.3 * k), 0);
    for (let i = n; i >= 1; i -= 1) {
      const u = i / n;
      const wob = Math.cos(t * 23 + i * 1.3) * 8 * k;
      ctx.lineTo(-length * u * (0.7 + 0.3 * k), height * 0.5 * k * (1 - u * 0.2) + wob);
    }
    ctx.lineTo(4, height * 0.5 * k);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  ctx.restore();
}

function pumpkin(ctx, x, y, w, h) {
  const cx = x + w / 2;
  for (const [dx, rx] of [[-w * 0.26, w * 0.3], [w * 0.26, w * 0.3], [0, w * 0.32]]) {
    ellipse(ctx, cx + dx, y + h * 0.55, rx, h * 0.46);
    inked(ctx, dx === 0 ? '#f08a24' : '#d96b14', 3);
  }
  roundRect(ctx, cx - 5, y - 6, 10, 16, 3);
  inked(ctx, '#5f6b2a', 2.5);
  ctx.strokeStyle = '#4f7a2a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx + 4, y);
  ctx.quadraticCurveTo(cx + 20, y - 14, cx + 24, y + 2);
  ctx.stroke();
}

function corn(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 4 + x * 0.05) * 3);
  ctx.rotate(0.35);
  glow(ctx, 0, 0, 30, 'rgba(255,230,120,0.5)');
  ellipse(ctx, 0, 0, 9, 17);
  inked(ctx, PALETTE.corn, 2.5);
  ctx.fillStyle = '#e0a52a';
  for (let r = -12; r <= 12; r += 6) {
    for (const c of [-4, 0, 4]) {
      circle(ctx, c, r, 1.6);
      ctx.fill();
    }
  }
  ctx.beginPath();
  ctx.moveTo(0, 18);
  ctx.quadraticCurveTo(-16, 6, -10, -10);
  ctx.quadraticCurveTo(-6, 6, 0, 18);
  inked(ctx, '#7fa33a', 2);
  ctx.restore();
}

function pie(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 3) * 3);
  glow(ctx, 0, 0, 52, 'rgba(255,200,90,0.65)');
  // A slice of pumpkin pie: the wedge's side, its orange top, the crust and a cream dollop.
  ctx.beginPath();
  ctx.moveTo(-30, 2);
  ctx.lineTo(24, -12);
  ctx.lineTo(24, 4);
  ctx.lineTo(-30, 14);
  ctx.closePath();
  inked(ctx, '#d9732a', 3);
  ctx.beginPath();
  ctx.moveTo(-30, 2);
  ctx.lineTo(10, -24);
  ctx.lineTo(24, -12);
  ctx.closePath();
  inked(ctx, '#f0923a', 3);
  roundRect(ctx, 18, -22, 14, 30, 6);
  inked(ctx, '#e8c27a', 3);
  circle(ctx, 0, -18, 7);
  inked(ctx, '#fffaf0', 2.5);
  circle(ctx, 2, -25, 4);
  inked(ctx, '#fffaf0', 2);
  ctx.restore();
}

function goldFeather(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 3) * 4);
  ctx.rotate(-0.5 + Math.sin(t * 2) * 0.1);
  glow(ctx, 0, 0, 52, 'rgba(255,220,90,0.7)');
  ctx.beginPath();
  ctx.moveTo(0, 26);
  ctx.bezierCurveTo(-18, 6, -12, -22, 0, -30);
  ctx.bezierCurveTo(12, -22, 18, 6, 0, 26);
  inked(ctx, '#ffcf3d', 3);
  ctx.strokeStyle = '#b07a12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 34);
  ctx.lineTo(0, -24);
  ctx.stroke();
  ctx.restore();
}

function gate(ctx, x, stage, t) {
  const labels = ['', 'THE OLD BARN', 'THE KITCHEN', 'PUMPKIN PATCH'];
  const colors = ['', '#a8322a', '#7b4a2b', '#5a6b2a'];
  const top = GROUND_Y - 300;
  ctx.fillStyle = 'rgba(20,10,6,0.25)';
  ctx.fillRect(x + 10, top + 20, 150, 300);
  roundRect(ctx, x, top, 26, 300, 4);
  inked(ctx, colors[stage], 3);
  roundRect(ctx, x + 134, top, 26, 300, 4);
  inked(ctx, colors[stage], 3);
  roundRect(ctx, x - 10, top - 26, 180, 34, 6);
  inked(ctx, colors[stage], 3);
  roundRect(ctx, x + 6, top - 78, 148, 44, 8);
  inked(ctx, PALETTE.cream, 3);
  bigText(ctx, labels[stage], x + 80, top - 56, 17, PALETTE.ink, { stroke: PALETTE.cream, line: 2, shadow: false });
}

function woods(ctx, x, t) {
  for (let i = 0; i < 6; i += 1) {
    const tx = x + 60 + i * 90;
    ctx.fillStyle = '#3b2416';
    ctx.fillRect(tx - 9, GROUND_Y - 220, 18, 220);
    for (const [dx, dy, r, c] of [[0, -250, 70, '#2f4a24'], [-40, -210, 50, '#3d5c2a'], [40, -200, 54, '#c4561f'], [0, -300, 46, '#e0902e']]) {
      circle(ctx, tx + dx, GROUND_Y + dy, r);
      inked(ctx, c, 3);
    }
  }
  roundRect(ctx, x - 40, GROUND_Y - 190, 190, 62, 8);
  inked(ctx, '#7a4a22', 3);
  bigText(ctx, 'FREEDOM!', x + 55, GROUND_Y - 170, 26, '#ffe27a', { line: 5 });
  bigText(ctx, 'THE WOODS  >>', x + 55, GROUND_Y - 143, 15, PALETTE.cream, { line: 3, shadow: false });
  ctx.fillStyle = '#5a361c';
  ctx.fillRect(x + 48, GROUND_Y - 128, 14, 128);
}

/** Draw one course thing, translated by the camera. */
export function drawThing(ctx, thing, cameraX, t, run) {
  const x = thing.x - cameraX;
  const y = thing.y;
  const { w, h } = thing;
  if (x > 1400 || x + w < -400) return;
  switch (thing.kind) {
    case 'hay':
      shadowOval(ctx, x + w / 2, GROUND_Y, w * 1.1);
      hayBale(ctx, x, y, w, h);
      break;
    case 'fence':
      shadowOval(ctx, x + w / 2, GROUND_Y, 60);
      for (const dx of [-28, 28]) {
        roundRect(ctx, x + w / 2 + dx - 30, y + 18 + (dx > 0 ? 30 : 0), 60, 14, 3);
        inked(ctx, '#c58b4f', 2.5);
      }
      roundRect(ctx, x, y, w, h, 4);
      inked(ctx, '#d9a066', 3);
      ctx.beginPath();
      ctx.moveTo(x, y + 6);
      ctx.lineTo(x + w / 2, y - 8);
      ctx.lineTo(x + w, y + 6);
      inked(ctx, '#d9a066', 3);
      break;
    case 'crate':
      shadowOval(ctx, x + w / 2, GROUND_Y, w * 1.1);
      crate(ctx, x, y, w, h);
      break;
    case 'crates':
      shadowOval(ctx, x + w / 2, GROUND_Y, w * 1.1);
      crate(ctx, x, y + h / 2, w, h / 2);
      crate(ctx, x + 6, y, w - 12, h / 2);
      break;
    case 'laundry': {
      const top = GROUND_Y - 236;
      for (const px of [x, x + w]) {
        ctx.fillStyle = '#6b3d22';
        ctx.fillRect(px - 5, top - 10, 10, GROUND_Y - top + 10);
      }
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.quadraticCurveTo(x + w / 2, top + 20, x + w, top);
      ctx.stroke();
      const sheets = ['#f6e6c4', '#d9582b', '#6f8fb5'];
      for (let i = 0; i < 3; i += 1) {
        const sx = x + 14 + i * 54;
        const sway = Math.sin(t * 3 + i) * 4;
        ctx.beginPath();
        ctx.moveTo(sx, top + 8);
        ctx.lineTo(sx + 48, top + 8);
        ctx.lineTo(sx + 48 + sway, GROUND_Y - 64);
        ctx.lineTo(sx + sway, GROUND_Y - 60);
        ctx.closePath();
        inked(ctx, sheets[i], 2.5);
        if (i === 1) {
          ctx.fillStyle = '#f3b53f';
          ctx.fillRect(sx + 8, top + 50, 32, 8);
          ctx.fillRect(sx + 8, top + 90, 32, 8);
        }
      }
      break;
    }
    case 'beam': {
      const bottom = GROUND_Y - 62;
      roundRect(ctx, x, bottom - 46, w, 46, 4);
      inked(ctx, '#7a4a2a', 3);
      ctx.fillStyle = '#5a341c';
      ctx.fillRect(x + 4, bottom - 14, w - 8, 6);
      ctx.fillStyle = '#7a4a2a';
      ctx.fillRect(x + w / 2 - 14, 0, 28, bottom - 46);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.strokeRect(x + w / 2 - 14, -4, 28, bottom - 42);
      // Hanging lantern on the beam.
      glow(ctx, x + 30, bottom + 20, 60, 'rgba(255,210,110,0.5)');
      roundRect(ctx, x + 20, bottom, 20, 26, 4);
      inked(ctx, '#ffd98a', 2.5);
      break;
    }
    case 'mud':
      ellipse(ctx, x + w / 2, GROUND_Y - 2, w / 2, 12);
      inked(ctx, '#5b3a22', 3);
      ctx.fillStyle = '#7a5032';
      ellipse(ctx, x + w / 2 - 20, GROUND_Y - 5, w / 4, 4);
      ctx.fill();
      for (let i = 0; i < 3; i += 1) {
        circle(ctx, x + 30 + i * 50, GROUND_Y - 6 - ((t * 2 + i) % 1) * 8, 3);
        ctx.fillStyle = 'rgba(140,100,70,0.8)';
        ctx.fill();
      }
      break;
    case 'pitchfork':
      shadowOval(ctx, x + w / 2, GROUND_Y, w);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y - 6);
      ctx.lineTo(x + w - 40, GROUND_Y - 6);
      ctx.stroke();
      ctx.strokeStyle = '#b07a45';
      ctx.lineWidth = 5;
      ctx.stroke();
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.moveTo(x + w - 44 + i * 12, GROUND_Y - 6);
        ctx.lineTo(x + w - 36 + i * 12, GROUND_Y - 30);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.strokeStyle = '#c9d3dc';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      break;
    case 'oven':
      drawOven(ctx, x, GROUND_Y, thing.phase, thing.phaseTime, t);
      if (thing.phase !== 'closed') {
        const label = thing.phase === 'warn' ? 'OVEN!' : 'HOT!';
        bigText(ctx, label, x + w / 2, GROUND_Y - 176 + Math.sin(t * 12) * 3, 30, '#ffe27a', { line: 6 });
      }
      break;
    case 'knife':
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = '#fff3dc';
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.moveTo(x - 30 - i * 26, y - 8 + i * 8);
        ctx.lineTo(x - 90 - i * 30, y - 8 + i * 8);
        ctx.stroke();
      }
      ctx.restore();
      drawCarvingKnife(ctx, x + 26, y, Math.sin(thing.spin * 3) * 0.08, 86, 0.6);
      break;
    case 'falling_knife':
      {
        const pulse = 0.5 + 0.5 * Math.sin(t * 25);
        ctx.fillStyle = `rgba(255,59,48,${0.35 + pulse * 0.4})`;
        ellipse(ctx, x, GROUND_Y - 2, 26, 7);
        ctx.fill();
        bigText(ctx, '!', x, GROUND_Y - 40, 34, '#ff3b30', { line: 6 });
      }
      drawCarvingKnife(ctx, x, y - 10, Math.PI / 2, 80, 0.4);
      break;
    case 'stuck_knife': {
      ctx.save();
      ctx.translate(x, GROUND_Y + 6);
      ctx.rotate(Math.sin(t * 40) * 0.12 * (thing.wobble ?? 0));
      drawCarvingKnife(ctx, 0, -66, Math.PI / 2, 76, 0.3);
      ctx.restore();
      break;
    }
    case 'knife_rack': {
      const ry = GROUND_Y - 470;
      roundRect(ctx, x, ry, w, 18, 6);
      inked(ctx, '#5b3a24', 3);
      for (let i = 0; i < 4; i += 1) {
        if (i === 1 && thing.dropped) continue;
        drawCarvingKnife(ctx, x + 18 + i * 28, ry + 12, Math.PI / 2, 66, 0);
      }
      break;
    }
    case 'pan':
      shadowOval(ctx, x + w / 2, GROUND_Y, w);
      ellipse(ctx, x + w * 0.42, GROUND_Y - 14, w * 0.42, 15);
      inked(ctx, '#2d2a2a', 3);
      ellipse(ctx, x + w * 0.42, GROUND_Y - 18, w * 0.34, 8);
      ctx.fillStyle = '#ff7a1a';
      ctx.fill();
      roundRect(ctx, x + w * 0.8, GROUND_Y - 20, 40, 10, 4);
      inked(ctx, '#2d2a2a', 2.5);
      for (let i = 0; i < 3; i += 1) {
        ctx.strokeStyle = `rgba(255,255,255,${0.4 + 0.3 * Math.sin(t * 5 + i)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        const sx = x + 18 + i * 22;
        ctx.moveTo(sx, GROUND_Y - 34);
        ctx.bezierCurveTo(sx - 8, GROUND_Y - 46, sx + 8, GROUND_Y - 56, sx, GROUND_Y - 68 - Math.sin(t * 4 + i) * 4);
        ctx.stroke();
      }
      break;
    case 'pots':
      shadowOval(ctx, x + w / 2, GROUND_Y, w * 1.1);
      roundRect(ctx, x, GROUND_Y - 44, w, 44, 6);
      inked(ctx, '#9aa6b2', 3);
      roundRect(ctx, x + 10, GROUND_Y - 84, w - 20, 40, 6);
      inked(ctx, '#c8763a', 3);
      roundRect(ctx, x + 22, GROUND_Y - 92, w - 44, 10, 4);
      inked(ctx, '#5b3a24', 2);
      break;
    case 'rolling_pin':
      ctx.save();
      ctx.translate(x + w / 2, GROUND_Y - 15);
      shadowOval(ctx, 0, 15, w);
      roundRect(ctx, -w / 2 + 12, -15, w - 24, 30, 14);
      inked(ctx, '#e3b47a', 3);
      roundRect(ctx, -w / 2, -5, 14, 10, 4);
      inked(ctx, '#9a5b2e', 2);
      roundRect(ctx, w / 2 - 14, -5, 14, 10, 4);
      inked(ctx, '#9a5b2e', 2);
      ctx.strokeStyle = '#b8864a';
      ctx.lineWidth = 2;
      const off = ((thing.roll ?? 0) * 10) % 14;
      for (let i = -24; i < 26; i += 14) {
        ctx.beginPath();
        ctx.moveTo(i + off, -12);
        ctx.lineTo(i + off, 12);
        ctx.stroke();
      }
      ctx.restore();
      break;
    case 'pumpkin':
      shadowOval(ctx, x + w / 2, GROUND_Y, w * 1.2);
      pumpkin(ctx, x, y, w, h);
      break;
    case 'scarecrow': {
      const cx = x + w / 2;
      ctx.fillStyle = '#6b3d22';
      ctx.fillRect(cx - 5, GROUND_Y - 150, 10, 150);
      ctx.fillRect(cx - 50, GROUND_Y - 116, 100, 9);
      ctx.beginPath();
      ctx.moveTo(cx - 26, GROUND_Y - 120);
      ctx.lineTo(cx + 26, GROUND_Y - 120);
      ctx.lineTo(cx + 22, GROUND_Y - 56);
      ctx.lineTo(cx - 22, GROUND_Y - 56);
      ctx.closePath();
      inked(ctx, '#5a7a9a', 3);
      circle(ctx, cx, GROUND_Y - 140, 20);
      inked(ctx, '#e8c07a', 3);
      ctx.fillStyle = INK;
      ctx.fillRect(cx - 9, GROUND_Y - 146, 5, 5);
      ctx.fillRect(cx + 4, GROUND_Y - 146, 5, 5);
      ellipse(ctx, cx, GROUND_Y - 158, 30, 6);
      inked(ctx, '#7a5a2a', 3);
      ctx.beginPath();
      ctx.moveTo(cx - 14, GROUND_Y - 160);
      ctx.lineTo(cx, GROUND_Y - 186);
      ctx.lineTo(cx + 14, GROUND_Y - 160);
      inked(ctx, '#7a5a2a', 3);
      break;
    }
    case 'wheelbarrow':
      shadowOval(ctx, x + w / 2, GROUND_Y, w);
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y - 64);
      ctx.lineTo(x + w - 20, GROUND_Y - 64);
      ctx.lineTo(x + w - 40, GROUND_Y - 26);
      ctx.lineTo(x + 16, GROUND_Y - 26);
      ctx.closePath();
      inked(ctx, '#a8322a', 3);
      pumpkin(ctx, x + 20, GROUND_Y - 100, 50, 40);
      circle(ctx, x + w - 46, GROUND_Y - 16, 16);
      inked(ctx, '#3a2a22', 3);
      break;
    case 'hide_hay': {
      shadowOval(ctx, x + w / 2, GROUND_Y, w * 1.1);
      hayBale(ctx, x, GROUND_Y - 60, w, 60);
      ctx.beginPath();
      ctx.moveTo(x + 8, GROUND_Y - 58);
      ctx.quadraticCurveTo(x + w / 2, GROUND_Y - 150, x + w - 8, GROUND_Y - 58);
      inked(ctx, '#f0c75f', 3);
      const hidden = run && run.turkey.hidden && run.turkey.hideSpot === thing;
      if (hidden) {
        // Give-away tail feathers poking out of the back of the pile, quivering when he is near.
        const nervous = run.farmer.suspicion > 40 ? Math.sin(t * 40) * 0.06 : Math.sin(t * 3) * 0.03;
        for (let i = 0; i < 5; i += 1) {
          ctx.save();
          ctx.translate(x + 50, GROUND_Y - 84);
          ctx.rotate(-2.5 + i * 0.3 + nervous);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(20, -13, 58, -13, 70, 0);
          ctx.bezierCurveTo(58, 13, 20, 13, 0, 0);
          inked(ctx, '#efae3f', 2.5);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(17, -11, 44, -11, 56, 0);
          ctx.bezierCurveTo(44, 11, 17, 11, 0, 0);
          ctx.fillStyle = i % 2 ? '#b5531c' : '#5a2f18';
          ctx.fill();
          ctx.restore();
        }
        ctx.beginPath();
        ctx.moveTo(x + 8, GROUND_Y - 58);
        ctx.quadraticCurveTo(x + w / 2, GROUND_Y - 150, x + w - 8, GROUND_Y - 58);
        inked(ctx, '#f0c75f', 3);
        drawPeekingEyes(ctx, x + w / 2 + 10, GROUND_Y - 96, t, run.farmer.suspicion > 60);
      } else drawHidePrompt(ctx, x + w / 2, GROUND_Y - 176, run && run.turkey.nearHide === thing, t);
      break;
    }
    case 'hide_table': {
      roundRect(ctx, x, GROUND_Y - 112, w, 16, 4);
      inked(ctx, '#7b4a2b', 3);
      ctx.beginPath();
      ctx.moveTo(x - 6, GROUND_Y - 100);
      ctx.lineTo(x + w + 6, GROUND_Y - 100);
      ctx.lineTo(x + w + 2, GROUND_Y - 6);
      ctx.lineTo(x - 2, GROUND_Y - 6);
      ctx.closePath();
      inked(ctx, '#e9d7b4', 3);
      ctx.fillStyle = 'rgba(179,32,58,0.75)';
      for (let i = 0; i < w; i += 32) ctx.fillRect(x - 4 + i, GROUND_Y - 100, 14, 94);
      // A roast pan with no turkey in it: the dinner they want.
      ellipse(ctx, x + w / 2, GROUND_Y - 120, 52, 12);
      inked(ctx, '#9aa6b2', 3);
      bigText(ctx, 'RESERVED', x + w / 2, GROUND_Y - 146, 15, '#fff3dc', { line: 3, shadow: false });
      const hidden = run && run.turkey.hidden && run.turkey.hideSpot === thing;
      if (hidden) drawPeekingEyes(ctx, x + w / 2, GROUND_Y - 30, t, run.farmer.suspicion > 60);
      else drawHidePrompt(ctx, x + w / 2, GROUND_Y - 190, run && run.turkey.nearHide === thing, t);
      break;
    }
    case 'corn':
      corn(ctx, x, y, t);
      break;
    case 'pie':
      pie(ctx, x, y, t);
      break;
    case 'feather':
      goldFeather(ctx, x, y, t);
      break;
    case 'gate':
      gate(ctx, x, thing.stage, t);
      break;
    case 'woods':
      woods(ctx, x, t);
      break;
    default:
      break;
  }
}

function drawHidePrompt(ctx, x, y, active, t) {
  ctx.save();
  ctx.globalAlpha = active ? 1 : 0.55;
  const s = active ? 1 + Math.sin(t * 10) * 0.06 : 0.85;
  ctx.translate(x, y);
  ctx.scale(s, s);
  roundRect(ctx, -54, -18, 108, 36, 10);
  inked(ctx, active ? '#ffe27a' : '#fff3dc', 3);
  ctx.font = `18px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = INK;
  ctx.fillText('E  HIDE', 0, 1);
  ctx.restore();
}
