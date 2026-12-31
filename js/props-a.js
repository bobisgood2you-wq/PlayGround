// Prop pack A — Playground, Jungle, Riverside, North Pole, Waterpark, Haunted House.
import { TAU, W, H, rr, circ, poly, lin, rad, softGlow, shadow, pick, rnd, resultsText, starPath } from './artkit.js';
import { drawTree, drawPine, drawPalm, drawBush, drawFlowerPatch, drawRock, drawBench, drawBall } from './propkit.js';

// ---- Playground -----------------------------------------------------------
function drawHopscotch(ctx, x, y, r, rng) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.18);
  const colors = ['#FF7A8A', '#FFD166', '#6ED6A0', '#7CC6FF', '#C49BFF', '#FF9F6E'];
  const s = r * 0.56;
  shadow(ctx, 6, 8, r * 1.25, r * 1.3, 0.2);
  ctx.fillStyle = 'rgba(255,255,255,0.42)'; rr(ctx, -r * 1.35, -r * 1.45, r * 2.7, r * 2.9, 26); ctx.fill();
  const cells = [[-0.5, -1.05, 1, 0.5, '1'], [0, -0.5, 0.5, 0.5, '2'], [0.5, -0.5, 0.5, 0.5, '3'], [0, 0.05, 0.5, 0.5, '4'], [0.5, 0.05, 0.5, 0.5, '5'], [0, 0.6, 1, 0.5, '6']];
  cells.forEach(([cx, cy, cw, ch, t], i) => {
    ctx.fillStyle = colors[i % colors.length]; rr(ctx, cx * s * 2.2, cy * s * 2.2, cw * s * 2.1, ch * s * 2.1, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3; ctx.stroke();
    resultsText(ctx, t, (cx + cw / 2) * s * 2.2, (cy + ch / 2) * s * 2.2 + 2, s * 0.62, '#FFFFFF', 'rgba(0,0,0,0.2)');
  });
  ctx.restore();
}
function drawSlide(ctx, x, y, r, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 8, 12, r * 1.25, r * 0.7, 0.22);
  // Ladder / tower.
  ctx.fillStyle = '#3D7BD9'; rr(ctx, -r * 1.2, -r * 0.42, r * 0.72, r * 0.84, 10); ctx.fill();
  ctx.fillStyle = '#FFD23F'; rr(ctx, -r * 1.06, -r * 0.28, r * 0.44, r * 0.56, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 3; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(-r * 1.0, k * r * 0.16); ctx.lineTo(-r * 0.7, k * r * 0.16); ctx.stroke(); }
  // Chute.
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#C4462F'; ctx.lineWidth = r * 0.52;
  ctx.beginPath(); ctx.moveTo(-r * 0.45, 0); ctx.quadraticCurveTo(r * 0.25, -r * 0.12, r * 1.1, r * 0.24); ctx.stroke();
  ctx.strokeStyle = '#FF6B4A'; ctx.lineWidth = r * 0.42;
  ctx.beginPath(); ctx.moveTo(-r * 0.45, 0); ctx.quadraticCurveTo(r * 0.25, -r * 0.12, r * 1.1, r * 0.24); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = r * 0.09;
  ctx.beginPath(); ctx.moveTo(-r * 0.35, -r * 0.1); ctx.quadraticCurveTo(r * 0.25, -r * 0.22, r * 0.95, r * 0.12); ctx.stroke();
  ctx.restore();
}
function drawSwing(ctx, x, y, r, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 8, 12, r * 1.25, r * 0.65, 0.22);
  ctx.fillStyle = '#B33A3A'; rr(ctx, -r * 1.2, -r * 0.48, r * 0.18, r * 0.96, 8); ctx.fill(); rr(ctx, r * 1.02, -r * 0.48, r * 0.18, r * 0.96, 8); ctx.fill();
  ctx.fillStyle = '#E85D5D'; rr(ctx, -r * 1.22, -r * 0.55, r * 2.44, r * 0.18, 9); ctx.fill();
  for (const off of [-0.38, 0.38]) {
    ctx.strokeStyle = '#4A3A34'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(off * r, -r * 0.4); ctx.lineTo(off * r - 0.08 * r, r * 0.26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(off * r, -r * 0.4); ctx.lineTo(off * r + 0.08 * r, r * 0.26); ctx.stroke();
    ctx.fillStyle = '#FFD23F'; rr(ctx, off * r - r * 0.22, r * 0.2, r * 0.44, r * 0.2, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.restore();
}
// ---- Jungle ---------------------------------------------------------------
function drawFern(ctx, x, y, r, rng) {
  shadow(ctx, x + r * 0.22, y + r * 0.24, r, r * 0.72, 0.25, 0.3);
  const cols = ['#0F4E31', '#1C7245', '#2C9658', '#62C576'];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + rng() * 0.25;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    const len = r * (0.86 + (i % 3) * 0.11);
    ctx.fillStyle = cols[i % 3];
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.45, -r * 0.36, len, 0); ctx.quadraticCurveTo(len * 0.45, r * 0.36, 0, 0); ctx.fill();
    ctx.strokeStyle = cols[3]; ctx.lineWidth = Math.max(1.6, r * 0.035); ctx.globalAlpha = 0.6;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len * 0.9, 0); ctx.stroke();
    ctx.globalAlpha = 1;
    // Leaflets.
    ctx.strokeStyle = cols[2]; ctx.lineWidth = 2;
    for (let k = 1; k <= 4; k++) {
      const lx = len * k * 0.19;
      ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx + len * 0.09, -r * 0.2 * (1 - k * 0.12)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx + len * 0.09, r * 0.2 * (1 - k * 0.12)); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.fillStyle = rng() > 0.5 ? '#FF5E7E' : '#FFD23F'; circ(ctx, x, y, r * 0.12); ctx.fill();
  ctx.fillStyle = '#FFF1B8'; circ(ctx, x, y, r * 0.055); ctx.fill();
}
function drawLog(ctx, x, y, r, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 5, 8, r * 1.3, r * 0.42, 0.25);
  ctx.fillStyle = '#6B4528'; rr(ctx, -r * 1.25, -r * 0.32, r * 2.5, r * 0.64, r * 0.3); ctx.fill();
  ctx.fillStyle = '#8C5E38'; rr(ctx, -r * 1.1, -r * 0.24, r * 2.2, r * 0.4, r * 0.2); ctx.fill();
  ctx.fillStyle = '#C99A63'; circ(ctx, r * 1.15, 0, r * 0.26); ctx.fill();
  ctx.strokeStyle = '#8C5E38'; ctx.lineWidth = 2.5; circ(ctx, r * 1.15, 0, r * 0.14); ctx.stroke();
  ctx.fillStyle = '#4E9E5C'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(-r * (0.7 - k * 0.5), -r * 0.12, r * 0.2, r * 0.1, 0.2, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function drawIdol(ctx, x, y, r, rng) {
  shadow(ctx, x + 10, y + 14, r * 1.05, r * 0.95, 0.3);
  ctx.fillStyle = '#5F665A'; rr(ctx, x - r * 0.92, y - r * 0.92, r * 1.84, r * 1.84, r * 0.22); ctx.fill();
  ctx.strokeStyle = '#343B32'; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = '#7B8374'; rr(ctx, x - r * 0.72, y - r * 0.74, r * 1.44, r * 1.48, r * 0.24); ctx.fill();
  // Face.
  ctx.fillStyle = '#4B5347'; rr(ctx, x - r * 0.56, y - r * 0.34, r * 0.44, r * 0.24, r * 0.1); ctx.fill(); rr(ctx, x + r * 0.12, y - r * 0.34, r * 0.44, r * 0.24, r * 0.1); ctx.fill();
  ctx.fillStyle = '#FFE066'; circ(ctx, x - r * 0.34, y - r * 0.22, r * 0.09); ctx.fill(); circ(ctx, x + r * 0.34, y - r * 0.22, r * 0.09); ctx.fill();
  ctx.fillStyle = '#3A4036'; rr(ctx, x - r * 0.4, y + r * 0.16, r * 0.8, r * 0.26, r * 0.1); ctx.fill();
  ctx.fillStyle = '#AEB9A3'; for (let k = 0; k < 5; k++) ctx.fillRect(x - r * 0.32 + k * r * 0.14, y + r * 0.17, r * 0.08, r * 0.1);
  // Moss & vines.
  ctx.fillStyle = '#3E8E4E'; for (let k = 0; k < 6; k++) { circ(ctx, x + rnd(rng, -0.8, 0.8) * r, y - r * 0.82 + rnd(rng, -0.05, 0.2) * r, r * rnd(rng, 0.08, 0.18)); ctx.fill(); }
  ctx.strokeStyle = '#5DBB63'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + r * 0.7, y - r * 0.85); ctx.quadraticCurveTo(x + r * 0.95, y - r * 0.1, x + r * 0.62, y + r * 0.64); ctx.stroke();
}
function drawRuin(ctx, x, y, r, rot, rng) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 6, 9, r * 1.2, r * 0.62, 0.24);
  ctx.fillStyle = '#606B5A'; rr(ctx, -r * 1.15, -r * 0.5, r * 2.3, r * 1.0, 10); ctx.fill();
  ctx.fillStyle = '#839078'; rr(ctx, -r * 1.0, -r * 0.38, r * 2.0, r * 0.72, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(40,50,35,0.4)'; ctx.lineWidth = 3;
  for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * r * 0.4, -r * 0.34); ctx.lineTo(k * r * 0.4 + 6, r * 0.32); ctx.stroke(); }
  ctx.fillStyle = '#4B9C57'; for (let k = 0; k < 4; k++) { circ(ctx, rnd(rng, -0.8, 0.8) * r, -r * 0.35, r * 0.13); ctx.fill(); }
  ctx.restore();
}

