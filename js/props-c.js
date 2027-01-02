// Prop pack C — Bedroom, Mall, Supermarket, Winter Wonderland, Volcano, Future City.
import { TAU, W, H, rr, circ, poly, lin, rad, softGlow, shadow, pick, rnd, resultsText, starPath } from './artkit.js';
import { drawTree, drawPine, drawPalm, drawBush, drawBall, drawBench } from './propkit.js';

// ---- Bedroom --------------------------------------------------------------
function drawBlock(ctx, x, y, r, rng) {
  const cols = [['#FF6B6B', '#C43C3C'], ['#4DA8FF', '#2268C4'], ['#FFD23F', '#C49200'], ['#58D68D', '#229954'], ['#B06BFF', '#7135C4'], ['#FF9F43', '#C46A16']];
  const [c1, c2] = pick(rng, cols), ch = pick(rng, ['A', 'B', 'C', '1', '2', 'X', 'Z']);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rng() * TAU);
  shadow(ctx, 5, 7, r * 1.0, r * 0.9, 0.25);
  ctx.fillStyle = c2; rr(ctx, -r * 0.9, -r * 0.9, r * 1.8, r * 1.8, 10); ctx.fill();
  ctx.fillStyle = c1; rr(ctx, -r * 0.8, -r * 0.8, r * 1.6, r * 1.6, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 4; rr(ctx, -r * 0.8, -r * 0.8, r * 1.6, r * 1.6, 9); ctx.stroke();
  resultsText(ctx, ch, 0, 3, r * 1.15, 'rgba(255,255,255,0.92)', 'rgba(0,0,0,0.22)');
  ctx.restore();
}
function drawBooks(ctx, x, y, r, rng) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rnd(rng, -0.6, 0.6));
  shadow(ctx, 4, 6, r * 1.1, r * 0.72, 0.23);
  for (let i = 0; i < 3; i++) {
    const col = pick(rng, ['#E85D5D', '#4C8FE0', '#43B581', '#B06BFF', '#F0A330', '#E85D9C']);
    const bw = r * (1.8 - i * 0.15), bh = r * (0.5 - i * 0.04);
    ctx.fillStyle = col; rr(ctx, -bw / 2 + i * 5, -r * 0.5 + i * r * 0.2, bw, bh, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#FFF7E8'; rr(ctx, bw / 2 - r * 0.26, -r * 0.5 + i * r * 0.2 + bh * 0.16, r * 0.16, bh * 0.68, 3); ctx.fill();
  }
  ctx.restore();
}
function drawBear(ctx, x, y, r, rng, col = '#B57A4A') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rnd(rng, -0.4, 0.4));
  shadow(ctx, 4, 6, r * 1.0, r * 0.8, 0.24);
  ctx.fillStyle = col; circ(ctx, -r * 0.55, -r * 0.55, r * 0.32); ctx.fill(); circ(ctx, r * 0.55, -r * 0.55, r * 0.32); ctx.fill();
  ctx.fillStyle = '#E8B98A'; circ(ctx, -r * 0.55, -r * 0.55, r * 0.17); ctx.fill(); circ(ctx, r * 0.55, -r * 0.55, r * 0.17); ctx.fill();
  ctx.fillStyle = col; circ(ctx, 0, 0, r * 0.76); ctx.fill();
  ctx.fillStyle = '#E8B98A'; ctx.beginPath(); ctx.ellipse(0, r * 0.24, r * 0.4, r * 0.3, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#3B2412'; circ(ctx, -r * 0.26, -r * 0.14, r * 0.085); ctx.fill(); circ(ctx, r * 0.26, -r * 0.14, r * 0.085); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, r * 0.14, r * 0.14, r * 0.1, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(60,35,15,0.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, r * 0.24, r * 0.17, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.restore();
}
function drawSlipper(ctx, x, y, r, rng) {
  const col = pick(rng, ['#FF8FB1', '#7CB8FF', '#FFD166', '#A6E3A1']);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rng() * TAU);
  shadow(ctx, 3, 5, r * 1.0, r * 0.6, 0.22);
  ctx.fillStyle = col; rr(ctx, -r * 1.0, -r * 0.42, r * 1.9, r * 0.84, r * 0.42); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; circ(ctx, r * 0.68, -r * 0.12, r * 0.3); ctx.fill();
  ctx.fillStyle = '#3B2A3A'; circ(ctx, r * 0.62, -r * 0.2, r * 0.055); ctx.fill(); circ(ctx, r * 0.8, -r * 0.16, r * 0.055); ctx.fill();
  ctx.fillStyle = col; circ(ctx, r * 0.62, -r * 0.44, r * 0.17); ctx.fill(); circ(ctx, r * 0.92, -r * 0.42, r * 0.16); ctx.fill();
  ctx.restore();
}
function drawBed(ctx, x, y, r, rng) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.1 + rng() * 0.1);
  shadow(ctx, 12, 16, r * 1.1, r * 0.92, 0.26);
  // Bed frame / headboard.
  ctx.fillStyle = '#6E4528'; rr(ctx, -r * 1.08, -r * 0.9, r * 2.16, r * 1.8, 30); ctx.fill();
  ctx.strokeStyle = '#3F2614'; ctx.lineWidth = 8; ctx.stroke();
  ctx.fillStyle = '#8A5A36'; rr(ctx, -r * 1.02, -r * 0.86, r * 0.34, r * 1.72, 18); ctx.fill();
  // Mattress.
  ctx.fillStyle = '#FFF7E6'; rr(ctx, -r * 0.7, -r * 0.76, r * 1.66, r * 1.52, 26); ctx.fill();
  // Blanket.
  ctx.fillStyle = '#3D9FA7'; rr(ctx, -r * 0.1, -r * 0.8, r * 1.1, r * 1.6, 22); ctx.fill();
  ctx.save(); rr(ctx, -r * 0.1, -r * 0.8, r * 1.1, r * 1.6, 22); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) { circ(ctx, -r * 0.08 + i * r * 0.2 + (j % 2) * r * 0.08, -r * 0.7 + j * r * 0.34, r * 0.05); ctx.fill(); }
  ctx.fillStyle = '#FFF1D6'; rr(ctx, -r * 0.14, -r * 0.8, r * 0.18, r * 1.6, 8); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#1F6F77'; ctx.lineWidth = 6; rr(ctx, -r * 0.1, -r * 0.8, r * 1.1, r * 1.6, 22); ctx.stroke();
  // Pillows.
  for (const py of [-0.38, 0.38]) {
    ctx.fillStyle = '#FFFFFF'; rr(ctx, -r * 0.64, py * r - r * 0.28, r * 0.5, r * 0.56, 20); ctx.fill();
    ctx.strokeStyle = '#D9C7B0'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = 'rgba(160,140,120,0.4)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-r * 0.56, py * r - r * 0.12); ctx.quadraticCurveTo(-r * 0.4, py * r, -r * 0.22, py * r - r * 0.1); ctx.stroke();
  }
  ctx.restore();
}
function drawNightstand(ctx, x, y, r, rng) {
  shadow(ctx, 7, 10, r * 1.05, r * 0.95, 0.26);
  ctx.fillStyle = '#7A4E2E'; rr(ctx, x - r * 0.92, y - r * 0.92, r * 1.84, r * 1.84, 14); ctx.fill(); ctx.strokeStyle = '#3F2614'; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = '#9A6740'; rr(ctx, x - r * 0.74, y - r * 0.74, r * 1.48, r * 1.48, 10); ctx.fill();
  softGlow(ctx, x, y, r * 1.6, '#FFD166', 0.45);
  ctx.fillStyle = '#FFE08A'; circ(ctx, x, y, r * 0.48); ctx.fill();
  ctx.strokeStyle = '#E0A034'; ctx.lineWidth = 5; ctx.stroke();
  // Little book & mug.
  ctx.fillStyle = '#4C8FE0'; rr(ctx, x - r * 0.62, y + r * 0.5, r * 0.46, r * 0.3, 5); ctx.fill();
  ctx.fillStyle = '#FFFFFF'; circ(ctx, x + r * 0.58, y + r * 0.56, r * 0.17); ctx.fill(); ctx.fillStyle = '#6B4226'; circ(ctx, x + r * 0.58, y + r * 0.56, r * 0.11); ctx.fill();
}
function drawToyChest(ctx, x, y, r, rng) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rnd(rng, -0.25, 0.25));
  shadow(ctx, 7, 10, r * 1.05, r * 0.8, 0.26);
  ctx.fillStyle = '#8C5A36'; rr(ctx, -r, -r * 0.68, r * 2, r * 1.36, 14); ctx.fill(); ctx.strokeStyle = '#4D2F1A'; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = '#B57A4A'; rr(ctx, -r * 0.86, -r * 0.54, r * 1.72, r * 1.08, 10); ctx.fill();
  // Toys peeking out.
  ctx.fillStyle = '#FF5A5F'; circ(ctx, -r * 0.46, -r * 0.1, r * 0.28); ctx.fill(); ctx.fillStyle = '#FFD23F'; poly(ctx, [[-r * 0.06, -r * 0.34], [r * 0.22, 0.2 * r], [-r * 0.34, 0.2 * r]], '#FFD23F');
  ctx.fillStyle = '#4DA8FF'; rr(ctx, r * 0.3, -r * 0.3, r * 0.36, r * 0.44, 6); ctx.fill();
  ctx.fillStyle = '#FFD23F'; rr(ctx, -r * 0.2, -r * 0.56, r * 0.4, r * 0.2, 6); ctx.fill();
  ctx.restore();
}
function drawPlane(ctx, x, y, r, rng) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rng() * TAU);
  shadow(ctx, 3, 5, r * 0.9, r * 0.5, 0.22);
  poly(ctx, [[r, 0], [-r * 0.8, -r * 0.7], [-r * 0.42, 0], [-r * 0.8, r * 0.7]], '#FFFFFF', '#9BA7BA', 3);
  ctx.strokeStyle = 'rgba(120,140,170,0.5)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-r * 0.42, 0); ctx.lineTo(r * 0.8, 0); ctx.stroke();
  ctx.restore();
}

