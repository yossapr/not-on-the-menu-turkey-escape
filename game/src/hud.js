// The HUD over a run: lives as tail feathers, the score and best, the trail from farmyard to woods
// with the turkey and the farmer on it, the farmer's distance and danger, stamina, the stage banner,
// and the warnings that make every danger readable before it lands (knife lane, lunge, hiding).
import { FARMER, FINISH_M, FONT, FONT_BODY, KNIFE, PALETTE, STAGES, TURKEY, VIEW } from './config.js';
import { bigText, circle, ellipse, inked, INK, plainText, roundRect } from './draw/paint.js';
import { drawCarvingKnife } from './draw/farmerArt.js';
import { farmerGap } from './farmer.js';
import { metres } from './world.js';

const STAGE_COLORS = ['#7f8f34', '#a8322a', '#e0873a', '#5a3d6b'];

function panel(ctx, x, y, w, h, fill = 'rgba(42,26,18,0.78)') {
  roundRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#f7e3bf';
  ctx.stroke();
}

export function drawFeatherIcon(ctx, x, y, size, full) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.35);
  ctx.beginPath();
  ctx.moveTo(0, size);
  ctx.bezierCurveTo(-size * 0.6, size * 0.2, -size * 0.45, -size * 0.8, 0, -size);
  ctx.bezierCurveTo(size * 0.45, -size * 0.8, size * 0.6, size * 0.2, 0, size);
  inked(ctx, full ? '#b5531c' : 'rgba(255,243,220,0.15)', 2.5);
  if (full) {
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.bezierCurveTo(-size * 0.45, -size * 0.8, -size * 0.5, -size * 0.3, -size * 0.42, -size * 0.2);
    ctx.lineTo(size * 0.42, -size * 0.2);
    ctx.bezierCurveTo(size * 0.5, -size * 0.3, size * 0.45, -size * 0.8, 0, -size);
    ctx.fillStyle = '#efae3f';
    ctx.fill();
    ctx.fillStyle = '#3a2012';
    ctx.fillRect(-size * 0.44, -size * 0.24, size * 0.88, size * 0.16);
  }
  ctx.strokeStyle = full ? '#fff3dc' : 'rgba(255,243,220,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, size * 1.25);
  ctx.lineTo(0, -size * 0.7);
  ctx.stroke();
  ctx.restore();
}

function lives(ctx, run) {
  panel(ctx, 16, 14, 236, 78);
  plainText(ctx, 'LIVES', 34, 34, 16, '#f7e3bf');
  const slots = Math.max(run.mode.lives, run.turkey.lives);
  const gap = slots > 4 ? 28 : 34;
  for (let i = 0; i < slots; i += 1) drawFeatherIcon(ctx, 104 + i * gap, 54, slots > 4 ? 19 : 22, i < run.turkey.lives);
}

function score(ctx, run, best) {
  panel(ctx, VIEW.width - 266, 14, 250, 78);
  plainText(ctx, 'SCORE', VIEW.width - 248, 34, 16, '#f7e3bf');
  bigText(ctx, run.score.toLocaleString('en-US'), VIEW.width - 30, 62, 38, '#ffe27a', { align: 'right', line: 6, shadow: false });
  plainText(ctx, `BEST ${Math.max(best, run.score).toLocaleString('en-US')}`, VIEW.width - 248, 80, 14, '#f7e3bf', 'left', FONT_BODY);
  if (run.combo > 1) bigText(ctx, `CORN x${Math.min(5, run.combo)}`, VIEW.width - 140, 116, 22, '#ffe27a', { line: 5 });
}

function trail(ctx, run) {
  const x = 300;
  const y = 58;
  const w = 680;
  panel(ctx, x - 24, 14, w + 48, 78);
  const stage = STAGES[run.stageIndex];
  plainText(ctx, `STAGE ${run.stageIndex + 1}/4 · ${stage.name.toUpperCase()}${run.mode.id === 'normal' ? '' : ' · ' + run.mode.name}`, x, 32, 17, '#ffe27a');
  const m = metres(run);
  plainText(ctx, `${Math.floor(m)} m / ${FINISH_M} m`, x + w, 32, 17, '#f7e3bf', 'right');
  STAGES.forEach((s, i) => {
    const sx = x + (s.from / FINISH_M) * w;
    const sw = ((s.to - s.from) / FINISH_M) * w;
    roundRect(ctx, sx + 1, y, sw - 2, 16, 6);
    ctx.fillStyle = STAGE_COLORS[i];
    ctx.fill();
  });
  roundRect(ctx, x, y, w, 16, 6);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#f7e3bf';
  ctx.stroke();
  // Farmer marker and turkey marker on the trail, the finish flag at the end.
  const fm = Math.max(0, m - farmerGap(run));
  const fx = x + Math.min(1, fm / FINISH_M) * w;
  circle(ctx, fx, y + 8, 11);
  inked(ctx, '#e6bb63', 2.5);
  ctx.fillStyle = '#b3203a';
  ctx.fillRect(fx - 9, y + 2, 18, 4);
  const tx = x + Math.min(1, m / FINISH_M) * w;
  circle(ctx, tx, y + 8, 12);
  inked(ctx, '#b7cde2', 2.5);
  circle(ctx, tx + 4, y + 5, 3);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(tx + 9, y + 6);
  ctx.lineTo(tx + 20, y + 9);
  ctx.lineTo(tx + 9, y + 12);
  inked(ctx, '#f2b632', 1.5);
  ctx.fillStyle = INK;
  ctx.fillRect(x + w + 6, y - 14, 3, 32);
  ctx.fillStyle = PALETTE.safe;
  ctx.beginPath();
  ctx.moveTo(x + w + 9, y - 14);
  ctx.lineTo(x + w + 28, y - 7);
  ctx.lineTo(x + w + 9, y);
  ctx.fill();
}

