// Top-down kart artwork. The same routine renders race karts, garage previews and shop cards.
import { TAU, rr, circ, poly, lin, rad, shadow, softGlow, resultsText } from './artkit.js';

const WHEELS = [[15, -13.5, 1], [15, 13.5, 1], [-14.5, -13.5, 0], [-14.5, 13.5, 0]];

function rgbOf(hex) {
  if (typeof hex !== 'string' || hex[0] !== '#') return [255, 255, 255];
  let h = hex.slice(1);
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgba(hex, a = 1) {
  const [r, g, b] = rgbOf(hex);
  return `rgba(${r},${g},${b},${a})`;
}
function mix(hex, target, t) {
  const [r, g, b] = rgbOf(hex);
  const [r2, g2, b2] = target === '#fff' ? [255, 255, 255] : [0, 0, 0];
  return `rgb(${Math.round(r + (r2 - r) * t)},${Math.round(g + (g2 - g) * t)},${Math.round(b + (b2 - b) * t)})`;
}
const lighten = (hex, t) => mix(hex, '#fff', t);
const darken = (hex, t) => mix(hex, '#000', t);

// Cel-shaded body paint: stepped bands of light, base and shadow with crisp edges.
function bodyFill(ctx, P) {
  return lin(ctx, 0, -16, 0, 16, [
    [0, lighten(P.body, 0.46)],
    [0.24, lighten(P.body, 0.46)],
    [0.245, P.body],
    [0.62, P.body],
    [0.625, P.body2],
    [0.88, P.body2],
    [0.885, darken(P.body2, 0.22)],
    [1, darken(P.body2, 0.22)]
  ]);
}

// A crisp cel-style highlight slash over each body shell.
function metalSheen(ctx, P) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = 'rgba(255,255,255,0.24)';
  ctx.beginPath();
  ctx.moveTo(-15, -11); ctx.lineTo(6, -11); ctx.lineTo(1, -4.5); ctx.lineTo(-18, -4.5);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath();
  ctx.moveTo(10, -9); ctx.lineTo(16, -8.4); ctx.lineTo(13.5, -5.4); ctx.lineTo(8, -6); ctx.closePath(); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.lineCap = 'round';
  // Hard top rim + dark lower rim for cel depth.
  ctx.strokeStyle = 'rgba(255,255,255,0.58)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-16.5, -10.4); ctx.quadraticCurveTo(-1, -12.2, 16, -8.3); ctx.stroke();
  ctx.strokeStyle = 'rgba(8,10,24,0.46)'; ctx.lineWidth = 1.9;
  ctx.beginPath(); ctx.moveTo(-16.5, 10.7); ctx.quadraticCurveTo(-1, 12.3, 16, 8.8); ctx.stroke();
  // Chrome glints.
  ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(8.5, -7.2); ctx.lineTo(13.5, -8.6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10.4, -4.6); ctx.lineTo(12.8, -5.2); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.beginPath(); ctx.arc(-11, -8.5, 1.4, 0, TAU); ctx.fill();
  ctx.restore();
}

function drawWheels(ctx, opts, wide = false) {
  const steer = (opts.steer || 0) * 0.42;
  for (const [wx, wy, front] of WHEELS) {
    ctx.save();
    ctx.translate(wx, wy * (wide ? 1.02 : 1));
    if (front) ctx.rotate(steer);
    ctx.fillStyle = '#1B1D2D'; rr(ctx, -6, -3.3, 12, 6.6, 2.8); ctx.fill();
    ctx.strokeStyle = '#0E0D20'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; rr(ctx, -4.4, -2.4, 8.8, 1.7, 0.8); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(ctx, -1, -3.3, 2.6, 6.6, 1); ctx.fill();
    ctx.restore();
  }
}

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