// ---- Mall -----------------------------------------------------------------
function drawPlanter(ctx, x, y, r, rng) {
  shadow(ctx, 6, 8, r * 0.95, r * 0.82, 0.24);
  ctx.fillStyle = '#A8794E'; rr(ctx, x - r * 0.72, y - r * 0.72, r * 1.44, r * 1.44, 16); ctx.fill(); ctx.strokeStyle = '#6B4A2C'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#4C3420'; rr(ctx, x - r * 0.58, y - r * 0.58, r * 1.16, r * 1.16, 12); ctx.fill();
  for (let i = 0; i < 6; i++) drawLeaf(ctx, x + rnd(rng, -0.2, 0.2) * r, y + rnd(rng, -0.2, 0.2) * r, r * rnd(rng, 0.7, 1.15), r * 0.3, rng() * TAU, pick(rng, ['#2E8B57', '#3DA66A', '#54BC7B', '#70D48E']));
  ctx.fillStyle = '#FFE066'; circ(ctx, x, y, r * 0.14); ctx.fill();
}
function drawLeaf(ctx, x, y, len, wid, rot, fill) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.45, -wid, len, 0); ctx.quadraticCurveTo(len * 0.45, wid, 0, 0); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len * 0.9, 0); ctx.stroke();
  ctx.restore();
}
function drawKiosk(ctx, x, y, r, rng) {
  const col = pick(rng, [['#FF6B6B', '#FFFFFF'], ['#4C9BE8', '#FFFFFF'], ['#FFB020', '#FFFFFF'], ['#43B581', '#FFFFFF']]);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rnd(rng, -0.4, 0.4));
  shadow(ctx, 7, 10, r * 1.08, r * 0.88, 0.25);
  // Roof stripes.
  for (let k = 0; k < 8; k++) { ctx.fillStyle = k % 2 ? col[1] : col[0]; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, (k / 8) * TAU, ((k + 1) / 8) * TAU); ctx.closePath(); ctx.fill(); }
  ctx.strokeStyle = col[0]; ctx.lineWidth = 6; circ(ctx, 0, 0, r); ctx.stroke();
  ctx.fillStyle = '#FFF7E8'; circ(ctx, 0, 0, r * 0.38); ctx.fill();
  resultsText(ctx, pick(rng, ['WOW!', 'MALL', 'FUN', 'SHOP']), 0, 2, r * 0.26, col[0], 'rgba(0,0,0,0.15)');
  ctx.restore();
}
function drawBags(ctx, x, y, r, rng) {
  const cols = ['#FF6B8A', '#4DA8FF', '#FFD166', '#7CE38B', '#B98CFF', '#FF9F43'];
  for (let i = 0; i < 3; i++) {
    const ox = (i - 1) * r * 0.75, oy = (i % 2 ? -0.2 : 0.2) * r, rot = rnd(rng, -0.35, 0.35), s = r * (i === 1 ? 1 : 0.82);
    ctx.save(); ctx.translate(x + ox, y + oy); ctx.rotate(rot);
    shadow(ctx, 4, 6, s * 0.8, s * 0.5, 0.22);
    ctx.strokeStyle = '#8A7A6A'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, -s * 0.5, s * 0.34, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = cols[(i + Math.floor(rng() * 6)) % 6]; rr(ctx, -s * 0.7, -s * 0.5, s * 1.4, s * 1.15, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; rr(ctx, -s * 0.52, -s * 0.36, s * 0.4, s * 0.2, 6); ctx.fill();
    ctx.restore();
  }
}
function drawBalloons(ctx, x, y, r, rng) {
  const cols = ['#FF5A8A', '#FFD23F', '#5ED6FF', '#B98CFF', '#7CE38B'];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + rng(), d = r * 0.42;
    const bx = x + Math.cos(a) * d, by = y + Math.sin(a) * d;
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y + r * 0.6); ctx.quadraticCurveTo((x + bx) / 2, (y + by) / 2 + 10, bx, by + r * 0.35); ctx.stroke();
    shadow(ctx, bx + 3, by + 5, r * 0.34, r * 0.4, 0.2);
    ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.ellipse(bx, by, r * 0.32, r * 0.4, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(bx - r * 0.1, by - r * 0.14, r * 0.08, r * 0.13, -0.5, 0, TAU); ctx.fill();
  }
}
function drawFountain(ctx, x, y, r, rng) {
  softGlow(ctx, x, y, r * 1.6, '#8FD8FF', 0.3);
  shadow(ctx, 9, 13, r * 1.08, r * 1.05, 0.26);
  ctx.fillStyle = '#D8CEC0'; circ(ctx, x, y, r * 1.08); ctx.fill(); ctx.strokeStyle = '#9C8D7A'; ctx.lineWidth = 7; ctx.stroke();
  ctx.fillStyle = '#F4EEE4'; circ(ctx, x, y, r * 0.94); ctx.fill();
  ctx.fillStyle = rad(ctx, x - r * 0.25, y - r * 0.25, r * 0.1, r, [[0, '#8FE7FF'], [0.6, '#45B5E8'], [1, '#2282BE']]); circ(ctx, x, y, r * 0.8); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 5;
  for (const rr0 of [0.62, 0.42]) { ctx.beginPath(); ctx.arc(x, y, r * rr0, 0, TAU); ctx.stroke(); }
  // Splash.
  ctx.fillStyle = '#E7F7FF'; for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU; circ(ctx, x + Math.cos(a) * r * 0.26, y + Math.sin(a) * r * 0.26, r * 0.06); ctx.fill(); }
  ctx.fillStyle = '#D8CEC0'; circ(ctx, x, y, r * 0.2); ctx.fill(); ctx.strokeStyle = '#9C8D7A'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#EAF9FF'; circ(ctx, x, y, r * 0.1); ctx.fill();
}
function drawCarousel(ctx, x, y, r, rng) {
  shadow(ctx, 9, 13, r * 1.05, r * 0.95, 0.28);
  ctx.fillStyle = '#FFE9C7'; circ(ctx, x, y, r); ctx.fill();
  for (let k = 0; k < 12; k++) {
    ctx.fillStyle = k % 2 ? '#FFF8EC' : '#FF5A6E';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r * 0.94, (k / 12) * TAU, ((k + 1) / 12) * TAU); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = '#C8992A'; ctx.lineWidth = 8; circ(ctx, x, y, r * 0.94); ctx.stroke();
  ctx.fillStyle = '#FFD166'; circ(ctx, x, y, r * 0.24); ctx.fill(); ctx.strokeStyle = '#B88400'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#FFF7E0'; circ(ctx, x - r * 0.07, y - r * 0.07, r * 0.09); ctx.fill();
  // Tiny horses on poles.
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2 + 0.4, hx = x + Math.cos(a) * r * 0.58, hy = y + Math.sin(a) * r * 0.58;
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(hx, hy, r * 0.18, r * 0.1, a + Math.PI / 2, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#C8992A'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#FFD166'; circ(ctx, hx + Math.cos(a + 1.3) * r * 0.12, hy + Math.sin(a + 1.3) * r * 0.12, r * 0.06); ctx.fill();
  }
}

