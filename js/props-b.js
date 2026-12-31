// Prop pack B — Candyland, Desert, Space Station, Arcade, Museum, Underwater.
import { TAU, W, H, rr, circ, poly, lin, rad, softGlow, shadow, pick, rnd, resultsText, starPath } from './artkit.js';
import { drawTree, drawPine, drawPalm, drawBush, drawFlowerPatch, drawRock, drawBench, drawBall } from './propkit.js';

// ---- Candyland ------------------------------------------------------------
function drawLollipop(ctx, x, y, r, rng) {
  const col = pick(rng, ['#FF4F9A', '#FF7A59', '#8C6BFF', '#2FC7D6', '#FFB020', '#4ED88A']);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rng() * TAU);
  shadow(ctx, 5, 8, r * 1.05, r * 0.62, 0.22);
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = r * 0.16; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, r * 0.52); ctx.lineTo(0, r * 1.45); ctx.stroke();
  ctx.strokeStyle = '#E6D8C8'; ctx.lineWidth = r * 0.05; ctx.beginPath(); ctx.moveTo(0, r * 0.6); ctx.lineTo(0, r * 1.4); ctx.stroke();
  ctx.fillStyle = col; circ(ctx, 0, 0, r * 0.82); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = r * 0.14; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let a = 0; a < 4.6 * Math.PI; a += 0.15) { const d = (a / (4.6 * Math.PI)) * r * 0.62; const px = Math.cos(a) * d, py = Math.sin(a) * d; a ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.42, r * 0.22, r * 0.1, -0.6, 0, TAU); ctx.fill();
  ctx.restore();
}
function drawGumdrop(ctx, x, y, r, rng) {
  const cols = [['#FF5A8E', '#D92B6B'], ['#FFB020', '#E58500'], ['#58D68D', '#24A85C'], ['#6BC8FF', '#2C93DD'], ['#C28CFF', '#8A52D9']];
  const [c1, c2] = pick(rng, cols);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rnd(rng, -0.2, 0.2));
  shadow(ctx, 5, 7, r * 1.02, r * 0.6, 0.22);
  ctx.fillStyle = c2;
  ctx.beginPath(); ctx.moveTo(-r, r * 0.55); ctx.quadraticCurveTo(-r * 0.96, -r * 0.3, -r * 0.42, -r * 0.74); ctx.quadraticCurveTo(0, -r * 1.05, r * 0.42, -r * 0.74); ctx.quadraticCurveTo(r * 0.96, -r * 0.3, r, r * 0.55); ctx.closePath(); ctx.fill();
  ctx.fillStyle = c1;
  ctx.beginPath(); ctx.moveTo(-r * 0.86, r * 0.25); ctx.quadraticCurveTo(-r * 0.78, -r * 0.28, -r * 0.34, -r * 0.7); ctx.quadraticCurveTo(0, -r * 0.92, r * 0.34, -r * 0.7); ctx.quadraticCurveTo(r * 0.78, -r * 0.28, r * 0.86, r * 0.25); ctx.quadraticCurveTo(0, r * 0.6, -r * 0.86, r * 0.25); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 11; i++) { circ(ctx, rnd(rng, -0.65, 0.65) * r, rnd(rng, -0.55, 0.3) * r, r * 0.07 + 1.2); ctx.fill(); }
  ctx.restore();
}
function drawCandyCane(ctx, x, y, r, rng) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rng() * TAU);
  shadow(ctx, 4, 6, r * 0.95, r * 0.65, 0.22);
  const hook = () => { ctx.beginPath(); ctx.moveTo(-r * 0.35, r); ctx.lineTo(-r * 0.35, -r * 0.1); ctx.arc(r * 0.05, -r * 0.1, r * 0.4, Math.PI, 0); ctx.lineTo(r * 0.45, r * 0.25); };
  ctx.lineCap = 'round';
  hook(); ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = r * 0.46; ctx.stroke();
  hook(); ctx.strokeStyle = '#FFF9F2'; ctx.lineWidth = r * 0.38; ctx.stroke();
  hook(); ctx.strokeStyle = '#FF3F6C'; ctx.lineWidth = r * 0.38; ctx.setLineDash([r * 0.26, r * 0.26]); ctx.stroke(); ctx.setLineDash([]);
  hook(); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = r * 0.08; ctx.stroke();
  ctx.restore();
}
function drawDonut(ctx, x, y, r, rng) {
  const icing = pick(rng, ['#FF7FB0', '#8C6BFF', '#FFD23F', '#59D6D0', '#A66A3F']);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rng() * TAU);
  shadow(ctx, 4, 6, r * 1.05, r * 0.85, 0.24);
  ctx.fillStyle = '#D99A5B'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.arc(0, 0, r * 0.34, 0, TAU, true); ctx.fill('evenodd');
  ctx.strokeStyle = '#A86A32'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = icing; ctx.beginPath(); ctx.arc(0, 0, r * 0.94, 0, TAU); ctx.arc(0, 0, r * 0.4, 0, TAU, true); ctx.fill('evenodd');
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = r * 0.07; ctx.beginPath(); ctx.arc(0, 0, r * 0.68, 0.4, 1.8); ctx.stroke();
  for (let i = 0; i < 13; i++) {
    const a = rng() * TAU, d = rnd(rng, 0.46, 0.84) * r;
    ctx.save(); ctx.translate(Math.cos(a) * d, Math.sin(a) * d); ctx.rotate(rng() * TAU);
    ctx.fillStyle = pick(rng, ['#FFFFFF', '#FFE066', '#5ED6FF', '#7CE38B', '#FF5A5F', '#FF8FD8']);
    rr(ctx, -r * 0.1, -r * 0.035, r * 0.2, r * 0.07, 3); ctx.fill(); ctx.restore();
  }
  ctx.restore();
}
function drawCake(ctx, x, y, r, rng) {
  shadow(ctx, 10, 15, r * 1.22, r * 1.05, 0.25);
  ctx.fillStyle = '#FFFFFF'; circ(ctx, x, y, r * 1.15); ctx.fill();
  ctx.strokeStyle = '#EAD7E6'; ctx.lineWidth = 6; ctx.stroke();
  const tiers = [[1.0, '#FFD9E8', '#FF9CC4'], [0.74, '#FFF0CC', '#FFD166'], [0.48, '#FFB3D1', '#FF6FA8']];
  for (const [rad0, c1, c2] of tiers) {
    ctx.fillStyle = '#C98A55'; circ(ctx, x, y + 4, r * rad0); ctx.fill();
    ctx.fillStyle = c1; circ(ctx, x, y, r * rad0); ctx.fill();
    ctx.strokeStyle = c2; ctx.lineWidth = Math.max(5, r * 0.08); circ(ctx, x, y, r * rad0); ctx.stroke();
    // Icing drips.
    ctx.strokeStyle = c2; ctx.lineWidth = Math.max(5, r * 0.07); ctx.lineCap = 'round';
    const dr = r * rad0 * 0.82;
    for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU; ctx.beginPath(); ctx.arc(x, y, dr, a, a + 0.2); ctx.stroke(); }
  }
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU + 0.3, d = r * 0.3;
    ctx.fillStyle = '#E63950'; circ(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.085); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; circ(ctx, x + Math.cos(a) * d - r * 0.025, y + Math.sin(a) * d - r * 0.025, r * 0.025); ctx.fill();
  }
  ctx.fillStyle = '#7A4A2B'; rr(ctx, x - r * 0.03, y - r * 0.38, r * 0.06, r * 0.16, 4); ctx.fill();
}
function drawGingerbread(ctx, x, y, r, rng) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rnd(rng, -0.2, 0.2));
  shadow(ctx, 8, 11, r * 1.15, r * 0.9, 0.24);
  ctx.fillStyle = '#B06A3B'; rr(ctx, -r, -r * 0.8, r * 2, r * 1.6, 16); ctx.fill();
  ctx.strokeStyle = '#6E3D20'; ctx.lineWidth = 6; ctx.stroke();
  // Frosted roof.
  ctx.fillStyle = '#FFFFFF'; rr(ctx, -r * 1.04, -r * 0.86, r * 2.08, r * 0.72, 22); ctx.fill();
  ctx.strokeStyle = '#FF6FA8'; ctx.lineWidth = 8; ctx.setLineDash([r * 0.16, r * 0.13]); ctx.beginPath(); ctx.moveTo(-r * 0.95, -r * 0.55); ctx.lineTo(r * 0.95, -r * 0.55); ctx.stroke(); ctx.setLineDash([]);
  // Door & candy windows.
  ctx.fillStyle = '#7A3F1F'; rr(ctx, -r * 0.22, r * 0.06, r * 0.44, r * 0.68, 18); ctx.fill();
  ctx.fillStyle = '#FFD166'; circ(ctx, r * 0.12, r * 0.38, r * 0.055); ctx.fill();
  for (const wx of [-r * 0.56, r * 0.56]) {
    softGlow(ctx, wx, r * 0.3, r * 0.32, '#FFE066', 0.45);
    ctx.fillStyle = '#FFE08A'; rr(ctx, wx - r * 0.18, r * 0.14, r * 0.36, r * 0.34, 9); ctx.fill(); ctx.strokeStyle = '#8A4524'; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = '#FF5A8E'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(wx - r * 0.18, r * 0.31); ctx.lineTo(wx + r * 0.18, r * 0.31); ctx.stroke();
  }
  for (let i = 0; i < 6; i++) { ctx.fillStyle = pick(rng, ['#FF5A8E', '#58D68D', '#FFD23F', '#6BC8FF']); circ(ctx, rnd(rng, -0.85, 0.85) * r, -r * 0.94 + rnd(rng, -0.08, 0.08) * r, r * 0.07); ctx.fill(); }
  ctx.restore();
}
function drawCookie(ctx, x, y, r, rng) {
  shadow(ctx, 3, 5, r, r * 0.85, 0.2);
  ctx.fillStyle = '#D9A15E'; circ(ctx, x, y, r); ctx.fill();
  ctx.strokeStyle = '#A96D32'; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 0; i < 6; i++) { const a = rng() * TAU, d = rng() * r * 0.65; ctx.fillStyle = '#5A321E'; circ(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.11); ctx.fill(); }
}

