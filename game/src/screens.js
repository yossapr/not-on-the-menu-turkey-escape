// The menus around a run: the title screen with the cast and the controls, how-to-play, pause, and
// the end screen for CAUGHT or ESCAPED with the run's stats, a rank and restart. Buttons work with
// the mouse (hover and click) and every one has a key.
import { FEATS, FINISH_M, FONT, FONT_BODY, GROUND_Y, PALETTE, RANKS, STAGES, VIEW } from './config.js';
import { bigText, circle, glow, inked, INK, plainText, roundRect } from './draw/paint.js';
import { paintStage } from './draw/sceneryArt.js';
import { drawPeekingEyes, drawTurkey } from './draw/turkeyArt.js';
import { drawCarvingKnife, drawFarmer, drawBubble } from './draw/farmerArt.js';
import { drawOven } from './draw/propsArt.js';
import { drawFeatherIcon, panel } from './hud.js';

export function createUi() {
  return { buttons: [], hover: null };
}

/** Lay out a button for this frame; the main loop checks clicks against `ui.buttons`. */
function button(ctx, ui, mouse, label, hint, x, y, w, h, action, primary = false) {
  const over = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
  ui.buttons.push({ x, y, w, h, action });
  if (over) ui.hover = action;
  ctx.save();
  const lift = over ? -3 : 0;
  roundRect(ctx, x, y + 6, w, h, 16);
  ctx.fillStyle = 'rgba(42,26,18,0.6)';
  ctx.fill();
  roundRect(ctx, x, y + lift, w, h, 16);
  inked(ctx, primary ? (over ? '#ffd76a' : '#f3b53f') : over ? '#fff8ea' : '#f7e3bf', 4);
  bigText(ctx, label, x + w / 2 - (hint ? 26 : 0), y + h / 2 + lift, primary ? 30 : 22, primary ? PALETTE.ink : PALETTE.ink, { stroke: primary ? '#fff3dc' : '#fff8ea', line: 2, shadow: false });
  if (hint) keycap(ctx, x + w - 58, y + h / 2 + lift - 17, hint, 44);
  ctx.restore();
}

