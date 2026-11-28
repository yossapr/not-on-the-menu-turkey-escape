// Effects that carry the feedback: dust from the turkey's feet, feathers when it is hit, sparks on
// corn, embers from the oven, falling autumn leaves, and the floating words ("+25", "CLOSE SHAVE!",
// "SPOTTED!") that say what just happened.
import { FONT, PALETTE } from './config.js';

export function createEffects() {
  return { parts: [], words: [], shake: 0, flash: 0, flashColor: '#fff' };
}

const FEATHER_COLORS = ['#7a4422', '#b5531c', '#e8a33d', '#5a2f18', '#fff3dc'];

export function burst(fx, kind, x, y, count, rng) {
  for (let i = 0; i < count; i += 1) {
    const a = rng.range(0, Math.PI * 2);
    const s = rng.range(60, 320);
    const p = { kind, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 120, life: rng.range(0.4, 0.9), age: 0, size: rng.range(3, 7), spin: rng.range(-6, 6), rot: rng.range(0, 6) };
    if (kind === 'feather') {
      p.color = rng.pick(FEATHER_COLORS);
      p.size = rng.range(10, 18);
      p.life = rng.range(0.9, 1.6);
      p.vy -= 160;
    } else if (kind === 'dust') {
      p.vx = rng.range(-120, -20);
      p.vy = rng.range(-90, -10);
      p.size = rng.range(6, 12);
      p.color = 'rgba(190,150,105,0.7)';
    } else if (kind === 'spark') {
      p.color = rng.pick([PALETTE.corn, '#fff6b0', PALETTE.gold]);
      p.life = rng.range(0.25, 0.5);
    } else if (kind === 'ember') {
      p.color = rng.pick(['#ffcf3a', '#ff8a1e', '#ff4d1a']);
      p.vx = rng.range(-260, -40);
      p.vy = rng.range(-220, -40);
      p.life = rng.range(0.3, 0.7);
    } else if (kind === 'smoke') {
      p.color = 'rgba(80,70,65,0.45)';
      p.size = rng.range(14, 26);
      p.vx = rng.range(-30, 30);
      p.vy = rng.range(-90, -40);
      p.life = rng.range(0.8, 1.4);
    } else if (kind === 'leaf') {
      p.color = rng.pick(['#d9582b', '#e8a33d', '#b5461b', '#f3c35a']);
      p.size = rng.range(7, 11);
      p.vx = rng.range(-80, -20);
      p.vy = rng.range(20, 70);
      p.life = rng.range(5, 8);
    }
    fx.parts.push(p);
  }
}

export function say(fx, text, x, y, color = PALETTE.cream, size = 30, life = 1.1) {
  fx.words.push({ text, x, y, color, size, life, age: 0 });
}

export function shake(fx, amount) {
  fx.shake = Math.max(fx.shake, amount);
}

export function flash(fx, color, amount = 0.5) {
  fx.flash = Math.max(fx.flash, amount);
  fx.flashColor = color;
}

export function updateEffects(fx, dt) {
  for (const p of fx.parts) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.spin * dt;
    if (p.kind === 'feather' || p.kind === 'leaf') {
      p.vx *= 1 - dt * 1.5;
      p.vy = Math.min(p.vy + 420 * dt, 70);
      p.x += Math.sin(p.age * 6) * 30 * dt;
    } else if (p.kind === 'smoke') {
      p.size += dt * 20;
    } else {
      p.vy += 700 * dt;
    }
  }
  fx.parts = fx.parts.filter((p) => p.age < p.life);
  for (const w of fx.words) {
    w.age += dt;
    w.y -= 50 * dt;
  }
  fx.words = fx.words.filter((w) => w.age < w.life);
  fx.shake = Math.max(0, fx.shake - dt * 30);
  fx.flash = Math.max(0, fx.flash - dt * 2.2);
}

export function drawParticles(ctx, fx, cameraX) {
  for (const p of fx.parts) {
    const fade = 1 - p.age / p.life;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, fade * 1.4));
    ctx.translate(p.x - cameraX, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    if (p.kind === 'feather') {
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(40,20,10,0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-p.size, 0);
      ctx.lineTo(p.size, 0);
      ctx.stroke();
    } else if (p.kind === 'leaf') {
      ctx.beginPath();
      ctx.moveTo(-p.size, 0);
      ctx.quadraticCurveTo(0, -p.size * 0.8, p.size, 0);
      ctx.quadraticCurveTo(0, p.size * 0.8, -p.size, 0);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size * (p.kind === 'smoke' || p.kind === 'dust' ? 1 : fade), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawWords(ctx, fx, cameraX) {
  for (const w of fx.words) {
    const t = w.age / w.life;
    const pop = t < 0.15 ? 0.6 + (t / 0.15) * 0.5 : 1.1 - Math.min(0.1, (t - 0.15) * 0.3);
    ctx.save();
    ctx.globalAlpha = t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1;
    ctx.translate(w.x - cameraX, w.y);
    ctx.scale(pop, pop);
    ctx.font = `${w.size}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(5, w.size * 0.22);
    ctx.strokeStyle = PALETTE.ink;
    ctx.strokeText(w.text, 0, 0);
    ctx.fillStyle = w.color;
    ctx.fillText(w.text, 0, 0);
    ctx.restore();
  }
}
