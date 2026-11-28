// Tom Gobbleson, the turkey, drawn in code: a fanned tail of banded feathers, a bronze body with
// scalloped breast feathers, barred wings, a blue-grey head with a red snood and wattle, and orange
// legs. Poses: run, dash, jump, flap, slide, stumble, hurt, strut (title), dangle (caught), cheer.
import { circle, ellipse, inked, INK, shadowOval } from './paint.js';

const C = {
  bodyDark: '#4e2914',
  body: '#7a4422',
  bronze: '#b8743a',
  rust: '#b5531c',
  band: '#3a2012',
  gold: '#efae3f',
  cream: '#f6e6c4',
  head: '#b7cde2',
  headShade: '#8fa9c2',
  red: '#d42a3e',
  redDark: '#9c1528',
  beak: '#f2b632',
  leg: '#e8892c',
};

function feather(ctx, len, width, angle) {
  ctx.save();
  ctx.rotate(angle);
  const leaf = (l, w) => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(l * 0.35, -w, l * 0.92, -w * 0.95, l, 0);
    ctx.bezierCurveTo(l * 0.92, w * 0.95, l * 0.35, w, 0, 0);
  };
  leaf(len, width);
  inked(ctx, C.gold, 2.5);
  leaf(len * 0.87, width * 0.96);
  ctx.fillStyle = C.band;
  ctx.fill();
  leaf(len * 0.8, width * 0.92);
  ctx.fillStyle = C.rust;
  ctx.fill();
  leaf(len * 0.62, width * 0.8);
  ctx.fillStyle = C.bodyDark;
  ctx.fill();
  ctx.strokeStyle = 'rgba(246,230,196,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(len * 0.2, 0);
  ctx.lineTo(len * 0.74, 0);
  ctx.stroke();
  ctx.restore();
}

function tailFan(ctx, px, py, from, to, count, len, width, flutter) {
  ctx.save();
  ctx.translate(px, py);
  for (let i = 0; i < count; i += 1) {
    const u = i / (count - 1);
    const a = from + (to - from) * u + Math.sin(flutter + i) * 0.03;
    feather(ctx, len * (0.9 + 0.1 * Math.sin(u * Math.PI)), width, a);
  }
  ctx.restore();
}