// ---- Supermarket ----------------------------------------------------------
function drawShelf(ctx, x, y, r, rng, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const sw = r * 2.5, sh = r * 0.86;
  shadow(ctx, 6, 9, sw * 0.52, sh * 0.6, 0.24);
  ctx.fillStyle = '#D9DDE3'; rr(ctx, -sw / 2, -sh / 2, sw, sh, 8); ctx.fill(); ctx.strokeStyle = '#78838F'; ctx.lineWidth = 5; ctx.stroke();
  const cols = ['#FF6B6B', '#FFD23F', '#4DA8FF', '#58D68D', '#FF9F43', '#B06BFF', '#FF8FD8', '#FFFFFF', '#2BB8A8'];
  for (let row = -1; row <= 1; row += 2) {
    for (let k = 0; k < 15; k++) {
      ctx.fillStyle = pick(rng, cols);
      const pw = sw / 15 - 4, ph = sh * 0.3;
      rr(ctx, -sw / 2 + 6 + k * (sw - 12) / 15, row * sh * 0.22 - ph / 2, pw, ph * rnd(rng, 0.78, 1.05), 3); ctx.fill();
    }
  }
  ctx.fillStyle = '#F4F6F8'; ctx.fillRect(-sw / 2 + 4, -3, sw - 8, 6);
  // Price flag on top.
  ctx.fillStyle = pick(rng, ['#FFD23F', '#FF6B6B', '#2BB8A8']); rr(ctx, -sw * 0.2, -sh / 2 - 15, sw * 0.4, 16, 5); ctx.fill();
  ctx.restore();
}
function drawProduce(ctx, x, y, r, rng) {
  shadow(ctx, 6, 8, r * 1.0, r * 0.86, 0.24);
  ctx.fillStyle = '#B57A4A'; circ(ctx, x, y, r); ctx.fill(); ctx.strokeStyle = '#6E4528'; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = '#8A5A36'; circ(ctx, x, y, r * 0.82); ctx.fill();
  const kind = Math.floor(rng() * 4);
  const cols = [['#FF8A3D', '#FFB347', '#FF6A1A'], ['#E63946', '#FF5A5F', '#C1121F'], ['#58D68D', '#A6E3A1', '#2E9E58'], ['#FFD23F', '#FFE66D', '#F0B400']][kind];
  for (let i = 0; i < 18; i++) {
    const a = rng() * TAU, d = Math.sqrt(rng()) * r * 0.68, fx = x + Math.cos(a) * d, fy = y + Math.sin(a) * d;
    ctx.fillStyle = pick(rng, cols); circ(ctx, fx, fy, r * 0.17); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.16)'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; circ(ctx, fx - r * 0.05, fy - r * 0.05, r * 0.045); ctx.fill();
    if (kind === 1) { ctx.fillStyle = '#3E7C3A'; ctx.fillRect(fx - 2, fy - r * 0.22, 4, 6); }
  }
}
function drawFreezer(ctx, x, y, r, rng, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const sw = r * 2.1, sh = r * 0.98;
  shadow(ctx, 6, 9, sw * 0.52, sh * 0.6, 0.24);
  ctx.fillStyle = '#F2F6FA'; rr(ctx, -sw / 2, -sh / 2, sw, sh, 14); ctx.fill(); ctx.strokeStyle = '#8399B0'; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = lin(ctx, 0, -sh * 0.36, 0, sh * 0.36, [[0, '#9FE3FF'], [1, '#4AA8D8']]); rr(ctx, -sw / 2 + 12, -sh / 2 + 12, sw - 24, sh - 24, 9); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath(); ctx.moveTo(-sw * 0.36, -sh * 0.3); ctx.lineTo(-sw * 0.16, -sh * 0.3); ctx.lineTo(-sw * 0.3, sh * 0.3); ctx.lineTo(-sw * 0.5, sh * 0.3); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#FFFFFF'; circ(ctx, sw * 0.2, 0, sh * 0.14); ctx.fill(); ctx.fillStyle = '#4DA8FF'; resultsText(ctx, '❄', sw * 0.2, 0, sh * 0.22, '#4DA8FF', null);
  ctx.fillStyle = '#FF6B6B'; rr(ctx, -sw * 0.2, -sh * 0.12, sw * 0.16, sh * 0.24, 5); ctx.fill();
  ctx.restore();
}
function drawCheckout(ctx, x, y, r, rng, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 7, 10, r * 1.05, r * 0.8, 0.25);
  ctx.fillStyle = '#4A5568'; rr(ctx, -r, -r * 0.62, r * 2, r * 1.24, 14); ctx.fill(); ctx.strokeStyle = '#232B38'; ctx.lineWidth = 6; ctx.stroke();
  // Conveyor belt.
  ctx.fillStyle = '#2D3748'; rr(ctx, -r * 0.86, -r * 0.4, r * 1.2, r * 0.8, 9); ctx.fill();
  ctx.strokeStyle = '#718096'; ctx.lineWidth = 3;
  for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(-r * 0.78 + k * r * 0.19, -r * 0.36); ctx.lineTo(-r * 0.78 + k * r * 0.19, r * 0.36); ctx.stroke(); }
  // Groceries on the belt.
  ctx.fillStyle = '#FF6B6B'; rr(ctx, -r * 0.7, -r * 0.25, r * 0.28, r * 0.34, 5); ctx.fill();
  ctx.fillStyle = '#7CE38B'; circ(ctx, -r * 0.26, r * 0.04, r * 0.16); ctx.fill();
  ctx.fillStyle = '#FFD23F'; rr(ctx, -r * 0.5, r * 0.06, r * 0.3, r * 0.2, 4); ctx.fill();
  // Register.
  ctx.fillStyle = '#E2E8F0'; rr(ctx, r * 0.4, -r * 0.42, r * 0.46, r * 0.84, 8); ctx.fill(); ctx.strokeStyle = '#4A5568'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#38E8FF'; rr(ctx, r * 0.47, -r * 0.32, r * 0.32, r * 0.26, 4); ctx.fill();
  ctx.fillStyle = '#FF5A5F'; circ(ctx, r * 0.56, r * 0.14, r * 0.07); ctx.fill(); ctx.fillStyle = '#FFD23F'; circ(ctx, r * 0.72, r * 0.14, r * 0.07); ctx.fill();
  // Bagging area.
  ctx.fillStyle = '#A0AEC0'; rr(ctx, r * 0.02, -r * 0.38, r * 0.36, r * 0.76, 8); ctx.fill();
  ctx.restore();
}
function drawCart(ctx, x, y, r, rng, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 4, 6, r * 1.0, r * 0.7, 0.22);
  ctx.strokeStyle = '#9AA7B8'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  const w = r * 1.05, h = r * 0.72;
  ctx.strokeRect(-w, -h, w * 1.6, h * 2);
  for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-w + k * w * 1.6 / 5, -h); ctx.lineTo(-w + k * w * 1.6 / 5, h); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-w, -h * 0.35); ctx.lineTo(w * 0.6, -h * 0.35); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-w, h * 0.35); ctx.lineTo(w * 0.6, h * 0.35); ctx.stroke();
  ctx.strokeStyle = '#E5484D'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(w * 0.6, -h); ctx.lineTo(w * 1.2, -h * 0.6); ctx.lineTo(w * 1.2, h * 0.6); ctx.lineTo(w * 0.6, h); ctx.stroke();
  ctx.strokeStyle = '#5A6678'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(w * 1.2, -h * 0.6); ctx.lineTo(w * 1.6, -h * 0.85); ctx.lineTo(w * 1.6, h * 0.85); ctx.lineTo(w * 1.2, h * 0.6); ctx.stroke();
  ctx.fillStyle = '#2D3748'; circ(ctx, -w * 0.7, -h, r * 0.12); ctx.fill(); circ(ctx, -w * 0.7, h, r * 0.12); ctx.fill(); circ(ctx, w * 0.4, -h, r * 0.12); ctx.fill(); circ(ctx, w * 0.4, h, r * 0.12); ctx.fill();
  ctx.restore();
}
function drawBasket(ctx, x, y, r, rng, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 3, 5, r, r * 0.8, 0.22);
  ctx.fillStyle = pick(rng, ['#FF5A5F', '#2F9BE8', '#FFB020', '#32C997']); rr(ctx, -r * 0.85, -r * 0.72, r * 1.7, r * 1.44, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.16)'; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) rr(ctx, i * r * 0.38 - r * 0.12, j * r * 0.3 - r * 0.09, r * 0.24, r * 0.18, 3), ctx.fill();
  ctx.strokeStyle = '#3A4454'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, r * 0.88, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  ctx.restore();
}