export function keycap(ctx, x, y, label, w = 40) {
  roundRect(ctx, x, y + 4, w, 34, 7);
  ctx.fillStyle = '#5a3a26';
  ctx.fill();
  roundRect(ctx, x, y, w, 34, 7);
  inked(ctx, '#fff8ea', 2.5);
  ctx.font = `${label.length > 3 ? 13 : 16}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = INK;
  ctx.fillText(label, x + w / 2, y + 18);
}

function logo(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.02);
  // A diner menu card behind the title, the red "NOT" stamped across it.
  roundRect(ctx, -420, -70, 840, 150, 22);
  inked(ctx, '#fff3dc', 6);
  ctx.strokeStyle = '#b3203a';
  ctx.lineWidth = 3;
  roundRect(ctx, -406, -56, 812, 122, 16);
  ctx.stroke();
  bigText(ctx, 'NOT ON THE MENU!', 0, -6, 78, '#e8781e', { line: 12 });
  ctx.save();
  ctx.translate(-300, -8);
  ctx.rotate(-0.16);
  ctx.restore();
  roundRect(ctx, -300, 46, 600, 44, 12);
  inked(ctx, '#b3203a', 4);
  bigText(ctx, "A TURKEY'S GREAT THANKSGIVING ESCAPE", 0, 68, 22, '#fff3dc', { line: 4, shadow: false });
  ctx.restore();
}

/** The title screen: the farmyard at sunset, Tom the turkey, Farmer Bramble, the oven and the knife. */
export function drawTitle(ctx, ui, mouse, t, records, muted, mode) {
  ui.buttons.length = 0;
  ui.hover = null;
  paintStage(ctx, 'farmyard', t * 40, t);
  ctx.fillStyle = 'rgba(42,26,18,0.18)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // The cast.
  glow(ctx, 610, 520, 160, 'rgba(255,120,30,0.5)', 0.6 + 0.3 * Math.sin(t * 6));
  drawOven(ctx, 540, GROUND_Y, 'blast', 0.5, t, 1);
  bigText(ctx, 'THE OVEN', 615, 440, 20, '#ffe27a', { line: 5 });
  drawFarmer(ctx, 1040, GROUND_Y, 'loom', t, { scale: 1.45 });
  drawBubble(ctx, 930, 236, 'DINNER TIME!', 1.1);
  bigText(ctx, 'FARMER BRAMBLE', 1040, 626, 20, '#ffe27a', { line: 5 });
  drawTurkey(ctx, 250, GROUND_Y, 'strut', t, { scale: 2.0, mood: 'determined' });
  bigText(ctx, 'TOM GOBBLESON (YOU)', 250, 626, 20, '#ffe27a', { line: 5 });
  ctx.save();
  ctx.translate(410, GROUND_Y + 6);
  ctx.rotate(Math.sin(t * 30) * 0.03);
  drawCarvingKnife(ctx, 0, -66, Math.PI / 2, 78, 0.6);
  ctx.restore();
  bigText(ctx, 'CARVING KNIFE', 410, 500, 18, '#ffe27a', { line: 5 });

  logo(ctx, VIEW.width / 2, 106, t);
  button(ctx, ui, mouse, 'START ESCAPE', 'ENTER', 470, 222, 340, 70, 'start', true);
  button(ctx, ui, mouse, 'HOW TO PLAY', 'H', 470, 304, 340, 52, 'help');
  button(ctx, ui, mouse, `MODE: ${mode.name}`, null, 470, 366, 204, 50, 'mode');
  button(ctx, ui, mouse, muted ? 'SFX: OFF' : 'SFX: ON', null, 684, 366, 126, 50, 'mute');

  // Records, top corners.
  panel(ctx, 1076, 14, 190, 96);
  plainText(ctx, 'BEST SCORE', 1092, 32, 13, '#f7e3bf');
  bigText(ctx, (records.best || 0).toLocaleString('en-US'), 1250, 54, 24, '#ffe27a', { align: 'right', line: 5, shadow: false });
  plainText(ctx, 'FEATS', 1092, 88, 12, '#f7e3bf');
  featBadges(ctx, 1150, 88, records.feats || []);
  panel(ctx, 14, 14, 190, 96);
  plainText(ctx, 'ESCAPES', 30, 32, 13, '#f7e3bf');
  bigText(ctx, `${records.escapes || 0} / ${records.runs || 0}`, 188, 54, 24, '#9be37a', { align: 'right', line: 5, shadow: false });
  plainText(ctx, 'runs that reached the woods', 30, 88, 11, '#f7e3bf', 'left', FONT_BODY);

  // Controls strip.
  ctx.fillStyle = 'rgba(42,26,18,0.85)';
  ctx.fillRect(0, 648, VIEW.width, 72);
  const items = [
    ['<- ->', 'BRAKE / SPRINT'],
    ['SPACE', 'JUMP + FLAP'],
    ['DOWN', 'SLIDE'],
    ['SHIFT', 'DASH'],
    ['E', 'HIDE'],
    ['CLICK', 'JUMP / MENUS'],
  ];
  let x = 36;
  for (const [key, text] of items) {
    keycap(ctx, x, 666, key, key.length > 2 ? 64 : 40);
    plainText(ctx, text, x + (key.length > 2 ? 74 : 50), 684, 15, '#fff3dc');
    ctx.font = `15px ${FONT}`;
    x += (key.length > 2 ? 74 : 50) + ctx.measureText(text).width + 34;
  }
}

/** A row of six small medals, lit for each feat unlocked. */
function featBadges(ctx, x, y, unlocked) {
  FEATS.forEach((feat, i) => {
    const on = unlocked.includes(feat.id);
    circle(ctx, x + i * 21, y, 8);
    inked(ctx, on ? '#f3b53f' : 'rgba(255,243,220,0.18)', 2);
    if (on) plainText(ctx, '*', x + i * 21, y + 3, 14, PALETTE.ink, 'center');
  });
}

function checkBox(ctx, x, y, state) {
  roundRect(ctx, x - 11, y - 11, 22, 22, 5);
  inked(ctx, state === 'new' ? '#9be37a' : state === 'old' ? '#c9b48e' : 'rgba(255,243,220,0.12)', 2.5);
  if (state) {
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 6, y);
    ctx.lineTo(x - 1, y + 5);
    ctx.lineTo(x + 7, y - 6);
    ctx.stroke();
    ctx.lineCap = 'butt';
  }
}

function howToRow(ctx, y, drawIcon, title, text) {
  roundRect(ctx, 150, y, 980, 78, 14);
  ctx.fillStyle = 'rgba(255,243,220,0.1)';
  ctx.fill();
  drawIcon(ctx, 210, y + 40);
  plainText(ctx, title, 290, y + 24, 22, '#ffe27a');
  plainText(ctx, text, 290, y + 54, 17, '#fff3dc', 'left', FONT_BODY);
}

export function drawHowTo(ctx, ui, mouse, t) {
  ui.buttons.length = 0;
  ui.hover = null;
  paintStage(ctx, 'barn', t * 30, t);
  ctx.fillStyle = 'rgba(30,18,12,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  bigText(ctx, 'HOW TO ESCAPE', VIEW.width / 2, 52, 48, '#e8781e', { line: 9 });
  howToRow(ctx, 96, (c, x, y) => drawFarmer(c, x, y + 36, 'chase', t, { scale: 0.34, shadow: false }), 'OUTRUN FARMER BRAMBLE', 'Hold -> to sprint (stamina), SHIFT to dash. Tripping lets him close in. He lunges when near: JUMP!');
  howToRow(ctx, 182, (c, x, y) => drawCarvingKnife(c, x - 36, y, -0.3, 76, 0.5), 'DODGE THE CARVING KNIFE', 'A red lane flashes before he throws. Low lane: JUMP. High lane: SLIDE (DOWN). Close shave = +150.');
  howToRow(ctx, 268, (c, x, y) => drawOven(c, x - 34, y + 30, 'closed', 0, t, 0.45), 'MIND THE OVEN', 'It glows, then blasts fire out of its door. Jump it while closed, or flap over the flame.');
  howToRow(ctx, 354, (c, x, y) => {
    c.beginPath();
    c.moveTo(x - 38, y + 24);
    c.quadraticCurveTo(x, y - 46, x + 38, y + 24);
    c.closePath();
    inked(c, '#e7b84f', 3);
    drawPeekingEyes(c, x + 2, y + 4, t, false);
  }, 'HIDE IN HAY OR UNDER TABLES (E)', 'He slows down to search. Sneak out before SUSPICION fills and he is confused for a while.');
  howToRow(ctx, 440, (c, x, y) => drawFeatherIcon(c, x, y, 24, true), 'FEATHERS ARE LIVES', 'Knives, flames and grabs cost a feather. Lose them all and you are CAUGHT. Golden feathers give one back.');
  howToRow(ctx, 526, (c, x, y) => {
    c.fillStyle = '#3b2416';
    c.fillRect(x - 4, y, 8, 28);
    circle(c, x, y - 6, 24);
    inked(c, '#d9582b', 3);
  }, 'FOUR STAGES TO FREEDOM, THREE MODES, SIX FEATS', `${STAGES.map((s) => s.name.replace('The ', '')).join(' > ')} > The Woods (${FINISH_M} m).  TAB: Easy / Normal / Hard.`);
  button(ctx, ui, mouse, 'START ESCAPE', 'ENTER', 470, 626, 340, 66, 'start', true);
  button(ctx, ui, mouse, 'BACK', 'ESC', 160, 632, 220, 54, 'back');
}

export function drawPause(ctx, ui, mouse) {
  ui.buttons.length = 0;
  ui.hover = null;
  ctx.fillStyle = 'rgba(20,12,8,0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  bigText(ctx, 'PAUSED', VIEW.width / 2, 230, 72, '#ffe27a', { line: 10 });
  button(ctx, ui, mouse, 'RESUME', 'ESC', 470, 300, 340, 64, 'resume', true);
  button(ctx, ui, mouse, 'RESTART RUN', 'R', 470, 380, 340, 56, 'restart');
  button(ctx, ui, mouse, 'MAIN MENU', 'H', 470, 452, 340, 56, 'menu');
}

export function rankFor(run, metres) {
  const share = run.over === 'escaped' ? 1 : Math.min(0.999, metres / FINISH_M);
  return RANKS.find((r) => share >= r.min);
}

function statRow(ctx, x, y, label, value, color = '#fff3dc', width = 400) {
  plainText(ctx, label, x, y, 18, '#f7e3bf', 'left', FONT_BODY);
  bigText(ctx, value, x + width, y, 24, color, { align: 'right', line: 5, shadow: false });
}

/** The end screen: CAUGHT (the farmer holds Tom by the legs, the oven waits) or ESCAPED (the woods). */
export function drawEnd(ctx, ui, mouse, run, metres, record, t) {
  ui.buttons.length = 0;
  ui.hover = null;
  const caught = run.over === 'caught';
  const stage = STAGES[run.stageIndex];
  if (caught) {
    paintStage(ctx, stage.id === 'farmyard' || stage.id === 'barn' ? stage.id : 'kitchen', run.cameraX, t);
    ctx.fillStyle = 'rgba(40,10,6,0.45)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    glow(ctx, 130, 520, 220, 'rgba(255,120,30,0.7)', 0.8 + 0.2 * Math.sin(t * 5));
    drawOven(ctx, 40, GROUND_Y, 'warn', 0.3, t, 1.1);
    bigText(ctx, 'PREHEATED!', 122, 652, 26, '#ffe27a', { line: 5 });
    drawFarmer(ctx, 420, GROUND_Y, 'grab', t, { scale: 1.35, holding: true, facing: -1, bubble: 'GOTCHA, DINNER!' });
  } else {
    paintStage(ctx, 'patch', run.cameraX, t);
    ctx.fillStyle = 'rgba(10,20,10,0.25)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    for (let i = 0; i < 5; i += 1) {
      ctx.fillStyle = '#3b2416';
      ctx.fillRect(20 + i * 110, 300, 18, 304);
      circle(ctx, 29 + i * 110, 290, 70);
      inked(ctx, ['#2f4a24', '#c4561f', '#3d5c2a', '#e0902e', '#2f4a24'][i], 3);
    }
    drawTurkey(ctx, 290, GROUND_Y - Math.abs(Math.sin(t * 5)) * 30, 'cheer', t, { scale: 2.1, mood: 'happy', groundY: GROUND_Y });
    drawFarmer(ctx, 560, GROUND_Y, 'gasp', t, { scale: 0.75, bubble: 'Next year...' });
    for (let i = 0; i < 12; i += 1) {
      const a = t * 2 + i;
      ctx.fillStyle = ['#ffe27a', '#e8781e', '#b3203a', '#9be37a'][i % 4];
      ctx.fillRect(100 + ((i * 97 + t * 60) % 520), (i * 53 + t * 120) % 600, 10, 6 + Math.sin(a) * 4);
    }
  }

  // Result panel.
  const px = 640;
  panel(ctx, px, 40, 600, 640, 'rgba(42,26,18,0.88)');
  bigText(ctx, caught ? 'CAUGHT!' : 'ESCAPED!', px + 300, 104, 86, caught ? '#ff5a4a' : '#9be37a', { line: 12 });
  plainText(ctx, caught ? 'Farmer Bramble got his Thanksgiving dinner...' : 'Tom made it to the woods. Not on the menu this year!', px + 300, 160, 19, '#fff3dc', 'center', FONT_BODY);
  const rank = rankFor(run, metres);
  roundRect(ctx, px + 110, 186, 380, 70, 16);
  inked(ctx, '#f3b53f', 4);
  plainText(ctx, 'ESCAPE RANK', px + 300, 204, 14, PALETTE.ink, 'center');
  bigText(ctx, rank.title, px + 300, 234, 32, PALETTE.ink, { stroke: '#fff3dc', line: 2, shadow: false });
  const sx = px + 100;
  const cx = px + 34;
  statRow(ctx, cx, 286, 'Distance', `${Math.floor(Math.min(metres, FINISH_M))} m`, '#fff3dc', 250);
  statRow(ctx, cx, 322, 'Reached', caught ? stage.name.replace('The ', '') : 'The Woods', '#ffe27a', 250);
  statRow(ctx, cx, 358, 'Corn', `${run.corn}`, '#fff3dc', 250);
  statRow(ctx, cx, 394, 'Close shaves', `${run.closeShaves}`, '#fff3dc', 250);
  statRow(ctx, cx, 430, 'Mode', run.mode.name, '#fff3dc', 250);
  // Feats: this run's in green, earlier runs' in tan, the rest still to win.
  const fx = px + 316;
  const unlocked = record.feats || [];
  const fresh = record.fresh || [];
  plainText(ctx, `FEATS ${unlocked.length}/${FEATS.length}`, fx, 280, 16, '#ffe27a');
  FEATS.forEach((feat, i) => {
    const y = 306 + i * 27;
    const state = fresh.includes(feat.id) ? 'new' : unlocked.includes(feat.id) ? 'old' : '';
    checkBox(ctx, fx + 11, y, state);
    plainText(ctx, feat.text, fx + 30, y + 1, 15, state ? '#fff3dc' : 'rgba(255,243,220,0.55)', 'left', FONT_BODY);
  });
  ctx.strokeStyle = 'rgba(247,227,191,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(sx, 468);
  ctx.lineTo(sx + 400, 468);
  ctx.stroke();
  statRow(ctx, sx, 496, 'SCORE', run.score.toLocaleString('en-US'), '#ffe27a');
  statRow(ctx, sx, 532, record.isBest ? 'NEW BEST!' : 'Best', record.best.toLocaleString('en-US'), record.isBest ? '#9be37a' : '#fff3dc');
  button(ctx, ui, mouse, 'RUN AGAIN', 'R', px + 40, 570, 300, 74, 'restart', true);
  button(ctx, ui, mouse, 'MENU', 'ESC', px + 360, 576, 200, 62, 'menu');
  plainText(ctx, rank.note, px + 300, 662, 15, '#f7e3bf', 'center', FONT_BODY);
}

export { drawBubble };