function body(ctx, x, y, rx, ry, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const g = ctx.createLinearGradient(0, -ry, 0, ry);
  g.addColorStop(0, C.body);
  g.addColorStop(1, C.bodyDark);
  ellipse(ctx, 0, 0, rx, ry);
  inked(ctx, g, 3);
  // Scalloped breast feathers, bronze tipped.
  ctx.save();
  ellipse(ctx, 0, 0, rx - 2, ry - 2);
  ctx.clip();
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const sx = rx * 0.15 + col * 11 - row * 4;
      const sy = -ry * 0.35 + row * 12;
      ctx.beginPath();
      ctx.arc(sx, sy, 7, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.strokeStyle = row % 2 ? C.bronze : C.gold;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.restore();
}

function wing(ctx, x, y, rot, spread) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  // Primary feathers fanning back from the wing, barred black and white like a wild turkey's.
  const count = 5;
  for (let i = count - 1; i >= 0; i -= 1) {
    ctx.save();
    ctx.rotate((i - 1.5) * (0.1 + 0.16 * spread));
    ctx.beginPath();
    ctx.moveTo(-6, -5);
    ctx.quadraticCurveTo(-34, -9, -50 - spread * 8, 0);
    ctx.quadraticCurveTo(-34, 9, -6, 5);
    ctx.closePath();
    inked(ctx, '#3a2012', 2);
    ctx.strokeStyle = '#f6e6c4';
    ctx.lineWidth = 3;
    for (const bx of [-20, -32, -42]) {
      ctx.beginPath();
      ctx.moveTo(bx, -5);
      ctx.lineTo(bx - 3, 5);
      ctx.stroke();
    }
    ctx.restore();
  }
  // Coverts: a bronze teardrop with scalloped rows.
  ctx.beginPath();
  ctx.moveTo(14, -12);
  ctx.quadraticCurveTo(-14, -20, -34, -2);
  ctx.quadraticCurveTo(-14, 18, 12, 12);
  ctx.quadraticCurveTo(22, 0, 14, -12);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, -16, 0, 14);
  g.addColorStop(0, '#a4612e');
  g.addColorStop(1, '#6b3a1f');
  inked(ctx, g, 3);
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 2;
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      ctx.beginPath();
      ctx.arc(4 - col * 10 - row * 4, -6 + row * 9, 5, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function head(ctx, x, y, look, mood, t) {
  // Neck from the body to the head.
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(look);
  circle(ctx, 0, 0, 15);
  inked(ctx, C.head, 3);
  ctx.fillStyle = C.headShade;
  ellipse(ctx, -5, 6, 8, 6);
  ctx.fill();
  // Beak.
  ctx.beginPath();
  ctx.moveTo(10, -5);
  ctx.lineTo(27, 0);
  ctx.lineTo(10, 5);
  ctx.closePath();
  inked(ctx, C.beak, 2.5);
  // Snood, drooping over the beak, and the wattle under the chin.
  const sway = Math.sin(t * 9) * 2;
  ctx.beginPath();
  ctx.moveTo(8, -10);
  ctx.quadraticCurveTo(20, -14, 22 + sway, 4);
  ctx.quadraticCurveTo(24 + sway, 16, 18 + sway, 15);
  ctx.quadraticCurveTo(14, 4, 6, -4);
  ctx.closePath();
  inked(ctx, C.red, 2.5);
  ctx.beginPath();
  ctx.moveTo(4, 9);
  ctx.quadraticCurveTo(14 + sway, 22, 6 + sway, 30);
  ctx.quadraticCurveTo(-4, 26, -2, 12);
  ctx.closePath();
  inked(ctx, C.red, 2.5);
  // Eye and brow by mood.
  if (mood === 'hurt') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-1, -9);
    ctx.lineTo(9, -1);
    ctx.moveTo(9, -9);
    ctx.lineTo(-1, -1);
    ctx.stroke();
  } else {
    const r = mood === 'panic' ? 8 : 7;
    circle(ctx, 4, -5, r);
    inked(ctx, '#ffffff', 2.5);
    circle(ctx, mood === 'panic' ? 3 : 6, -5, mood === 'panic' ? 2.6 : 3.6);
    ctx.fillStyle = INK;
    ctx.fill();
    circle(ctx, 7, -7, 1.2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (mood === 'determined') {
      ctx.moveTo(-4, -15);
      ctx.lineTo(11, -11);
    } else if (mood === 'happy') {
      ctx.arc(4, -14, 6, Math.PI * 1.15, Math.PI * 1.85);
    } else {
      ctx.moveTo(-3, -16);
      ctx.lineTo(10, -18);
    }
    ctx.stroke();
    ctx.lineCap = 'butt';
  }
  ctx.restore();
}

function leg(ctx, hx, hy, angle, len, tucked) {
  const fx = hx + Math.sin(angle) * len;
  const fy = hy + Math.cos(angle) * len * (tucked ? 0.6 : 1);
  ctx.strokeStyle = INK;
  ctx.lineCap = 'round';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.lineTo(fx, fy);
  ctx.stroke();
  ctx.strokeStyle = C.leg;
  ctx.lineWidth = 5;
  ctx.stroke();
  // Three toes.
  ctx.lineWidth = 7;
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.moveTo(fx - 7, fy + 1);
  ctx.lineTo(fx + 13, fy + 1);
  ctx.moveTo(fx, fy);
  ctx.lineTo(fx + 9, fy - 6);
  ctx.stroke();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = C.leg;
  ctx.stroke();
  ctx.lineCap = 'butt';
}

/**
 * Draw the turkey with its feet at (x, y). `pose` picks the shape, `t` drives the animation and
 * `options` may set scale, facing (-1 faces left), mood and alpha.
 */