function farmerMeter(ctx, run, t) {
  const gap = Math.max(0, farmerGap(run));
  const danger = gap < 6;
  const x = 16;
  const y = 100;
  panel(ctx, x, y, 236, 84, danger ? `rgba(160,20,20,${0.75 + 0.2 * Math.sin(t * 14)})` : 'rgba(42,26,18,0.78)');
  plainText(ctx, 'FARMER', x + 18, y + 20, 16, '#f7e3bf');
  bigText(ctx, `${gap.toFixed(0)} m`, x + 218, y + 22, 24, danger ? '#ffffff' : gap < 11 ? '#ffb36b' : '#9be37a', { align: 'right', line: 5, shadow: false });
  const [label, color] = farmerMood(run);
  bigText(ctx, label, x + 18, y + 46, 17, color, { align: 'left', line: 4, shadow: false });
  const fill = Math.max(0, Math.min(1, 1 - gap / 22));
  roundRect(ctx, x + 18, y + 62, 200, 12, 6);
  ctx.fillStyle = 'rgba(255,243,220,0.2)';
  ctx.fill();
  if (fill > 0) {
    roundRect(ctx, x + 18, y + 62, 200 * fill, 12, 6);
    ctx.fillStyle = fill > 0.72 ? '#ff3b30' : fill > 0.5 ? '#ff9d2e' : '#9be37a';
    ctx.fill();
  }
}

/** What the farmer is up to, in words, for the HUD. */
function farmerMood(run) {
  const farmer = run.farmer;
  if (farmer.state === 'search') return ['SEARCHING...', '#ffe27a'];
  if (farmer.state === 'throw') return ['THROWING A KNIFE!', '#ff8a7a'];
  if (farmer.state === 'windup' || farmer.state === 'lunge') return ['CORNERING YOU!', '#ffffff'];
  if (farmer.state === 'trip') return ['SLIPPED IN MUD', '#9be37a'];
  if (farmer.state === 'stunned' || farmer.state === 'recover') return ['DAZED', '#9be37a'];
  if (farmer.confused > 0) return ['CONFUSED ??', '#9be37a'];
  if (farmerGap(run) > FARMER.furiousGap) return ['FURIOUS! SPEEDING UP', '#ffb36b'];
  return ['CHASING YOU', '#ffb36b'];
}