// ---- Riverside ------------------------------------------------------------
function drawLily(ctx, x, y, r, rng) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rng() * TAU);
  ctx.fillStyle = 'rgba(4,40,80,0.25)'; ctx.beginPath(); ctx.ellipse(3, 5, r, r * 0.86, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = pick(rng, ['#3FA55B', '#4BB86A', '#329457']);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, 0.26, TAU - 0.26); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2;
  for (let k = 0; k < 5; k++) { const a = 1 + k * 0.85; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78); ctx.stroke(); }
  if (rng() > 0.45) {
    ctx.rotate(0.4);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; ctx.fillStyle = '#FFB6D9'; ctx.beginPath(); ctx.ellipse(Math.cos(a) * r * 0.25, Math.sin(a) * r * 0.25, r * 0.22, r * 0.13, a, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#FFE066'; circ(ctx, 0, 0, r * 0.14); ctx.fill();
  }
  ctx.restore();
}
function drawReeds(ctx, x, y, r, rng) {
  ctx.save(); ctx.translate(x, y);
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const bx = rnd(rng, -0.55, 0.55) * r, len = rnd(rng, 0.75, 1.15) * r, bend = rnd(rng, -0.35, 0.35) * r;
    ctx.strokeStyle = pick(rng, ['#2F8B57', '#43A766', '#256E48']); ctx.lineWidth = rnd(rng, 4, 7);
    ctx.beginPath(); ctx.moveTo(bx, r * 0.4); ctx.quadraticCurveTo(bx + bend * 0.4, 0, bx + bend, -len); ctx.stroke();
    if (i % 3 === 0) { ctx.fillStyle = '#7A4A28'; rr(ctx, bx + bend - 7, -len - 14, 14, 34, 7); ctx.fill(); }
  }
  ctx.restore();
}
function drawBoat(ctx, x, y, r, rot, rng) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 5, 8, r * 1.35, r * 0.5, 0.3);
  const c1 = pick(rng, ['#C84B3A', '#2F7EC9', '#E2A43A']);
  ctx.fillStyle = c1;
  ctx.beginPath(); ctx.moveTo(-r * 1.35, 0); ctx.quadraticCurveTo(-r * 0.9, -r * 0.5, 0, -r * 0.5); ctx.quadraticCurveTo(r * 0.95, -r * 0.46, r * 1.4, 0); ctx.quadraticCurveTo(r * 0.95, r * 0.46, 0, r * 0.5); ctx.quadraticCurveTo(-r * 0.9, r * 0.5, -r * 1.35, 0); ctx.fill();
  ctx.fillStyle = 'rgba(255,240,215,0.85)';
  ctx.beginPath(); ctx.moveTo(-r * 1.02, 0); ctx.quadraticCurveTo(-r * 0.7, -r * 0.3, 0, -r * 0.3); ctx.quadraticCurveTo(r * 0.72, -r * 0.26, r * 1.06, 0); ctx.quadraticCurveTo(r * 0.72, r * 0.26, 0, r * 0.3); ctx.quadraticCurveTo(-r * 0.7, r * 0.3, -r * 1.02, 0); ctx.fill();
  ctx.fillStyle = '#8C5A32'; rr(ctx, -r * 0.1, -r * 0.32, r * 0.18, r * 0.64, 4); ctx.fill(); rr(ctx, -r * 0.62, -r * 0.28, r * 0.16, r * 0.56, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
}
function drawDock(ctx, x, y, r, rot, rng) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 8, 12, r * 1.28, r * 0.86, 0.25);
  ctx.fillStyle = '#6E4A2B'; rr(ctx, -r * 1.15, -r * 0.72, r * 2.3, r * 1.44, 14); ctx.fill();
  ctx.fillStyle = '#C79258'; rr(ctx, -r * 1.05, -r * 0.62, r * 2.1, r * 1.24, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(70,40,18,0.35)'; ctx.lineWidth = 3;
  for (let k = -4; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(k * r * 0.24, -r * 0.6); ctx.lineTo(k * r * 0.24, r * 0.6); ctx.stroke(); }
  ctx.fillStyle = '#5B3C22';
  for (const [px, py] of [[-1.08, -0.66], [1.0, -0.66], [-1.08, 0.56], [1.0, 0.56]]) { circ(ctx, px * r, py * r, r * 0.11); ctx.fill(); }
  ctx.strokeStyle = '#F1D6A8'; ctx.lineWidth = 4; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.moveTo(-r * 1.0, -r * 0.62); ctx.lineTo(r * 0.95, -r * 0.62); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
}

