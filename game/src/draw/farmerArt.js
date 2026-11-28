// Farmer Bramble drawn in code: straw hat with a red band, bushy ginger beard, red plaid shirt,
// blue overalls with brass buttons, big boots, and the carving knife he means to use. Poses follow
// his AI states: chase, throw, windup, lunge, recover, trip, search (with lantern), stunned, grab
// (holding the caught turkey), gasp (left behind) and loom (title screen).
import { circle, ellipse, glow, inked, INK, roundRect, shadowOval } from './paint.js';
import { drawTurkey } from './turkeyArt.js';

const C = {
  skin: '#f0b487',
  skinShade: '#d48e66',
  nose: '#e0705e',
  beard: '#b5652f',
  beardDark: '#8a4620',
  plaid: '#b8332a',
  plaidDark: '#6e1a16',
  denim: '#3f5f8f',
  denimDark: '#2c4468',
  boot: '#4a2a17',
  straw: '#e6bb63',
  strawDark: '#b98a3a',
  band: '#b3203a',
  brass: '#f3c24f',
  steel: '#dfe6ee',
  steelDark: '#8d9aa8',
  handle: '#6b3d22',
};

/** A carving knife with its tip pointing along +x; length in pixels. */
export function drawCarvingKnife(ctx, x, y, angle, length = 80, gleam = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const handle = length * 0.32;
  roundRect(ctx, -handle, -6, handle, 12, 5);
  inked(ctx, C.handle, 2.5);
  ctx.fillStyle = C.brass;
  circle(ctx, -handle * 0.7, 0, 2.2);
  ctx.fill();
  circle(ctx, -handle * 0.3, 0, 2.2);
  ctx.fill();
  roundRect(ctx, -3, -9, 7, 18, 2);
  inked(ctx, C.steelDark, 2);
  const blade = length - handle;
  ctx.beginPath();
  ctx.moveTo(4, -8);
  ctx.lineTo(blade * 0.85, -6);
  ctx.quadraticCurveTo(blade + 6, -4, blade + 8, 2);
  ctx.lineTo(4, 7);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, -8, 0, 8);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.5, C.steel);
  g.addColorStop(1, C.steelDark);
  inked(ctx, g, 2.5);
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(10, -3);
  ctx.lineTo(blade * 0.8, -2);
  ctx.stroke();
  if (gleam > 0) glow(ctx, blade * 0.6, -2, 26, 'rgba(255,255,255,0.9)', gleam);
  ctx.restore();
}

function plaidFill(ctx, x, y, w, h) {
  ctx.save();
  ctx.clip();
  ctx.fillStyle = C.plaid;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(110,26,22,0.55)';
  for (let i = x; i < x + w; i += 16) ctx.fillRect(i, y, 6, h);
  for (let j = y; j < y + h; j += 16) ctx.fillRect(x, j, w, 6);
  ctx.fillStyle = 'rgba(255,210,170,0.25)';
  for (let i = x + 10; i < x + w; i += 16) ctx.fillRect(i, y, 1.5, h);
  ctx.restore();
}

function limb(ctx, x1, y1, x2, y2, x3, y3, width, color) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = width + 6;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.lineCap = 'butt';
}

function boot(ctx, x, y, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  roundRect(ctx, -12, -12, 36, 20, 8);
  inked(ctx, C.boot, 3);
  ctx.restore();
}

function hand(ctx, x, y) {
  circle(ctx, x, y, 10);
  inked(ctx, C.skin, 3);
}