// ---- Desert ---------------------------------------------------------------
function drawCactus(ctx, x, y, r, rng) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rng() * TAU);
  shadow(ctx, 7, 9, r * 1.0, r * 0.62, 0.25);
  ctx.fillStyle = '#2F8A57'; ctx.strokeStyle = '#1B5C39'; ctx.lineWidth = Math.max(4, r * 0.1);
  // Vertical body + arms as round-capped strokes.
  ctx.lineCap = 'round';
  const parts = [
    [0, r * 0.8, 0, -r * 0.85, r * 0.5],
    [-r * 0.55, 0.05 * r, -r * 0.55, -r * 0.25, r * 0.32], [-r * 0.25, 0.05 * r, -r * 0.55, 0.05 * r, r * 0.22],
    [r * 0.55, 0.25 * r, r * 0.55, -r * 0.05 * r, r * 0.3], [r * 0.3, 0.28 * r, r * 0.55, 0.28 * r, r * 0.22]
  ];
  for (const [x1, y1, x2, y2, lw] of parts) { ctx.strokeStyle = '#1B5C39'; ctx.lineWidth = lw + Math.max(6, r * 0.14); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
  for (const [x1, y1, x2, y2, lw] of parts) { ctx.strokeStyle = '#359660'; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
  for (const [x1, y1, x2, y2, lw] of parts) { ctx.strokeStyle = 'rgba(140,225,150,0.55)'; ctx.lineWidth = Math.max(2, lw * 0.2); ctx.beginPath(); ctx.moveTo(x1 - lw * 0.16, y1); ctx.lineTo(x2 - lw * 0.16, y2); ctx.stroke(); }
  // Needles + flower.
  ctx.strokeStyle = '#E9F5D0'; ctx.lineWidth = 2;
  for (let i = 0; i < 10; i++) { const yy = rnd(rng, -0.8, 0.6) * r, xx = rnd(rng, -0.25, 0.25) * r; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + rnd(rng, -10, 10), yy + rnd(rng, -8, 8)); ctx.stroke(); }
  ctx.fillStyle = pick(rng, ['#FF6B8A', '#FFD166', '#FF8FD8']); circ(ctx, 0, -r * 0.86, r * 0.13); ctx.fill(); ctx.fillStyle = '#FFF3B0'; circ(ctx, 0, -r * 0.86, r * 0.055); ctx.fill();
  ctx.restore();
}
function drawPyramid(ctx, x, y, r, rng, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, r * 0.22, r * 0.26, r * 1.08, r * 0.98, 0.26);
  ctx.fillStyle = '#8E6134'; rr(ctx, -r, -r, r * 2, r * 2, 12); ctx.fill();
  const A = [-r, -r], B = [r, -r], C = [r, r], D = [-r, r], O = [-r * 0.08, -r * 0.08];
  poly(ctx, [A, B, O], '#F5D48F', '#A56F38', 5);
  poly(ctx, [B, C, O], '#D9A45C', '#A56F38', 5);
  poly(ctx, [C, D, O], '#B98140', '#A56F38', 5);
  poly(ctx, [D, A, O], '#E8BD74', '#A56F38', 5);
  ctx.strokeStyle = 'rgba(90,55,25,0.25)'; ctx.lineWidth = 3;
  for (let k = 1; k < 5; k++) {
    ctx.beginPath(); ctx.moveTo(-r + k * r * 0.2, r); ctx.lineTo(O[0], O[1] + k * r * 0.1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r - k * r * 0.2, r); ctx.lineTo(O[0] - k * r * 0.07, O[1] + k * r * 0.1); ctx.stroke();
  }
  ctx.fillStyle = '#FFE08A'; poly(ctx, [[O[0], O[1] - r * 0.12], [O[0] + r * 0.14, O[1] + r * 0.06], [O[0], O[1] + r * 0.2], [O[0] - r * 0.14, O[1] + r * 0.06]], '#FFE08A', '#A56F38', 4);
  ctx.restore();
}
function drawMesa(ctx, x, y, r, rng, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 8, 10, r * 1.05, r * 0.8, 0.26);
  ctx.fillStyle = '#A8673C'; ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, d = r * rnd(rng, 0.8, 1.02); const px = Math.cos(a) * d, py = Math.sin(a) * d * 0.78; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#6E3E20'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#D18B55'; ctx.beginPath();
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, d = r * rnd(rng, 0.58, 0.76); const px = Math.cos(a) * d - r * 0.04, py = Math.sin(a) * d * 0.6 - r * 0.12; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#E8A56B'; ctx.beginPath(); ctx.ellipse(-r * 0.08, -r * 0.18, r * 0.42, r * 0.25, -0.2, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(90,45,20,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(r * 0.25, -r * 0.3); ctx.lineTo(r * 0.36, r * 0.35); ctx.stroke();
  ctx.restore();
}
function drawShrub(ctx, x, y, r, rng) {
  ctx.fillStyle = 'rgba(110,110,40,0.3)'; ctx.beginPath(); ctx.ellipse(x + 4, y + 5, r, r * 0.7, 0, 0, TAU); ctx.fill();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + rng() * 0.3, len = r * rnd(rng, 0.55, 1.0);
    ctx.strokeStyle = pick(rng, ['#7C8F45', '#69803A', '#9AA653']); ctx.lineWidth = r * 0.16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); ctx.stroke();
  }
  ctx.fillStyle = '#C9A24B'; circ(ctx, x, y, r * 0.2); ctx.fill();
}
function drawOasis(ctx, x, y, r, rng) {
  // Water.
  shadow(ctx, 8, 11, r * 1.1, r * 0.8, 0.25);
  ctx.fillStyle = '#E3C17A'; ctx.beginPath(); ctx.ellipse(x, y, r * 1.28, r * 0.96, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#2C97C8'; ctx.beginPath(); ctx.ellipse(x, y, r * 1.05, r * 0.72, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = radialWater(ctx, x, y, r); ctx.beginPath(); ctx.ellipse(x, y, r * 0.92, r * 0.62, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) { const yy = y + (i - 1.5) * r * 0.22; ctx.beginPath(); ctx.moveTo(x - r * 0.55 + i * 7, yy); ctx.quadraticCurveTo(x - r * 0.15, yy - 12, x + r * 0.1, yy); ctx.quadraticCurveTo(x + r * 0.35, yy + 10, x + r * 0.62, yy - 4); ctx.stroke(); }
  // Palms around the water.
  for (let i = 0; i < 4; i++) { const a = 0.4 + i * 1.45 + rng() * 0.2; drawPalm(ctx, x + Math.cos(a) * r * 1.0, y + Math.sin(a) * r * 0.68, r * 0.34, rng, ['#2E7A43', '#3C9550', '#57B363', '#A6DE8A']); }
  for (let i = 0; i < 5; i++) { const a = rng() * TAU; ctx.fillStyle = '#4E9A4C'; circ(ctx, x + Math.cos(a) * r * 1.15, y + Math.sin(a) * r * 0.8, r * 0.08); ctx.fill(); }
}
function radialWater(ctx, x, y, r) {
  return rad(ctx, x - r * 0.25, y - r * 0.2, 0, r * 1.1, [[0, '#7CE0F2'], [0.6, '#2FA3D2'], [1, '#1775A8']]);
}
function drawSkull(ctx, x, y, r, rot, rng) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 3, 4, r, r * 0.6, 0.22);
  ctx.fillStyle = '#F1E6CF'; ctx.beginPath(); ctx.ellipse(0, -r * 0.15, r * 0.72, r * 0.55, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#F1E6CF'; poly(ctx, [[-r * 0.36, r * 0.1], [r * 0.36, r * 0.1], [r * 0.24, r * 0.72], [-r * 0.24, r * 0.72]], '#F1E6CF');
  ctx.fillStyle = '#5A4027'; circ(ctx, -r * 0.28, -r * 0.16, r * 0.16); ctx.fill(); circ(ctx, r * 0.28, -r * 0.16, r * 0.16); ctx.fill();
  ctx.strokeStyle = '#5A4027'; ctx.lineWidth = 3; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(k * r * 0.15, r * 0.48); ctx.lineTo(k * r * 0.15, r * 0.72); ctx.stroke(); }
  // Horns.
  ctx.strokeStyle = '#D9C6A5'; ctx.lineWidth = r * 0.17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-r * 0.55, -r * 0.4); ctx.quadraticCurveTo(-r * 1.1, -r * 0.55, -r * 0.95, -r * 1.0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(r * 0.55, -r * 0.4); ctx.quadraticCurveTo(r * 1.1, -r * 0.55, r * 0.95, -r * 1.0); ctx.stroke();
  ctx.restore();
}