// ---- Winter Wonderland ----------------------------------------------------
function drawSnowPine(ctx, x, y, r, rng) {
  drawPine(ctx, x, y, r, rng, { cols: ['#0F4E43', '#186A56', '#24856A', '#48AA87'], snow: true, lights: true });
}
function drawSnowman(ctx, x, y, r, rng, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 5, 7, r * 1.0, r * 0.8, 0.25);
  ctx.fillStyle = '#F8FCFF'; circ(ctx, 0, r * 0.32, r * 0.72); ctx.fill(); ctx.strokeStyle = '#A9C7E0'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; circ(ctx, 0, -r * 0.36, r * 0.52); ctx.fill(); ctx.strokeStyle = '#A9C7E0'; ctx.stroke();
  // Scarf.
  ctx.strokeStyle = '#E63946'; ctx.lineWidth = r * 0.24; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -r * 0.04, r * 0.46, 0.15, Math.PI - 0.15); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(r * 0.38, 0); ctx.lineTo(r * 0.6, r * 0.4); ctx.stroke();
  // Face.
  ctx.fillStyle = '#2A3142'; circ(ctx, -r * 0.18, -r * 0.45, r * 0.07); ctx.fill(); circ(ctx, r * 0.18, -r * 0.45, r * 0.07); ctx.fill();
  poly(ctx, [[0, -r * 0.34], [r * 0.44, -r * 0.26], [0, -r * 0.18]], '#FF8A1F');
  // Hat.
  ctx.fillStyle = '#2A3142'; rr(ctx, -r * 0.12, -r * 1.12, r * 0.24, r * 0.44, 4); ctx.fill();
  ctx.fillStyle = '#FFD166'; rr(ctx, -r * 0.15, -r * 0.76, r * 0.3, r * 0.1, 3); ctx.fill();
  ctx.fillRect(-r * 0.34, -r * 0.78, r * 0.68, r * 0.12);
  // Buttons + twig arms.
  ctx.fillStyle = '#2A3142'; circ(ctx, 0, r * 0.28, r * 0.07); ctx.fill(); circ(ctx, 0, r * 0.58, r * 0.07); ctx.fill();
  ctx.strokeStyle = '#5B4028'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-r * 0.5, r * 0.1); ctx.lineTo(-r * 1.02, -r * 0.2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(r * 0.5, r * 0.1); ctx.lineTo(r * 1.02, -r * 0.22); ctx.stroke();
  ctx.restore();
}
function drawCabin(ctx, x, y, r, rng, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 9, 13, r * 1.08, r * 0.88, 0.28);
  // Walls.
  ctx.fillStyle = '#8C5A36'; rr(ctx, -r, -r * 0.74, r * 2, r * 1.48, 14); ctx.fill(); ctx.strokeStyle = '#4D2F1A'; ctx.lineWidth = 6; ctx.stroke();
  for (let k = -2; k <= 2; k++) { ctx.strokeStyle = 'rgba(60,35,15,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(k * r * 0.36, -r * 0.7); ctx.lineTo(k * r * 0.36, r * 0.7); ctx.stroke(); }
  // Snowy roof.
  ctx.fillStyle = '#F7FBFF'; rr(ctx, -r * 1.08, -r * 0.82, r * 2.16, r * 0.86, 20); ctx.fill(); ctx.strokeStyle = '#B9D5EC'; ctx.lineWidth = 6; ctx.stroke();
  ctx.strokeStyle = 'rgba(150,185,220,0.5)'; ctx.lineWidth = 4;
  for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * r * 0.38, -r * 0.76); ctx.lineTo(k * r * 0.38 + r * 0.1, -r * 0.04); ctx.stroke(); }
  // Warm windows.
  for (const wx of [-r * 0.56, r * 0.56]) {
    softGlow(ctx, wx, r * 0.3, r * 0.44, '#FFD166', 0.55);
    ctx.fillStyle = '#FFE08A'; rr(ctx, wx - r * 0.22, r * 0.1, r * 0.44, r * 0.4, 6); ctx.fill(); ctx.strokeStyle = '#5A371C'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(wx, r * 0.1); ctx.lineTo(wx, r * 0.5); ctx.stroke(); ctx.beginPath(); ctx.moveTo(wx - r * 0.22, r * 0.3); ctx.lineTo(wx + r * 0.22, r * 0.3); ctx.stroke();
  }
  // Door with wreath.
  ctx.fillStyle = '#5D3820'; rr(ctx, -r * 0.2, r * 0.08, r * 0.4, r * 0.62, 6); ctx.fill();
  ctx.strokeStyle = '#2E9E58'; ctx.lineWidth = 6; circ(ctx, 0, r * 0.28, r * 0.11); ctx.stroke();
  ctx.fillStyle = '#E63946'; circ(ctx, 0, r * 0.39, r * 0.035); ctx.fill();
  // Chimney smoke.
  ctx.fillStyle = '#7A4A2A'; rr(ctx, r * 0.46, -r * 0.72, r * 0.26, r * 0.26, 4); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; circ(ctx, r * 0.62, -r * 0.86, r * 0.12); ctx.fill(); circ(ctx, r * 0.76, -r * 1.02, r * 0.16); ctx.fill();
  ctx.restore();
}
function drawGift(ctx, x, y, r, rng, rot = 0) {
  const [c1, c2] = pick(rng, [['#FF5A5F', '#FFD23F'], ['#3D9BE9', '#FFFFFF'], ['#43B581', '#FF5A8A'], ['#B06BFF', '#FFD23F'], ['#FFB020', '#FFFFFF']]);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 4, 6, r * 1.0, r * 0.86, 0.24);
  ctx.fillStyle = c1; rr(ctx, -r * 0.85, -r * 0.85, r * 1.7, r * 1.7, 9); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = c2; ctx.fillRect(-r * 0.14, -r * 0.85, r * 0.28, r * 1.7); ctx.fillRect(-r * 0.85, -r * 0.14, r * 1.7, r * 0.28);
  ctx.strokeStyle = c2; ctx.lineWidth = r * 0.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.ellipse(-r * 0.28, -r * 0.16, r * 0.3, r * 0.2, 0.5, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(r * 0.28, -r * 0.16, r * 0.3, r * 0.2, -0.5, 0, TAU); ctx.stroke();
  ctx.restore();
}
function drawLamp(ctx, x, y, r, rng) {
  softGlow(ctx, x, y, r * 2.4, '#FFD98A', 0.5);
  shadow(ctx, 4, 6, r * 0.6, r * 0.5, 0.24);
  ctx.fillStyle = '#2F3B55'; circ(ctx, x, y, r * 0.46); ctx.fill(); ctx.strokeStyle = '#141B2C'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#FFF1BD'; circ(ctx, x, y, r * 0.34); ctx.fill();
  ctx.fillStyle = '#FFFFFF'; circ(ctx, x - r * 0.08, y - r * 0.08, r * 0.14); ctx.fill();
  // Tiny snow cap.
  ctx.fillStyle = '#F7FBFF'; ctx.beginPath(); ctx.arc(x, y, r * 0.36, Math.PI * 1.1, Math.PI * 1.9); ctx.closePath(); ctx.fill();
}
function drawBigTree(ctx, x, y, r, rng) {
  softGlow(ctx, x, y, r * 1.8, '#FFD98A', 0.3);
  shadow(ctx, 12, 16, r * 1.06, r * 0.96, 0.3);
  drawPine(ctx, x, y, r, rng, { cols: ['#0E463B', '#17604D', '#237C63', '#3E9F80'], snow: true, lights: false });
  // Ornaments + star.
  const cols = ['#FF5A5F', '#FFD23F', '#5ED6FF', '#FF8FD8', '#FFFFFF'];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU + rng() * 0.2, d = r * (0.25 + (i % 4) * 0.16);
    ctx.fillStyle = cols[i % cols.length]; circ(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.07 + 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2; ctx.stroke();
  }
  // Gold star topper.
  softGlow(ctx, x, y, r * 0.55, '#FFE066', 0.65);
  starPath(ctx, x, y, 5, r * 0.27, r * 0.12, -Math.PI / 2); ctx.fillStyle = '#FFE066'; ctx.fill(); ctx.strokeStyle = '#C49000'; ctx.lineWidth = 4; ctx.stroke();
}
function drawRink(ctx, x, y, r, rng) {
  shadow(ctx, 6, 9, r * 1.08, r * 0.7, 0.22);
  ctx.fillStyle = '#E9F6FF'; ctx.beginPath(); ctx.ellipse(x, y, r * 1.1, r * 0.7, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 8; ctx.stroke();
  ctx.fillStyle = rad(ctx, x - r * 0.3, y - r * 0.2, r * 0.1, r, [[0, '#B9EAFF'], [1, '#6BB8E8']]); ctx.beginPath(); ctx.ellipse(x, y, r * 0.95, r * 0.56, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 4;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(x + rnd(rng, -0.3, 0.3) * r, y + rnd(rng, -0.2, 0.2) * r, r * rnd(rng, 0.16, 0.34), r * 0.09, rnd(rng, -0.4, 0.4), 0.2, 2.4); ctx.stroke(); }
}

// ---- Volcano --------------------------------------------------------------
function drawVolcano(ctx, x, y, r, rng) {
  softGlow(ctx, x, y, r * 2.2, '#FF5A1A', 0.5);
  shadow(ctx, 14, 18, r * 1.1, r * 1.02, 0.4);
  ctx.fillStyle = '#2E1F20'; circ(ctx, x, y, r * 1.08); ctx.fill();
  ctx.fillStyle = rad(ctx, x - r * 0.25, y - r * 0.3, r * 0.1, r * 1.05, [[0, '#6D4B42'], [0.55, '#4D2F2B'], [1, '#2B1919']]); circ(ctx, x, y, r); ctx.fill();
  // Ridges.
  ctx.strokeStyle = 'rgba(20,10,10,0.45)'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + rng() * 0.3; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9); ctx.quadraticCurveTo(x + Math.cos(a + 0.2) * r * 0.55, y + Math.sin(a + 0.2) * r * 0.55, x + Math.cos(a) * r * 0.36, y + Math.sin(a) * r * 0.36); ctx.stroke(); }
  // Crater glow.
  ctx.fillStyle = '#1C1010'; circ(ctx, x, y, r * 0.42); ctx.fill();
  ctx.shadowColor = '#FF5A1A'; ctx.shadowBlur = 40;
  ctx.fillStyle = '#FF6A1A'; circ(ctx, x, y, r * 0.34); ctx.fill();
  ctx.fillStyle = '#FFB020'; circ(ctx, x, y, r * 0.25); ctx.fill();
  ctx.fillStyle = '#FFF0A0'; circ(ctx, x - r * 0.04, y - r * 0.04, r * 0.13); ctx.fill();
  ctx.shadowBlur = 0;
  // Lava flows down the cone.
  ctx.lineCap = 'round';
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * TAU + 0.3 + rng() * 0.3;
    ctx.strokeStyle = '#FF7A1A'; ctx.lineWidth = r * 0.12; ctx.shadowColor = '#FF5A1A'; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3);
    ctx.quadraticCurveTo(x + Math.cos(a + 0.25) * r * 0.65, y + Math.sin(a + 0.25) * r * 0.65, x + Math.cos(a - 0.05) * r * 1.02, y + Math.sin(a - 0.05) * r * 1.02); ctx.stroke();
    ctx.strokeStyle = '#FFD84A'; ctx.lineWidth = r * 0.04; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.34, y + Math.sin(a) * r * 0.34); ctx.quadraticCurveTo(x + Math.cos(a + 0.25) * r * 0.64, y + Math.sin(a + 0.25) * r * 0.64, x + Math.cos(a - 0.05) * r * 0.98, y + Math.sin(a - 0.05) * r * 0.98); ctx.stroke();
  }
  ctx.shadowBlur = 0;
}
function drawLavaPool(ctx, x, y, r, rng) {
  softGlow(ctx, x, y, r * 2.4, '#FF5A1A', 0.38);
  ctx.fillStyle = '#2A1616'; ctx.beginPath(); ctx.ellipse(x, y, r * 1.18, r * 0.82, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#FF6A1A'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.66, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#FFB020'; ctx.beginPath(); ctx.ellipse(x - r * 0.08, y - r * 0.05, r * 0.72, r * 0.42, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#FFE66D'; ctx.beginPath(); ctx.ellipse(x - r * 0.2, y - r * 0.1, r * 0.34, r * 0.18, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(60,20,10,0.45)'; ctx.lineWidth = 5;
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(x + rnd(rng, -0.3, 0.3) * r, y + rnd(rng, -0.2, 0.2) * r, r * 0.2, 0.3, 2.2); ctx.stroke(); }
}
function drawObsidian(ctx, x, y, r, rng, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 5, 7, r * 1.0, r * 0.8, 0.35);
  const pts = [[-r, r * 0.5], [-r * 0.5, -r * 0.7], [r * 0.25, -r], [r, -r * 0.15], [r * 0.55, r * 0.8], [-r * 0.25, r * 0.6]];
  poly(ctx, pts, '#261B35', '#0B0712', 5);
  poly(ctx, [[-r * 0.5, -r * 0.7], [r * 0.25, -r], [r * 0.1, -r * 0.2], [-r * 0.45, -r * 0.15]], 'rgba(155,110,235,0.45)');
  poly(ctx, [[r * 0.25, -r], [r, -r * 0.15], [r * 0.2, r * 0.1]], 'rgba(255,120,90,0.25)');
  ctx.restore();
}
function drawCharredTree(ctx, x, y, r, rng, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 6, 8, r * 0.8, r * 0.6, 0.3);
  ctx.strokeStyle = '#120B0C'; ctx.lineCap = 'round';
  const br = (len, w, a, d) => {
    ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len); ctx.stroke();
    if (d > 0) { ctx.save(); ctx.translate(Math.cos(a) * len, Math.sin(a) * len); br(len * 0.64, w * 0.6, a - 0.7, d - 1); br(len * 0.6, w * 0.6, a + 0.7, d - 1); ctx.restore(); }
  };
  br(r, r * 0.24, -Math.PI / 2, 2); br(r * 0.7, r * 0.16, 0.3, 1);
  ctx.fillStyle = '#FF7A1A'; circ(ctx, r * 0.2, -r * 0.5, r * 0.06); ctx.fill(); circ(ctx, -r * 0.32, -r * 0.18, r * 0.05); ctx.fill();
  ctx.restore();
}
function drawVent(ctx, x, y, r, rng) {
  softGlow(ctx, x, y, r * 2.1, '#FF7A1A', 0.4);
  ctx.fillStyle = '#261718'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.7, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#FF6A1A'; ctx.beginPath(); ctx.ellipse(x, y, r * 0.66, r * 0.42, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#FFD84A'; ctx.beginPath(); ctx.ellipse(x, y, r * 0.34, r * 0.2, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(200,180,180,0.2)'; for (let i = 0; i < 3; i++) { circ(ctx, x + r * (0.2 + i * 0.3), y - r * (0.5 + i * 0.4), r * (0.22 + i * 0.1)); ctx.fill(); }
}
function drawBones(ctx, x, y, r, rng, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 3, 4, r, r * 0.5, 0.25);
  ctx.strokeStyle = '#EADFCB'; ctx.lineWidth = r * 0.17; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const yy = (i - 1) * r * 0.26;
    ctx.beginPath(); ctx.moveTo(-r * (0.7 - i * 0.1), yy + 4); ctx.quadraticCurveTo(0, yy - r * 0.12, r * (0.7 - i * 0.1), yy + 4); ctx.stroke();
    ctx.fillStyle = '#EADFCB'; circ(ctx, -r * (0.7 - i * 0.1), yy + 4, r * 0.12); ctx.fill(); circ(ctx, r * (0.7 - i * 0.1), yy + 4, r * 0.12); ctx.fill();
  }
  ctx.restore();
}

