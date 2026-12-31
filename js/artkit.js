// Tiny canvas art toolkit shared by every scenery painter.
import { WORLD } from './data.js';

export const TAU = Math.PI * 2;
export const W = WORLD.w;
export const H = WORLD.h;

export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/** Rounded-rect path (caller fills / strokes). */
export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function circ(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); }

export function poly(ctx, pts, fill, stroke, lw = 2) {
  ctx.beginPath();
  pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

export function lin(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(s => g.addColorStop(s[0], s[1]));
  return g;
}

export function rad(ctx, x, y, r0, r1, stops) {
  const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
  stops.forEach(s => g.addColorStop(s[0], s[1]));
  return g;
}

export function softGlow(ctx, x, y, r, color, alpha = 0.35) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = rad(ctx, x, y, 0, r, [[0, color], [1, 'rgba(0,0,0,0)']]);
  ctx.globalAlpha = alpha;
  circ(ctx, x, y, r); ctx.fill();
  ctx.restore();
}

export function shadow(ctx, x, y, rx, ry, a = 0.22, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = `rgba(8,10,22,${a})`;
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

export function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
export function rnd(rng, a, b) { return a + rng() * (b - a); }

export function resultsText(ctx, text, x, y, size, fill, stroke, align = 'center') {
  ctx.save();
  ctx.font = `800 ${size}px "Baloo 2", "Trebuchet MS", sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = Math.max(2, size * 0.16); ctx.lineJoin = 'round'; ctx.strokeText(text, x, y); }
  ctx.fillStyle = fill; ctx.fillText(text, x, y);
  ctx.restore();
}

export function starPath(ctx, x, y, points, rOuter, rInner, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = rot + (i * Math.PI) / points, r = i % 2 === 0 ? rOuter : rInner;
    const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath();
}

// Keeps props off the circuit, inside bounds, and spaced apart.
export class Placer {
  constructor(geom, env) {
    this.g = geom; this.env = env; this.items = [];
    this.bounds = { x0: 46, y0: 40, x1: W - 46, y1: H - 40 };
    if (env === 'Mall') this.bounds = { x0: 60, y0: 155, x1: W - 60, y1: H - 165 };
  }
  clearOfTrack(x, y, r) {
    const S = this.g.samples, lim = this.g.width / 2 + 30 + r;
    const lim2 = lim * lim;
    for (let i = 0; i < S.length; i += 3) {
      const dx = S[i].x - x, dy = S[i].y - y;
      if (dx * dx + dy * dy < lim2) return false;
    }
    return true;
  }
  fits(x, y, r) {
    const b = this.bounds;
    if (x - r < b.x0 || x + r > b.x1 || y - r < b.y0 || y + r > b.y1) return false;
    if (!this.clearOfTrack(x, y, r)) return false;
    for (const it of this.items) {
      const dx = it.x - x, dy = it.y - y, lim = it.r + r + 6;
      if (dx * dx + dy * dy < lim * lim) return false;
    }
    return true;
  }
  add(x, y, r) { const it = { x, y, r }; this.items.push(it); return it; }
  scatter(rng, count, rMin, rMax, opts = {}) {
    const out = [];
    const b = { ...this.bounds, ...(opts.bounds || {}) };
    for (let n = 0; n < count; n++) {
      for (let tries = 0; tries < 90; tries++) {
        const r = rnd(rng, rMin, rMax);
        const x = rnd(rng, b.x0 + r, b.x1 - r), y = rnd(rng, b.y0 + r, b.y1 - r);
        if (this.fits(x, y, r)) { this.items.push({ x, y, r }); out.push({ x, y, r }); break; }
      }
    }
    return out;
  }
  near(rng, x, y, r, spread = 260) {
    for (let k = 0; k < 160; k++) {
      const a = rng() * TAU, d = Math.sqrt(rng()) * spread;
      const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
      if (this.fits(px, py, r)) return this.add(px, py, r);
    }
    for (let k = 0; k < 300; k++) {
      const px = rnd(rng, this.bounds.x0 + r, this.bounds.x1 - r), py = rnd(rng, this.bounds.y0 + r, this.bounds.y1 - r);
      if (this.fits(px, py, r)) return this.add(px, py, r);
    }
    return { x, y, r };
  }
}
