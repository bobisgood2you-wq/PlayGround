// Reusable top-down prop drawings.
import { TAU, rr, circ, poly, lin, rad, softGlow, shadow, pick, rnd, resultsText, starPath } from './artkit.js';

export function drawTree(ctx, x, y, r, rng, tone = 0) {
  const sets = [
    ['#175C36', '#237B45', '#39A057', '#63C873'],
    ['#1B6241', '#2A8751', '#47AE61', '#7BD37E'],
    ['#3B7A36', '#5A9B43', '#7CBB55', '#A8D873']
  ][tone % 3];
  shadow(ctx, x + r * 0.16, y + r * 0.2, r * 1.0, r * 0.82, 0.25);
  const blobs = [[-0.42, 0.06, 0.62], [0.4, -0.16, 0.6], [0.04, 0.42, 0.58], [-0.1, -0.44, 0.55], [0.48, 0.34, 0.44], [-0.52, -0.32, 0.42]];
  ctx.fillStyle = sets[0];
  for (const [bx, by, br] of blobs) { circ(ctx, x + bx * r, y + by * r, br * r); ctx.fill(); }
  ctx.fillStyle = sets[1];
  for (const [bx, by, br] of blobs) { circ(ctx, x + (bx - 0.07) * r, y + (by - 0.09) * r, br * r * 0.8); ctx.fill(); }
  ctx.fillStyle = sets[2];
  for (const [bx, by, br] of blobs.slice(0, 4)) { circ(ctx, x + (bx - 0.14) * r, y + (by - 0.17) * r, br * r * 0.52); ctx.fill(); }
  ctx.fillStyle = sets[3];
  for (const [bx, by, br] of blobs.slice(0, 3)) { circ(ctx, x + (bx - 0.2) * r, y + (by - 0.24) * r, br * r * 0.24); ctx.fill(); }
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(255,235,150,0.75)' : 'rgba(10,60,30,0.3)';
    circ(ctx, x + (rng() - 0.5) * r * 1.2, y + (rng() - 0.5) * r * 1.2, r * 0.055 + 1.5); ctx.fill();
  }
}

export function drawPine(ctx, x, y, r, rng, opts = {}) {
  const cols = opts.cols || ['#114A38', '#1A654C', '#26825E', '#3FA374'];
  shadow(ctx, x + r * 0.2, y + r * 0.22, r * 1.05, r * 0.9, 0.25);
  const layers = [
    [r * 1.05, 12, 0.55, cols[0], 0],
    [r * 0.86, 12, 0.55, cols[1], 0.26],
    [r * 0.63, 11, 0.56, cols[2], 0.52],
    [r * 0.38, 9, 0.58, cols[3], 0.8]
  ];
  for (const [rad0, pts, inner, col, rot] of layers) {
    starPath(ctx, x - r * 0.04 * (rot + 0.3), y - r * 0.05 * (rot + 0.3), pts, rad0, rad0 * inner, rot);
    ctx.fillStyle = col; ctx.fill();
  }
  if (opts.snow) {
    ctx.save();
    ctx.fillStyle = 'rgba(244,251,255,0.9)';
    for (const [rad0, pts, inner, rot] of [[r * 0.5, 9, 0.52, 0.9], [r * 0.26, 7, 0.5, 0.5]]) {
      starPath(ctx, x - r * 0.08, y - r * 0.1, pts, rad0, rad0 * inner, rot); ctx.fill();
    }
    for (let i = 0; i < 8; i++) {
      const a = rng() * TAU, d = r * rnd(rng, 0.3, 0.85);
      circ(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.11); ctx.fillStyle = 'rgba(250,253,255,0.9)'; ctx.fill();
    }
    ctx.restore();
  }
  if (opts.lights) {
    const cols2 = ['#FFE066', '#FF6B6B', '#5ED6FF', '#FF8FD8', '#7CE38B'];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + r * 0.1, d = r * (0.35 + (i % 3) * 0.16);
      const lx = x + Math.cos(a) * d, ly = y + Math.sin(a) * d;
      softGlow(ctx, lx, ly, r * 0.22, cols2[i % cols2.length], 0.6);
      ctx.fillStyle = cols2[i % cols2.length]; circ(ctx, lx, ly, r * 0.055 + 1.5); ctx.fill();
    }
  }
}

export function drawPalm(ctx, x, y, r, rng, colors = ['#145C3C', '#1F7C50', '#2B9B60', '#5CC27A']) {
  shadow(ctx, x + r * 0.22, y + r * 0.24, r * 1.0, r * 0.7, 0.24, 0.3);
  const n = 8;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + 0.35;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    const len = r * (0.92 + (i % 2) * 0.16);
    ctx.fillStyle = colors[i % 2 === 0 ? 0 : 1];
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.45, -r * 0.42, len, 0); ctx.quadraticCurveTo(len * 0.45, r * 0.42, 0, 0); ctx.fill();
    ctx.fillStyle = colors[2];
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.45, -r * 0.18, len * 0.92, 0); ctx.quadraticCurveTo(len * 0.45, r * 0.10, 0, 0); ctx.fill();
    ctx.strokeStyle = colors[3]; ctx.lineWidth = Math.max(1.5, r * 0.035); ctx.globalAlpha = 0.55;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len * 0.92, 0); ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#6B4A2A'; circ(ctx, x, y, r * 0.16); ctx.fill();
  ctx.fillStyle = '#8A6238'; circ(ctx, x - r * 0.03, y - r * 0.03, r * 0.09); ctx.fill();
  if (rng() > 0.4) {
    ctx.fillStyle = '#FFB347';
    for (let i = 0; i < 3; i++) { circ(ctx, x + (rng() - 0.5) * r * 0.2, y + (rng() - 0.5) * r * 0.2, r * 0.05 + 1); ctx.fill(); }
  }
}