// ---- North Pole -----------------------------------------------------------
function drawIceberg(ctx, x, y, r, rng, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 8, 10, r * 1.1, r * 0.8, 0.2);
  const n = 6, pts = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU; const d = r * rnd(rng, 0.82, 1.1); pts.push([Math.cos(a) * d, Math.sin(a) * d]); }
  poly(ctx, pts, '#BFE9FF', '#5BA6DA', 5);
  ctx.fillStyle = '#E9F8FF'; poly(ctx, [[-r * 0.62, -r * 0.2], [-r * 0.05, -r * 0.72], [r * 0.3, -r * 0.25], [-r * 0.1, r * 0.08]], '#E9F8FF');
  ctx.fillStyle = 'rgba(72,155,215,0.45)'; poly(ctx, [[r * 0.3, -r * 0.25], [r * 0.64, r * 0.1], [r * 0.18, r * 0.58], [-r * 0.1, r * 0.08]], 'rgba(72,155,215,0.45)');
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.2); ctx.lineTo(-r * 0.05, -r * 0.68); ctx.stroke();
  ctx.restore();
}
function drawStation(ctx, x, y, r, rng) {
  shadow(ctx, 10, 14, r * 1.1, r * 0.92, 0.25);
  // Snow pad.
  ctx.fillStyle = 'rgba(248,253,255,0.92)'; rr(ctx, x - r * 1.08, y - r * 0.92, r * 2.16, r * 1.84, 26); ctx.fill();
  // Base walls.
  ctx.fillStyle = '#E85D4A'; rr(ctx, x - r * 0.86, y - r * 0.68, r * 1.72, r * 1.36, 14); ctx.fill();
  ctx.strokeStyle = '#9E2F25'; ctx.lineWidth = 6; ctx.stroke();
  // Snowy roof.
  ctx.fillStyle = '#F6FBFF'; rr(ctx, x - r * 0.78, y - r * 0.58, r * 1.56, r * 0.62, 12); ctx.fill();
  ctx.strokeStyle = '#B8D9EE'; ctx.lineWidth = 4; ctx.stroke();
  // Windows glowing.
  for (let k = 0; k < 3; k++) {
    const wx = x - r * 0.56 + k * r * 0.42, wy = y + r * 0.18;
    softGlow(ctx, wx + r * 0.13, wy + r * 0.16, r * 0.28, '#FFD166', 0.45);
    ctx.fillStyle = '#FFE08A'; rr(ctx, wx, wy, r * 0.26, r * 0.3, 6); ctx.fill(); ctx.strokeStyle = '#9E2F25'; ctx.lineWidth = 4; ctx.stroke();
  }
  // Roof hatch + chimney.
  ctx.fillStyle = '#324B7C'; rr(ctx, x - r * 0.42, y - r * 0.46, r * 0.44, r * 0.36, 8); ctx.fill();
  ctx.fillStyle = '#FFD166'; circ(ctx, x + r * 0.42, y - r * 0.3, r * 0.11); ctx.fill();
  // Satellite dish.
  ctx.fillStyle = '#DDE8F5'; circ(ctx, x + r * 0.88, y + r * 0.55, r * 0.26); ctx.fill(); ctx.strokeStyle = '#6E86A8'; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = '#6E86A8'; ctx.beginPath(); ctx.moveTo(x + r * 0.88, y + r * 0.55); ctx.lineTo(x + r * 1.08, y + r * 0.38); ctx.stroke();
  // Flag pole.
  ctx.strokeStyle = '#5B6B86'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - r * 0.98, y + r * 0.72); ctx.lineTo(x - r * 0.98, y - r * 0.2); ctx.stroke();
  ctx.fillStyle = '#FF5A4E'; poly(ctx, [[x - r * 0.98, y - r * 0.2], [x - r * 0.58, y - r * 0.08], [x - r * 0.98, y + r * 0.05]], '#FF5A4E');
}
function drawIgloo(ctx, x, y, r) {
  shadow(ctx, 6, 8, r * 1.05, r * 0.9, 0.2);
  ctx.fillStyle = '#DCEFFA'; circ(ctx, x, y, r); ctx.fill();
  ctx.strokeStyle = '#8FB7D6'; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = 'rgba(120,165,200,0.65)'; ctx.lineWidth = 3;
  for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.arc(x, y, r * (0.24 * k + 0.12), Math.PI * 0.05, Math.PI * 0.95); ctx.stroke(); }
  for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x + k * r * 0.3, y + r * 0.1); ctx.lineTo(x + k * r * 0.34, y + r * 0.9); ctx.stroke(); }
  ctx.fillStyle = '#3D5A80'; ctx.beginPath(); ctx.arc(x, y + r * 0.6, r * 0.32, Math.PI, TAU); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#E9F8FF'; circ(ctx, x - r * 0.25, y - r * 0.35, r * 0.3); ctx.fill();
}
function drawPenguin(ctx, x, y, r, rng, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 2, 4, r * 1.05, r * 0.8, 0.22);
  ctx.fillStyle = '#1F2633'; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.72, r, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#1F2633'; ctx.beginPath(); ctx.ellipse(-r * 0.74, r * 0.1, r * 0.34, r * 0.16, -0.5, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(r * 0.74, r * 0.1, r * 0.34, r * 0.16, 0.5, 0, TAU); ctx.fill();
  ctx.fillStyle = '#F8FBFF'; ctx.beginPath(); ctx.ellipse(0, r * 0.16, r * 0.42, r * 0.64, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#FF9F1C'; poly(ctx, [[-r * 0.13, -r * 0.76], [r * 0.13, -r * 0.76], [0, -r * 0.94]], '#FF9F1C');
  ctx.fillStyle = '#FFFFFF'; circ(ctx, -r * 0.18, -r * 0.55, r * 0.08); ctx.fill(); circ(ctx, r * 0.18, -r * 0.55, r * 0.08); ctx.fill();
  ctx.fillStyle = '#1F2633'; circ(ctx, -r * 0.18, -r * 0.55, r * 0.04); ctx.fill(); circ(ctx, r * 0.18, -r * 0.55, r * 0.04); ctx.fill();
  ctx.fillStyle = '#FF9F1C'; ctx.beginPath(); ctx.ellipse(-r * 0.26, r * 0.92, r * 0.24, r * 0.12, -0.2, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(r * 0.26, r * 0.92, r * 0.24, r * 0.12, 0.2, 0, TAU); ctx.fill();
  ctx.restore();
}
function drawCrystal(ctx, x, y, r, rng, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  softGlow(ctx, 0, 0, r * 1.8, '#8FE3FF', 0.28);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    ctx.save(); ctx.rotate(a);
    poly(ctx, [[0, -r * 0.15], [r * 0.17, -r * 0.4], [0, -r], [-r * 0.17, -r * 0.4]], i % 2 ? '#8EDBFF' : '#C9F2FF', '#4EA9DA', 3);
    ctx.restore();
  }
  ctx.fillStyle = '#F1FBFF'; circ(ctx, 0, 0, r * 0.16); ctx.fill();
  ctx.restore();
}