// ---- Future City ----------------------------------------------------------
function drawBillboard(ctx, x, y, r, rng, rot = 0) {
  const neon = pick(rng, ['#00F0FF', '#FF3DF2', '#FFD166', '#9B7BFF', '#7DF9FF']);
  const words = ['NEO', '2099', 'GO!', 'TURBO', 'ZOOM', 'SKY', 'HI'];
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot - 0.2);
  shadow(ctx, 8, 11, r * 1.08, r * 0.72, 0.35);
  ctx.fillStyle = '#0B1230'; rr(ctx, -r, -r * 0.6, r * 2, r * 1.2, 12); ctx.fill();
  ctx.strokeStyle = '#263772'; ctx.lineWidth = 6; ctx.stroke();
  ctx.shadowColor = neon; ctx.shadowBlur = 20; ctx.strokeStyle = neon; ctx.lineWidth = 5;
  rr(ctx, -r * 0.88, -r * 0.48, r * 1.76, r * 0.96, 8); ctx.stroke();
  ctx.shadowBlur = 14;
  resultsText(ctx, pick(rng, words), 0, 3, r * 0.62, '#F6FBFF', neon);
  ctx.shadowBlur = 0;
  // Light strip.
  ctx.fillStyle = neon; ctx.globalAlpha = 0.75; rr(ctx, -r * 0.8, r * 0.4, r * 0.9, r * 0.06, 3); ctx.fill(); ctx.globalAlpha = 1;
  ctx.restore();
}
function drawHelipad(ctx, x, y, r, rng) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rnd(rng, -0.2, 0.2));
  ctx.fillStyle = 'rgba(10,18,48,0.85)'; rr(ctx, -r, -r, r * 2, r * 2, 18); ctx.fill(); ctx.strokeStyle = '#FFD166'; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = '#F7FBFF'; ctx.lineWidth = 8; circ(ctx, 0, 0, r * 0.68); ctx.stroke();
  resultsText(ctx, 'H', 0, 3, r * 0.9, '#F7FBFF', 'rgba(0,0,0,0.3)');
  ctx.fillStyle = '#00F0FF'; circ(ctx, r * 0.78, -r * 0.78, r * 0.08); ctx.fill(); ctx.fillStyle = '#FF3DF2'; circ(ctx, -r * 0.78, r * 0.78, r * 0.08); ctx.fill();
  ctx.restore();
}
function drawFlyer(ctx, x, y, r, rng, rot = 0) {
  const col = pick(rng, ['#00F0FF', '#FF3DF2', '#FFD166', '#A78BFF', '#F7FBFF']);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  softGlow(ctx, 0, 0, r * 1.8, col, 0.25);
  ctx.strokeStyle = col; ctx.globalAlpha = 0.35; ctx.lineWidth = r * 0.22; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-r * 1.8, 0); ctx.lineTo(-r * 0.8, 0); ctx.stroke(); ctx.globalAlpha = 1;
  shadow(ctx, 3, 6, r * 1.0, r * 0.5, 0.25);
  ctx.fillStyle = '#E9EFFB'; rr(ctx, -r * 0.85, -r * 0.38, r * 1.7, r * 0.76, r * 0.34); ctx.fill();
  ctx.fillStyle = col; rr(ctx, -r * 0.5, -r * 0.3, r * 0.72, r * 0.6, r * 0.22); ctx.fill();
  ctx.fillStyle = '#1B2958'; rr(ctx, r * 0.24, -r * 0.24, r * 0.4, r * 0.48, r * 0.16); ctx.fill();
  ctx.fillStyle = '#FFFFFF'; circ(ctx, r * 0.8, 0, r * 0.09); ctx.fill(); ctx.fillStyle = '#FF4D5A'; circ(ctx, -r * 0.82, 0, r * 0.08); ctx.fill();
  // Wing fins.
  ctx.fillStyle = '#F7FBFF'; rr(ctx, -r * 0.5, -r * 0.62, r * 0.34, r * 0.26, 8); ctx.fill(); rr(ctx, -r * 0.5, r * 0.36, r * 0.34, r * 0.26, 8); ctx.fill();
  ctx.restore();
}
function drawAntenna(ctx, x, y, r, rng) {
  softGlow(ctx, x, y, r * 1.2, '#FF4D5A', 0.5);
  shadow(ctx, 4, 6, r * 0.64, r * 0.56, 0.3);
  ctx.strokeStyle = '#8FA3D8'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - r * 0.5, y + r * 0.36); ctx.lineTo(x, y); ctx.lineTo(x + r * 0.5, y + r * 0.36); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - r * 0.6); ctx.stroke();
  ctx.strokeStyle = 'rgba(140,200,255,0.5)'; ctx.lineWidth = 3;
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(x, y - r * 0.5, r * (0.22 + k * 0.16), Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
  ctx.fillStyle = '#FF4D5A'; circ(ctx, x, y - r * 0.62, r * 0.14); ctx.fill();
}
function drawHoloRing(ctx, x, y, r, rng, rot = 0) {
  const col = pick(rng, ['#00F0FF', '#FF3DF2', '#FFD166', '#9B7BFF']);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  softGlow(ctx, 0, 0, r * 1.6, col, 0.25);
  ctx.strokeStyle = col; ctx.lineWidth = r * 0.13; ctx.globalAlpha = 0.85;
  ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.42, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = r * 0.04; ctx.globalAlpha = 0.7;
  ctx.beginPath(); ctx.ellipse(0, 0, r * 0.68, r * 0.28, 0, 0, TAU); ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.restore();
}
function drawTower(ctx, x, y, r, rng) {
  softGlow(ctx, x, y, r * 2.0, '#00F0FF', 0.35);
  shadow(ctx, 10, 14, r * 1.05, r * 0.96, 0.35);
  ctx.fillStyle = '#16234F'; circ(ctx, x, y, r); ctx.fill(); ctx.strokeStyle = '#00F0FF'; ctx.lineWidth = r * 0.08; ctx.stroke();
  ctx.strokeStyle = '#FF3DF2'; ctx.lineWidth = r * 0.06; circ(ctx, x, y, r * 0.76); ctx.stroke();
  ctx.fillStyle = '#0B1230'; circ(ctx, x, y, r * 0.58); ctx.fill();
  ctx.strokeStyle = '#FFD166'; ctx.lineWidth = r * 0.05; ctx.setLineDash([r * 0.16, r * 0.1]); circ(ctx, x, y, r * 0.5); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#F6FBFF'; starPath(ctx, x, y, 4, r * 0.34, r * 0.1, 0.5); ctx.fill();
  ctx.fillStyle = '#FFD166'; circ(ctx, x, y, r * 0.13); ctx.fill();
  // Hex spokes.
  ctx.strokeStyle = 'rgba(130,200,255,0.5)'; ctx.lineWidth = 5;
  for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.76, y + Math.sin(a) * r * 0.76); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.stroke(); }
}