// ---- Space Station --------------------------------------------------------
function drawAsteroid(ctx, x, y, r, rng, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 5, 7, r * 1.0, r * 0.82, 0.3);
  const pts = [];
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, d = r * rnd(rng, 0.72, 1.05); pts.push([Math.cos(a) * d, Math.sin(a) * d]); }
  poly(ctx, pts, '#6E7896', '#2C3558', 5);
  ctx.fillStyle = 'rgba(20,28,60,0.4)'; circ(ctx, r * 0.25, r * 0.2, r * 0.2); ctx.fill(); circ(ctx, -r * 0.3, r * 0.32, r * 0.13); ctx.fill(); circ(ctx, r * 0.1, -r * 0.42, r * 0.11); ctx.fill();
  ctx.fillStyle = 'rgba(190,215,255,0.35)'; poly(ctx, [[-r * 0.6, -r * 0.25], [-r * 0.15, -r * 0.68], [r * 0.12, -r * 0.45], [-r * 0.3, -r * 0.12]], 'rgba(190,215,255,0.35)');
  ctx.restore();
}
function drawModule(ctx, x, y, r, rng, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 8, 12, r * 1.2, r * 0.56, 0.32);
  // Solar wings.
  for (const sy of [-1, 1]) {
    ctx.fillStyle = '#1B3D8A'; rr(ctx, -r * 0.62, sy * r * 0.34 - (sy > 0 ? 0 : r * 0.46), r * 1.24, r * 0.46, 6); ctx.fill();
    ctx.strokeStyle = '#58A6FF'; ctx.lineWidth = 2.5;
    for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * r * 0.24, sy * r * 0.34 - (sy > 0 ? 0 : r * 0.46)); ctx.lineTo(k * r * 0.24, sy * r * 0.34 - (sy > 0 ? 0 : r * 0.46) + r * 0.46); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(140,200,255,0.6)'; ctx.lineWidth = 4; ctx.strokeRect(-r * 0.62, sy * r * 0.34 - (sy > 0 ? 0 : r * 0.46), r * 1.24, r * 0.46);
  }
  // Hull.
  ctx.fillStyle = '#DDE6F5'; rr(ctx, -r * 0.9, -r * 0.32, r * 1.8, r * 0.64, r * 0.32); ctx.fill();
  ctx.strokeStyle = '#6C7EA6'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#F7FAFF'; rr(ctx, -r * 0.66, -r * 0.22, r * 1.32, r * 0.2, 8); ctx.fill();
  ctx.fillStyle = '#2BB8FF'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(-r * 0.5 + k * r * 0.33, r * 0.13, r * 0.06, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#FFC857'; rr(ctx, -r * 0.08, -r * 0.32, r * 0.16, r * 0.64, 4); ctx.fill();
  ctx.fillStyle = '#38E8FF'; circ(ctx, r * 0.78, 0, r * 0.1); ctx.fill();
  softGlow(ctx, r * 0.78, 0, r * 0.35, '#38E8FF', 0.5);
  ctx.restore();
}
function drawSolarPanel(ctx, x, y, r, rng, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 7, 10, r * 1.15, r * 0.72, 0.3);
  ctx.fillStyle = '#162E6B'; rr(ctx, -r, -r * 0.62, r * 2, r * 1.24, 10); ctx.fill();
  ctx.strokeStyle = '#66B8FF'; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = 'rgba(120,200,255,0.6)'; ctx.lineWidth = 2.5;
  for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * r * 0.38, -r * 0.6); ctx.lineTo(k * r * 0.38, r * 0.6); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
  ctx.fillStyle = 'rgba(120,210,255,0.16)'; poly(ctx, [[-r, -r * 0.62], [-r * 0.3, -r * 0.62], [-r * 0.8, r * 0.62], [-r, r * 0.62]], 'rgba(120,210,255,0.16)');
  ctx.fillStyle = '#FFC857'; circ(ctx, -r, 0, r * 0.1); ctx.fill(); circ(ctx, r, 0, r * 0.1); ctx.fill();
  ctx.restore();
}
function drawCrate(ctx, x, y, r, rng, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 4, 6, r * 1.0, r * 0.86, 0.3);
  ctx.fillStyle = '#2D9C9A'; rr(ctx, -r * 0.86, -r * 0.86, r * 1.72, r * 1.72, 8); ctx.fill();
  ctx.strokeStyle = '#11555C'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#FFD166'; rr(ctx, -r * 0.86, -r * 0.22, r * 1.72, r * 0.34, 4); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; rr(ctx, -r * 0.72, -r * 0.72, r * 0.5, r * 0.3, 4); ctx.fill();
  ctx.fillStyle = '#E8F7FF'; resultsText(ctx, '!', 0, r * 0.0, r * 0.62, '#E8F7FF', '#11555C');
  ctx.restore();
}
function drawHub(ctx, x, y, r, rng) {
  softGlow(ctx, x, y, r * 2.0, '#39C8FF', 0.35);
  shadow(ctx, x + 10, y + 15, r * 1.12, r * 1.1, 0.35);
  // Four docking arms.
  ctx.strokeStyle = '#667CA8'; ctx.lineWidth = r * 0.2; ctx.lineCap = 'round';
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * 1.22, y + Math.sin(a) * r * 1.22); ctx.stroke(); }
  ctx.strokeStyle = '#DDE7F7'; ctx.lineWidth = r * 0.12;
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * 1.16, y + Math.sin(a) * r * 1.16); ctx.stroke(); ctx.fillStyle = '#38E8FF'; circ(ctx, x + Math.cos(a) * r * 1.24, y + Math.sin(a) * r * 1.24, r * 0.11); ctx.fill(); }
  // Ring.
  ctx.fillStyle = '#2A3D76'; circ(ctx, x, y, r * 0.94); ctx.fill();
  ctx.strokeStyle = '#5FD6FF'; ctx.lineWidth = r * 0.1; ctx.beginPath(); ctx.arc(x, y, r * 0.82, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3; ctx.setLineDash([12, 14]); ctx.beginPath(); ctx.arc(x, y, r * 0.82, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  // Dome.
  ctx.fillStyle = rad(ctx, x - r * 0.2, y - r * 0.25, r * 0.05, r * 0.65, [[0, '#E9F8FF'], [0.5, '#86C8FF'], [1, '#2C6DBF']]); circ(ctx, x, y, r * 0.58); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(x - r * 0.18, y - r * 0.24, r * 0.24, r * 0.12, -0.6, 0, TAU); ctx.fill();
  ctx.fillStyle = '#FFD166'; circ(ctx, x, y, r * 0.14); ctx.fill();
}
function drawSatellite(ctx, x, y, r, rng, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 5, 8, r * 0.9, r * 0.6, 0.28);
  ctx.fillStyle = '#3D5FA8'; rr(ctx, -r, -r * 0.26, r * 2, r * 0.52, 5); ctx.fill(); ctx.strokeStyle = '#86C8FF'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#DDE6F5'; rr(ctx, -r * 0.3, -r * 0.36, r * 0.6, r * 0.72, 8); ctx.fill(); ctx.strokeStyle = '#63759A'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#FFD166'; circ(ctx, 0, -r * 0.45, r * 0.1); ctx.fill();
  ctx.strokeStyle = '#AFC2E0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(r * 0.25, r * 0.3, r * 0.26, 0.2, 2.9); ctx.stroke();
  ctx.restore();
}

