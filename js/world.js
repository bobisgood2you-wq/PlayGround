// Track geometry, static scenery maps and race-day helpers.
import { WORLD, TRACK_WIDTH } from './data.js';
import { BG, PROPS, Placer, mulberry32, hashString, rr, TAU } from './scenery.js';

const W = WORLD.w;
const H = WORLD.h;

function catmull(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return [
    0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
    0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
  ];
}

/**
 * Turn a track's control points into a smooth, evenly-spaced closed circuit.
 */
export function buildGeometry(track, count = 480) {
  const cps = track.points;
  const n = cps.length;
  const raw = [];
  for (let i = 0; i < n; i++) {
    const p0 = cps[(i - 1 + n) % n], p1 = cps[i], p2 = cps[(i + 1) % n], p3 = cps[(i + 2) % n];
    for (let j = 0; j < 40; j++) raw.push(catmull(p0, p1, p2, p3, j / 40));
  }
  raw.push(raw[0].slice());
  const cum = [0];
  for (let i = 1; i < raw.length; i++) cum.push(cum[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const total = cum[cum.length - 1];

  // Resample at equal arc-length steps.
  const pts = [];
  let seg = 0;
  for (let k = 0; k < count; k++) {
    const target = (total * k) / count;
    while (seg < raw.length - 2 && cum[seg + 1] < target) seg++;
    const f = (target - cum[seg]) / Math.max(1e-6, cum[seg + 1] - cum[seg]);
    pts.push([raw[seg][0] + (raw[seg + 1][0] - raw[seg][0]) * f, raw[seg][1] + (raw[seg + 1][1] - raw[seg][1]) * f]);
  }

  // Rotate so index 0 sits at the southernmost point, facing right.
  let bottom = 0;
  for (let i = 1; i < count; i++) if (pts[i][1] > pts[bottom][1]) bottom = i;
  const rotated = pts.slice(bottom).concat(pts.slice(0, bottom));

  // If the loop runs the "wrong" way, reverse it so every track runs clockwise on screen.
  const dx = rotated[2][0] - rotated[count - 2][0];
  if (dx < 0) rotated.reverse();

  const step = total / count;
  const samples = rotated.map((p, i) => {
    const a = rotated[(i - 1 + count) % count], b = rotated[(i + 1) % count];
    let tx = b[0] - a[0], ty = b[1] - a[1];
    const l = Math.hypot(tx, ty) || 1;
    tx /= l; ty /= l;
    return { x: p[0], y: p[1], tx, ty, nx: -ty, ny: tx, angle: Math.atan2(ty, tx), curv: 0, s: i * step };
  });
  for (let i = 0; i < count; i++) {
    const prev = samples[(i - 1 + count) % count], next = samples[(i + 1) % count];
    let da = next.angle - prev.angle;
    while (da > Math.PI) da -= TAU;
    while (da < -Math.PI) da += TAU;
    samples[i].curv = da / (2 * step);
  }

  const path = new Path2D();
  path.moveTo(samples[0].x, samples[0].y);
  for (let i = 1; i < count; i++) path.lineTo(samples[i].x, samples[i].y);
  path.closePath();

  return { track, samples, path, n: count, step, length: total, width: TRACK_WIDTH };
}

function mod(v, m) { return ((v % m) + m) % m; }

/**
 * Position + heading at an unwrapped race distance (negative = behind the line).
 */
export function pointAt(geom, progress, lateral = 0) {
  const s = mod(progress, geom.length);
  const f = s / geom.step;
  const i0 = Math.floor(f) % geom.n;
  const i1 = (i0 + 1) % geom.n;
  const t = f - Math.floor(f);
  const a = geom.samples[i0], b = geom.samples[i1];
  const x = a.x + (b.x - a.x) * t;
  const y = a.y + (b.y - a.y) * t;
  let tx = a.tx + (b.tx - a.tx) * t, ty = a.ty + (b.ty - a.ty) * t;
  const l = Math.hypot(tx, ty) || 1;
  tx /= l; ty /= l;
  const nx = -ty, ny = tx;
  return { x: x + nx * lateral, y: y + ny * lateral, tx, ty, nx, ny, angle: Math.atan2(ty, tx) };
}

/** Nearest centerline sample around a hint index. Returns { index, dist, lateral }. */
export function nearestSample(geom, x, y, hint, windowSize = 16) {
  let best = hint, bd = Infinity;
  for (let k = -windowSize; k <= windowSize; k++) {
    const i = mod(hint + k, geom.n);
    const s = geom.samples[i];
    const d = (x - s.x) * (x - s.x) + (y - s.y) * (y - s.y);
    if (d < bd) { bd = d; best = i; }
  }
  const s = geom.samples[best];
  return { index: best, dist: Math.sqrt(bd), lateral: (x - s.x) * s.nx + (y - s.y) * s.ny };
}

export function indexForProgress(geom, progress) {
  return Math.floor(mod(progress, geom.length) / geom.step) % geom.n;
}

/** Draw the shared circuit surface, curbs, markings, start line and grid slots. */
function drawCircuit(ctx, geom, track) {
  const p = track.palette;
  const Wt = geom.width;
  const path = geom.path;

  const stroke = (width, color) => {
    ctx.lineWidth = width; ctx.strokeStyle = color; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(path);
  };

  // Shadow under the whole ribbon.
  ctx.save();
  ctx.translate(9, 13);
  stroke(Wt + 42, 'rgba(8,10,24,0.22)');
  ctx.restore();

  // Neon halo for the late-night tracks.
  if (track.glow) {
    ctx.save();
    ctx.shadowColor = track.glow; ctx.shadowBlur = 38;
    stroke(Wt + 44, p.border);
    stroke(Wt + 44, p.border);
    ctx.restore();
  }

  // Shoulder + tarmac.
  stroke(Wt + 42, p.border);
  stroke(Wt + 24, p.border);
  stroke(Wt, p.surface);
  ctx.save();
  ctx.globalAlpha = 0.1;
  stroke(Wt - 16, '#ffffff');
  ctx.restore();

  const n = geom.n, S = geom.samples, half = Wt / 2;

  // Surface speckles / grain.
  let seed = 1337;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const grainCount = Math.floor(Wt * 2.4);
  for (let k = 0; k < grainCount; k++) {
    const s = S[Math.floor(rnd() * n)];
    const lat = (rnd() * 2 - 1) * (half - 10);
    const r = 1 + rnd() * 2.6;
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.12)';
    ctx.beginPath(); ctx.arc(s.x + s.nx * lat, s.y + s.ny * lat, r, 0, TAU); ctx.fill();
  }

  // Lane markings and theme-specific surface details.
  const style = p.laneStyle || 'dash';
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  const dashLine = (dash, gap, width, alpha = 0.75) => {
    ctx.setLineDash([dash, gap]);
    ctx.lineWidth = width; ctx.strokeStyle = p.lane; ctx.globalAlpha = alpha;
    ctx.stroke(path);
  };

  if (style === 'planks') {
    // Wooden boardwalk seams.
    ctx.setLineDash([]);
    for (let i = 0; i < n; i += 4) {
      const s = S[i];
      const off = 22 * Math.sin(i * 0.9);
      ctx.strokeStyle = 'rgba(54,32,16,0.26)'; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(s.x + s.nx * -half + s.tx * off, s.y + s.ny * -half + s.ty * off);
      ctx.lineTo(s.x + s.nx * -half + s.tx * (off + 9), s.y + s.ny * -half + s.ty * (off + 9));
      ctx.lineTo(s.x + s.nx * half + s.tx * (off + 9), s.y + s.ny * half + s.ty * (off + 9));
      ctx.lineTo(s.x + s.nx * half + s.tx * off, s.y + s.ny * half + s.ty * off);
      ctx.stroke();
    }
    dashLine(5, 52, 4, 0.45);
  } else if (style === 'arrows') {
    ctx.setLineDash([]);
    ctx.strokeStyle = p.lane; ctx.globalAlpha = 0.72; ctx.lineWidth = 6;
    for (let i = 20; i < n; i += 26) {
      const s = S[i];
      ctx.beginPath();
      ctx.moveTo(s.x - s.tx * 24 - s.nx * 18, s.y - s.ty * 24 - s.ny * 18);
      ctx.lineTo(s.x + s.tx * 20, s.y + s.ty * 20);
      ctx.lineTo(s.x - s.tx * 24 + s.nx * 18, s.y - s.ty * 24 + s.ny * 18);
      ctx.stroke();
    }
  } else {
    dashLine(30, 34, 5, 0.72);
  }

  if (style === 'diamond') {
    ctx.setLineDash([]); ctx.fillStyle = p.lane; ctx.globalAlpha = 0.4;
    for (const side of [-1, 1]) {
      for (let i = 11; i < n; i += 12) {
        const s = S[i];
        const cx = s.x + s.nx * side * half * 0.56, cy = s.y + s.ny * side * half * 0.56;
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(s.angle + Math.PI / 4);
        ctx.fillRect(-5, -5, 10, 10); ctx.restore();
      }
    }
  }
  if (style === 'sprinkles' || style === 'shells') {
    ctx.setLineDash([]);
    const colors = ['#FF5FA2', '#FFD23F', '#5ED6FF', '#7CE38B', '#B98CFF'];
    let sd = 99;
    const r2 = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
    for (let k = 0; k < 150; k++) {
      const s = S[Math.floor(r2() * n)];
      const side = r2() > 0.5 ? 1 : -1;
      const lat = side * (half - 12 - r2() * 30);
      const x = s.x + s.nx * lat, y = s.y + s.ny * lat;
      ctx.save(); ctx.translate(x, y); ctx.rotate(r2() * TAU);
      if (style === 'sprinkles') {
        ctx.fillStyle = colors[Math.floor(r2() * colors.length)];
        rr(ctx, -5, -2, 10, 4, 2); ctx.fill();
      } else {
        ctx.fillStyle = r2() > 0.5 ? '#FFF7E8' : '#FFD7C9';
        ctx.beginPath(); ctx.arc(0, 0, 3.2, Math.PI, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(120,80,60,0.25)'; ctx.lineWidth = 1; ctx.stroke();
      }
      ctx.restore();
    }
  }
  ctx.restore();

  // Curb blocks along both edges.
  const curbStep = 6;
  for (const side of [-1, 1]) {
    for (let i = 0; i < n; i += curbStep) {
      const a = S[i], b = S[(i + curbStep) % n];
      const col = ((i / curbStep) % 2 === 0) ? p.curbA : p.curbB;
      ctx.lineCap = 'round';
      for (const [w, c] of [[15, 'rgba(0,0,0,0.20)'], [11, col]]) {
        ctx.lineWidth = w; ctx.strokeStyle = c;
        ctx.beginPath();
        ctx.moveTo(a.x + a.nx * side * (half + 2) + (w === 15 ? 2 : 0), a.y + a.ny * side * (half + 2) + (w === 15 ? 3 : 0));
        ctx.lineTo(b.x + b.nx * side * (half + 2) + (w === 15 ? 2 : 0), b.y + b.ny * side * (half + 2) + (w === 15 ? 3 : 0));
        ctx.stroke();
      }
    }
  }

  // Finish line checker.
  const s0 = S[0];
  ctx.save();
  ctx.translate(s0.x, s0.y); ctx.rotate(s0.angle);
  const band = 42, cells = 8, cw = band / 3;
  for (let cx = 0; cx < 3; cx++) {
    for (let cy = 0; cy < cells; cy++) {
      ctx.fillStyle = (cx + cy) % 2 === 0 ? '#FFFFFF' : '#1D2030';
      ctx.fillRect(-band / 2 + cx * cw, -half + 6 + cy * ((Wt - 12) / cells), cw + 0.5, (Wt - 12) / cells + 0.5);
    }
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3;
  ctx.strokeRect(-band / 2 - 3, -half + 3, band + 6, Wt - 6);
  ctx.restore();

  // Starting grid slots.
  ctx.save();
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 2; col++) {
      const dist = -108 - row * 100;
      const lat = (col === 0 ? -1 : 1) * half * 0.36;
      const p = pointAt(geom, dist, lat);
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.angle);
      ctx.fillStyle = 'rgba(255,255,255,0.09)';
      ctx.strokeStyle = 'rgba(255,255,255,0.42)'; ctx.lineWidth = 3;
      rr(ctx, -29, -21, 58, 42, 9); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
}

const mapCache = new Map();

export function getGeometry(track) {
  if (!mapCache.has(track.id)) mapCache.set(track.id, buildGeometry(track));
  return mapCache.get(track.id);
}

/** Paint the complete top-down world for a track into a canvas. */
export function makeWorldCanvas(track, width = W, height = H) {
  const geom = getGeometry(track);
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext('2d');
  const sx = width / W, sy = height / H;
  ctx.save();
  ctx.scale(sx, sy);
  const rng = mulberry32(hashString(track.id + '-map'));
  const bg = BG[track.env];
  if (bg) bg(ctx, rng, track, geom);
  drawCircuit(ctx, geom, track);
  const placer = new Placer(geom, track.env);
  const props = PROPS[track.env];
  if (props) props(ctx, rng, track, geom, placer);

  // Gentle edge vignette to frame the scene.
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.38, W / 2, H / 2, H * 0.95);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, track.glow ? 'rgba(0,0,0,0.42)' : 'rgba(20,15,35,0.16)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  ctx.restore();
  return { canvas, geom };
}

/** Small 3:2 postcard for track cards. */
export function makeThumbnail(track, width = 480, height = 320) {
  return makeWorldCanvas(track, width, height).canvas;
}

export function formatTime(seconds) {
  if (seconds == null || !isFinite(seconds)) return '--:--.--';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  const cs = Math.floor((seconds * 100) % 100);
  return `${m}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}