// Lightweight flat beams: no per-frame gradients, only visible at night.
function drawBeams(ctx, P, opts, hx, hy) {
  if (opts.beams === false) return;
  const night = clamp01(opts.night || 0);
  if (night <= 0.02) return;
  const pulse = 0.9 + Math.sin((opts.time || 0) * 5.2) * 0.1;
  const reach = 52 + night * 34;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = `rgba(255,244,190,${(0.05 + night * 0.09) * pulse})`;
  for (const sy of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(hx - 1.5, sy * hy - 2.1);
    ctx.lineTo(hx + reach, sy * hy * 2 - 6 - night * 4);
    ctx.lineTo(hx + reach, sy * hy * 2 + 6 + night * 4);
    ctx.lineTo(hx - 1.5, sy * hy + 2.1);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = `rgba(255,244,195,${(0.035 + night * 0.05) * pulse})`;
  ctx.beginPath(); ctx.ellipse(hx + 13, 0, 16 + night * 10, 10 + night * 5, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

let _headGlowSprite = null;
function headGlowSprite() {
  if (_headGlowSprite !== null) return _headGlowSprite;
  if (typeof document === 'undefined') return (_headGlowSprite = false);
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(16, 16, 1, 16, 16, 16);
  grad.addColorStop(0, 'rgba(255,250,225,0.78)');
  grad.addColorStop(0.4, 'rgba(255,228,145,0.28)');
  grad.addColorStop(1, 'rgba(255,215,120,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 32, 32);
  return (_headGlowSprite = c);
}

function drawLights(ctx, P, hx, hy, tx = -23.8, ty = 8.2, opts = {}) {
  const night = clamp01(opts.night || 0);
  const pulse = 0.9 + Math.sin((opts.time || 0) * 5.2) * 0.1;
  const haloR = 6 + night * 4;
  const sprite = headGlowSprite();
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const sy of [-1, 1]) {
    if (sprite) {
      ctx.globalAlpha = (0.24 + night * 0.2) * pulse;
      ctx.drawImage(sprite, hx - haloR, sy * hy - haloR, haloR * 2, haloR * 2);
    } else {
      ctx.fillStyle = `rgba(255,238,160,${(0.2 + night * 0.22) * pulse})`;
      ctx.beginPath(); ctx.arc(hx, sy * hy, haloR * 0.45, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
  ctx.save();
  ctx.fillStyle = `rgba(255,252,232,${0.62 + night * 0.18})`;
  for (const sy of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(hx, sy * hy, 2.4 + night * 0.7, 1.9 + night * 0.5, sy * 0.25, 0, TAU); ctx.fill();
  }
  ctx.restore();
  // Simple unshadowed red tail lights keep detail with low draw cost.
  ctx.save();
  ctx.fillStyle = `rgba(255,74,94,${0.78 + night * 0.12})`;
  for (const sy of [-1, 1]) { rr(ctx, tx - 1.2, sy * ty - 2.1, 2.6, 4.2, 1.1); ctx.fill(); }
  ctx.restore();
}

// Extra bespoke details for the three premium karts.
function drawMechKit(ctx, P, car) {
  // Smokestacks and riveted armour.
  for (const sy of [-1, 1]) {
    ctx.fillStyle = '#20263A'; rr(ctx, -25, sy * 8.5 - 2.2, 8, 4.4, 2); ctx.fill();
    ctx.fillStyle = P.accent; rr(ctx, -26.2, sy * 8.5 - 1.4, 2.2, 2.8, 1); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1.2;
  for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(-16, k * 4.6); ctx.lineTo(14, k * 4.6); ctx.stroke(); }
  ctx.fillStyle = P.accent; rr(ctx, 17, -6.4, 6, 12.8, 2.4); ctx.fill();
}
function drawQuantumRings(ctx, P, time = 0) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const [rx, ry, a] of [[28, 18, 0.32], [22, 13, 0.45]]) {
    ctx.strokeStyle = rgba(P.accent, a + Math.sin(time * 4) * 0.06);
    ctx.lineWidth = 2.2; ctx.shadowColor = P.glow; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.stroke();
  }
  ctx.restore();
}
function drawSovereignTrim(ctx, P) {
  // Gold filigree + crown ornament.
  ctx.strokeStyle = 'rgba(255,246,214,0.8)'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(20, -6); ctx.quadraticCurveTo(8, -9, -8, -7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(20, 6); ctx.quadraticCurveTo(8, 9, -8, 7); ctx.stroke();
  ctx.fillStyle = '#FFF6DA'; poly(ctx, [[20, -3], [25, 0], [20, 3], [17, 0]], '#FFF6DA', 'rgba(120,80,0,0.4)', 1);
  ctx.fillStyle = P.glow; circ(ctx, 20, 0, 1.6); ctx.fill();
}

function drawGlass(ctx, P, x, y, w, h, r) {
  ctx.fillStyle = P.glass; rr(ctx, x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.save(); rr(ctx, x, y, w, h, r); ctx.clip();
  ctx.beginPath(); ctx.moveTo(x + w * 0.1, y + h); ctx.lineTo(x + w * 0.5, y); ctx.lineTo(x + w * 0.72, y); ctx.lineTo(x + w * 0.32, y + h); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawRoundel(ctx, P, x, y, r = 6.2, dark = false) {
  ctx.fillStyle = dark ? 'rgba(10,12,25,0.82)' : 'rgba(255,255,255,0.94)';
  circ(ctx, x, y, r); ctx.fill();
  ctx.strokeStyle = P.accent; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.save();
  ctx.font = `800 ${r * 1.2}px "Baloo 2", "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = dark ? '#FFFFFF' : '#1D2238';
  ctx.fillText(String(P.number ?? ''), x, y + r * 0.08);
  ctx.restore();
}

function drawSpoiler(ctx, P, w = 30, x = -25.5, color = null, endplate = '#1A1B2E') {
  ctx.fillStyle = 'rgba(0,0,0,0.28)'; rr(ctx, x + 1.6, -w / 2 + 2, 5.2, w, 2); ctx.fill();
  ctx.fillStyle = color || P.body2; rr(ctx, x, -w / 2, 5.2, w, 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = endplate; rr(ctx, x - 0.8, -w / 2 - 1.8, 6.8, 4, 1.5); ctx.fill(); rr(ctx, x - 0.8, w / 2 - 2.2, 6.8, 4, 1.5); ctx.fill();
  ctx.fillStyle = P.accent; rr(ctx, x + 1.6, -w * 0.28, 2, w * 0.56, 1); ctx.fill();
}

function drawLeaf(ctx, x, y, len, rot, color, vein = 'rgba(255,255,255,0.35)') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.45, -len * 0.34, len, 0); ctx.quadraticCurveTo(len * 0.45, len * 0.34, 0, 0); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.strokeStyle = vein; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(len * 0.08, 0); ctx.lineTo(len * 0.85, 0); ctx.stroke();
  ctx.restore();
}

/** Cosmetic roof hats — drawn top-down and reused by previews and race karts. */
function drawHat(ctx, hat, opts = {}) {
  if (!hat || hat === 'none') return;
  const t = opts.time || 0;
  const outline = 'rgba(12,14,32,0.78)';
  ctx.save();
  ctx.translate(-1.5, 0);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (hat === 'cap') {
    // Brim pointing forward.
    ctx.fillStyle = '#D92D45';
    ctx.beginPath(); ctx.ellipse(6.8, 0, 7.4, 7.8, 0, -Math.PI / 2, Math.PI / 2); ctx.fill();
    ctx.strokeStyle = outline; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = '#FF4D5E';
    ctx.beginPath(); ctx.arc(0, 0, 8.4, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFE066'; ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, TAU); ctx.fill();
  } else if (hat === 'crown') {
    ctx.fillStyle = '#FFD23F';
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 - Math.PI / 2;
      const x1 = Math.cos(a) * 12, y1 = Math.sin(a) * 12;
      const a2 = a + TAU / 10;
      const x2 = Math.cos(a2) * 7, y2 = Math.sin(a2) * 7;
      if (i === 0) ctx.moveTo(x1, y1); else ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
    }
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#FFF3B0'; ctx.beginPath(); ctx.arc(0, 0, 5.2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#FF3D77'; ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, TAU); ctx.fill();
  } else if (hat === 'tophat') {
    ctx.fillStyle = '#1E2138'; ctx.beginPath(); ctx.arc(0, 0, 10.5, 0, TAU); ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#2B3050'; ctx.beginPath(); ctx.arc(0, 0, 7.2, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#FF4D8D'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(0, 0, 8.5, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.24)'; ctx.beginPath(); ctx.ellipse(-2, -2.4, 3.4, 1.8, -0.5, 0, TAU); ctx.fill();
  } else if (hat === 'propeller') {
    ctx.fillStyle = '#2F9BFF'; ctx.beginPath(); ctx.arc(0, 0, 8.6, 0, TAU); ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.strokeStyle = '#FFD23F'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 6.2, 0, TAU); ctx.stroke();
    ctx.save(); ctx.rotate(t * 9);
    ctx.fillStyle = '#FF4D5E';
    ctx.beginPath(); ctx.ellipse(0, -7.5, 3, 7, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 7.5, 3, 7, 0, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#FFF3B0'; ctx.beginPath(); ctx.arc(0, 0, 2.4, 0, TAU); ctx.fill();
  } else if (hat === 'bunny') {
    // Floppy ears trailing back over the roof.
    for (const sy of [-1, 1]) {
      ctx.save(); ctx.translate(-4.5, sy * 4.2); ctx.rotate(sy * 0.42 + Math.PI);
      ctx.fillStyle = '#FFFFFF'; rr(ctx, -3.4, -6.5, 6.8, 16, 3.4); ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = '#FF9EC4'; rr(ctx, -1.5, -4.2, 3, 10.5, 1.5); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0, 0, 7.6, 0, TAU); ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#FF3D77'; ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, TAU); ctx.fill();
  } else if (hat === 'halo') {
    ctx.save();
    ctx.shadowColor = '#FFE45C'; ctx.shadowBlur = 14;
    ctx.strokeStyle = '#FFE45C'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.ellipse(0, 0, 10.5, 8.2, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(0, 0, 10.5, 8.2, 0, 0, TAU); ctx.stroke();
    ctx.restore();
  } else if (hat === 'horns') {
    ctx.fillStyle = '#E63946';
    for (const sy of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(-3, sy * 6.5);
      ctx.quadraticCurveTo(1, sy * 15.5, 9.5, sy * 12.5);
      ctx.quadraticCurveTo(3.5, sy * 11.5, 3, sy * 6);
      ctx.closePath(); ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 1.4; ctx.stroke();
    }
    ctx.fillStyle = '#8A1B2A'; ctx.beginPath(); ctx.arc(0, 0, 5.6, 0, TAU); ctx.fill();
  } else if (hat === 'wizard') {
    ctx.fillStyle = '#5A2BD0'; ctx.beginPath(); ctx.arc(0, 0, 11.5, 0, TAU); ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#7B4DFF'; ctx.beginPath(); ctx.arc(0, 0, 8.2, 0, TAU); ctx.fill();
    ctx.save(); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#FFD23F';
    ctx.beginPath();
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4 - Math.PI / 2; const r = i % 2 ? 3 : 6.5; if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#FFF3B0'; ctx.beginPath(); ctx.arc(0, 0, 1.8, 0, TAU); ctx.fill();
  } else if (hat === 'party') {
    ctx.fillStyle = '#FF5FA2'; ctx.beginPath(); ctx.arc(0, 0, 9.5, 0, TAU); ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#FFD23F';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 9.5, -0.55, 0.55); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#31E6FF'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 9.5, Math.PI - 0.55, Math.PI + 0.55); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(7.4, 0, 3.2, 0, TAU); ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 1.2; ctx.stroke();
  } else if (hat === 'antenna') {
    ctx.strokeStyle = '#B9C2DF'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(3, 2.5, 5.5, 0); ctx.stroke();
    ctx.save(); ctx.shadowColor = '#5CFFE8'; ctx.shadowBlur = 9;
    ctx.fillStyle = '#5CFFE8'; ctx.beginPath(); ctx.arc(5.8, 0, 3.4, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#2B3358'; ctx.beginPath(); ctx.arc(0, 0, 5.8, 0, TAU); ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 1.3; ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draw a car. Local +X is forward.
 * opts: { scale, steer, shadow, glow, number, player, alpha }
 */
export function drawKart(ctx, car, x, y, angle, opts = {}) {
  const P = car.palette;
  const style = car.style || 'hatch';
  const sc = opts.scale || 1;
  const alpha = opts.alpha ?? 1;

  ctx.save();
  ctx.translate(x, y);
  if (alpha < 1) ctx.globalAlpha = alpha;

  // Neon underglow for every kart, plus a soft body-colour reflection on the road.
  const glowCol = car.underglowColor || P.glow;
  if (glowCol && opts.glow !== false) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = rad(ctx, 0, 2 * sc, 4 * sc, 60 * sc, [
      [0, rgba(glowCol, 0.56)], [0.34, rgba(glowCol, 0.28)], [0.72, rgba(glowCol, 0.09)], [1, 'rgba(0,0,0,0)']
    ]);
    ctx.globalAlpha = 0.84 * alpha;
    ctx.beginPath(); ctx.ellipse(0, 3 * sc, 51 * sc, 37 * sc, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.88 * alpha;
    ctx.strokeStyle = rgba(glowCol, 0.95); ctx.lineWidth = 3.2 * sc;
    ctx.shadowColor = glowCol; ctx.shadowBlur = 8 * sc;
    ctx.beginPath(); ctx.ellipse(0, 2 * sc, 27 * sc, 17 * sc, 0, 0, TAU); ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = lin(ctx, 0, -24 * sc, 0, 24 * sc, [
      [0, 'rgba(255,255,255,0)'], [0.48, rgba(P.body, 0.23)], [0.72, rgba(glowCol, 0.12)], [1, 'rgba(0,0,0,0)']
    ]);
    ctx.globalAlpha = alpha;
    ctx.beginPath(); ctx.ellipse(5 * sc, 2 * sc, 30 * sc, 19 * sc, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }

  if (opts.shadow !== false) {
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = 'rgba(6,8,20,0.36)';
    ctx.beginPath(); ctx.ellipse(3.5 * sc, 6 * sc, 26 * sc, 16.5 * sc, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }

  ctx.rotate(angle);
  ctx.scale(sc, sc);

  // Headlight beams shine forward under the body for every kart.
  drawBeams(ctx, P, opts, 21.5, 7.8);

  // Player marker ring.
  if (opts.player) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(0, 0, 32, 23, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.moveTo(0, -32); ctx.lineTo(-5, -24); ctx.lineTo(5, -24); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  const grad = bodyFill(ctx, P);
  const outline = 'rgba(12,14,32,0.62)';
  const wheelWide = style === 'truck';

  // Wheels go under the body.
  if (style === 'quantum') {
    // Hover pod: no wheels, energy rings added after the body.
  } else if (style === 'racer' || style === 'hyper' || style === 'mech' || style === 'sovereign') {
    const wheelXs = style === 'mech' ? [16, 0, -16] : [[15, -14.2], [15, 14.2], [-15.5, -14.2], [-15.5, 14.2]].map(w => w[0]);
    if (style === 'mech') {
      for (const wx of wheelXs) for (const wy of [-15.2, 15.2]) {
        ctx.save(); ctx.translate(wx, wy); if (wx > 0) ctx.rotate((opts.steer || 0) * 0.42);
        ctx.fillStyle = '#151827'; rr(ctx, -6.6, -4.4, 13.2, 8.8, 3.4); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.18)'; rr(ctx, -4.8, -3.1, 9.6, 2.2, 1); ctx.fill();
        ctx.fillStyle = '#303A55'; circ(ctx, 0, 0, 2); ctx.fill();
        ctx.restore();
      }
    } else {
      const ww = style === 'sovereign' ? 14.8 : 14.2;
      for (const [wx, wy] of [[15, -ww], [15, ww], [-15.5, -ww], [-15.5, ww]]) {
        ctx.save(); ctx.translate(wx, wy); if (wx > 0) ctx.rotate((opts.steer || 0) * 0.42);
        ctx.fillStyle = '#181A2B'; rr(ctx, -6.4, -3.8, 12.8, 7.6, 3); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.16)'; rr(ctx, -4.6, -2.7, 9.2, 1.9, 0.9); ctx.fill();
        ctx.restore();
      }
    }
  } else {
    drawWheels(ctx, opts, wheelWide);
  }

  if (style === 'hatch') {
    ctx.fillStyle = grad; rr(ctx, -24, -13, 48, 26, 10); ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 2; ctx.stroke();
    // Racing stripes.
    ctx.fillStyle = P.accent; rr(ctx, -23, -3.2, 46, 2.4, 1.2); ctx.fill(); rr(ctx, -23, 0.8, 46, 2.4, 1.2); ctx.fill();
    // Hood crease.
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(12, -10); ctx.quadraticCurveTo(21, 0, 12, 10); ctx.stroke();
    // Roof & rear glass.
    ctx.fillStyle = P.roof; rr(ctx, -10.5, -9.6, 15.5, 19.2, 5.5); ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 1.6; ctx.stroke();
    drawGlass(ctx, P, 5.8, -9.4, 8.2, 18.8, 4);
    drawGlass(ctx, P, -17.2, -8.4, 6.2, 16.8, 3.4);
    // Mirrors.
    ctx.fillStyle = P.accent; for (const sy of [-1, 1]) { ctx.beginPath(); ctx.ellipse(7.2, sy * 14.6, 2.8, 2, 0, 0, TAU); ctx.fill(); }
    drawRoundel(ctx, { ...P, number: car.number }, -2.6, 0, 5.8);
    drawLights(ctx, P, 21.5, 8, undefined, undefined, opts);
    // Tiny rear spoiler lip.
    ctx.fillStyle = P.body2; rr(ctx, -25.5, -11, 3.2, 22, 1.5); ctx.fill();
  } else if (style === 'bug') {
    ctx.fillStyle = grad; ctx.beginPath(); ctx.ellipse(0, 0, 25, 14.6, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 2; ctx.stroke();
    // Fender bulges.
    ctx.fillStyle = P.body2;
    for (const [fx, fy] of [[15, -13.2], [15, 13.2], [-14.5, -13.2], [-14.5, 13.2]]) { ctx.beginPath(); ctx.ellipse(fx, fy, 8, 5.2, 0, 0, TAU); ctx.fill(); }
    // Roof.
    ctx.fillStyle = P.roof; ctx.beginPath(); ctx.ellipse(-2, 0, 13, 9.8, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 1.8; ctx.stroke();
    drawGlass(ctx, P, 8, -8.8, 7.2, 17.6, 4.2);
    drawGlass(ctx, P, -15.5, -7.6, 5.4, 15.2, 3.6);
    // Cheeky dots & strip.
    ctx.fillStyle = P.accent; rr(ctx, -24, -2, 48, 2, 1); ctx.fill();
    for (const sy of [-1, 1]) { ctx.beginPath(); ctx.ellipse(7.5, sy * 14.8, 2.6, 1.9, 0, 0, TAU); ctx.fill(); }
    drawRoundel(ctx, { ...P, number: car.number }, -2.2, 0, 5.6);
    drawLights(ctx, P, 20.5, 8, undefined, undefined, opts);
  } else if (style === 'truck') {
    ctx.fillStyle = grad; rr(ctx, -24, -13.2, 48, 26.4, 6); ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 2; ctx.stroke();
    // Cargo bed.
    ctx.fillStyle = P.body2; rr(ctx, -22.5, -10.6, 20.5, 21.2, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 1.5;
    for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(-21, k * 5.6); ctx.lineTo(-3.5, k * 5.6); ctx.stroke(); }
    // Roll bar.
    ctx.fillStyle = '#23263A'; rr(ctx, -3.4, -14.2, 3.6, 28.4, 1.5); ctx.fill();
    ctx.fillStyle = P.accent; rr(ctx, -3.4, -14.2, 1.3, 28.4, 1); ctx.fill();
    // Cab & glass.
    ctx.fillStyle = P.roof; rr(ctx, 1, -10.4, 13.8, 20.8, 4.5); ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 1.6; ctx.stroke();
    drawGlass(ctx, P, 11.8, -9.6, 5.8, 19.2, 2.8);
    drawGlass(ctx, P, 0.4, -8.8, 3.4, 17.6, 1.6);
    // Bull bar.
    ctx.strokeStyle = '#2B2F45'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(25, -10); ctx.lineTo(22.5, -9); ctx.stroke(); ctx.beginPath(); ctx.moveTo(25, 10); ctx.lineTo(22.5, 9); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.stroke();
    // Door stripes.
    ctx.fillStyle = P.accent; rr(ctx, 2, -11.4, 8, 2, 1); ctx.fill(); rr(ctx, 2, 9.4, 8, 2, 1); ctx.fill();
    drawLights(ctx, P, 22.2, 9.2, undefined, undefined, opts);
  } else if (style === 'racer') {
    // Side pods.
    ctx.fillStyle = P.body2;
    rr(ctx, -9, -15.5, 19, 5.5, 2.8); ctx.fill(); rr(ctx, -9, 10, 19, 5.5, 2.8); ctx.fill();
    ctx.strokeStyle = outline; ctx.lineWidth = 1.5; ctx.stroke();
    // Body.
    ctx.beginPath(); ctx.moveTo(26, 0); ctx.bezierCurveTo(22, -5, 15, -8, 8, -8.6); ctx.lineTo(-12, -11); ctx.lineTo(-24, -10); ctx.lineTo(-24, 10); ctx.lineTo(-12, 11); ctx.lineTo(8, 8.6); ctx.bezierCurveTo(15, 8, 22, 5, 26, 0); ctx.closePath();
    ctx.fillStyle = grad; ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 2; ctx.stroke();
    // Nose stripe.
    ctx.fillStyle = P.accent; poly(ctx, [[25, 0], [14, -2.4], [-23, -2.6], [-23, 2.6], [14, 2.4]], P.accent);
    // Cockpit.
    ctx.fillStyle = P.glass; ctx.beginPath(); ctx.ellipse(2, 0, 9.5, 5.8, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 1.6; ctx.stroke();
    // Helmet.
    ctx.fillStyle = P.roof; circ(ctx, 0.6, 0, 4.2); ctx.fill(); ctx.strokeStyle = P.accent; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(0.6, 0, 4.2, -0.9, 0.9); ctx.stroke();
    ctx.fillStyle = P.glass; rr(ctx, 3.4, -3.2, 2, 6.4, 1); ctx.fill();
    // Side mirrors.
    ctx.fillStyle = P.accent; for (const sy of [-1, 1]) { ctx.beginPath(); ctx.ellipse(8.5, sy * 10.8, 2.6, 1.7, 0, 0, TAU); ctx.fill(); }
    drawSpoiler(ctx, P, 31, -26.5, P.body2);
    // Number shield on nose.
    ctx.fillStyle = 'rgba(255,255,255,0.92)'; circ(ctx, 14, 0, 3.9); ctx.fill();
    ctx.fillStyle = '#1D2238'; ctx.font = '800 5.2px "Baloo 2", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(car.number ?? ''), 14, 0.3);
    drawLights(ctx, P, 21.5, 7.2, -23.8, 7.4, opts);
  } else if (style === 'ghost') {
    ctx.beginPath();
    ctx.moveTo(26, 0); ctx.bezierCurveTo(21, -6.5, 12, -9.5, 3, -11); ctx.lineTo(-13, -13); ctx.lineTo(-23, -16.5); ctx.lineTo(-20, -7.5); ctx.lineTo(-27, -4.5); ctx.lineTo(-24, -1.2); ctx.lineTo(-27, 1.2); ctx.lineTo(-24, 4.5); ctx.lineTo(-20, 7.5); ctx.lineTo(-23, 16.5); ctx.lineTo(-13, 13); ctx.lineTo(3, 11); ctx.bezierCurveTo(12, 9.5, 21, 6.5, 26, 0); ctx.closePath();
    ctx.fillStyle = grad; ctx.fill(); ctx.strokeStyle = P.accent; ctx.lineWidth = 1.8; ctx.stroke();
    // Ghostly stripe.
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(22, -4.5); ctx.quadraticCurveTo(8, -7.5, -18, -9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(22, 4.5); ctx.quadraticCurveTo(8, 7.5, -18, 9); ctx.stroke();
    ctx.fillStyle = P.roof; rr(ctx, -10.5, -8.6, 17.5, 17.2, 6); ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 1.8; ctx.stroke();
    drawGlass(ctx, P, 5.6, -8.2, 7.6, 16.4, 3.6);
    ctx.fillStyle = P.accent; for (const sy of [-1, 1]) { ctx.beginPath(); ctx.ellipse(7.4, sy * 15.4, 2.4, 1.8, 0, 0, TAU); ctx.fill(); }
    drawRoundel(ctx, { ...P, number: car.number }, -2.2, 0, 5.8, true);
    drawLights(ctx, P, 21.8, 6.8, -22.5, 8.2, opts);
  } else if (style === 'futuristic') {
    // Side intakes.
    ctx.fillStyle = P.body2; rr(ctx, -14, -15.4, 22, 5.4, 2.6); ctx.fill(); rr(ctx, -14, 10, 22, 5.4, 2.6); ctx.fill();
    ctx.beginPath(); ctx.moveTo(26.5, 0); ctx.lineTo(20, -8.2); ctx.lineTo(5, -14); ctx.lineTo(-22, -14); ctx.quadraticCurveTo(-26, -14, -26, -10); ctx.lineTo(-26, 10); ctx.quadraticCurveTo(-26, 14, -22, 14); ctx.lineTo(5, 14); ctx.lineTo(20, 8.2); ctx.closePath();
    ctx.fillStyle = grad; ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 2; ctx.stroke();
    // Canopy.
    ctx.fillStyle = P.glass; ctx.beginPath(); ctx.ellipse(3, 0, 13.5, 8.2, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(-1, -2.6, 7, 2.2, -0.2, 0, TAU); ctx.fill();
    ctx.fillStyle = P.roof; rr(ctx, -9, -4.2, 7, 8.4, 3); ctx.fill();
    // Glowing light bar.
    ctx.save(); ctx.shadowColor = P.glow; ctx.shadowBlur = 8; ctx.strokeStyle = P.accent; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(23, -5.2); ctx.quadraticCurveTo(19.5, 0, 23, 5.2); ctx.stroke(); ctx.restore();
    // Rear thrusters.
    for (const sy of [-1, 1]) {
      ctx.fillStyle = '#1C2033'; circ(ctx, -25.6, sy * 7.2, 3.6); ctx.fill();
      ctx.fillStyle = P.accent; circ(ctx, -26.2, sy * 7.2, 2); ctx.fill();
    }
    drawLeaf(ctx, -11, -9.5, 8.5, 2.5, P.accent, 'rgba(0,0,0,0.2)');
    drawLeaf(ctx, -11, 9.5, 8.5, -2.5, P.accent, 'rgba(0,0,0,0.2)');
    drawRoundel(ctx, { ...P, number: car.number }, -3.4, 0, 4.8, true);
    drawLights(ctx, P, 21.2, 7.2, -23.5, 8.4, opts);
  } else if (style === 'dragon') {
    // Side spikes.
    ctx.fillStyle = P.body2;
    for (const sy of [-1, 1]) {
      for (let k = 0; k < 5; k++) {
        const bx = -12 + k * 5.6;
        poly(ctx, [[bx - 2.6, sy * 11.4], [bx, sy * 16.8], [bx + 2.6, sy * 11.4]], k % 2 ? P.accent : P.body2, 'rgba(15,12,25,0.45)', 1.1);
      }
    }
    // Body.
    ctx.beginPath(); ctx.moveTo(26, 0); ctx.bezierCurveTo(22, -7, 13, -10.5, 3, -11.6); ctx.lineTo(-20, -10); ctx.lineTo(-25, -14); ctx.lineTo(-20, -7); ctx.lineTo(-26.5, -6); ctx.lineTo(-22, -3); ctx.lineTo(-28, 0); ctx.lineTo(-22, 3); ctx.lineTo(-26.5, 6); ctx.lineTo(-20, 7); ctx.lineTo(-25, 14); ctx.lineTo(-20, 10); ctx.lineTo(3, 11.6); ctx.bezierCurveTo(13, 10.5, 22, 7, 26, 0); ctx.closePath();
    ctx.fillStyle = grad; ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 2; ctx.stroke();
    // Scale stripes along the hood.
    ctx.strokeStyle = P.accent; ctx.lineWidth = 1.7; ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(21 - k * 5, -(4 - k * 0.8)); ctx.quadraticCurveTo(13 - k * 5, 0, 21 - k * 5, 4 - k * 0.8); ctx.stroke(); }
    ctx.fillStyle = P.roof; rr(ctx, -8, -8.6, 16, 17.2, 5.5); ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 1.8; ctx.stroke();
    drawGlass(ctx, P, 6.4, -8.2, 7.2, 16.4, 3.6);
    // Horn-like mirrors.
    ctx.fillStyle = P.accent; for (const sy of [-1, 1]) { poly(ctx, [[7, sy * 14.4], [12, sy * 19], [10.5, sy * 13]], P.accent, 'rgba(0,0,0,0.35)', 1); }
    drawSpoiler(ctx, P, 32, -26, P.body2);
    drawRoundel(ctx, { ...P, number: car.number }, -1.6, 0, 5.6);
    drawLights(ctx, P, 21.6, 7.4, -22, 8.2, opts);
  } else if (style === 'hyper') {
    // Rear wing & centre fin.
    ctx.fillStyle = P.body2; poly(ctx, [[-29, -17], [-22, -12.5], [-22, 12.5], [-29, 17], [-26.5, 0]], P.body2, 'rgba(0,0,0,0.4)', 1.5);
    ctx.fillStyle = P.accent; rr(ctx, -29.4, -17.4, 3.2, 34.8, 1.6); ctx.fill();
    // Body.
    poly(ctx, [[27.5, 0], [21, -6], [10, -11.2], [-5, -13.6], [-24, -13.6], [-26, -7], [-23.5, 0], [-26, 7], [-24, 13.6], [-5, 13.6], [10, 11.2], [21, 6]], P.body, outline, 2);
    ctx.save(); poly(ctx, [[27.5, 0], [21, -6], [10, -11.2], [-5, -13.6], [-24, -13.6], [-26, -7], [-23.5, 0], [-26, 7], [-24, 13.6], [-5, 13.6], [10, 11.2], [21, 6]], grad); ctx.fill(); ctx.restore();
    // Neon side blades.
    ctx.strokeStyle = P.accent; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(22, -5.6); ctx.lineTo(10, -10); ctx.lineTo(-23, -12.2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(22, 5.6); ctx.lineTo(10, 10); ctx.lineTo(-23, 12.2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(22, 0); ctx.globalAlpha = 0.5; ctx.stroke(); ctx.globalAlpha = 1;
    // Canopy.
    poly(ctx, [[15, 0], [5, -7], [-8, -7], [-13, 0], [-8, 7], [5, 7]], P.glass, 'rgba(0,0,0,0.4)', 1.5);
    ctx.fillStyle = 'rgba(255,255,255,0.24)'; poly(ctx, [[9, -5], [4, -5.8], [-5, -5.8], [-8, -3.2], [2, -2.8]], 'rgba(255,255,255,0.24)');
    ctx.strokeStyle = P.accent; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-4, -6); ctx.lineTo(-4, 6); ctx.stroke();
    // Center fin.
    ctx.fillStyle = P.accent; poly(ctx, [[-25, -1.3], [-12, -1], [-12, 1], [-25, 1.3]], P.accent);
    // Exhausts.
    ctx.save(); ctx.shadowColor = P.glow; ctx.shadowBlur = 8;
    for (const sy of [-1, 1]) { ctx.fillStyle = P.glow; circ(ctx, -25.6, sy * 4.4, 2); ctx.fill(); }
    ctx.restore();
    drawLights(ctx, P, 22.5, 6.4, -23.6, 8.8, opts);
  } else if (style === 'mech') {
    // Armoured six-wheeled monster truck.
    ctx.fillStyle = P.body2; rr(ctx, -16, -17, 7, 34, 3); ctx.fill(); ctx.fillStyle = P.body2; rr(ctx, 6, -17, 7, 34, 3); ctx.fill();
    poly(ctx, [[27, 0], [23, -10], [12, -14.5], [-20, -14.5], [-26, -10], [-27, 0], [-26, 10], [-20, 14.5], [12, 14.5], [23, 10]], P.body, outline, 2);
    ctx.save(); poly(ctx, [[27, 0], [23, -10], [12, -14.5], [-20, -14.5], [-26, -10], [-27, 0], [-26, 10], [-20, 14.5], [12, 14.5], [23, 10]], grad); ctx.fill(); ctx.restore();
    // Armour plates.
    ctx.fillStyle = P.body2; rr(ctx, 6, -11.5, 11, 23, 3); ctx.fill(); rr(ctx, -20, -10.5, 9, 21, 3); ctx.fill();
    ctx.fillStyle = P.accent; rr(ctx, -18.5, -2, 6, 4, 1); ctx.fill();
    // Cabin.
    ctx.fillStyle = P.roof; rr(ctx, -8.5, -9.6, 14.5, 19.2, 4.5); ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 1.7; ctx.stroke();
    drawGlass(ctx, P, 5.4, -8.8, 7.4, 17.6, 3);
    drawGlass(ctx, P, -16.4, -8, 5.4, 16, 2.6);
    // Roof gun turret / sensor.
    ctx.fillStyle = '#222A3E'; circ(ctx, -1, 0, 4); ctx.fill(); ctx.fillStyle = P.accent; circ(ctx, -1, 0, 1.8); ctx.fill();
    drawMechKit(ctx, P, car);
    drawRoundel(ctx, { ...P, number: car.number }, -13, 0, 4.8, true);
    drawLights(ctx, P, 22.6, 8.4, -24.2, 9.6, opts);
  } else if (style === 'quantum') {
    // Hover pod with a glowing plasma core.
    poly(ctx, [[27, 0], [19, -9], [4, -14], [-18, -13.5], [-25, -8], [-25, 8], [-18, 13.5], [4, 14], [19, 9]], P.body, outline, 2);
    ctx.save(); poly(ctx, [[27, 0], [19, -9], [4, -14], [-18, -13.5], [-25, -8], [-25, 8], [-18, 13.5], [4, 14], [19, 9]], grad); ctx.fill(); ctx.restore();
    // Energy canopy.
    ctx.fillStyle = P.glass; ctx.beginPath(); ctx.ellipse(2, 0, 12, 8.4, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = P.accent; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = 'rgba(125,249,255,0.35)'; ctx.beginPath(); ctx.ellipse(-1, -2.2, 6.5, 2.4, -0.2, 0, TAU); ctx.fill();
    // Rear plasma core + side glow strips.
    ctx.save(); ctx.shadowColor = P.glow; ctx.shadowBlur = 14;
    ctx.fillStyle = P.accent; circ(ctx, -24, 0, 4.2); ctx.fill();
    ctx.strokeStyle = P.roof; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(18, -7.4); ctx.lineTo(2, -12.2); ctx.lineTo(-17, -12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(18, 7.4); ctx.lineTo(2, 12.2); ctx.lineTo(-17, 12); ctx.stroke();
    ctx.restore();
    drawQuantumRings(ctx, P, opts.time || 0);
    drawRoundel(ctx, { ...P, number: car.number }, -5, 0, 4.6, true);
    drawLights(ctx, P, 22.8, 6.8, -23.4, 8.8, opts);
  } else if (style === 'sovereign') {
    // Long gold grand tourer.
    ctx.fillStyle = P.body2; rr(ctx, -10, -15.5, 22, 5.2, 2.5); ctx.fill(); rr(ctx, -10, 10.3, 22, 5.2, 2.5); ctx.fill();
    poly(ctx, [[28, 0], [23, -6.2], [12, -10.4], [-10, -12.4], [-24, -11], [-25, -6], [-23, 0], [-25, 6], [-24, 11], [-10, 12.4], [12, 10.4], [23, 6.2]], P.body, outline, 2);
    ctx.save(); poly(ctx, [[28, 0], [23, -6.2], [12, -10.4], [-10, -12.4], [-24, -11], [-25, -6], [-23, 0], [-25, 6], [-24, 11], [-10, 12.4], [12, 10.4], [23, 6.2]], grad); ctx.fill(); ctx.restore();
    // Glass canopy + cream roof.
    ctx.fillStyle = P.glass; ctx.beginPath(); ctx.ellipse(1, 0, 13, 7.2, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = P.roof; rr(ctx, -10, -5, 8, 10, 3); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(4, -2.2, 7, 2, -0.15, 0, TAU); ctx.fill();
    drawSpoiler(ctx, P, 30, -25.5, P.body2, '#5A3C0C');
    drawSovereignTrim(ctx, P);
    drawRoundel(ctx, { ...P, number: car.number }, -14, 0, 4.6, true);
    drawLights(ctx, P, 23.4, 6.8, -23.8, 8.6, opts);
  }

  // Custom extras.
  if (car.leaf) {
    drawLeaf(ctx, -11, -10.5, 11, -2.3, '#39A84B');
    drawLeaf(ctx, -11, 10.5, 11, 2.3, '#57C962');
    drawLeaf(ctx, -16, 0, 9, Math.PI - 0.5, '#86DD6C');
  }

  // Cosmetic roof hat.
  drawHat(ctx, car.hat, opts);

  ctx.restore();
}

/** Hand-drawn compact car symbol for tight UI spots. */
export function carBadgeSwatch(ctx, x, y, r, car) {
  drawKart(ctx, car, x, y + r * 0.1, -Math.PI / 2, { scale: r / 30, shadow: false, glow: false });
}

/** Draw a large car showroom preview on a canvas. */
export function renderCarPreview(canvas, car, opts = {}) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = canvas.clientWidth || 360, h = canvas.clientHeight || 240;
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const scale = Math.min(w / 120, h / 82) * 0.88;
  const cx = w * 0.5, cy = h * 0.53;
  // Turntable ring.
  ctx.save();
  ctx.translate(cx, cy + h * 0.11);
  ctx.fillStyle = 'rgba(10,20,40,0.16)'; ctx.beginPath(); ctx.ellipse(0, 0, w * 0.34, h * 0.12, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, w * 0.34, h * 0.12, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.setLineDash([6, 9]); ctx.beginPath(); ctx.ellipse(0, 0, w * 0.4, h * 0.15, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
  drawKart(ctx, car, cx, cy, opts.angle ?? -0.48, { scale: scale * 1.02, shadow: true, glow: true });
}