export function drawBush(ctx, x, y, r, rng, flower = null, cols = ['#1E6B3C', '#2E8F4E', '#55B766']) {
  shadow(ctx, x + r * 0.15, y + r * 0.18, r * 1.0, r * 0.7, 0.18);
  const blobs = [[-0.5, 0.1, 0.6], [0, -0.3, 0.66], [0.5, 0.12, 0.58], [0, 0.3, 0.6]];
  ctx.fillStyle = cols[0]; for (const [bx, by, br] of blobs) { circ(ctx, x + bx * r, y + by * r, br * r); ctx.fill(); }
  ctx.fillStyle = cols[1]; for (const [bx, by, br] of blobs) { circ(ctx, x + (bx - 0.06) * r, y + (by - 0.08) * r, br * r * 0.78); ctx.fill(); }
  ctx.fillStyle = cols[2]; for (const [bx, by, br] of blobs.slice(0, 3)) { circ(ctx, x + (bx - 0.13) * r, y + (by - 0.16) * r, br * r * 0.42); ctx.fill(); }
  if (flower) {
    for (let i = 0; i < 5; i++) {
      const fx = x + (rng() - 0.5) * r * 1.5, fy = y + (rng() - 0.5) * r * 1.5;
      ctx.fillStyle = flower; circ(ctx, fx, fy, r * 0.1 + 1.8); ctx.fill();
      ctx.fillStyle = '#FFE066'; circ(ctx, fx, fy, r * 0.045 + 1); ctx.fill();
    }
  }
}

export function drawFlowerPatch(ctx, x, y, r, rng, colors = ['#FF6B8A', '#FFD23F', '#FF9F43', '#FFFFFF', '#B98CFF', '#FF8FD8']) {
  for (let i = 0; i < 6; i++) {
    const fx = x + (rng() - 0.5) * r * 1.7, fy = y + (rng() - 0.5) * r * 1.7;
    const col = pick(rng, colors);
    ctx.fillStyle = 'rgba(30,100,55,0.55)';
    ctx.beginPath(); ctx.ellipse(fx + 3, fy + 4, r * 0.3, r * 0.18, rng() * TAU, 0, TAU); ctx.fill();
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU; ctx.fillStyle = col;
      circ(ctx, fx + Math.cos(a) * r * 0.2, fy + Math.sin(a) * r * 0.2, r * 0.17); ctx.fill();
    }
    ctx.fillStyle = '#FFE066'; circ(ctx, fx, fy, r * 0.13); ctx.fill();
  }
}

export function drawRock(ctx, x, y, r, rng, base = '#8B8F9C', edge = '#555B6E', light = 'rgba(255,255,255,0.28)') {
  shadow(ctx, x + r * 0.16, y + r * 0.22, r * 1.0, r * 0.74, 0.24);
  const pts = [], n = 8;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + rng() * 0.35, d = r * rnd(rng, 0.74, 1.02);
    pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d]);
  }
  poly(ctx, pts, base, edge, Math.max(2, r * 0.07));
  ctx.fillStyle = light;
  poly(ctx, [[x - r * 0.45, y - r * 0.3], [x - r * 0.05, y - r * 0.52], [x + r * 0.28, y - r * 0.36], [x - r * 0.1, y - r * 0.16]], light);
  ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = Math.max(1.5, r * 0.045);
  ctx.beginPath(); ctx.moveTo(x + r * 0.1, y - r * 0.05); ctx.lineTo(x + r * 0.35, y + r * 0.2); ctx.lineTo(x + r * 0.25, y + r * 0.45); ctx.stroke();
}

export function drawBench(ctx, x, y, w, rot, color = '#A96636') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 3, 8, w * 0.56, w * 0.2, 0.22);
  ctx.fillStyle = '#3B2A1D'; rr(ctx, -w * 0.42, -w * 0.22, 8, w * 0.44, 3); ctx.fill(); rr(ctx, w * 0.34, -w * 0.22, 8, w * 0.44, 3); ctx.fill();
  ctx.fillStyle = color; rr(ctx, -w * 0.52, -w * 0.2, w, w * 0.4, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 2;
  for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(-w * 0.48, k * w * 0.1); ctx.lineTo(w * 0.45, k * w * 0.1); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; rr(ctx, -w * 0.46, -w * 0.17, w * 0.92, w * 0.07, 3); ctx.fill();
  ctx.restore();
}

export function drawBall(ctx, x, y, r, c1 = '#FF5A5F', c2 = '#FFFFFF', rot = 0.4) {
  shadow(ctx, x + 3, y + 4, r * 0.95, r * 0.8, 0.25);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  circ(ctx, 0, 0, r); ctx.fillStyle = c1; ctx.fill();
  ctx.save(); circ(ctx, 0, 0, r); ctx.clip();
  ctx.fillStyle = c2; ctx.fillRect(-r, -r * 0.22, r * 2, r * 0.44);
  ctx.fillStyle = c2; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.38, r, 0, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2; circ(ctx, 0, 0, r); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; circ(ctx, -r * 0.32, -r * 0.34, r * 0.22); ctx.fill();
  ctx.restore();
}