export function drawTurkey(ctx, x, y, pose, t, options = {}) {
  const scale = options.scale ?? 1;
  const facing = options.facing ?? 1;
  const mood = options.mood ?? (pose === 'hurt' ? 'hurt' : pose === 'stumble' ? 'panic' : 'determined');
  ctx.save();
  if (options.shadow !== false && pose !== 'dangle') shadowOval(ctx, x, options.groundY ?? y, 96 * scale, pose === 'jump' || pose === 'flap' ? 0.18 : 0.3);
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);
  if (options.alpha !== undefined) ctx.globalAlpha = options.alpha;
  if (pose === 'dangle') {
    ctx.rotate(Math.PI + Math.sin(t * 5) * 0.12);
  }

  const stride = t * 15;
  const bob = pose === 'run' || pose === 'dash' ? Math.abs(Math.sin(stride)) * 4 : 0;
  let lean = 0;
  if (pose === 'dash') lean = 0.16;
  if (pose === 'stumble') lean = 0.32;
  if (pose === 'hurt') lean = -0.25;
  if (pose === 'jump' || pose === 'flap') lean = -0.08;
  ctx.rotate(lean);
  ctx.translate(0, -bob);

  if (pose === 'slide') {
    tailFan(ctx, -30, -30, Math.PI * 0.92, Math.PI * 1.32, 7, 70, 15, t * 4);
    leg(ctx, -10, -18, -1.3, 26, true);
    body(ctx, 0, -30, 48, 24, 0.05);
    wing(ctx, -6, -32, 0.1, 0);
    head(ctx, 56, -36, 0.1, 'determined', t);
    ctx.restore();
    return;
  }

  const spread = pose === 'strut' || pose === 'cheer' ? 1 : 0.85;
  tailFan(ctx, -26, -60, Math.PI * (1.02 - 0.12 * spread), Math.PI * (1.5 + 0.12 * spread), 9, 74 + 10 * spread, 17, t * 6);

  // Legs: a running cycle, tucked in the air, planted when strutting.
  if (pose === 'run' || pose === 'dash' || pose === 'stumble') {
    leg(ctx, -6, -26, Math.sin(stride) * 0.75, 27, false);
    leg(ctx, 8, -26, Math.sin(stride + Math.PI) * 0.75, 27, false);
  } else if (pose === 'jump' || pose === 'flap' || pose === 'hurt') {
    leg(ctx, -6, -26, -0.9, 24, true);
    leg(ctx, 8, -26, -0.5, 24, true);
  } else {
    leg(ctx, -6, -26, -0.08, 27, false);
    leg(ctx, 10, -26, 0.1, 27, false);
  }

  body(ctx, 0, -56, 40, 34, -0.08);

  // Beard tuft and the neck up to the head.
  ctx.fillStyle = INK;
  ellipse(ctx, 30, -60, 4, 10, 0.3);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(24, -74);
  ctx.quadraticCurveTo(38, -84, 36, -100);
  ctx.stroke();
  ctx.strokeStyle = C.head;
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.lineCap = 'butt';

  let wingRot = 0.15;
  let wingSpread = 0;
  if (pose === 'flap') {
    wingRot = 1.0 + Math.sin(t * 40) * 0.5;
    wingSpread = 1;
  } else if (pose === 'jump') {
    wingRot = 0.75;
    wingSpread = 0.7;
  } else if (pose === 'cheer') {
    wingRot = 1.25 + Math.sin(t * 10) * 0.25;
    wingSpread = 1;
  } else if (pose === 'hurt' || pose === 'dangle') {
    wingRot = 0.9 + Math.sin(t * 30) * 0.4;
    wingSpread = 1;
  } else if (pose === 'run' || pose === 'dash') {
    wingRot = 0.15 + Math.sin(stride) * 0.12;
  }
  wing(ctx, -4, -58, wingRot, wingSpread);
  head(ctx, 38, -104, pose === 'stumble' ? 0.3 : pose === 'hurt' ? -0.3 : 0, pose === 'dangle' ? 'panic' : mood, t);

  if (pose === 'dash') {
    ctx.strokeStyle = 'rgba(255,243,220,0.8)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-70 - i * 12, -90 + i * 20);
      ctx.lineTo(-120 - i * 18, -90 + i * 20);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** The turkey peeking out of cover: just the eyes and the snood, for the hiding state and icons. */
export function drawPeekingEyes(ctx, x, y, t, scared) {
  ctx.save();
  ctx.translate(x, y);
  const blink = Math.sin(t * 2.3) > 0.97 ? 0.2 : 1;
  for (const dx of [-11, 11]) {
    ctx.save();
    ctx.scale(1, blink);
    circle(ctx, dx, 0, 9);
    inked(ctx, '#fff', 2.5);
    circle(ctx, dx + (scared ? -2 : 3), 1, 4);
    ctx.fillStyle = INK;
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
