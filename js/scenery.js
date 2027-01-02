// Backdrops and assembled prop sets for all 18 racing environments.
import { TAU, W, H, rr, circ, poly, lin, rad, softGlow, shadow, pick, rnd, resultsText, starPath, mulberry32, hashString, Placer } from './artkit.js';
import { PROPS_A } from './props-a.js';
import { PROPS_B } from './props-b.js';
import { PROPS_C } from './props-c.js';

export { TAU, rr, mulberry32, hashString, Placer };


// ===========================================================================
// BACKGROUNDS
// ===========================================================================
export const BG = {
  Playground(ctx, rng) {
    ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, '#B9E8B2'], [1, '#8DD3A6']]); ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 34; i++) {
      const x = rng() * W, y = rng() * H, rx = rnd(rng, 120, 300), ry = rnd(rng, 60, 150);
      ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.10)' : 'rgba(40,120,70,0.08)';
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rng() * TAU, 0, TAU); ctx.fill();
    }
    // Little grass tufts.
    ctx.lineCap = 'round';
    for (let i = 0; i < 260; i++) {
      const x = rng() * W, y = rng() * H;
      ctx.strokeStyle = rng() > 0.5 ? 'rgba(38,118,70,0.26)' : 'rgba(30,95,58,0.20)';
      ctx.lineWidth = 2.6;
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath(); ctx.moveTo(x + k * 5, y + 4);
        ctx.quadraticCurveTo(x + k * 9, y - 6, x + k * 12, y - 12); ctx.stroke();
      }
    }
    for (let i = 0; i < 40; i++) {
      const x = rng() * W, y = rng() * H;
      ctx.fillStyle = pick(rng, ['#FFFFFF', '#FFF1A8', '#FFD0DF']);
      circ(ctx, x, y, rnd(rng, 2, 4.2)); ctx.fill();
    }
  },

  Jungle(ctx, rng) {
    ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, '#1C5B3E'], [0.55, '#2C8050'], [1, '#1A5139']]); ctx.fillRect(0, 0, W, H);
    // Winding jungle river under the circuit.
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const river = () => { ctx.beginPath(); ctx.moveTo(-80, 1220); ctx.bezierCurveTo(420, 980, 760, 1330, 1240, 1100); ctx.bezierCurveTo(1640, 900, 1900, 1120, 2500, 700); };
    river(); ctx.strokeStyle = 'rgba(10,40,32,0.65)'; ctx.lineWidth = 170; ctx.stroke();
    river(); ctx.strokeStyle = '#237F7E'; ctx.lineWidth = 140; ctx.stroke();
    river(); ctx.strokeStyle = '#3CB1A6'; ctx.lineWidth = 104; ctx.stroke();
    river(); ctx.setLineDash([46, 70]); ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 6; ctx.stroke();
    ctx.restore();
    // Giant leaf silhouettes.
    for (let i = 0; i < 56; i++) {
      const x = rng() * W, y = rng() * H, len = rnd(rng, 70, 170), rot = rng() * TAU;
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(120,210,110,0.10)' : 'rgba(6,38,24,0.22)';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.45, -len * 0.34, len, 0); ctx.quadraticCurveTo(len * 0.45, len * 0.34, 0, 0); ctx.fill();
      ctx.restore();
    }
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = pick(rng, ['rgba(255,214,102,0.35)', 'rgba(255,150,190,0.30)']);
      circ(ctx, rng() * W, rng() * H, rnd(rng, 2.5, 5)); ctx.fill();
    }
  },

  Riverside(ctx, rng) {
    ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, '#2F91D9'], [0.5, '#2476C2'], [1, '#1B5EA8']]); ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.06)' : 'rgba(4,40,100,0.12)';
      ctx.beginPath(); ctx.ellipse(rng() * W, rng() * H, rnd(rng, 160, 360), rnd(rng, 50, 130), rng() * 0.5 - 0.25, 0, TAU); ctx.fill();
    }
    // Water ripples.
    ctx.lineCap = 'round';
    for (let i = 0; i < 130; i++) {
      const x = rng() * W, y = rng() * H, r = rnd(rng, 16, 46);
      ctx.strokeStyle = `rgba(220,244,255,${rnd(rng, 0.12, 0.3)})`; ctx.lineWidth = rnd(rng, 3, 5.5);
      ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 0.12, Math.PI * 0.82); ctx.stroke();
      if (rng() > 0.55) { ctx.beginPath(); ctx.arc(x + r * 0.25, y + 13, r * 0.65, Math.PI * 0.18, Math.PI * 0.75); ctx.stroke(); }
    }
    for (let i = 0; i < 60; i++) {
      const x = rng() * W, y = rng() * H;
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.save(); ctx.translate(x, y); ctx.rotate(-0.3); rr(ctx, -14, -2, 28, 4, 2); ctx.fill(); ctx.restore();
    }
  },

  NorthPole(ctx, rng) {
    ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, '#D6EEFF'], [0.55, '#E9F6FF'], [1, '#F8FCFF']]); ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 34; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.62)' : 'rgba(142,194,232,0.22)';
      ctx.beginPath(); ctx.ellipse(rng() * W, rng() * H, rnd(rng, 90, 250), rnd(rng, 30, 85), rnd(rng, -0.5, 0.5), 0, TAU); ctx.fill();
    }
    for (let i = 0; i < 22; i++) {
      const x = rng() * W, y = rng() * H;
      ctx.fillStyle = 'rgba(126,203,240,0.18)'; ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(x, y, rnd(rng, 40, 110), rnd(rng, 16, 36), rng() * TAU, 0, TAU); ctx.fill(); ctx.stroke();
    }
    // Tiny sparkles & snowflakes.
    for (let i = 0; i < 100; i++) {
      const x = rng() * W, y = rng() * H, r = rnd(rng, 3, 7);
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        const a = k * Math.PI / 3;
        ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.stroke();
      }
    }
    ctx.lineCap = 'round';
    for (let i = 0; i < 16; i++) {
      const x = rng() * W, y = rng() * H;
      ctx.strokeStyle = 'rgba(160,208,240,0.35)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 70, y - 22, x + 160, y - 4); ctx.stroke();
    }
  },

  Waterpark(ctx, rng) {
    ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, '#4AC5E2'], [1, '#1B93BC']]); ctx.fillRect(0, 0, W, H);
    // Pool-tile grid.
    ctx.strokeStyle = 'rgba(255,255,255,0.13)'; ctx.lineWidth = 3;
    for (let x = 0; x <= W; x += 76) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += 76) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    // Poolside decks in the corners.
    const decks = [[0, 0, 480, 270, -0.05], [W, 0, 450, 250, 0.05], [0, H, 470, 270, 0.04], [W, H, 450, 250, -0.04]];
    ctx.save();
    for (const [x, y, w, h, rot] of decks) {
      const cx = x === 0 ? 0 : W, cy = y === 0 ? 0 : H;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
      const left = x === 0 ? 0 : -w, top = y === 0 ? 0 : -h;
      ctx.fillStyle = '#FFE7B8'; rr(ctx, left, top, w, h, 46); ctx.fill();
      ctx.strokeStyle = '#F7CE83'; ctx.lineWidth = 16; ctx.stroke();
      ctx.strokeStyle = 'rgba(190,130,60,0.25)'; ctx.lineWidth = 3;
      for (let k = 34; k < w; k += 44) { ctx.beginPath(); ctx.moveTo(left + k, top + 22); ctx.lineTo(left + k, top + h - 18); ctx.stroke(); }
      ctx.restore();
    }
    ctx.restore();
    // Ripples.
    for (let i = 0; i < 70; i++) {
      const x = rng() * W, y = rng() * H, r = rnd(rng, 14, 38);
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    }
  },

  'Haunted House'(ctx, rng, tr) {
    ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, '#2B1B47'], [0.55, '#1D1438'], [1, '#130D28']]); ctx.fillRect(0, 0, W, H);
    // Creepy diagonal floor tiling.
    ctx.save();
    ctx.strokeStyle = 'rgba(165,133,235,0.07)'; ctx.lineWidth = 3;
    for (let i = -H; i < W + H; i += 150) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + H, H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i - H, H); ctx.stroke();
    }
    ctx.restore();
    // Fog banks.
    for (let i = 0; i < 16; i++) {
      const x = rng() * W, y = rng() * H, r = rnd(rng, 140, 320);
      ctx.fillStyle = rad(ctx, x, y, 0, r, [[0, 'rgba(120,95,190,0.16)'], [1, 'rgba(120,95,190,0)']]);
      circ(ctx, x, y, r); ctx.fill();
    }
    // Glowing floor cracks.
    for (let i = 0; i < 26; i++) {
      let x = rng() * W, y = rng() * H;
      ctx.strokeStyle = i % 2 ? 'rgba(130,242,154,0.22)' : 'rgba(190,150,255,0.18)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(x, y);
      for (let k = 0; k < 4; k++) { x += rnd(rng, -34, 34); y += rnd(rng, -30, 30); ctx.lineTo(x, y); }
      ctx.stroke();
    }
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = 'rgba(170,240,190,0.22)';
      circ(ctx, rng() * W, rng() * H, rnd(rng, 1.5, 3.2)); ctx.fill();
    }
  },

  Candyland(ctx, rng) {
    ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, '#FFB7DA'], [0.55, '#FFD1E8'], [1, '#FFE3F1']]); ctx.fillRect(0, 0, W, H);
    // Diagonal candy stripes.
    ctx.save();
    ctx.translate(W / 2, H / 2); ctx.rotate(-0.42);
    for (let x = -2400; x < 2400; x += 190) {
      ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(x, -1700, 82, 3400);
      ctx.fillStyle = 'rgba(255,110,170,0.08)'; ctx.fillRect(x + 110, -1700, 34, 3400);
    }
    ctx.restore();
    // Chocolate river.
    ctx.save(); ctx.lineCap = 'round';
    const choc = () => { ctx.beginPath(); ctx.moveTo(-60, 420); ctx.bezierCurveTo(560, 150, 980, 760, 1520, 520); ctx.bezierCurveTo(1900, 350, 2160, 520, 2480, 280); };
    choc(); ctx.strokeStyle = 'rgba(110,60,40,0.30)'; ctx.lineWidth = 128; ctx.stroke();
    choc(); ctx.strokeStyle = '#9C5B36'; ctx.lineWidth = 104; ctx.stroke();
    choc(); ctx.strokeStyle = '#B87346'; ctx.lineWidth = 82; ctx.stroke();
    choc(); ctx.setLineDash([30, 44]); ctx.strokeStyle = 'rgba(255,225,190,0.35)'; ctx.lineWidth = 8; ctx.stroke();
    ctx.restore();
    // Polka dots & sprinkles.
    for (let i = 0; i < 80; i++) {
      const x = rng() * W, y = rng() * H, r = rnd(rng, 6, 24);
      ctx.fillStyle = pick(rng, ['rgba(255,255,255,0.36)', 'rgba(255,236,150,0.45)', 'rgba(255,140,190,0.30)']);
      circ(ctx, x, y, r); ctx.fill();
    }
    for (let i = 0; i < 130; i++) {
      ctx.save(); ctx.translate(rng() * W, rng() * H); ctx.rotate(rng() * TAU);
      ctx.fillStyle = pick(rng, ['#FF5FA2', '#FFD23F', '#5ED6FF', '#7CE38B', '#B98CFF', '#FFFFFF']);
      rr(ctx, -7, -2.5, 14, 5, 2.5); ctx.fill(); ctx.restore();
    }
  },

  Desert(ctx, rng) {
    ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, '#F6C770'], [0.5, '#EDB25B'], [1, '#E19C4A']]); ctx.fillRect(0, 0, W, H);
    // Dune bands.
    for (let i = 0; i < 22; i++) {
      const y = rnd(rng, 60, H - 60), x = rnd(rng, -200, W - 400);
      const w = rnd(rng, 420, 900), lift = rnd(rng, -90, -30);
      ctx.strokeStyle = i % 2 ? 'rgba(255,237,190,0.20)' : 'rgba(180,110,50,0.16)'; ctx.lineWidth = rnd(rng, 30, 62); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w / 2, y + lift, x + w, y + rnd(rng, -20, 30)); ctx.stroke();
    }
    // Sand ripples.
    for (let i = 0; i < 170; i++) {
      const x = rng() * W, y = rng() * H, r = rnd(rng, 10, 30);
      ctx.strokeStyle = 'rgba(150,90,40,0.18)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
    }
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = 'rgba(255,240,200,0.4)';
      circ(ctx, rng() * W, rng() * H, rnd(rng, 1.8, 3.5)); ctx.fill();
    }
  },

  'Space Station'(ctx, rng) {
    ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, '#050A2A'], [0.55, '#0B1240'], [1, '#141C55']]); ctx.fillRect(0, 0, W, H);
    // Nebula clouds.
    for (let i = 0; i < 9; i++) {
      const x = rng() * W, y = rng() * H, r = rnd(rng, 220, 480);
      const c = pick(rng, ['rgba(58,120,255,0.22)', 'rgba(180,60,255,0.18)', 'rgba(40,220,255,0.15)', 'rgba(255,70,170,0.13)']);
      ctx.fillStyle = rad(ctx, x, y, 0, r, [[0, c], [1, 'rgba(0,0,0,0)']]); circ(ctx, x, y, r); ctx.fill();
    }
    // Star field.
    for (let i = 0; i < 320; i++) {
      const x = rng() * W, y = rng() * H, r = Math.pow(rng(), 3) * 3.2 + 0.8;
      ctx.fillStyle = pick(rng, ['rgba(255,255,255,0.9)', 'rgba(160,220,255,0.85)', 'rgba(255,225,170,0.85)']);
      circ(ctx, x, y, r); ctx.fill();
      if (r > 2.7) { softGlow(ctx, x, y, 16, 'rgba(140,200,255,0.8)', 0.35); }
    }
    // Giant ringed planet.
    const px = 2040, py = 260, pr = 168;
    ctx.save();
    ctx.translate(px, py); ctx.rotate(-0.3);
    ctx.strokeStyle = 'rgba(120,200,255,0.35)'; ctx.lineWidth = 22;
    ctx.beginPath(); ctx.ellipse(0, 0, pr * 1.65, pr * 0.44, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,140,220,0.30)'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.ellipse(0, 0, pr * 1.9, pr * 0.54, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = rad(ctx, -pr * 0.35, -pr * 0.35, pr * 0.1, pr * 1.2, [[0, '#8CD9FF'], [0.45, '#3A79E8'], [0.8, '#1D3D9E'], [1, '#101C63']]);
    circ(ctx, 0, 0, pr); ctx.fill();
    ctx.save(); circ(ctx, 0, 0, pr); ctx.clip();
    for (let k = -3; k <= 3; k++) {
      ctx.fillStyle = k % 2 ? 'rgba(255,255,255,0.16)' : 'rgba(15,30,110,0.28)';
      ctx.beginPath(); ctx.ellipse(k * 18, k * 34, pr * 1.1, 18, 0.08, 0, TAU); ctx.fill();
    }
    ctx.restore();
    ctx.restore();
    // Small moon.
    ctx.fillStyle = rad(ctx, 250, 1330, 10, 90, [[0, '#F1F4FF'], [1, '#7D8AB8']]); circ(ctx, 260, 1340, 62); ctx.fill();
    ctx.fillStyle = 'rgba(80,95,140,0.35)'; circ(ctx, 240, 1320, 14); ctx.fill(); circ(ctx, 285, 1360, 10); ctx.fill();
    // Faint orbital rings.
    ctx.strokeStyle = 'rgba(110,220,255,0.10)'; ctx.lineWidth = 4; ctx.setLineDash([24, 26]);
    ctx.beginPath(); ctx.ellipse(1200, 800, 1180, 700, -0.12, 0, TAU); ctx.stroke();
    ctx.setLineDash([]);
  },

  Arcade(ctx, rng) {
    ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, '#170A36'], [0.5, '#230C4C'], [1, '#12082D']]); ctx.fillRect(0, 0, W, H);
    // Glowing neon grid.
    ctx.save();
    for (let x = 0; x <= W; x += 100) {
      ctx.strokeStyle = x % 300 === 0 ? 'rgba(0,245,255,0.26)' : 'rgba(255,43,214,0.13)';
      ctx.lineWidth = x % 300 === 0 ? 5 : 3;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y <= H; y += 100) {
      ctx.strokeStyle = y % 300 === 0 ? 'rgba(255,43,214,0.25)' : 'rgba(0,245,255,0.12)';
      ctx.lineWidth = y % 300 === 0 ? 5 : 3;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    ctx.restore();
    // Glowing intersections.
    for (let x = 0; x <= W; x += 300) for (let y = 0; y <= H; y += 300) softGlow(ctx, x, y, 70, x % 600 === 0 ? '#00F5FF' : '#FF2BD6', 0.3);
    // Pixel stars and plus signs.
    for (let i = 0; i < 70; i++) {
      const x = Math.round(rng() * W / 10) * 10, y = Math.round(rng() * H / 10) * 10, s = pick(rng, [8, 12, 16, 20]);
      ctx.fillStyle = pick(rng, ['rgba(0,245,255,0.35)', 'rgba(255,43,214,0.35)', 'rgba(255,230,109,0.35)', 'rgba(255,255,255,0.25)']);
      if (rng() > 0.5) { ctx.fillRect(x - s, y - s / 4, s * 2, s / 2); ctx.fillRect(x - s / 4, y - s, s / 2, s * 2); }
      else ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }
  },

  Museum(ctx, rng) {
    ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, '#F6EDDD'], [0.5, '#EFE2CC'], [1, '#E4D3B7']]); ctx.fillRect(0, 0, W, H);
    // Marble checker.
    const t = 160;
    for (let i = 0; i * t < W; i++) for (let j = 0; j * t < H; j++) {
      if ((i + j) % 2 === 0) { ctx.fillStyle = 'rgba(193,164,122,0.20)'; ctx.fillRect(i * t, j * t, t, t); }
    }
    ctx.strokeStyle = 'rgba(201,164,92,0.35)'; ctx.lineWidth = 4;
    for (let x = 0; x <= W; x += t) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += t) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    // Veins & sunbeams.
    for (let i = 0; i < 42; i++) {
      let x = rng() * W, y = rng() * H;
      ctx.strokeStyle = 'rgba(140,118,92,0.13)'; ctx.lineWidth = rnd(rng, 1.5, 3.5);
      ctx.beginPath(); ctx.moveTo(x, y);
      for (let k = 0; k < 5; k++) { x += rnd(rng, -38, 48); y += rnd(rng, -24, 24); ctx.lineTo(x, y); }
      ctx.stroke();
    }
    for (let i = 0; i < 5; i++) {
      const x = rnd(rng, 0, W);
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      poly(ctx, [[x, 0], [x + 130, 0], [x + 380, H], [x + 100, H]], 'rgba(255,255,255,0.11)');
    }
  },

  Underwater(ctx, rng) {
    ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, '#063950'], [0.5, '#0A5F70'], [1, '#0C7480']]); ctx.fillRect(0, 0, W, H);
    // Deep patches.
    for (let i = 0; i < 18; i++) {
      const x = rng() * W, y = rng() * H, r = rnd(rng, 140, 360);
      ctx.fillStyle = rad(ctx, x, y, 0, r, [[0, 'rgba(3,30,50,0.35)'], [1, 'rgba(3,30,50,0)']]); circ(ctx, x, y, r); ctx.fill();
    }
    // Caustic light webs.
    ctx.lineCap = 'round';
    for (let i = 0; i < 42; i++) {
      let x = rng() * W - 100, y = rng() * H;
      ctx.strokeStyle = `rgba(150,240,235,${rnd(rng, 0.06, 0.15)})`; ctx.lineWidth = rnd(rng, 4, 8);
      ctx.beginPath(); ctx.moveTo(x, y);
      for (let k = 0; k < 4; k++) ctx.quadraticCurveTo(x + k * 90 + 45, y + (k % 2 ? 34 : -34), x + (k + 1) * 90, y);
      ctx.stroke();
    }
    // Sandy patches.
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(231,207,156,0.14)' : 'rgba(120,220,200,0.08)';
      ctx.beginPath(); ctx.ellipse(rng() * W, rng() * H, rnd(rng, 80, 220), rnd(rng, 36, 80), rng() * TAU, 0, TAU); ctx.fill();
    }
    // Bubbles.
    for (let i = 0; i < 70; i++) {
      const x = rng() * W, y = rng() * H, r = rnd(rng, 3, 9);
      ctx.strokeStyle = 'rgba(210,250,255,0.35)'; ctx.lineWidth = 2.5; circ(ctx, x, y, r); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; circ(ctx, x - r * 0.3, y - r * 0.3, r * 0.25); ctx.fill();
    }
  },

  Bedroom(ctx, rng) {
    ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, '#CE9466'], [0.5, '#C08456'], [1, '#B1754A']]); ctx.fillRect(0, 0, W, H);
    const rowH = 122;
    for (let j = 0; j * rowH < H; j++) {
      const y = j * rowH;
      ctx.fillStyle = j % 2 ? 'rgba(255,235,200,0.06)' : 'rgba(70,35,15,0.07)'; ctx.fillRect(0, y, W, rowH);
      ctx.strokeStyle = 'rgba(70,38,18,0.30)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      const off = (j * 397) % 420;
      for (let x = off; x < W; x += 420) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + rowH); ctx.stroke(); }
      // Wood grain swirls.
      for (let k = 0; k < 6; k++) {
        const gx = rng() * W, gy = y + rnd(rng, 20, rowH - 20), gw = rnd(rng, 60, 160);
        ctx.strokeStyle = 'rgba(80,45,22,0.15)'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(gx, gy); ctx.bezierCurveTo(gx + gw * 0.3, gy - 12, gx + gw * 0.6, gy + 12, gx + gw, gy); ctx.stroke();
      }
    }
    // A warm patch of afternoon light.
    ctx.fillStyle = 'rgba(255,240,190,0.12)';
    poly(ctx, [[1500, 0], [1950, 0], [1500, 900], [1050, 900]], 'rgba(255,240,190,0.11)');
  },

  Mall(ctx, rng) {
    ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, '#F6F0E8'], [0.5, '#EDE3D7'], [1, '#E1D4C6']]); ctx.fillRect(0, 0, W, H);
    const t = 160;
    for (let i = 0; i * t < W; i++) for (let j = 0; j * t < H; j++) {
      if ((i + j) % 2 === 0) { ctx.fillStyle = 'rgba(255,255,255,0.34)'; ctx.fillRect(i * t, j * t, t, t); }
      else if ((i + j) % 4 === 0) { ctx.fillStyle = 'rgba(180,160,190,0.10)'; ctx.fillRect(i * t, j * t, t, t); }
    }
    ctx.strokeStyle = 'rgba(160,140,130,0.18)'; ctx.lineWidth = 3;
    for (let x = 0; x <= W; x += t) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += t) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    // Glossy reflections.
    for (let i = 0; i < 8; i++) {
      const x = rnd(rng, -200, W), y = rnd(rng, 220, H - 260), len = rnd(rng, 180, 420);
      ctx.save(); ctx.translate(x, y); ctx.rotate(-0.5);
      ctx.fillStyle = 'rgba(255,255,255,0.18)'; rr(ctx, 0, 0, len, 16, 8); ctx.fill();
      ctx.restore();
    }
    // Storefront strips along the top and bottom edges.
    const stores = [
      ['TOYS', '#FF6B6B', '#FFE3E3'], ['CAFE', '#7C5CFF', '#EDE7FF'], ['FASHION', '#FF8FB1', '#FFE4EF'],
      ['GAMES', '#22B8CF', '#DDF8FD'], ['BOOKS', '#F59F00', '#FFF0D1'], ['SWEETS', '#9C36B5', '#F6E3FB']
    ];
    const sw = W / stores.length;
    stores.forEach((s, i) => {
      const [name, color, light] = s, x = i * sw;
      // top
      ctx.fillStyle = '#2E2A3B'; ctx.fillRect(x, 0, sw, 128);
      ctx.fillStyle = color; ctx.fillRect(x + 6, 0, sw - 12, 46);
      resultsText(ctx, name, x + sw / 2, 24, 30, '#FFFFFF', 'rgba(0,0,0,0.22)');
      ctx.fillStyle = light; rr(ctx, x + 22, 54, sw - 44, 58, 12); ctx.fill();
      ctx.fillStyle = 'rgba(70,90,140,0.28)'; rr(ctx, x + 36, 62, sw - 72, 42, 8); ctx.fill();
      for (let k = 0; k < 7; k++) {
        ctx.fillStyle = k % 2 ? color : '#FFFFFF';
        ctx.fillRect(x + 10 + k * ((sw - 20) / 7), 112, (sw - 20) / 7, 12);
      }
      // bottom
      const yb = H - 128;
      ctx.fillStyle = '#2E2A3B'; ctx.fillRect(x, yb, sw, 128);
      ctx.fillStyle = color; ctx.fillRect(x + 6, H - 46, sw - 12, 46);
      resultsText(ctx, name, x + sw / 2, H - 23, 30, '#FFFFFF', 'rgba(0,0,0,0.22)');
      ctx.fillStyle = light; rr(ctx, x + 22, yb + 16, sw - 44, 58, 12); ctx.fill();
      ctx.fillStyle = 'rgba(70,90,140,0.28)'; rr(ctx, x + 36, yb + 24, sw - 72, 42, 8); ctx.fill();
      for (let k = 0; k < 7; k++) {
        ctx.fillStyle = k % 2 ? color : '#FFFFFF';
        ctx.fillRect(x + 10 + k * ((sw - 20) / 7), yb + 4, (sw - 20) / 7, 12);
      }
    });
  },

  Supermarket(ctx, rng) {
    ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, '#F9F2E4'], [0.5, '#F1EFE0'], [1, '#DCEDE0']]); ctx.fillRect(0, 0, W, H);
    const t = 112;
    for (let i = 0; i * t < W; i++) for (let j = 0; j * t < H; j++) {
      const even = (i + j) % 2 === 0;
      ctx.fillStyle = even ? 'rgba(255,255,255,0.36)' : 'rgba(106,172,140,0.16)';
      ctx.fillRect(i * t, j * t, t, t);
    }
    for (let i = 0; i < 10; i++) {
      ctx.save(); ctx.translate(rnd(rng, 0, W), rnd(rng, 0, H)); ctx.rotate(-0.55);
      ctx.fillStyle = 'rgba(255,255,255,0.22)'; rr(ctx, 0, 0, rnd(rng, 150, 300), 14, 7); ctx.fill(); ctx.restore();
    }
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = 'rgba(80,140,120,0.12)';
      circ(ctx, rng() * W, rng() * H, rnd(rng, 2, 4)); ctx.fill();
    }
  },

  'Winter Wonderland'(ctx, rng) {
    ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, '#4D62A2'], [0.45, '#7C97CD'], [1, '#B9D4F1']]); ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 36; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(240,248,255,0.40)' : 'rgba(36,54,108,0.20)';
      ctx.beginPath(); ctx.ellipse(rng() * W, rng() * H, rnd(rng, 100, 280), rnd(rng, 30, 90), rnd(rng, -0.4, 0.4), 0, TAU); ctx.fill();
    }
    for (let i = 0; i < 12; i++) {
      const x = rng() * W, y = rng() * H, r = rnd(rng, 220, 420);
      ctx.fillStyle = rad(ctx, x, y, 0, r, [[0, 'rgba(255,200,130,0.16)'], [1, 'rgba(255,200,130,0)']]); circ(ctx, x, y, r); ctx.fill();
    }
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = `rgba(255,255,255,${rnd(rng, 0.3, 0.85)})`;
      circ(ctx, rng() * W, rng() * H, rnd(rng, 1.5, 4.5)); ctx.fill();
    }
    // Snow drift ridges.
    ctx.lineCap = 'round';
    for (let i = 0; i < 22; i++) {
      const x = rng() * W, y = rng() * H;
      ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = rnd(rng, 8, 20);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 100, y - 50, x + 230, y - 12); ctx.stroke();
    }
  },

  Volcano(ctx, rng) {
    ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, '#1D1214'], [0.5, '#311A17'], [1, '#221416']]); ctx.fillRect(0, 0, W, H);
    // Basalt rock plates.
    ctx.strokeStyle = 'rgba(255,140,80,0.10)'; ctx.lineWidth = 3;
    for (let i = 0; i < 70; i++) {
      let x = rng() * W, y = rng() * H;
      ctx.beginPath(); ctx.moveTo(x, y);
      for (let k = 0; k < 4; k++) { x += rnd(rng, -70, 70); y += rnd(rng, -55, 55); ctx.lineTo(x, y); }
      ctx.stroke();
    }
    for (let i = 0; i < 24; i++) {
      const x = rng() * W, y = rng() * H, r = rnd(rng, 80, 220);
      ctx.fillStyle = i % 2 ? 'rgba(0,0,0,0.22)' : 'rgba(120,55,30,0.18)'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.6, rng() * TAU, 0, TAU); ctx.fill();
    }
    // Lava rivers with glow.
    const rivers = [
      [[-60, 300], [450, 500], [750, 250], [1180, 380]],
      [[1200, 380], [1600, 520], [1850, 880], [2500, 780]],
      [[-40, 1120], [380, 980], [700, 1200], [1080, 1420]],
      [[1500, 1520], [1740, 1280], [2100, 1400], [2520, 1220]]
    ];
    ctx.save();
    for (const pts of rivers) {
      const draw = () => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); ctx.bezierCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1], pts[3][0], pts[3][1]); };
      ctx.lineCap = 'round';
      draw(); ctx.strokeStyle = 'rgba(40,12,8,0.85)'; ctx.lineWidth = 88; ctx.stroke();
      ctx.shadowColor = '#FF5A1A'; ctx.shadowBlur = 42;
      draw(); ctx.strokeStyle = '#E8451A'; ctx.lineWidth = 56; ctx.stroke();
      ctx.shadowBlur = 18;
      draw(); ctx.strokeStyle = '#FF8A1E'; ctx.lineWidth = 36; ctx.stroke();
      draw(); ctx.strokeStyle = '#FFD84A'; ctx.lineWidth = 13; ctx.stroke();
      ctx.shadowBlur = 0;
    }
    ctx.restore();
    // Lava pools.
    for (let i = 0; i < 7; i++) {
      const x = rng() * W, y = rng() * H, rx = rnd(rng, 48, 100);
      softGlow(ctx, x, y, rx * 2.2, '#FF5A1A', 0.35);
      ctx.fillStyle = '#FF7A1A'; ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 0.62, rng() * TAU, 0, TAU); ctx.fill();
      ctx.fillStyle = '#FFD84A'; ctx.beginPath(); ctx.ellipse(x, y, rx * 0.6, rx * 0.34, rng() * TAU, 0, TAU); ctx.fill();
    }
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = pick(rng, ['rgba(255,150,70,0.5)', 'rgba(255,210,110,0.45)']);
      circ(ctx, rng() * W, rng() * H, rnd(rng, 1.5, 3.5)); ctx.fill();
    }
  },

  'Future City'(ctx, rng) {
    ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, '#050A22'], [0.5, '#0A1234'], [1, '#141C4B']]); ctx.fillRect(0, 0, W, H);
    const roofs = ['#15234D', '#1B2B5C', '#111B3F', '#232C63', '#182450', '#0F1A3D'];
    const lit = ['#00F0FF', '#FF3DF2', '#7DF9FF', '#FFD166', '#8A7DFF'];
    const gx = 58, gy = 64, bw = (W - gx * 5) / 4, bh = 386;
    for (let cx = 0; cx < 4; cx++) {
      for (let cy = 0; cy < 3; cy++) {
        const x = gx + cx * (bw + gx), y = gy + cy * (bh + 74);
        const base = pick(rng, roofs), glow = pick(rng, lit);
        shadow(ctx, x + bw / 2 + 14, y + bh / 2 + 18, bw / 2, bh / 2, 0.4);
        ctx.fillStyle = base; rr(ctx, x, y, bw, bh, 18); ctx.fill();
        ctx.strokeStyle = 'rgba(120,180,255,0.25)'; ctx.lineWidth = 3; ctx.stroke();
        // Roof deck inset.
        ctx.fillStyle = 'rgba(0,0,0,0.16)'; rr(ctx, x + 22, y + 22, bw - 44, bh - 44, 12); ctx.fill();
        // Glowing edge strips.
        ctx.save(); ctx.shadowColor = glow; ctx.shadowBlur = 16; ctx.strokeStyle = glow; ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x + 26, y + 10); ctx.lineTo(x + bw * rnd(rng, 0.35, 0.8), y + 10); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + bw - 10, y + 26); ctx.lineTo(x + bw - 10, y + bh * rnd(rng, 0.3, 0.8)); ctx.stroke();
        ctx.restore();
        // Rooftop units.
        for (let k = 0; k < 4; k++) {
          const ux = x + rnd(rng, 40, bw - 120), uy = y + rnd(rng, 40, bh - 100);
          ctx.fillStyle = 'rgba(8,14,38,0.6)'; rr(ctx, ux, uy, rnd(rng, 34, 72), rnd(rng, 26, 48), 6); ctx.fill();
          ctx.strokeStyle = 'rgba(130,180,255,0.2)'; ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = glow; ctx.globalAlpha = 0.8; circ(ctx, ux + 8, uy + 8, 3.5); ctx.fill(); ctx.globalAlpha = 1;
        }
        // Window strips along edges.
        for (let k = 0; k < 7; k++) {
          ctx.fillStyle = k % 3 === 0 ? glow : 'rgba(255,220,150,0.5)';
          ctx.globalAlpha = 0.55;
          ctx.fillRect(x + 34 + k * ((bw - 68) / 7), y + bh - 34, (bw - 68) / 7 - 10, 7);
          ctx.globalAlpha = 1;
        }
        // Helipad on some roofs.
        if (rng() > 0.5) {
          const hx = x + bw * rnd(rng, 0.55, 0.75), hy = y + bh * rnd(rng, 0.45, 0.7);
          ctx.strokeStyle = 'rgba(255,255,255,0.38)'; ctx.lineWidth = 5; circ(ctx, hx, hy, 44); ctx.stroke();
          resultsText(ctx, 'H', hx, hy + 2, 42, 'rgba(255,255,255,0.55)', null);
        }
      }
    }
    // Street grids between blocks.
    ctx.strokeStyle = 'rgba(120,225,255,0.20)'; ctx.lineWidth = 4; ctx.setLineDash([30, 34]);
    for (let cx = 0; cx <= 4; cx++) {
      const x = gx + cx * (bw + gx) - gx / 2;
      if (x > 0 && x < W) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    }
    for (let cy = 0; cy <= 3; cy++) {
      const y = gy + cy * (bh + 74) - 37;
      if (y > 0 && y < H) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    }
    ctx.setLineDash([]);
    // Floating light dust.
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = pick(rng, ['rgba(0,240,255,0.5)', 'rgba(255,61,242,0.42)', 'rgba(255,255,255,0.45)']);
      circ(ctx, rng() * W, rng() * H, rnd(rng, 1.2, 3)); ctx.fill();
    }
  },

  'Cyber Harbor'(ctx, rng) {
    ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, '#03101F'], [0.45, '#06213B'], [1, '#0A3354']]); ctx.fillRect(0, 0, W, H);
    // Caustic harbour water ripples.
    ctx.lineCap = 'round';
    for (let i = 0; i < 150; i++) {
      const x = rng() * W, y = rng() * H, w = rnd(rng, 30, 110);
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(0,255,213,0.16)' : i % 3 === 1 ? 'rgba(90,170,255,0.13)' : 'rgba(255,61,154,0.10)';
      ctx.lineWidth = rnd(rng, 2, 4.5);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w / 2, y - 8, x + w, y); ctx.stroke();
    }
    // Dockside piers and container quays around the edges.
    const quays = [[0, 120, 340, 150], [0, H - 270, 360, 160], [W, 110, 330, 160], [W, H - 280, 350, 160], [980, 0, 420, 110], [960, H, 440, 120]];
    for (const [qx, qy, qw, qh] of quays) {
      const left = qx === 0 ? 0 : qx === W ? W - qw : qx - qw / 2;
      const top = qy === 0 ? 0 : qy === H ? H - qh : qy;
      ctx.fillStyle = '#10243D'; rr(ctx, left, top, qw, qh, 20); ctx.fill();
      ctx.strokeStyle = 'rgba(0,255,213,0.34)'; ctx.lineWidth = 4; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 2;
      for (let k = left + 28; k < left + qw - 16; k += 42) { ctx.beginPath(); ctx.moveTo(k, top + 14); ctx.lineTo(k, top + qh - 14); ctx.stroke(); }
    }
    // Distant neon skyline strip at the top.
    for (let i = 0; i < 26; i++) {
      const bw = rnd(rng, 34, 82), bh = rnd(rng, 60, 190), bx = i * 96 + rnd(rng, 0, 26);
      ctx.fillStyle = 'rgba(8,18,42,0.72)'; ctx.fillRect(bx, 0, bw, bh);
      const nc = pick(rng, ['#00FFD5', '#FF3D9A', '#7DF9FF', '#FFD166']);
      ctx.save(); ctx.shadowColor = nc; ctx.shadowBlur = 12; ctx.fillStyle = nc; ctx.globalAlpha = 0.75;
      for (let k = 0; k < 4; k++) if (rng() > 0.4) ctx.fillRect(bx + 8, 14 + k * 22, bw - 16, 4);
      ctx.restore();
    }
    // Neon reflections in the water.
    for (let i = 0; i < 24; i++) {
      const x = rng() * W, y = 200 + rng() * (H - 300), r = rnd(rng, 70, 180);
      const c = pick(rng, ['rgba(0,255,213,0.16)', 'rgba(255,61,154,0.15)', 'rgba(125,249,255,0.13)']);
      ctx.fillStyle = rad(ctx, x, y, 0, r, [[0, c], [1, 'rgba(0,0,0,0)']]); circ(ctx, x, y, r); ctx.fill();
    }
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = pick(rng, ['rgba(0,255,213,0.55)', 'rgba(125,249,255,0.45)', 'rgba(255,255,255,0.35)']);
      circ(ctx, rng() * W, rng() * H, rnd(rng, 1.2, 2.6)); ctx.fill();
    }
  },

  'Skyway Grid'(ctx, rng) {
    ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, '#1A1040'], [0.45, '#3B2A78'], [1, '#6D4AC0']]); ctx.fillRect(0, 0, W, H);
    // Sea of clouds under the floating city.
    for (let i = 0; i < 42; i++) {
      const x = rng() * W, y = rng() * H, r = rnd(rng, 90, 240);
      ctx.fillStyle = rad(ctx, x, y, 0, r, [[0, i % 2 ? 'rgba(255,255,255,0.16)' : 'rgba(180,140,255,0.18)'], [1, 'rgba(255,255,255,0)']]);
      circ(ctx, x, y, r); ctx.fill();
    }
    // Floating platform pads.
    const pads = [[220, 240, 240], [1200, 140, 300], [2130, 320, 230], [250, 1320, 240], [1220, 1460, 280], [2140, 1320, 240]];
    for (const [px, py, pr] of pads) {
      ctx.fillStyle = 'rgba(9,8,34,0.45)'; circ(ctx, px + 14, py + 18, pr); ctx.fill();
      ctx.fillStyle = '#1B1442'; circ(ctx, px, py, pr); ctx.fill();
      ctx.strokeStyle = 'rgba(192,132,252,0.55)'; ctx.lineWidth = 5; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,209,102,0.35)'; ctx.lineWidth = 3; ctx.setLineDash([16, 18]); circ(ctx, px, py, pr * 0.72); ctx.stroke(); ctx.setLineDash([]);
    }
    // Glowing sky-lane grid lines.
    ctx.save(); ctx.globalAlpha = 0.22;
    for (let x = 0; x <= W; x += 160) {
      ctx.strokeStyle = x % 320 === 0 ? '#C084FC' : '#FFD166'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y <= H; y += 160) {
      ctx.strokeStyle = y % 320 === 0 ? '#FFD166' : '#C084FC'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    ctx.restore();
    // Hover traffic trails.
    for (let i = 0; i < 32; i++) {
      const x = rng() * W, y = rng() * H, len = rnd(rng, 40, 130);
      ctx.strokeStyle = pick(rng, ['rgba(255,209,102,0.35)', 'rgba(0,245,255,0.32)', 'rgba(255,255,255,0.22)']);
      ctx.lineWidth = rnd(rng, 2, 4); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y + rnd(rng, -16, 16)); ctx.stroke();
    }
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = pick(rng, ['rgba(255,255,255,0.65)', 'rgba(255,224,150,0.6)', 'rgba(190,160,255,0.6)']);
      circ(ctx, rng() * W, rng() * H, rnd(rng, 1, 2.8)); ctx.fill();
    }
  }
};

// Merge the three themed prop packs.
export const PROPS = { ...PROPS_A, ...PROPS_B, ...PROPS_C };