// ---- Arcade ---------------------------------------------------------------
const ALIEN_A = ['00111100', '01111110', '11011011', '11111111', '00100100', '01011010', '10100101', '01000010'];
const ALIEN_B = ['00111100', '01111110', '11011011', '11111111', '01100110', '00100100', '01000010', '00100100'];
function drawAlien(ctx, x, y, r, rng) {
  const pat = pick(rng, [ALIEN_A, ALIEN_B]);
  const cols = [['#5CFF8F', '#1BA84A'], ['#FF5CD6', '#B02190'], ['#5CE1FF', '#1C8FBF'], ['#FFE066', '#D19A00']];
  const [c1, c2] = pick(rng, cols);
  const cell = (r * 1.6) / 8;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rnd(rng, -0.2, 0.2));
  softGlow(ctx, 0, 0, r * 1.6, c1, 0.22);
  for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
    if (pat[row][col] === '1') { ctx.fillStyle = c1; ctx.fillRect(-r * 0.8 + col * cell - cell * 0.08, -r * 0.8 + row * cell - cell * 0.08, cell * 0.92, cell * 0.92); }
  }
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-r * 0.8, r * 0.8, r * 1.6, cell * 0.3);
  ctx.restore();
}
function drawJoystick(ctx, x, y, r, rng) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rng() * TAU);
  shadow(ctx, 5, 7, r * 1.0, r * 0.7, 0.26);
  ctx.fillStyle = '#2A245C'; rr(ctx, -r, -r * 0.62, r * 2, r * 1.24, 16); ctx.fill();
  ctx.strokeStyle = '#0F0C2C'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#FF3D8B'; circ(ctx, r * 0.5, r * 0.2, r * 0.17); ctx.fill(); ctx.fillStyle = '#40E0FF'; circ(ctx, r * 0.5, -r * 0.24, r * 0.15); ctx.fill();
  ctx.fillStyle = '#FFE066'; circ(ctx, -r * 0.5, r * 0.26, r * 0.14); ctx.fill();
  ctx.strokeStyle = '#C9C5E8'; ctx.lineWidth = r * 0.12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-r * 0.08, 0); ctx.lineTo(-r * 0.22, -r * 0.36); ctx.stroke();
  ctx.fillStyle = '#FF3B4E'; circ(ctx, -r * 0.24, -r * 0.4, r * 0.24); ctx.fill(); ctx.strokeStyle = '#8C1220'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; circ(ctx, -r * 0.3, -r * 0.47, r * 0.07); ctx.fill();
  ctx.restore();
}
function drawToken(ctx, x, y, r, rng) {
  shadow(ctx, 2, 4, r, r * 0.8, 0.28);
  ctx.fillStyle = '#FFD23F'; circ(ctx, x, y, r); ctx.fill();
  ctx.strokeStyle = '#C98A00'; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2.5; circ(ctx, x, y, r * 0.7); ctx.stroke();
  starPath(ctx, x, y, 5, r * 0.46, r * 0.2, -Math.PI / 2 + 0.2); ctx.fillStyle = '#B57A00'; ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; circ(ctx, x - r * 0.3, y - r * 0.32, r * 0.16); ctx.fill();
}
function drawNeonShape(ctx, x, y, r, rng, rot = 0) {
  const col = pick(rng, ['#00F5FF', '#FF2BD6', '#FFE66D', '#7CFF6B', '#FF7A3D']);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot + rng());
  ctx.shadowColor = col; ctx.shadowBlur = 18; ctx.strokeStyle = col; ctx.lineWidth = Math.max(5, r * 0.18); ctx.lineJoin = 'round';
  if (rng() > 0.5) { for (let k = 0; k < 3; k++) { ctx.save(); ctx.rotate((k * TAU) / 3); ctx.strokeRect(-r * 0.42, -r * 0.42, r * 0.84, r * 0.84); ctx.restore(); } }
  else { ctx.beginPath(); for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU - Math.PI / 2; k ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.stroke(); }
  ctx.restore();
}
function drawCabinet(ctx, x, y, r, rng, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 8, 12, r * 1.05, r * 0.78, 0.32);
  ctx.fillStyle = '#2C1B5E'; rr(ctx, -r, -r * 0.72, r * 2, r * 1.44, 18); ctx.fill();
  ctx.strokeStyle = '#0D0824'; ctx.lineWidth = 6; ctx.stroke();
  // Marquee.
  ctx.fillStyle = '#FF2BD6'; rr(ctx, -r * 0.86, -r * 0.64, r * 1.72, r * 0.26, 8); ctx.fill();
  ctx.fillStyle = '#FFE66D'; resultsText(ctx, pick(rng, ['TURBO', 'PIXEL', 'ZAP!', 'HIGH']), 0, -r * 0.52, r * 0.2, '#FFE66D', '#7A0B67');
  // Screen.
  ctx.fillStyle = '#06152E'; rr(ctx, -r * 0.74, -r * 0.3, r * 1.48, r * 0.62, 8); ctx.fill();
  ctx.strokeStyle = '#00F5FF'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#5CFF8F'; for (let k = 0; k < 5; k++) { ctx.fillRect(-r * 0.55 + k * r * 0.22, r * 0.02 + (k % 2) * r * 0.08, r * 0.12, r * 0.07); ctx.fillRect(-r * 0.55 + k * r * 0.22 - r * 0.02, -r * 0.1 + (k % 2) * r * 0.05, r * 0.16, r * 0.05); }
  ctx.fillStyle = '#FF5CD6'; ctx.fillRect(r * 0.32, -r * 0.18, r * 0.16, r * 0.07); ctx.fillRect(r * 0.36, -r * 0.22, r * 0.08, r * 0.15);
  // Control deck.
  ctx.fillStyle = '#3F2B82'; rr(ctx, -r * 0.84, r * 0.38, r * 1.68, r * 0.26, 9); ctx.fill();
  ctx.strokeStyle = '#C9C5E8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-r * 0.4, r * 0.52); ctx.lineTo(-r * 0.46, r * 0.34); ctx.stroke();
  ctx.fillStyle = '#FF3B4E'; circ(ctx, -r * 0.46, r * 0.32, r * 0.08); ctx.fill();
  ctx.fillStyle = '#FFE066'; circ(ctx, 0.05 * r, r * 0.52, r * 0.07); ctx.fill(); ctx.fillStyle = '#00F5FF'; circ(ctx, r * 0.22, r * 0.52, r * 0.07); ctx.fill();
  ctx.restore();
}
function drawPixelHeart(ctx, x, y, r, rng) {
  const col = pick(rng, ['#FF3D8B', '#FF2BD6', '#FF6A5A']);
  const pat = ['01100110', '11111111', '11111111', '11111111', '01111110', '00111100', '00011000'];
  const cell = (r * 1.5) / 8;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rnd(rng, -0.25, 0.25)); softGlow(ctx, 0, 0, r * 1.6, col, 0.25);
  for (let row = 0; row < 7; row++) for (let colI = 0; colI < 8; colI++) if (pat[row][colI] === '1') { ctx.fillStyle = col; ctx.fillRect(-r * 0.75 + colI * cell, -r * 0.66 + row * cell, cell * 0.9, cell * 0.9); }
  ctx.restore();
}