// ---- Waterpark ------------------------------------------------------------
function drawPool(ctx, x, y, r, rng) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rnd(rng, -0.12, 0.12));
  shadow(ctx, 8, 12, r * 1.15, r * 0.78, 0.22);
  ctx.fillStyle = '#FFE9BE'; rr(ctx, -r * 1.18, -r * 0.78, r * 2.36, r * 1.56, 28); ctx.fill();
  ctx.fillStyle = '#FFFFFF'; rr(ctx, -r * 1.06, -r * 0.66, r * 2.12, r * 1.32, 22); ctx.fill();
  ctx.fillStyle = lin(ctx, 0, -r * 0.56, 0, r * 0.56, [[0, '#6FE0F5'], [1, '#1E9FD0']]); rr(ctx, -r * 0.98, -r * 0.58, r * 1.96, r * 1.16, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 3;
  for (const yy of [-0.22, 0.22]) { ctx.setLineDash([22, 18]); ctx.beginPath(); ctx.moveTo(-r * 0.88, yy * r); ctx.lineTo(r * 0.88, yy * r); ctx.stroke(); }
  ctx.setLineDash([]);
  for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(rnd(rng, -0.7, 0.7) * r, rnd(rng, -0.4, 0.4) * r, rnd(rng, 16, 34), 0.2, 2.6); ctx.stroke(); }
  // Pool ladder.
  ctx.strokeStyle = '#E3ECF5'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(r * 0.86, -r * 0.66); ctx.lineTo(r * 0.86, -r * 0.3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(r * 0.98, -r * 0.66); ctx.lineTo(r * 0.98, -r * 0.3); ctx.stroke();
  ctx.restore();
}
function drawFloat(ctx, x, y, r, rng) {
  const c1 = pick(rng, ['#FF5A5F', '#FFD23F', '#5ED6FF', '#FF8FD8', '#7CE38B', '#FF9F43']);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rng() * TAU);
  shadow(ctx, 3, 5, r, r * 0.86, 0.2);
  ctx.fillStyle = c1; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.arc(0, 0, r * 0.42, 0, TAU, true); ctx.fill('evenodd');
  ctx.fillStyle = '#FFFFFF';
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, k * Math.PI / 2 + 0.1, k * Math.PI / 2 + 0.42); ctx.closePath(); ctx.fill(); }
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.42, 0, TAU); ctx.stroke();
  ctx.restore();
}
function drawUmbrella(ctx, x, y, r, rng) {
  const c1 = pick(rng, ['#FF5A5F', '#2F9BE8', '#FFB020', '#32C997', '#B06BFF']);
  shadow(ctx, 8, 10, r * 1.0, r * 0.8, 0.24);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rng() * TAU);
  for (let k = 0; k < 8; k++) {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, (k / 8) * TAU, ((k + 1) / 8) * TAU); ctx.closePath();
    ctx.fillStyle = k % 2 ? '#FFFFFF' : c1; ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.fillStyle = '#F1E3C8'; circ(ctx, 0, 0, r * 0.12); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; circ(ctx, 0, 0, r * 0.055); ctx.fill();
  ctx.restore();
}
function drawSlideTube(ctx, x, y, r, rng, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 6, 10, r * 1.15, r * 0.62, 0.22);
  const paths = [
    [-1.0, 0.26, -0.35, -0.5, 0.25, 0.45, 1.0, -0.12],
    [-1.0, -0.2, -0.3, 0.42, 0.25, -0.46, 1.02, 0.14]
  ];
  paths.forEach((q, idx) => {
    const col = idx === 0 ? '#FF5A5F' : '#FFD23F';
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1E86B5'; ctx.lineWidth = r * 0.48;
    ctx.beginPath(); ctx.moveTo(q[0] * r, q[1] * r); ctx.bezierCurveTo(q[2] * r, q[3] * r, q[4] * r, q[5] * r, q[6] * r, q[7] * r); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = r * 0.4;
    ctx.beginPath(); ctx.moveTo(q[0] * r, q[1] * r); ctx.bezierCurveTo(q[2] * r, q[3] * r, q[4] * r, q[5] * r, q[6] * r, q[7] * r); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = r * 0.07; ctx.setLineDash([r * 0.09, r * 0.2]);
    ctx.beginPath(); ctx.moveTo(q[0] * r, q[1] * r - r * 0.1); ctx.bezierCurveTo(q[2] * r, q[3] * r - r * 0.1, q[4] * r, q[5] * r - r * 0.1, q[6] * r, q[7] * r - r * 0.1); ctx.stroke(); ctx.setLineDash([]);
  });
  // Platform & pool splash at ends.
  ctx.fillStyle = '#3D7BD9'; circ(ctx, -r * 1.0, 0, r * 0.25); ctx.fill(); ctx.strokeStyle = '#FFE9BE'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#55C9E8'; circ(ctx, r * 1.04, 0, r * 0.22); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.6)'; circ(ctx, r * 1.04, 0, r * 0.1); ctx.fill();
  ctx.restore();
}
function drawLounge(ctx, x, y, r, rot, rng) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 3, 5, r * 1.15, r * 0.65, 0.2);
  ctx.fillStyle = '#FFFFFF'; rr(ctx, -r * 0.95, -r * 0.5, r * 1.9, r, 14); ctx.fill();
  ctx.strokeStyle = '#E3B77B'; ctx.lineWidth = 4; rr(ctx, -r * 0.95, -r * 0.5, r * 1.9, r, 14); ctx.stroke();
  ctx.fillStyle = pick(rng, ['#FF7A8A', '#57C9E8', '#FFD166', '#8FE0B0']); rr(ctx, -r * 0.55, -r * 0.5, r * 1.45, r, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 3; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-r * 0.3 + k * r * 0.3, -r * 0.4); ctx.lineTo(-r * 0.3 + k * r * 0.3, r * 0.4); ctx.stroke(); }
  ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(-r * 0.72, 0, r * 0.16, r * 0.32, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

// ---- Haunted House --------------------------------------------------------
function drawDeadTree(ctx, x, y, r, rng, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 8, 10, r * 0.9, r * 0.7, 0.3);
  ctx.strokeStyle = '#120C1E'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const branch = (len, w, ang, depth) => {
    ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(Math.cos(ang) * len * 0.5 + rnd(rng, -8, 8), Math.sin(ang) * len * 0.5 + rnd(rng, -8, 8), Math.cos(ang) * len, Math.sin(ang) * len); ctx.stroke();
    if (depth > 0) {
      ctx.save(); ctx.translate(Math.cos(ang) * len, Math.sin(ang) * len);
      branch(len * 0.68, w * 0.62, ang - rnd(rng, 0.45, 0.85), depth - 1);
      branch(len * 0.62, w * 0.58, ang + rnd(rng, 0.45, 0.85), depth - 1);
      ctx.restore();
    }
  };
  branch(r, r * 0.22, -Math.PI / 2, 2);
  branch(r * 0.82, r * 0.17, 0.15, 2);
  branch(r * 0.78, r * 0.16, 2.9, 2);
  ctx.fillStyle = 'rgba(130,242,154,0.5)'; circ(ctx, -r * 0.2, -r * 0.25, r * 0.08); ctx.fill(); circ(ctx, r * 0.45, -r * 0.5, r * 0.06); ctx.fill();
  ctx.restore();
}
function drawTomb(ctx, x, y, r, rot, rng) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 5, 8, r * 1.0, r * 0.5, 0.3);
  ctx.fillStyle = pick(rng, ['#7A7497', '#8A84A6', '#696386']);
  ctx.beginPath(); ctx.moveTo(-r * 0.78, r * 0.6); ctx.lineTo(-r * 0.78, -r * 0.12); ctx.arc(0, -r * 0.12, r * 0.78, Math.PI, 0); ctx.lineTo(r * 0.78, r * 0.6); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#393454'; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = 'rgba(230,220,255,0.45)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-r * 0.38, r * 0.3); ctx.lineTo(r * 0.38, r * 0.3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-r * 0.44, -r * 0.12); ctx.lineTo(r * 0.44, -r * 0.12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-r * 0.3, -r * 0.34); ctx.lineTo(r * 0.3, -r * 0.34); ctx.stroke();
  ctx.restore();
}
function drawPumpkin(ctx, x, y, r, rng) {
  const rot = rng() * TAU;
  softGlow(ctx, x, y, r * 2.0, '#FF9F1C', 0.28);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 4, 6, r * 1.15, r * 0.8, 0.25);
  ctx.fillStyle = '#F07A1D'; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.1, r * 0.92, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#FF9838'; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.72, r * 0.9, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#FFB55E'; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.34, r * 0.86, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(120,50,10,0.4)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-r * 1.05, 0); ctx.lineTo(r * 1.05, 0); ctx.stroke();
  ctx.fillStyle = '#4A6B2C'; rr(ctx, -r * 0.12, -r * 1.14, r * 0.24, r * 0.36, 6); ctx.fill();
  // Jack-o-lantern face.
  ctx.fillStyle = '#FFE066'; poly(ctx, [[-r * 0.5, -r * 0.25], [-r * 0.22, -r * 0.44], [-r * 0.16, -r * 0.16]], '#FFE066'); poly(ctx, [[r * 0.5, -r * 0.25], [r * 0.22, -r * 0.44], [r * 0.16, -r * 0.16]], '#FFE066');
  ctx.strokeStyle = '#FFE066'; ctx.lineWidth = Math.max(4, r * 0.12); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-r * 0.46, r * 0.2); ctx.lineTo(-r * 0.24, r * 0.38); ctx.lineTo(0, r * 0.22); ctx.lineTo(r * 0.24, r * 0.38); ctx.lineTo(r * 0.46, r * 0.2); ctx.stroke();
  ctx.restore();
}
function drawCandles(ctx, x, y, r, rng) {
  softGlow(ctx, x, y, r * 2.2, '#FFC46B', 0.32);
  for (let i = 0; i < 4; i++) {
    const ox = rnd(rng, -0.55, 0.55) * r, oy = rnd(rng, -0.45, 0.45) * r, h = rnd(rng, 0.5, 0.95) * r;
    shadow(ctx, x + ox + 2, y + oy + 4, r * 0.2, r * 0.16, 0.25);
    ctx.fillStyle = '#F3E6C9'; rr(ctx, x + ox - r * 0.13, y + oy - h * 0.45, r * 0.26, h, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(120,90,40,0.4)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#FFD166'; ctx.beginPath(); ctx.ellipse(x + ox, y + oy - h * 0.45, r * 0.14, r * 0.24, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#FFF7D6'; circ(ctx, x + ox, y + oy - h * 0.45, r * 0.07); ctx.fill();
  }
  // Wax puddle.
  ctx.fillStyle = 'rgba(243,230,201,0.55)'; ctx.beginPath(); ctx.ellipse(x, y + r * 0.35, r * 0.7, r * 0.32, 0, 0, TAU); ctx.fill();
}
function drawGhost(ctx, x, y, r, rng) {
  softGlow(ctx, x, y, r * 2.1, '#D8C8FF', 0.3);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rnd(rng, -0.3, 0.3));
  ctx.fillStyle = 'rgba(240,236,255,0.93)';
  ctx.beginPath(); ctx.arc(0, -r * 0.2, r * 0.7, Math.PI, 0); ctx.lineTo(r * 0.7, r * 0.42);
  ctx.quadraticCurveTo(r * 0.55, r * 0.75, r * 0.35, r * 0.46); ctx.quadraticCurveTo(r * 0.12, r * 0.78, -r * 0.08, r * 0.46);
  ctx.quadraticCurveTo(-r * 0.3, r * 0.78, -r * 0.48, r * 0.46); ctx.quadraticCurveTo(-r * 0.62, r * 0.72, -r * 0.7, r * 0.42); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2B1B47'; ctx.beginPath(); ctx.ellipse(-r * 0.24, -r * 0.24, r * 0.13, r * 0.2, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(r * 0.24, -r * 0.24, r * 0.13, r * 0.2, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,140,180,0.6)'; circ(ctx, -r * 0.42, -r * 0.02, r * 0.1); ctx.fill(); circ(ctx, r * 0.42, -r * 0.02, r * 0.1); ctx.fill();
  ctx.restore();
}
function drawMansion(ctx, x, y, r, rng) {
  shadow(ctx, 12, 16, r * 1.1, r * 0.95, 0.35);
  // Yard.
  ctx.fillStyle = 'rgba(10,8,22,0.45)'; rr(ctx, x - r * 1.08, y - r * 1.0, r * 2.16, r * 2.0, 30); ctx.fill();
  // Main roof.
  ctx.fillStyle = '#3B2863'; rr(ctx, x - r * 0.86, y - r * 0.82, r * 1.72, r * 1.62, 18); ctx.fill();
  ctx.strokeStyle = '#190F30'; ctx.lineWidth = 7; ctx.stroke();
  // Roof ridges.
  ctx.strokeStyle = 'rgba(170,140,240,0.35)'; ctx.lineWidth = 4;
  for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(x + k * r * 0.22, y - r * 0.78); ctx.lineTo(x + k * r * 0.22, y - r * 0.32); ctx.stroke(); }
  // Gables.
  for (const gx of [-r * 0.5, r * 0.5]) {
    poly(ctx, [[x + gx - r * 0.38, y - r * 0.02], [x + gx, y - r * 0.46], [x + gx + r * 0.38, y - r * 0.02]], '#4F3785', '#190F30', 5);
    softGlow(ctx, x + gx, y + r * 0.14, r * 0.3, '#FFE066', 0.4);
    ctx.fillStyle = '#FFE08A'; rr(ctx, x + gx - r * 0.1, y + r * 0.04, r * 0.2, r * 0.22, 5); ctx.fill(); ctx.strokeStyle = '#190F30'; ctx.lineWidth = 4; ctx.stroke();
  }
  // Porch and steps (front faces bottom).
  ctx.fillStyle = '#241640'; rr(ctx, x - r * 0.34, y + r * 0.8, r * 0.68, r * 0.36, 8); ctx.fill();
  ctx.fillStyle = '#5B4A86'; rr(ctx, x - r * 0.26, y + r * 0.8, r * 0.52, r * 0.1, 4); ctx.fill(); rr(ctx, x - r * 0.3, y + r * 0.95, r * 0.6, r * 0.1, 4); ctx.fill();
  // Warm doorway light.
  ctx.fillStyle = '#FFB347'; rr(ctx, x - r * 0.15, y + r * 0.48, r * 0.3, r * 0.32, 12); ctx.fill();
  // Bats.
  ctx.fillStyle = '#140C26';
  for (let i = 0; i < 4; i++) {
    const bx = x + rnd(rng, -1.25, 1.25) * r, by = y + rnd(rng, -1.1, 1.2) * r, s = r * 0.12;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx - s, by - s, bx - s * 1.8, by - s * 0.2); ctx.quadraticCurveTo(bx - s * 0.8, by, bx, by + s * 0.4); ctx.quadraticCurveTo(bx + s * 0.8, by, bx + s * 1.8, by - s * 0.2); ctx.quadraticCurveTo(bx + s, by - s, bx, by); ctx.fill();
  }
}
function drawWeb(ctx, x, y, r, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.strokeStyle = 'rgba(220,210,255,0.34)'; ctx.lineWidth = 2.5;
  for (let k = 0; k < 5; k++) { const a = (k / 5) * (Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke(); }
  for (let ring = 1; ring <= 4; ring++) {
    ctx.beginPath();
    for (let k = 0; k <= 5; k++) { const a = (k / 5) * (Math.PI / 2), d = (ring / 4) * r; const px = Math.cos(a) * d, py = Math.sin(a) * d; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.stroke();
  }
  ctx.restore();
}

export const PROPS_A = {
  Playground(ctx, rng, tr, geom, p) {
    p.scatter(rng, 15, 42, 64).forEach((s, i) => drawTree(ctx, s.x, s.y, s.r, rng, i));
    p.scatter(rng, 11, 22, 34).forEach(s => drawBush(ctx, s.x, s.y, s.r, rng, pick(rng, ['#FF7A8A', '#FFE066', '#FFFFFF', '#FF9F43'])));
    p.scatter(rng, 14, 14, 22).forEach(s => drawFlowerPatch(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 7, 28, 38).forEach(s => drawBench(ctx, s.x, s.y, s.r * 2.4, rng() * TAU));
    p.scatter(rng, 9, 11, 15).forEach(s => drawBall(ctx, s.x, s.y, s.r, pick(rng, ['#FF5A5F', '#3C9BFF', '#FFD23F', '#B06BFF']), '#FFFFFF', rng() * TAU));
    let s = p.near(rng, 1200, 800, 66, 320); drawHopscotch(ctx, s.x, s.y, s.r * 0.92, rng);
    s = p.near(rng, 1180, 760, 82, 360); drawSlide(ctx, s.x, s.y, s.r, rng() * TAU);
    s = p.near(rng, 1220, 820, 76, 420); drawSlide(ctx, s.x, s.y, s.r * 0.86, rng() * TAU);
    s = p.near(rng, 1160, 820, 74, 400); drawSwing(ctx, s.x, s.y, s.r, -0.3 + rng() * 0.6);
  },

  Jungle(ctx, rng, tr, geom, p) {
    p.scatter(rng, 26, 36, 58).forEach(s => drawFern(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 11, 18, 30).forEach(s => drawRock(ctx, s.x, s.y, s.r, rng, '#657868', '#33463A', 'rgba(210,240,200,0.3)'));
    p.scatter(rng, 12, 15, 24).forEach(s => drawFlowerPatch(ctx, s.x, s.y, s.r, rng, ['#FF6B8A', '#FFD23F', '#FF9F43', '#FF8FD8']));
    p.scatter(rng, 4, 32, 42).forEach(s => drawLog(ctx, s.x, s.y, s.r, rng() * TAU));
    p.scatter(rng, 4, 30, 42).forEach(s => drawRuin(ctx, s.x, s.y, s.r, rng() * TAU, rng));
    let s = p.near(rng, 1200, 800, 76, 320); drawIdol(ctx, s.x, s.y, s.r * 0.86, rng);
    s = p.near(rng, 1180, 820, 62, 380); drawRuins2(ctx, s.x, s.y, s.r, rng);
  },

  Riverside(ctx, rng, tr, geom, p) {
    p.scatter(rng, 20, 15, 25).forEach(s => drawLily(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 13, 18, 26).forEach(s => drawReeds(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 8, 18, 30).forEach(s => drawRock(ctx, s.x, s.y, s.r, rng, '#8E9AA5', '#4C5B6B', 'rgba(255,255,255,0.32)'));
    p.scatter(rng, 4, 30, 44).forEach(s => drawBoat(ctx, s.x, s.y, s.r, rng() * TAU, rng));
    let s = p.near(rng, 1200, 800, 88, 300); drawDock(ctx, s.x, s.y, s.r, rnd(rng, -0.25, 0.25), rng);
    s = p.near(rng, 1220, 780, 76, 380); drawDock(ctx, s.x, s.y, s.r * 0.86, rnd(rng, -0.4, 0.4), rng);
    s = p.near(rng, 1180, 820, 36, 320); drawBoat(ctx, s.x, s.y, s.r, rng() * TAU, rng);
  },

  'North Pole'(ctx, rng, tr, geom, p) {
    p.scatter(rng, 13, 24, 42).forEach(s => drawIceberg(ctx, s.x, s.y, s.r, rng, rng() * TAU));
    p.scatter(rng, 11, 32, 46).forEach(s => drawPine(ctx, s.x, s.y, s.r, rng, { cols: ['#1B4A62', '#26627E', '#347C99', '#5DA3BD'], snow: true }));
    p.scatter(rng, 10, 12, 16).forEach(s => drawPenguin(ctx, s.x, s.y, s.r, rng, rng() * TAU));
    p.scatter(rng, 5, 15, 22).forEach(s => drawCrystal(ctx, s.x, s.y, s.r, rng, rng() * TAU));
    let s = p.near(rng, 1200, 800, 92, 260); drawStation(ctx, s.x, s.y, s.r);
    s = p.near(rng, 1160, 830, 58, 300); drawIgloo(ctx, s.x, s.y, s.r);
    s = p.near(rng, 1230, 780, 48, 360); drawIgloo(ctx, s.x, s.y, s.r * 0.82);
  },

  Waterpark(ctx, rng, tr, geom, p) {
    p.scatter(rng, 3, 98, 120).forEach(s => drawPool(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 16, 17, 26).forEach(s => drawFloat(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 8, 38, 48).forEach(s => drawUmbrella(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 8, 36, 48).forEach(s => drawPalm(ctx, s.x, s.y, s.r, rng, ['#11806E', '#1A9A80', '#2CB895', '#74E0C2']));
    p.scatter(rng, 8, 26, 34).forEach(s => drawLounge(ctx, s.x, s.y, s.r, rng() * TAU, rng));
    let s = p.near(rng, 1200, 800, 88, 300); drawSlideTube(ctx, s.x, s.y, s.r, rng, rng() * TAU);
    s = p.near(rng, 1220, 780, 80, 380); drawSlideTube(ctx, s.x, s.y, s.r * 0.9, rng, rng() * TAU);
    s = p.near(rng, 1180, 820, 92, 260); drawPool(ctx, s.x, s.y, s.r * 0.9, rng);
  },

  'Haunted House'(ctx, rng, tr, geom, p) {
    p.scatter(rng, 10, 34, 46).forEach(s => drawDeadTree(ctx, s.x, s.y, s.r, rng, rng() * TAU));
    p.scatter(rng, 12, 19, 26).forEach(s => drawTomb(ctx, s.x, s.y, s.r, rnd(rng, -0.3, 0.3), rng));
    p.scatter(rng, 13, 16, 24).forEach(s => drawPumpkin(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 9, 14, 20).forEach(s => drawCandles(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 6, 22, 30).forEach(s => drawGhost(ctx, s.x, s.y, s.r, rng));
    let s = p.near(rng, 1200, 800, 104, 260); drawMansion(ctx, s.x, s.y, s.r, rng);
    s = p.near(rng, 1180, 800, 52, 420); drawGhost(ctx, s.x, s.y, s.r * 0.9, rng);
    drawWeb(ctx, 20, 20, 150, 0); drawWeb(ctx, W - 20, 20, 150, Math.PI / 2);
    drawWeb(ctx, 20, H - 60, 140, -Math.PI / 2); drawWeb(ctx, W - 20, H - 60, 140, Math.PI);
  }
};

// Extra jungle feature: a little stepped altar.
function drawRuins2(ctx, x, y, r, rng) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rnd(rng, -0.25, 0.25));
  shadow(ctx, 6, 9, r * 1.15, r * 0.72, 0.24);
  ctx.fillStyle = '#5B6655'; rr(ctx, -r * 1.1, -r * 0.62, r * 2.2, r * 1.24, 12); ctx.fill();
  ctx.fillStyle = '#7E8B75'; rr(ctx, -r * 0.82, -r * 0.44, r * 1.64, r * 0.88, 10); ctx.fill();
  ctx.fillStyle = '#A8B59C'; rr(ctx, -r * 0.48, -r * 0.25, r * 0.96, r * 0.5, 8); ctx.fill();
  ctx.fillStyle = '#FFD166'; circ(ctx, 0, 0, r * 0.13); ctx.fill();
  ctx.fillStyle = '#4E9E5C'; for (let i = 0; i < 3; i++) { circ(ctx, rnd(rng, -0.9, 0.9) * r, -r * 0.5, r * 0.11); ctx.fill(); }
  ctx.restore();
}