function drawContainer(ctx, x, y, r, rng, rot = 0) {
  const cols = [['#FF3D9A', '#A8185E'], ['#00FFD5', '#0B8F86'], ['#FFB020', '#B06B00'], ['#5B8CFF', '#2547B8'], ['#C084FC', '#6B32C4']];
  const [c1, c2] = pick(rng, cols);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 8, 11, r * 1.2, r * 0.62, 0.34);
  ctx.fillStyle = c2; rr(ctx, -r * 1.15, -r * 0.55, r * 2.3, r * 1.1, 8); ctx.fill();
  ctx.fillStyle = c1; rr(ctx, -r * 1.08, -r * 0.48, r * 2.16, r * 0.96, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.24)'; ctx.lineWidth = 3;
  for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(k * r * 0.28, -r * 0.44); ctx.lineTo(k * r * 0.28, r * 0.44); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; rr(ctx, -r * 1.08, -r * 0.48, r * 2.16, r * 0.96, 6); ctx.stroke();
  ctx.restore();
}
function drawCrane(ctx, x, y, r, rng, rot = 0) {
  const glow = pick(rng, ['#00FFD5', '#FF3D9A', '#7DF9FF']);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 12, 16, r * 1.0, r * 0.7, 0.32);
  // Base.
  ctx.fillStyle = '#1B3350'; rr(ctx, -r * 0.55, -r * 0.35, r * 1.1, r * 0.7, 10); ctx.fill();
  ctx.strokeStyle = glow; ctx.lineWidth = 3; rr(ctx, -r * 0.55, -r * 0.35, r * 1.1, r * 0.7, 10); ctx.stroke();
  // Tower truss.
  ctx.strokeStyle = '#3A5B7C'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-r * 0.2, -r * 0.3); ctx.lineTo(-r * 0.2, -r * 1.55); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(r * 0.2, -r * 0.3); ctx.lineTo(r * 0.2, -r * 1.55); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 2.5;
  for (let k = 0; k < 5; k++) { const yy = -r * 0.42 - k * r * 0.24; ctx.beginPath(); ctx.moveTo(-r * 0.2, yy); ctx.lineTo(r * 0.2, yy - r * 0.12); ctx.moveTo(r * 0.2, yy); ctx.lineTo(-r * 0.2, yy - r * 0.12); ctx.stroke(); }
  // Boom.
  ctx.strokeStyle = glow; ctx.lineWidth = 9; ctx.shadowColor = glow; ctx.shadowBlur = 14;
  ctx.beginPath(); ctx.moveTo(-r * 0.9, -r * 1.5); ctx.lineTo(r * 1.15, -r * 1.7); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#9AC4E6'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(r * 0.75, -r * 1.66); ctx.lineTo(r * 0.75, -r * 0.72); ctx.stroke();
  // Hanging container.
  drawContainer(ctx, r * 0.75, -r * 0.42, r * 0.34, rng, 0);
  ctx.fillStyle = glow; softGlow(ctx, r * 0.75, -r * 1.08, r * 0.24, glow, 0.5);
  ctx.restore();
}
function drawBuoy(ctx, x, y, r, rng) {
  const glow = pick(rng, ['#00FFD5', '#FF3D9A', '#FFB020']);
  softGlow(ctx, x, y, r * 2.1, glow, 0.32);
  shadow(ctx, 6, 8, r * 0.9, r * 0.8, 0.28);
  ctx.fillStyle = '#10243D'; circ(ctx, x, y, r * 0.82); ctx.fill();
  ctx.strokeStyle = glow; ctx.lineWidth = 4; circ(ctx, x, y, r * 0.82); ctx.stroke();
  ctx.fillStyle = glow; circ(ctx, x, y, r * 0.28); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2.5; circ(ctx, x, y, r * 0.52); ctx.stroke();
}
function drawCargoShip(ctx, x, y, r, rng, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 14, 18, r * 1.3, r * 0.75, 0.38);
  ctx.fillStyle = '#0D1F36'; rr(ctx, -r * 1.4, -r * 0.62, r * 2.8, r * 1.24, r * 0.6); ctx.fill();
  ctx.fillStyle = '#183A5C'; rr(ctx, -r * 1.25, -r * 0.48, r * 2.5, r * 0.96, r * 0.46); ctx.fill();
  ctx.strokeStyle = 'rgba(0,255,213,0.55)'; ctx.lineWidth = 4; rr(ctx, -r * 1.25, -r * 0.48, r * 2.5, r * 0.96, r * 0.46); ctx.stroke();
  for (let k = 0; k < 3; k++) drawContainer(ctx, -r * 0.7 + k * r * 0.62, 0, r * 0.26, rng, 0);
  ctx.fillStyle = '#E8F4FF'; rr(ctx, r * 0.86, -r * 0.34, r * 0.38, r * 0.68, 8); ctx.fill();
  ctx.fillStyle = '#00FFD5'; ctx.globalAlpha = 0.8; ctx.fillRect(r * 0.94, -r * 0.26, r * 0.22, r * 0.12); ctx.fillRect(r * 0.94, r * 0.12, r * 0.22, r * 0.12); ctx.globalAlpha = 1;
  ctx.restore();
}
function drawSkyBridge(ctx, x, y, r, rng, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 16, 22, r * 1.25, r * 0.35, 0.26);
  ctx.fillStyle = 'rgba(16,12,46,0.85)'; rr(ctx, -r * 1.35, -r * 0.28, r * 2.7, r * 0.56, r * 0.28); ctx.fill();
  ctx.strokeStyle = '#C084FC'; ctx.lineWidth = 4; rr(ctx, -r * 1.35, -r * 0.28, r * 2.7, r * 0.56, r * 0.28); ctx.stroke();
  ctx.save(); ctx.shadowColor = '#FFD166'; ctx.shadowBlur = 12; ctx.strokeStyle = '#FFD166'; ctx.lineWidth = 2.5; ctx.setLineDash([14, 12]);
  ctx.beginPath(); ctx.moveTo(-r * 1.15, 0); ctx.lineTo(r * 1.15, 0); ctx.stroke(); ctx.restore();
  ctx.fillStyle = '#FFD166'; circ(ctx, -r * 1.2, 0, r * 0.08); ctx.fill(); circ(ctx, r * 1.2, 0, r * 0.08); ctx.fill();
  ctx.restore();
}
function drawTurbine(ctx, x, y, r, rng, rot = 0) {
  softGlow(ctx, x, y, r * 1.9, '#C084FC', 0.28);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shadow(ctx, 7, 10, r * 0.9, r * 0.8, 0.28);
  ctx.fillStyle = '#17103C'; circ(ctx, 0, 0, r * 0.7); ctx.fill();
  ctx.strokeStyle = 'rgba(192,132,252,0.65)'; ctx.lineWidth = 4; circ(ctx, 0, 0, r * 0.7); ctx.stroke();
  ctx.strokeStyle = '#E9DDFF'; ctx.lineWidth = Math.max(3, r * 0.09); ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    const a = rng() * TAU + k * (TAU / 3);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66); ctx.stroke();
  }
  ctx.fillStyle = '#FFD166'; circ(ctx, 0, 0, r * 0.13); ctx.fill();
  ctx.restore();
}
function drawCloudPad(ctx, x, y, r, rng) {
  shadow(ctx, 8, 10, r * 1.2, r * 0.82, 0.26);
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU; circ(ctx, Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.38, r * 0.42); ctx.fill(); }
  circ(ctx, 0, 0, r * 0.55); ctx.fill();
  softGlow(ctx, 0, 0, r * 1.5, '#FFD166', 0.25);
}