// ---- Museum ---------------------------------------------------------------
function drawColumn(ctx, x, y, r, rng) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(0.08);
  shadow(ctx, 8, 11, r * 1.05, r * 1.0, 0.22);
  ctx.fillStyle = '#CBB68F'; rr(ctx, -r * 1.0, -r * 1.0, r * 2, r * 2, 8); ctx.fill(); ctx.strokeStyle = '#8C744E'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#F8F1E2'; circ(ctx, 0, 0, r * 0.86); ctx.fill(); ctx.strokeStyle = '#BBA275'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#E7DAC0'; circ(ctx, 0, 0, r * 0.66); ctx.fill();
  ctx.strokeStyle = 'rgba(140,116,78,0.55)'; ctx.lineWidth = 3;
  for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.22, Math.sin(a) * r * 0.22); ctx.lineTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-r * 0.25, -r * 0.28, r * 0.28, r * 0.14, -0.6, 0, TAU); ctx.fill();
  ctx.restore();
}
function drawVase(ctx, x, y, r, rng, col = null) {
  const c = col || pick(rng, ['#3E6FB8', '#B4433E', '#2E8B7A', '#8A5BB5']);
  shadow(ctx, 4, 6, r * 0.86, r * 0.7, 0.25);
  ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-r * 0.32, -r * 0.62); ctx.bezierCurveTo(-r * 0.95, -r * 0.35, -r * 0.95, r * 0.35, -r * 0.36, r * 0.62); ctx.lineTo(r * 0.36, r * 0.62); ctx.bezierCurveTo(r * 0.95, r * 0.35, r * 0.95, -r * 0.35, r * 0.32, -r * 0.62); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#F2E4C8'; rr(ctx, -r * 0.42, -r * 0.82, r * 0.84, r * 0.22, 6); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,235,180,0.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-r * 0.62, -r * 0.05); ctx.quadraticCurveTo(0, r * 0.24, r * 0.62, -r * 0.05); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-r * 0.5, r * 0.3); ctx.quadraticCurveTo(0, r * 0.5, r * 0.5, r * 0.3); ctx.stroke();
}
function drawPlinth(ctx, x, y, r, rng, kind) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rnd(rng, -0.25, 0.25));
  shadow(ctx, 6, 8, r * 1.0, r * 0.88, 0.24);
  ctx.fillStyle = '#D7C6A6'; rr(ctx, -r * 0.9, -r * 0.9, r * 1.8, r * 1.8, 8); ctx.fill(); ctx.strokeStyle = '#947C55'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#F7F0E2'; rr(ctx, -r * 0.72, -r * 0.72, r * 1.44, r * 1.44, 6); ctx.fill(); ctx.strokeStyle = 'rgba(140,115,70,0.4)'; ctx.lineWidth = 2.5; ctx.stroke();
  if (kind === 'gem') {
    softGlow(ctx, 0, 0, r * 0.9, '#FF6B9D', 0.3);
    poly(ctx, [[0, -r * 0.56], [r * 0.5, -r * 0.12], [r * 0.28, r * 0.5], [-r * 0.28, r * 0.5], [-r * 0.5, -r * 0.12]], '#FF6B9D', '#9E2350', 4);
    poly(ctx, [[0, -r * 0.56], [r * 0.16, -r * 0.08], [0, r * 0.5], [-r * 0.16, -r * 0.08]], 'rgba(255,255,255,0.4)');
  } else if (kind === 'crown') {
    softGlow(ctx, 0, 0, r * 0.85, '#FFD166', 0.3);
    poly(ctx, [[-r * 0.48, r * 0.3], [-r * 0.52, -r * 0.28], [-r * 0.22, -r * 0.04], [0, -r * 0.42], [r * 0.22, -r * 0.04], [r * 0.52, -r * 0.28], [r * 0.48, r * 0.3]], '#FFD23F', '#A87600', 4);
    ctx.fillStyle = '#FF5A5F'; circ(ctx, 0, r * 0.02, r * 0.1); ctx.fill(); ctx.fillStyle = '#5ED6FF'; circ(ctx, -r * 0.28, r * 0.1, r * 0.07); ctx.fill(); circ(ctx, r * 0.28, r * 0.1, r * 0.07); ctx.fill();
  } else {
    drawVase(ctx, 0, -r * 0.02, r * 0.78, rng);
  }
  ctx.restore();
}
function drawStatue(ctx, x, y, r, rng) {
  ctx.save(); ctx.translate(x, y);
  shadow(ctx, 6, 9, r * 1.0, r * 0.85, 0.24);
  ctx.fillStyle = '#CFC6B6'; rr(ctx, -r * 0.8, -r * 0.8, r * 1.6, r * 1.6, 10); ctx.fill(); ctx.strokeStyle = '#877B66'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#EAE4D8'; ctx.beginPath(); ctx.ellipse(0, r * 0.2, r * 0.62, r * 0.48, 0, Math.PI, TAU); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#A69C8A'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#F4EFE4'; circ(ctx, 0, -r * 0.16, r * 0.38); ctx.fill(); ctx.strokeStyle = '#A69C8A'; ctx.stroke();
  ctx.fillStyle = '#D9D0C0'; ctx.beginPath(); ctx.arc(0, -r * 0.2, r * 0.36, Math.PI * 1.05, Math.PI * 1.95); ctx.lineTo(r * 0.2, -r * 0.5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; circ(ctx, -r * 0.12, -r * 0.26, r * 0.12); ctx.fill();
  ctx.restore();
}
function drawDino(ctx, x, y, r, rng) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.35 + rng() * 0.2);
  shadow(ctx, 12, 16, r * 1.05, r * 0.85, 0.25);
  const bone = '#F4EAD5', dark = '#8F7A56';
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // Tail + spine.
  const spine = () => { ctx.beginPath(); ctx.moveTo(-r * 1.15, r * 0.25); ctx.bezierCurveTo(-r * 0.55, r * 0.42, -r * 0.1, -r * 0.1, r * 0.46, -r * 0.16); };
  ctx.strokeStyle = dark; ctx.lineWidth = r * 0.17; spine(); ctx.stroke();
  ctx.strokeStyle = bone; ctx.lineWidth = r * 0.12; spine(); ctx.stroke();
  // Ribs.
  for (let i = 0; i < 6; i++) {
    const tx = -r * 0.32 + i * r * 0.12, ty = -r * 0.08 + i * r * 0.015, ribW = r * (0.56 - i * 0.035);
    for (const side of [-1, 1]) {
      ctx.strokeStyle = dark; ctx.lineWidth = r * 0.11; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + side * ribW * 0.7, ty + side * ribW * 0.45, tx + side * r * 0.06, ty + side * ribW); ctx.stroke();
      ctx.strokeStyle = bone; ctx.lineWidth = r * 0.07; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + side * ribW * 0.7, ty + side * ribW * 0.45, tx + side * r * 0.06, ty + side * ribW); ctx.stroke();
    }
  }
  // Legs.
  for (const [lx, ly, rot] of [[-r * 0.22, r * 0.22, 0.6], [r * 0.28, r * 0.34, 0.9]]) {
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(rot);
    ctx.strokeStyle = dark; ctx.lineWidth = r * 0.16; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r * 0.44, 0); ctx.stroke();
    ctx.strokeStyle = bone; ctx.lineWidth = r * 0.1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r * 0.42, 0); ctx.stroke();
    ctx.fillStyle = dark; circ(ctx, r * 0.46, 0, r * 0.12); ctx.fill(); ctx.fillStyle = bone; circ(ctx, r * 0.46, 0, r * 0.075); ctx.fill();
    ctx.restore();
  }
  // Skull.
  ctx.fillStyle = bone; ctx.strokeStyle = dark; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(r * 0.66, -r * 0.14, r * 0.36, r * 0.24, -0.15, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = bone; rr(ctx, r * 0.8, -r * 0.05, r * 0.32, r * 0.2, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = dark; circ(ctx, r * 0.62, -r * 0.2, r * 0.09); ctx.fill();
  ctx.fillStyle = '#FFFDF7'; for (let k = 0; k < 4; k++) poly(ctx, [[r * 0.86 + k * r * 0.07, r * 0.13], [r * 0.9 + k * r * 0.07, r * 0.13], [r * 0.88 + k * r * 0.07, r * 0.22]], '#FFFDF7', dark, 2);
  // Spine knobs.
  ctx.fillStyle = bone; for (let i = 0; i < 8; i++) { const tt = i / 8; circ(ctx, -r * 1.02 + tt * r * 1.34, r * 0.28 - tt * r * 0.38 - Math.sin(tt * Math.PI) * r * 0.13, r * 0.055); ctx.fill(); }
  ctx.restore();
}

// ---- Underwater -----------------------------------------------------------
function drawCoral(ctx, x, y, r, rng) {
  const cols = [['#FF6B6B', '#FF9E8A'], ['#FF8FD8', '#FFB7EA'], ['#FF9F43', '#FFD066'], ['#B06BFF', '#D5B3FF'], ['#37C9C0', '#8BE8DF']];
  const [c1, c2] = pick(rng, cols);
  shadow(ctx, 6, 8, r * 0.9, r * 0.66, 0.25);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const branch = (ang, len, w, depth, ox = 0, oy = 0) => {
    const ex = ox + Math.cos(ang) * len, ey = oy + Math.sin(ang) * len;
    ctx.strokeStyle = 'rgba(40,20,50,0.35)'; ctx.lineWidth = w + 5; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.quadraticCurveTo((ox + ex) / 2 + rnd(rng, -6, 6), (oy + ey) / 2 + rnd(rng, -6, 6), ex, ey); ctx.stroke();
    ctx.strokeStyle = c1; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.quadraticCurveTo((ox + ex) / 2, (oy + ey) / 2, ex, ey); ctx.stroke();
    ctx.fillStyle = c2; circ(ctx, ex, ey, w * 0.62); ctx.fill();
    if (depth > 0) {
      branch(ang - rnd(rng, 0.45, 0.8), len * 0.68, w * 0.72, depth - 1, ex, ey);
      branch(ang + rnd(rng, 0.45, 0.8), len * 0.66, w * 0.68, depth - 1, ex, ey);
    }
  };
  const baseA = -Math.PI / 2;
  branch(baseA - 0.5, r * 0.7, r * 0.16, 2);
  branch(baseA, r * 0.85, r * 0.18, 2);
  branch(baseA + 0.55, r * 0.68, r * 0.15, 2);
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; circ(ctx, x - r * 0.12, y - r * 0.25, r * 0.1); ctx.fill();
}
function drawSeaweed(ctx, x, y, r, rng) {
  shadow(ctx, 5, 7, r * 0.7, r * 0.4, 0.18);
  for (let i = 0; i < 5; i++) {
    const bx = x + (i - 2) * r * 0.22, len = r * (0.85 + rng() * 0.5), sway = rnd(rng, -0.45, 0.45) * r;
    ctx.strokeStyle = pick(rng, ['#1C8A57', '#2BAA68', '#3CC47A', '#15724A']); ctx.lineWidth = r * rnd(rng, 0.13, 0.2); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx, y + r * 0.3); ctx.bezierCurveTo(bx - sway, y - len * 0.2, bx + sway, y - len * 0.6, bx + sway * 0.45, y - len); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(150,235,160,0.5)'; for (let i = 0; i < 4; i++) { circ(ctx, x + rnd(rng, -0.4, 0.4) * r, y - rnd(rng, 0.2, 0.9) * r, r * 0.06 + 1); ctx.fill(); }
}
function drawStarfish(ctx, x, y, r, rng) {
  const col = pick(rng, ['#FF8A5B', '#FF6B9E', '#FFC857', '#C88CFF']);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rng() * TAU);
  shadow(ctx, 3, 4, r, r * 0.8, 0.24);
  starPath(ctx, 0, 0, 5, r, r * 0.42, -Math.PI / 2); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = 'rgba(120,45,30,0.35)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k / 5) * TAU; circ(ctx, Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45, r * 0.065); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; circ(ctx, -r * 0.25, -r * 0.3, r * 0.16); ctx.fill();
  ctx.restore();
}
function drawShell(ctx, x, y, r, rng) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rng() * TAU);
  shadow(ctx, 3, 4, r, r * 0.8, 0.22);
  const col = pick(rng, ['#FFE3D0', '#FFD1E8', '#E6D4FF', '#FFF2C4']);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, r * 0.8); ctx.arc(0, r * 0.2, r * 0.9, Math.PI * 1.12, Math.PI * 1.88); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(180,120,120,0.5)'; ctx.lineWidth = 2.5;
  for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(0, r * 0.75); ctx.lineTo(k * r * 0.35, -r * 0.62 + Math.abs(k) * r * 0.1); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(160,100,110,0.6)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, r * 0.2, r * 0.9, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(-r * 0.28, -r * 0.22, r * 0.16, r * 0.3, 0.5, 0, TAU); ctx.fill();
  ctx.restore();
}
function drawChest(ctx, x, y, r, rng) {
  softGlow(ctx, x, y, r * 2.1, '#FFD166', 0.35);
  shadow(ctx, 7, 10, r * 1.1, r * 0.82, 0.3);
  // Coins spilling out.
  for (let i = 0; i < 12; i++) { const a = rng() * TAU, d = rnd(rng, 0.72, 1.25) * r; ctx.fillStyle = i % 2 ? '#FFD23F' : '#FFE58A'; circ(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.11); ctx.fill(); ctx.strokeStyle = '#B57A00'; ctx.lineWidth = 2.5; ctx.stroke(); }
  ctx.fillStyle = '#8A4F25'; rr(ctx, x - r * 0.88, y - r * 0.62, r * 1.76, r * 1.3, 14); ctx.fill();
  ctx.strokeStyle = '#44230F'; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = '#B06A35'; rr(ctx, x - r * 0.76, y - r * 0.52, r * 1.52, r * 0.5, 10); ctx.fill();
  ctx.fillStyle = '#E0A034'; for (const bx of [-0.66, 0.5]) { rr(ctx, x + bx * r, y - r * 0.62, r * 0.16, r * 1.3, 4); ctx.fill(); }
  ctx.fillStyle = '#FFD23F'; rr(ctx, x - r * 0.18, y - r * 0.16, r * 0.36, r * 0.4, 8); ctx.fill(); ctx.strokeStyle = '#8A5A00'; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.fillStyle = '#5B3A00'; circ(ctx, x, y + r * 0.04, r * 0.07); ctx.fill(); ctx.fillRect(x - r * 0.03, y + r * 0.06, r * 0.06, r * 0.12);
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; rr(ctx, x - r * 0.7, y - r * 0.58, r * 1.0, r * 0.1, 4); ctx.fill();
}
function drawClam(ctx, x, y, r, rng, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 6, 8, r * 1.05, r * 0.85, 0.24);
  for (let k = 0; k < 6; k++) {
    const a = Math.PI + (k / 5) * Math.PI;
    ctx.fillStyle = k % 2 ? '#E88BC2' : '#D46BA8'; ctx.beginPath(); ctx.moveTo(0, r * 0.46); ctx.quadraticCurveTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.86, Math.cos(a) * r * 1.08, Math.sin(a) * r * 0.5 + r * 0.2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(110,35,95,0.4)'; ctx.lineWidth = 3; ctx.stroke();
  }
  softGlow(ctx, 0, r * 0.24, r * 0.72, '#FFFFFF', 0.55);
  ctx.fillStyle = rad(ctx, -r * 0.1, r * 0.14, r * 0.04, r * 0.36, [[0, '#FFFFFF'], [0.7, '#E9E3FF'], [1, '#B6A8E8']]); circ(ctx, 0, r * 0.24, r * 0.32); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; circ(ctx, -r * 0.1, r * 0.12, r * 0.09); ctx.fill();
  ctx.fillStyle = '#C65C9E'; ctx.beginPath(); ctx.ellipse(0, r * 0.56, r * 0.9, r * 0.3, 0, 0, Math.PI); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function drawFishSchool(ctx, x, y, r, rng) {
  const col = pick(rng, ['#FFD166', '#FF8A5B', '#5ED6FF', '#FF8FD8', '#7CE38B']);
  const dir = rng() * TAU;
  for (let i = 0; i < 6; i++) {
    const a = rng() * TAU, d = rng() * r, fx = x + Math.cos(a) * d, fy = y + Math.sin(a) * d * 0.7, s = r * rnd(rng, 0.28, 0.4), ang = dir + rnd(rng, -0.45, 0.45);
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(ang);
    shadow(ctx, 3, 5, s * 1.2, s * 0.6, 0.2);
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.5, 0, 0, TAU); ctx.fill();
    poly(ctx, [[-s * 0.85, 0], [-s * 1.55, -s * 0.5], [-s * 1.45, 0], [-s * 1.55, s * 0.5]], col);
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(-s * 0.1, -s * 0.12, s * 0.55, s * 0.16, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1B2233'; circ(ctx, s * 0.48, -s * 0.1, s * 0.1); ctx.fill();
    ctx.restore();
  }
}