function headAndHat(ctx, x, y, face, t) {
  ctx.save();
  ctx.translate(x, y);
  // Ears and face.
  circle(ctx, -20, 0, 8);
  inked(ctx, C.skinShade, 3);
  ellipse(ctx, 0, 0, 25, 27);
  inked(ctx, C.skin, 3);
  // Beard: a bushy cloud around the jaw.
  ctx.beginPath();
  ctx.moveTo(-22, 2);
  ctx.quadraticCurveTo(-26, 30, -8, 38);
  ctx.quadraticCurveTo(4, 46, 16, 36);
  ctx.quadraticCurveTo(32, 26, 26, 4);
  ctx.quadraticCurveTo(14, 16, 0, 12);
  ctx.quadraticCurveTo(-12, 12, -22, 2);
  ctx.closePath();
  inked(ctx, C.beard, 3);
  ctx.strokeStyle = C.beardDark;
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-14 + i * 8, 20);
    ctx.lineTo(-12 + i * 8, 32);
    ctx.stroke();
  }
  // Mouth by face.
  ctx.fillStyle = INK;
  ctx.beginPath();
  if (face === 'grin') {
    ctx.arc(10, 14, 9, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(4, 14, 12, 3);
  } else if (face === 'shout' || face === 'alarm') {
    ellipse(ctx, 12, 18, 7, 8);
    ctx.fill();
  } else if (face === 'puff') {
    ellipse(ctx, 12, 18, 5, 4);
    ctx.fill();
  } else {
    ctx.fillRect(4, 15, 14, 4);
  }
  // Mustache and nose.
  ctx.beginPath();
  ctx.moveTo(-4, 10);
  ctx.quadraticCurveTo(10, 0, 26, 10);
  ctx.quadraticCurveTo(10, 8, -4, 10);
  inked(ctx, C.beardDark, 2.5);
  circle(ctx, 18, 2, 8);
  inked(ctx, C.nose, 2.5);
  // Eyes and brows.
  const eyeY = -8;
  if (face === 'stars') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    for (const ex of [2, 16]) {
      ctx.beginPath();
      ctx.moveTo(ex - 4, eyeY - 4);
      ctx.lineTo(ex + 4, eyeY + 4);
      ctx.moveTo(ex + 4, eyeY - 4);
      ctx.lineTo(ex - 4, eyeY + 4);
      ctx.stroke();
    }
  } else {
    const big = face === 'alarm' ? 6 : 4.5;
    for (const ex of [2, 16]) {
      circle(ctx, ex, eyeY, big);
      inked(ctx, '#fff', 2);
      circle(ctx, ex + 1.5, eyeY, big * 0.5);
      ctx.fillStyle = INK;
      ctx.fill();
    }
    ctx.strokeStyle = C.beardDark;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (face === 'angry' || face === 'shout') {
      ctx.moveTo(-5, -20);
      ctx.lineTo(8, -14);
      ctx.moveTo(11, -14);
      ctx.lineTo(23, -19);
    } else if (face === 'puzzled') {
      ctx.moveTo(-5, -16);
      ctx.lineTo(8, -16);
      ctx.moveTo(11, -22);
      ctx.lineTo(23, -18);
    } else {
      ctx.moveTo(-5, -20);
      ctx.lineTo(8, -22);
      ctx.moveTo(11, -22);
      ctx.lineTo(23, -20);
    }
    ctx.stroke();
    ctx.lineCap = 'butt';
  }
  // Straw hat: brim, crown, red band, weave lines.
  ctx.save();
  ctx.rotate(-0.06);
  ellipse(ctx, 2, -22, 46, 10);
  inked(ctx, C.straw, 3);
  ctx.beginPath();
  ctx.moveTo(-22, -24);
  ctx.quadraticCurveTo(-22, -52, 2, -52);
  ctx.quadraticCurveTo(26, -52, 26, -24);
  ctx.closePath();
  inked(ctx, C.straw, 3);
  ctx.fillStyle = C.band;
  ctx.fillRect(-22, -32, 48, 8);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.strokeRect(-22, -32, 48, 8);
  ctx.strokeStyle = C.strawDark;
  ctx.lineWidth = 1.5;
  for (let i = -16; i < 24; i += 7) {
    ctx.beginPath();
    ctx.moveTo(i, -50);
    ctx.lineTo(i + 2, -34);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

function torso(ctx) {
  // Shirt (belly) then the overall bib, straps and buttons.
  ellipse(ctx, 0, -132, 42, 50);
  ctx.save();
  plaidFill(ctx, -44, -184, 88, 104);
  ctx.restore();
  ellipse(ctx, 0, -132, 42, 50);
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-30, -150);
  ctx.lineTo(30, -150);
  ctx.lineTo(38, -96);
  ctx.quadraticCurveTo(0, -78, -38, -96);
  ctx.closePath();
  inked(ctx, C.denim, 3);
  roundRect(ctx, -14, -138, 28, 20, 4);
  inked(ctx, C.denimDark, 2);
  ctx.strokeStyle = C.denimDark;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-24, -150);
  ctx.lineTo(-20, -178);
  ctx.moveTo(24, -150);
  ctx.lineTo(18, -178);
  ctx.stroke();
  for (const bx of [-24, 24]) {
    circle(ctx, bx, -148, 5);
    inked(ctx, C.brass, 2);
  }
}