export const PROPS_C = {
  Bedroom(ctx, rng, tr, geom, p) {
    p.scatter(rng, 16, 16, 22).forEach(s => drawBlock(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 9, 20, 28).forEach(s => drawBooks(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 5, 20, 26).forEach(s => drawBear(ctx, s.x, s.y, s.r, rng, pick(rng, ['#B57A4A', '#D9A066', '#8C6239', '#E8B4A0', '#7A8FB5'])));
    p.scatter(rng, 6, 14, 18).forEach(s => drawSlipper(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 5, 11, 15).forEach(s => drawBall(ctx, s.x, s.y, s.r, pick(rng, ['#FF5A5F', '#4DA8FF', '#FFD23F', '#B06BFF']), '#FFF6E8', rng() * TAU));
    p.scatter(rng, 5, 16, 22).forEach(s => drawPlane(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 4, 32, 40).forEach(s => drawPalm(ctx, s.x, s.y, s.r, rng, ['#1E7A4B', '#2C9A5E', '#44B877', '#86D998']));
    let s = p.near(rng, 1200, 800, 124, 240); drawBed(ctx, s.x, s.y, s.r * 0.82, rng);
    s = p.near(rng, 1210, 800, 46, 320); drawNightstand(ctx, s.x, s.y, s.r, rng);
    s = p.near(rng, 1180, 800, 58, 360); drawToyChest(ctx, s.x, s.y, s.r, rng);
    s = p.near(rng, 1230, 790, 28, 420); drawBear(ctx, s.x, s.y, s.r, rng, '#C98E5A');
  },

  Mall(ctx, rng, tr, geom, p) {
    p.scatter(rng, 12, 32, 42).forEach(s => drawPlanter(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 8, 28, 38).forEach(s => drawBench(ctx, s.x, s.y, s.r * 2.3, rng() > 0.5 ? 0 : Math.PI / 2, '#B98556'));
    p.scatter(rng, 5, 36, 46).forEach(s => drawKiosk(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 9, 20, 28).forEach(s => drawBags(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 5, 22, 30).forEach(s => drawBalloons(ctx, s.x, s.y, s.r, rng));
    let s = p.near(rng, 1200, 800, 92, 260); drawFountain(ctx, s.x, s.y, s.r, rng);
    s = p.near(rng, 1180, 820, 84, 380); drawCarousel(ctx, s.x, s.y, s.r, rng);
  },

  Supermarket(ctx, rng, tr, geom, p) {
    p.scatter(rng, 12, 56, 66).forEach(s => drawShelf(ctx, s.x, s.y, s.r, rng, rng() > 0.45 ? 0 : Math.PI / 2));
    p.scatter(rng, 8, 32, 40).forEach(s => drawProduce(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 4, 42, 52).forEach(s => drawFreezer(ctx, s.x, s.y, s.r, rng, rng() > 0.5 ? 0 : Math.PI / 2));
    p.scatter(rng, 4, 58, 70).forEach(s => drawCheckout(ctx, s.x, s.y, s.r, rng, rng() > 0.5 ? 0 : Math.PI / 2));
    p.scatter(rng, 6, 20, 26).forEach(s => drawCart(ctx, s.x, s.y, s.r, rng, rng() * TAU));
    p.scatter(rng, 6, 15, 20).forEach(s => drawBasket(ctx, s.x, s.y, s.r, rng, rng() * TAU));
    let s = p.near(rng, 1200, 800, 68, 300); drawCheckout(ctx, s.x, s.y, s.r, rng, rnd(rng, -0.2, 0.3));
  },

  'Winter Wonderland'(ctx, rng, tr, geom, p) {
    p.scatter(rng, 20, 32, 46).forEach(s => drawSnowPine(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 8, 20, 26).forEach(s => drawSnowman(ctx, s.x, s.y, s.r, rng, rng() * TAU));
    p.scatter(rng, 4, 58, 68).forEach(s => drawCabin(ctx, s.x, s.y, s.r, rng, rnd(rng, -0.25, 0.25)));
    p.scatter(rng, 11, 15, 20).forEach(s => drawGift(ctx, s.x, s.y, s.r, rng, rng() * TAU));
    p.scatter(rng, 8, 20, 26).forEach(s => drawLamp(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 2, 62, 74).forEach(s => drawRink(ctx, s.x, s.y, s.r, rng));
    let s = p.near(rng, 1200, 800, 94, 260); drawBigTree(ctx, s.x, s.y, s.r, rng);
    s = p.near(rng, 1220, 790, 34, 320); drawSnowman(ctx, s.x, s.y, s.r, rng, 0.2);
  },

  Volcano(ctx, rng, tr, geom, p) {
    p.scatter(rng, 15, 18, 34).forEach(s => drawObsidian(ctx, s.x, s.y, s.r, rng, rng() * TAU));
    p.scatter(rng, 7, 40, 58).forEach(s => drawLavaPool(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 7, 17, 22).forEach(s => drawVent(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 5, 34, 42).forEach(s => drawCharredTree(ctx, s.x, s.y, s.r, rng, rng() * TAU));
    p.scatter(rng, 5, 13, 17).forEach(s => drawBones(ctx, s.x, s.y, s.r, rng, rng() * TAU));
    let s = p.near(rng, 1200, 800, 130, 240); drawVolcano(ctx, s.x, s.y, s.r * 0.86, rng);
  },

  'Future City'(ctx, rng, tr, geom, p) {
    p.scatter(rng, 7, 46, 58).forEach(s => drawBillboard(ctx, s.x, s.y, s.r, rng, rnd(rng, -0.3, 0.3)));
    p.scatter(rng, 4, 36, 46).forEach(s => drawHelipad(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 9, 24, 34).forEach(s => drawFlyer(ctx, s.x, s.y, s.r, rng, rng() * TAU));
    p.scatter(rng, 6, 20, 28).forEach(s => drawAntenna(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 5, 32, 44).forEach(s => drawHoloRing(ctx, s.x, s.y, s.r, rng, rnd(rng, -0.4, 0.4)));
    let s = p.near(rng, 1200, 800, 74, 300); drawTower(ctx, s.x, s.y, s.r, rng);
  },

  'Cyber Harbor'(ctx, rng, tr, geom, p) {
    p.scatter(rng, 14, 26, 36).forEach(s => drawContainer(ctx, s.x, s.y, s.r, rng, rng() > 0.5 ? 0 : Math.PI / 2));
    p.scatter(rng, 6, 42, 54).forEach(s => drawCrane(ctx, s.x, s.y, s.r, rng, rnd(rng, -0.2, 0.2)));
    p.scatter(rng, 9, 22, 30).forEach(s => drawBuoy(ctx, s.x, s.y, s.r * 0.9, rng));
    p.scatter(rng, 4, 56, 70).forEach(s => drawCargoShip(ctx, s.x, s.y, s.r * 0.8, rng, rnd(rng, -0.25, 0.25)));
    p.scatter(rng, 6, 30, 40).forEach(s => drawHoloRing(ctx, s.x, s.y, s.r, rng, rnd(rng, -0.4, 0.4)));
    p.scatter(rng, 6, 18, 26).forEach(s => drawFlyer(ctx, s.x, s.y, s.r, rng, rng() * TAU));
    let s = p.near(rng, 1180, 800, 92, 280); drawCrane(ctx, s.x, s.y, s.r * 1.1, rng, 0.1);
    s = p.near(rng, 1230, 790, 58, 380); drawCargoShip(ctx, s.x, s.y, s.r * 0.9, rng, 0.12);
  },

  'Skyway Grid'(ctx, rng, tr, geom, p) {
    p.scatter(rng, 10, 28, 40).forEach(s => drawTurbine(ctx, s.x, s.y, s.r, rng, rng() * TAU));
    p.scatter(rng, 7, 34, 48).forEach(s => drawSkyBridge(ctx, s.x, s.y, s.r * 1.1, rng, rnd(rng, -0.6, 0.6)));
    p.scatter(rng, 5, 44, 58).forEach(s => drawCloudPad(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 7, 26, 36).forEach(s => drawBillboard(ctx, s.x, s.y, s.r, rng, rnd(rng, -0.3, 0.3)));
    p.scatter(rng, 6, 26, 36).forEach(s => drawHoloRing(ctx, s.x, s.y, s.r, rng, rnd(rng, -0.4, 0.4)));
    p.scatter(rng, 5, 30, 40).forEach(s => drawHelipad(ctx, s.x, s.y, s.r, rng));
    p.scatter(rng, 8, 18, 26).forEach(s => drawFlyer(ctx, s.x, s.y, s.r, rng, rng() * TAU));
    p.scatter(rng, 5, 18, 26).forEach(s => drawAntenna(ctx, s.x, s.y, s.r, rng));
    let s = p.near(rng, 1200, 800, 86, 280); drawTower(ctx, s.x, s.y, s.r * 1.15, rng);
    s = p.near(rng, 1180, 820, 56, 360); drawCloudPad(ctx, s.x, s.y, s.r, rng);
  }
};