export const PROPS_B = {
  Candyland(ctx, rng, tr, geom, p) {
    p.scatter(rng, 16, 26, 36).forEach(s => drawLollipop(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 15, 20, 30).forEach(s => drawGumdrop(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 9, 22, 30).forEach(s => drawCandyCane(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 8, 19, 26).forEach(s => drawDonut(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 7, 15, 21).forEach(s => drawCookie(ctx, s.x, s.y, s.r, rng));
    let s = p.near(rng, 1200, 800, 92, 280); drawCake(ctx, s.x, s.y, s.r * 0.86, rng);
    s = p.near(rng, 1220, 780, 74, 380); drawGingerbread(ctx, s.x, s.y, s.r * 0.86, rng);
    s = p.near(rng, 1180, 820, 68, 380); drawGingerbread(ctx, s.x, s.y, s.r * 0.82, rng);
  },

  Desert(ctx, rng, tr, geom, p) {
    p.scatter(rng, 3, 80, 100).forEach(s => drawPyramid(ctx, s.x, s.y, s.r, rng, rnd(rng, -0.3, 0.3)));
    p.scatter(rng, 17, 24, 34).forEach(s => drawCactus(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 9, 22, 36).forEach(s => drawRock(ctx, s.x, s.y, s.r, rng, '#D29A62', '#8A5A32', 'rgba(255,236,200,0.35)'));
    p.scatter(rng, 13, 15, 24).forEach(s => drawShrub(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 3, 44, 58).forEach(s => drawMesa(ctx, s.x, s.y, s.r, rng, rnd(rng, -0.4, 0.4)));
    p.scatter(rng, 5, 12, 16).forEach(s => drawSkull(ctx, s.x, s.y, s.r, rng() * TAU, rng));
    let s = p.near(rng, 1200, 800, 106, 280); drawOasis(ctx, s.x, s.y, s.r, rng);
  },

  'Space Station'(ctx, rng, tr, geom, p) {
    p.scatter(rng, 14, 16, 32).forEach(s => drawAsteroid(ctx, s.x, s.y, s.r, rng, rng() * TAU));
    p.scatter(rng, 7, 44, 56).forEach((s, i) => drawModule(ctx, s.x, s.y, s.r, rng, [0, Math.PI / 2, 0.5, -0.4, Math.PI / 2, 1.2, -1.15][i]));
    p.scatter(rng, 6, 34, 44).forEach(s => drawSolarPanel(ctx, s.x, s.y, s.r, rng, rng() * TAU));
    p.scatter(rng, 8, 14, 19).forEach(s => drawCrate(ctx, s.x, s.y, s.r, rng, rng() * TAU));
    p.scatter(rng, 5, 20, 28).forEach(s => drawSatellite(ctx, s.x, s.y, s.r, rng, rng() * TAU));
    let s = p.near(rng, 1200, 800, 82, 280); drawHub(ctx, s.x, s.y, s.r, rng);
  },

  Arcade(ctx, rng, tr, geom, p) {
    p.scatter(rng, 14, 20, 28).forEach(s => drawAlien(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 8, 22, 32).forEach(s => drawJoystick(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 14, 10, 14).forEach(s => drawToken(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 8, 20, 30).forEach(s => drawPixelHeart(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 7, 18, 28).forEach(s => drawNeonShape(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 4, 70, 86).forEach(s => drawCabinet(ctx, s.x, s.y, s.r, rng, rnd(rng, -0.3, 0.3)));
    let s = p.near(rng, 1200, 800, 92, 300); drawCabinet(ctx, s.x, s.y, s.r, rng, rnd(rng, -0.15, 0.15));
  },

  Museum(ctx, rng, tr, geom, p) {
    p.scatter(rng, 14, 23, 30).forEach(s => drawColumn(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 11, 24, 32).forEach(s => drawPlinth(ctx, s.x, s.y, s.r, rng, pick(rng, ['gem', 'crown', 'vase'])));
    p.scatter(rng, 6, 30, 38).forEach(s => drawBench(ctx, s.x, s.y, s.r * 2.2, rng() * TAU, '#6D452B'));
    p.scatter(rng, 5, 24, 30).forEach(s => drawStatue(ctx, s.x, s.y, s.r, rng));
    let s = p.near(rng, 1200, 800, 118, 280); drawDino(ctx, s.x, s.y, s.r * 0.88, rng);
  },

  Underwater(ctx, rng, tr, geom, p) {
    p.scatter(rng, 16, 24, 38).forEach(s => drawCoral(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 18, 22, 34).forEach(s => drawSeaweed(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 10, 18, 32).forEach(s => drawRock(ctx, s.x, s.y, s.r, rng, '#4F7B82', '#234B56', 'rgba(170,235,225,0.28)'));
    p.scatter(rng, 14, 12, 17).forEach(s => drawShell(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 8, 14, 19).forEach(s => drawStarfish(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 5, 30, 42).forEach(s => drawFishSchool(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 3, 36, 44).forEach(s => drawClam(ctx, s.x, s.y, s.r, rng, rng() * TAU));
    let s = p.near(rng, 1200, 800, 62, 280); drawChest(ctx, s.x, s.y, s.r, rng);
  }
};