/**
 * Draw the farmer with his boots on (x, y). `state` is his AI state (or a title pose) and `t` his
 * animation clock. Options: scale, facing, bubble text, lantern glow, a held turkey.
 */
export function drawFarmer(ctx, x, y, state, t, options = {}) {
  const scale = options.scale ?? 1;
  const facing = options.facing ?? 1;
  ctx.save();
  if (options.shadow !== false) shadowOval(ctx, x, y, 130 * scale, 0.3);
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);

  const running = ['chase', 'throw', 'windup', 'recover', 'trip', 'gasp'].includes(state);
  const speed = state === 'search' ? 6 : state === 'recover' ? 8 : 12;
  const s = Math.sin(t * speed);
  let rot = 0;
  let face = 'angry';
  if (state === 'lunge') rot = 1.05;
  else if (state === 'windup') rot = -0.12;
  else if (state === 'trip') rot = 0.5 + Math.sin(t * 14) * 0.1;
  else if (state === 'chase' || state === 'throw') rot = 0.1;
  else if (state === 'gasp') rot = 0.38;
  if (state === 'windup' || state === 'lunge') face = 'shout';
  if (state === 'trip') face = 'alarm';
  if (state === 'search') face = 'puzzled';
  if (state === 'stunned') face = 'stars';
  if (state === 'grab' || state === 'loom') face = 'grin';
  if (state === 'gasp' || state === 'recover') face = 'puff';
  if (options.face) face = options.face;

  ctx.rotate(rot);
  const bob = running || state === 'search' ? Math.abs(s) * 5 : 0;
  ctx.translate(0, -bob);

  // Back arm, back leg, then the body, front leg and front arm.
  const legSwing = running || state === 'search' ? s * 0.7 : state === 'lunge' ? -0.9 : 0;
  const hipY = -92;
  const backKnee = { x: Math.sin(-legSwing) * 34, y: hipY + 40 };
  const backFoot = { x: Math.sin(-legSwing) * 34 - 6 + Math.max(0, s) * 10, y: -10 };
  const frontKnee = { x: Math.sin(legSwing) * 34 + 6, y: hipY + 40 };
  const frontFoot = { x: Math.sin(legSwing) * 34 + 2 + Math.max(0, -s) * 10, y: -10 };

  let backArm = { ex: -30, ey: -120, hx: -40 + s * 18, hy: -96 };
  let frontArm = { ex: 36, ey: -150, hx: 44, hy: -186 };
  let knifeAngle = -1.2;
  let knife = true;
  if (state === 'throw') {
    frontArm = { ex: 10, ey: -178, hx: -24, hy: -206 };
    knifeAngle = -2.4;
  } else if (state === 'windup') {
    backArm = { ex: -40, ey: -150, hx: -62, hy: -176 };
    frontArm = { ex: 50, ey: -150, hx: 70, hy: -176 };
    knifeAngle = -0.8;
  } else if (state === 'lunge') {
    backArm = { ex: 20, ey: -160, hx: 50, hy: -175 };
    frontArm = { ex: 46, ey: -140, hx: 80, hy: -150 };
    knifeAngle = 0;
    knife = false;
  } else if (state === 'search') {
    frontArm = { ex: 40, ey: -130, hx: 62, hy: -140 };
    knife = false;
  } else if (state === 'trip') {
    backArm = { ex: -40, ey: -160, hx: -54, hy: -196 };
    frontArm = { ex: 46, ey: -162, hx: 60, hy: -198 };
    knifeAngle = -1.8;
  } else if (state === 'stunned' || state === 'gasp') {
    backArm = { ex: -18, ey: -110, hx: 6, hy: -80 };
    frontArm = { ex: 30, ey: -112, hx: 26, hy: -78 };
    knife = state === 'stunned';
    knifeAngle = 0.4;
  } else if (state === 'grab') {
    frontArm = { ex: 52, ey: -150, hx: 78, hy: -176 };
    backArm = { ex: -36, ey: -130, hx: -50, hy: -160 };
    knifeAngle = -2.3;
  } else if (state === 'loom') {
    frontArm = { ex: 40, ey: -160, hx: 52, hy: -202 };
    backArm = { ex: -30, ey: -120, hx: -14, hy: -96 };
    knifeAngle = -1.4;
  }

  limb(ctx, -16, -160, backArm.ex, backArm.ey, backArm.hx, backArm.hy, 18, C.plaidDark);
  hand(ctx, backArm.hx, backArm.hy);
  if (state === 'grab') drawCarvingKnife(ctx, backArm.hx, backArm.hy, knifeAngle, 84, 0.6);
  limb(ctx, -8, hipY, backKnee.x - 8, backKnee.y, backFoot.x - 4, backFoot.y, 22, C.denimDark);
  boot(ctx, backFoot.x - 4, backFoot.y, 0);
  torso(ctx);
  limb(ctx, 8, hipY, frontKnee.x, frontKnee.y, frontFoot.x, frontFoot.y, 22, C.denim);
  boot(ctx, frontFoot.x, frontFoot.y, 0);
  headAndHat(ctx, 6, -204, face, t);

  if (state === 'search') {
    // The lantern's beam sweeping the floor ahead of him.
    const sweep = Math.sin(t * 1.6) * 0.25;
    ctx.save();
    ctx.translate(frontArm.hx + 8, frontArm.hy + 30);
    ctx.rotate(sweep);
    const beam = ctx.createLinearGradient(0, 0, 260, 0);
    beam.addColorStop(0, 'rgba(255,226,140,0.55)');
    beam.addColorStop(1, 'rgba(255,226,140,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(280, 40);
    ctx.lineTo(260, 150);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Lantern with a warm glow.
    glow(ctx, frontArm.hx + 8, frontArm.hy + 30, 120, 'rgba(255,214,120,0.55)');
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(frontArm.hx, frontArm.hy);
    ctx.lineTo(frontArm.hx + 6, frontArm.hy + 14);
    ctx.stroke();
    roundRect(ctx, frontArm.hx - 6, frontArm.hy + 14, 26, 32, 5);
    inked(ctx, '#ffe9a8', 3);
    circle(ctx, frontArm.hx + 7, frontArm.hy + 30, 6);
    ctx.fillStyle = '#ff9d2e';
    ctx.fill();
  }
  if (knife && state !== 'grab') drawCarvingKnife(ctx, frontArm.hx, frontArm.hy, knifeAngle, 88, state === 'throw' || state === 'loom' ? 0.8 : 0.3);
  limb(ctx, 16, -160, frontArm.ex, frontArm.ey, frontArm.hx, frontArm.hy, 18, C.plaid);
  hand(ctx, frontArm.hx, frontArm.hy);
  if (state === 'grab' && options.holding) {
    drawTurkey(ctx, frontArm.hx + 4, frontArm.hy - 4, 'dangle', t, { scale: 0.9, shadow: false });
    hand(ctx, frontArm.hx, frontArm.hy);
  }
  if (state === 'stunned') {
    for (let i = 0; i < 3; i += 1) {
      const a = t * 5 + (i * Math.PI * 2) / 3;
      drawStar(ctx, 6 + Math.cos(a) * 34, -262 + Math.sin(a) * 9, 8);
    }
  }
  ctx.restore();

  if (options.bubble) drawBubble(ctx, x + 10 * scale * facing, y - 300 * scale, options.bubble, scale);
}

function drawStar(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  inked(ctx, '#ffe066', 2);
}

/** A speech bubble over the farmer: "!" spotted, "?" searching, or a short shout. */
export function drawBubble(ctx, x, y, text, scale = 1) {
  ctx.save();
  const alarm = text === '!';
  const size = (text.length <= 2 ? 44 : 22) * Math.max(0.8, scale);
  ctx.font = `${size}px "Arial Black", Impact, sans-serif`;
  const w = Math.max(size * 1.3, ctx.measureText(text).width + 28);
  const h = size * 1.45;
  roundRect(ctx, x - w / 2, y - h / 2, w, h, 14);
  ctx.moveTo(x - 10, y + h / 2 - 1);
  ctx.lineTo(x - 2, y + h / 2 + 16);
  ctx.lineTo(x + 10, y + h / 2 - 1);
  inked(ctx, alarm ? '#ffde3b' : '#fff7e6', 3.5);
  ctx.fillStyle = alarm ? '#d0201f' : INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 2);
  ctx.restore();
}