/** Red edges when the farmer is close: the screen itself says danger. */
function dangerVignette(ctx, run, t) {
  if (run.danger < 0.05 || run.over) return;
  const a = run.danger * (0.55 + 0.15 * Math.sin(t * 10));
  const g = ctx.createRadialGradient(640, 360, 260, 640, 360, 740);
  g.addColorStop(0, 'rgba(200,0,0,0)');
  g.addColorStop(1, `rgba(200,0,0,${a})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function stamina(ctx, run) {
  const x = 16;
  const y = 192;
  panel(ctx, x, y, 236, 50);
  plainText(ctx, 'STAMINA', x + 18, y + 25, 15, '#f7e3bf');
  const share = run.turkey.stamina / TURKEY.staminaMax;
  roundRect(ctx, x + 108, y + 18, 110, 14, 7);
  ctx.fillStyle = 'rgba(255,243,220,0.2)';
  ctx.fill();
  roundRect(ctx, x + 108, y + 18, Math.max(6, 110 * share), 14, 7);
  ctx.fillStyle = share >= TURKEY.dashCost / TURKEY.staminaMax ? '#5fcfe0' : '#7a8a99';
  ctx.fill();
}

/** Lane warning while the farmer winds up a throw: a red dashed lane, the knife icon and what to do. */
function knifeWarning(ctx, run, t) {
  const farmer = run.farmer;
  if (farmer.state !== 'throw') return;
  const y = farmer.lane === 'low' ? KNIFE.lowY : KNIFE.highY;
  const pulse = 0.5 + 0.5 * Math.sin(t * 22);
  ctx.save();
  ctx.globalAlpha = 0.45 + 0.4 * pulse;
  ctx.setLineDash([18, 12]);
  ctx.lineDashOffset = -t * 200;
  ctx.strokeStyle = '#ff3b30';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, y);
  ctx.lineTo(VIEW.width, y);
  ctx.stroke();
  ctx.restore();
  roundRect(ctx, 8, y - 26, 120, 52, 12);
  inked(ctx, '#ffde3b', 3);
  drawCarvingKnife(ctx, 34, y, 0, 70, 0);
  const action = farmer.lane === 'low' ? 'JUMP!' : 'SLIDE!';
  bigText(ctx, `KNIFE!  ${action}`, 300, y - 44, 30, '#ffe27a', { line: 6 });
}

function lungeWarning(ctx, run, t) {
  if (run.farmer.state !== 'windup' || run.turkey.hidden) return;
  const s = 1 + Math.sin(t * 20) * 0.06;
  ctx.save();
  ctx.translate(Math.max(330, run.turkey.x - run.cameraX), 230);
  ctx.scale(s, s);
  bigText(ctx, 'CORNERED! JUMP!', 0, 0, 40, '#ff6a5a', { line: 8 });
  ctx.restore();
}

/** An arrow at the left edge when the farmer is off screen. */
function offscreenFarmer(ctx, run, t) {
  const sx = run.farmer.x - run.cameraX;
  if (sx > -30) return;
  const y = 470;
  ctx.save();
  ctx.translate(14, y);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(26, -22);
  ctx.lineTo(26, 22);
  ctx.closePath();
  inked(ctx, '#ffde3b', 3);
  circle(ctx, 54, 0, 24);
  inked(ctx, '#f0b487', 3);
  ellipse(ctx, 54, -20, 34, 7);
  inked(ctx, '#e6bb63', 2.5);
  ctx.fillStyle = '#b5652f';
  ellipse(ctx, 58, 14, 16, 9);
  ctx.fill();
  bigText(ctx, `${Math.max(0, farmerGap(run)).toFixed(0)} m`, 54, 46, 20, '#ffe27a', { line: 5, shadow: false });
  ctx.restore();
}

function hidingOverlay(ctx, run, t) {
  if (!run.turkey.hidden) return;
  const g = ctx.createRadialGradient(run.turkey.x - run.cameraX, 520, 100, run.turkey.x - run.cameraX, 520, 700);
  g.addColorStop(0, 'rgba(10,6,20,0)');
  g.addColorStop(1, 'rgba(10,6,20,0.6)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const x = VIEW.width / 2;
  panel(ctx, x - 220, 240, 440, 92);
  bigText(ctx, 'HIDING...', x, 266, 26, '#9be37a', { line: 5, shadow: false });
  const s = run.farmer.suspicion / 100;
  roundRect(ctx, x - 190, 288, 380, 18, 9);
  ctx.fillStyle = 'rgba(255,243,220,0.2)';
  ctx.fill();
  if (s > 0) {
    roundRect(ctx, x - 190, 288, 380 * s, 18, 9);
    ctx.fillStyle = s > 0.7 ? '#ff3b30' : '#ffb36b';
    ctx.fill();
  }
  plainText(ctx, 'SUSPICION', x - 190, 318, 13, '#f7e3bf');
  plainText(ctx, 'E / -> to sneak out', x + 190, 318, 13, '#f7e3bf', 'right', FONT_BODY);
}

function stageBanner(ctx, run) {
  if (run.stageBanner <= 0) return;
  const t = run.stageBanner;
  const alpha = Math.min(1, t * 2, (2.6 - t) * 4);
  const stage = STAGES[run.stageIndex];
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  const y = 250;
  ctx.fillStyle = 'rgba(42,26,18,0.72)';
  ctx.fillRect(0, y - 56, VIEW.width, 120);
  ctx.fillStyle = STAGE_COLORS[run.stageIndex];
  ctx.fillRect(0, y - 56, VIEW.width, 8);
  ctx.fillRect(0, y + 56, VIEW.width, 8);
  bigText(ctx, `STAGE ${run.stageIndex + 1}: ${stage.name.toUpperCase()}`, VIEW.width / 2, y - 10, 50, '#ffe27a', { line: 9 });
  bigText(ctx, stage.tagline, VIEW.width / 2, y + 36, 24, '#fff3dc', { line: 5, shadow: false });
  ctx.restore();
}

function controlsHint(ctx, run) {
  if (run.time > 7) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, (7 - run.time) / 1.5);
  panel(ctx, 340, 640, 600, 56);
  plainText(ctx, 'SPACE jump/flap   DOWN slide   -> sprint   SHIFT dash   E hide', 640, 668, 16, '#fff3dc', 'center');
  ctx.restore();
}

export function drawHud(ctx, run, best, t) {
  dangerVignette(ctx, run, t);
  hidingOverlay(ctx, run, t);
  knifeWarning(ctx, run, t);
  lungeWarning(ctx, run, t);
  offscreenFarmer(ctx, run, t);
  lives(ctx, run);
  farmerMeter(ctx, run, t);
  stamina(ctx, run);
  trail(ctx, run);
  score(ctx, run, best);
  stageBanner(ctx, run);
  controlsHint(ctx, run);
  if (run.fx.flash > 0) {
    ctx.save();
    ctx.globalAlpha = run.fx.flash * 0.5;
    ctx.fillStyle = run.fx.flashColor;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.restore();
  }
}

export { panel };
