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

// Metallic body paint: bright top rim, saturated mid panel, deep lower reflection.
function bodyFill(ctx, P) {
  return lin(ctx, 0, -16, 0, 16, [
    [0, lighten(P.body, 0.52)],
    [0.14, lighten(P.body, 0.16)],
    [0.42, P.body],
    [0.7, P.body2],
    [0.88, darken(P.body2, 0.18)],
    [1, lighten(P.body, 0.24)]
  ]);
}

// A polished clear-coat sheen laid over each body shell.
function metalSheen(ctx, P) {
  ctx.save();
  const g = ctx.createLinearGradient(-19, -13, 15, 13);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.34, 'rgba(255,255,255,0.05)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.46)');
  g.addColorStop(0.62, 'rgba(255,255,255,0.16)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(-0.5, -0.5, 20.5, 8.2, -0.26, 0, TAU); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.lineCap = 'round';
  // Bright top rim + dark lower rim sell the metal curvature.
  ctx.strokeStyle = 'rgba(255,255,255,0.46)'; ctx.lineWidth = 1.35;
  ctx.beginPath(); ctx.moveTo(-16.5, -10.4); ctx.quadraticCurveTo(-1, -12.2, 16, -8.3); ctx.stroke();
  ctx.strokeStyle = 'rgba(8,10,24,0.34)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-16.5, 10.7); ctx.quadraticCurveTo(-1, 12.3, 16, 8.8); ctx.stroke();
  // Chrome glints.
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(8.5, -7.2); ctx.lineTo(13.5, -8.6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10.4, -4.6); ctx.lineTo(12.8, -5.2); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.arc(-11, -8.5, 1.3, 0, TAU); ctx.fill();
  ctx.restore();
}

function drawWheels(ctx, opts, wide = false) {
  const steer = (opts.steer || 0) * 0.42;
  for (const [wx, wy, front] of WHEELS) {
    ctx.save();
    ctx.translate(wx, wy * (wide ? 1.02 : 1));
    if (front) ctx.rotate(steer);
    ctx.fillStyle = '#1B1D2D'; rr(ctx, -6, -3.3, 12, 6.6, 2.8); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; rr(ctx, -4.4, -2.4, 8.8, 1.7, 0.8); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; rr(ctx, -1, -3.3, 2.6, 6.6, 1); ctx.fill();
    ctx.restore();
  }
}

function drawLights(ctx, P, hx, hy, tx = -23.8, ty = 8.2) {
  ctx.save();
  ctx.shadowColor = '#FFF3B0'; ctx.shadowBlur = 9;
  ctx.fillStyle = '#FFF7D1';
  for (const sy of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(hx, sy * hy, 2.7, 2.1, sy * 0.25, 0, TAU); ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = '#FF3B4E';
  for (const sy of [-1, 1]) { rr(ctx, tx - 1.2, sy * ty - 2.1, 2.6, 4.2, 1.1); ctx.fill(); }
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
  if (P.glow && opts.glow !== false) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = rad(ctx, 0, 2 * sc, 4 * sc, 60 * sc, [
      [0, rgba(P.glow, 0.72)], [0.34, rgba(P.glow, 0.38)], [0.72, rgba(P.glow, 0.12)], [1, 'rgba(0,0,0,0)']
    ]);
    ctx.globalAlpha = 0.92 * alpha;
    ctx.beginPath(); ctx.ellipse(0, 3 * sc, 51 * sc, 37 * sc, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.88 * alpha;
    ctx.strokeStyle = rgba(P.glow, 0.95); ctx.lineWidth = 3.2 * sc;
    ctx.shadowColor = P.glow; ctx.shadowBlur = 16 * sc;
    ctx.beginPath(); ctx.ellipse(0, 2 * sc, 27 * sc, 17 * sc, 0, 0, TAU); ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = lin(ctx, 0, -24 * sc, 0, 24 * sc, [
      [0, 'rgba(255,255,255,0)'], [0.48, rgba(P.body, 0.23)], [0.72, rgba(P.glow, 0.12)], [1, 'rgba(0,0,0,0)']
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
  if (style === 'racer' || style === 'hyper') {
    for (const [wx, wy] of [[15, -14.2], [15, 14.2], [-15.5, -14.2], [-15.5, 14.2]]) {
      ctx.save(); ctx.translate(wx, wy); if (wx > 0) ctx.rotate((opts.steer || 0) * 0.42);
      ctx.fillStyle = '#181A2B'; rr(ctx, -6.4, -3.8, 12.8, 7.6, 3); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.16)'; rr(ctx, -4.6, -2.7, 9.2, 1.9, 0.9); ctx.fill();
      ctx.restore();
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
    drawLights(ctx, P, 21.5, 8);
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
    drawLights(ctx, P, 20.5, 8);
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
    drawLights(ctx, P, 22.2, 9.2);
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
    drawLights(ctx, P, 21.5, 7.2, -23.8, 7.4);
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
    drawLights(ctx, P, 21.8, 6.8, -22.5, 8.2);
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
    drawLights(ctx, P, 21.2, 7.2, -23.5, 8.4);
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
    drawLights(ctx, P, 21.6, 7.4, -22, 8.2);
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
    drawLights(ctx, P, 22.5, 6.4, -23.6, 8.8);
  }

  // Custom extras.
  if (car.leaf) {
    drawLeaf(ctx, -11, -10.5, 11, -2.3, '#39A84B');
    drawLeaf(ctx, -11, 10.5, 11, 2.3, '#57C962');
    drawLeaf(ctx, -16, 0, 9, Math.PI - 0.5, '#86DD6C');
  }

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
