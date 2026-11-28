// Shared drawing helpers: the ink outline every sprite uses, rounded rectangles, outlined text and
// soft glows, so all the art reads as one hand-drawn autumn style.
import { FONT, PALETTE } from '../config.js';

export const INK = PALETTE.ink;

export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/** Fill the current path and give it the ink outline. */
export function inked(ctx, fill, width = 3) {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = width;
  ctx.strokeStyle = INK;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

export function ellipse(ctx, x, y, rx, ry, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2);
}

export function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, Math.abs(r), 0, Math.PI * 2);
}

export function glow(ctx, x, y, radius, color, alpha = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

/** Chunky outlined text, the game's lettering. */
export function bigText(ctx, text, x, y, size, fill, { align = 'center', stroke = INK, line = 0, font = FONT, shadow = true } = {}) {
  ctx.save();
  ctx.font = `${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  const width = line || Math.max(4, size * 0.16);
  if (shadow) {
    ctx.fillStyle = 'rgba(42,26,18,0.55)';
    ctx.strokeStyle = 'rgba(42,26,18,0.55)';
    ctx.lineWidth = width;
    ctx.strokeText(text, x + size * 0.05, y + size * 0.08);
    ctx.fillText(text, x + size * 0.05, y + size * 0.08);
  }
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function plainText(ctx, text, x, y, size, color, align = 'left', font = FONT) {
  ctx.font = `${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function shadowOval(ctx, x, y, w, alpha = 0.28) {
  ctx.save();
  ctx.fillStyle = `rgba(40,22,12,${alpha})`;
  ellipse(ctx, x, y, w / 2, w * 0.09);
  ctx.fill();
  ctx.restore();
}
