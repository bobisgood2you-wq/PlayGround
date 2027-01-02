// Race engine: physics, AI, items, effects, camera, rendering.
import {
  CAR_ITEMS, RIVALS, LAPS, RACERS, WORLD,
  CAREER_LEVELS, CAREER_AI_SCALE, CAREER_BOSSES
} from './data.js';
import { makeWorldCanvas, pointAt, nearestSample, formatTime } from './world.js';
import { drawKart } from './karts.js';
import { TAU, rr } from './artkit.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const wrapDelta = (d, L) => { d = ((d % L) + L) % L; return d > L / 2 ? d - L : d; };
const angleDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; };
const ITEM_ICON = { bomb: '💣', rocket: '🚀', oil: '🛢️', nitro: '⚡', seeker: '🎯', star: '⭐' };

// Cached soft light sprite shared by all night headlights and track lamps.
let _lightPoolSprite = null;
function lightPoolSprite() {
  if (_lightPoolSprite !== null) return _lightPoolSprite;
  if (typeof document === 'undefined') return (_lightPoolSprite = false);
  const c = document.createElement('canvas');
  c.width = c.height = 48;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(24, 24, 1, 24, 24, 24);
  grad.addColorStop(0, 'rgba(255,248,206,0.72)');
  grad.addColorStop(0.45, 'rgba(255,226,140,0.26)');
  grad.addColorStop(1, 'rgba(255,214,110,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 48, 48);
  return (_lightPoolSprite = c);
}

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  r = clamp(Math.round(r * (1 + f)), 0, 255);
  g = clamp(Math.round(g * (1 + f)), 0, 255);
  b = clamp(Math.round(b * (1 + f)), 0, 255);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

const AI_SKILL = [1.035, 1.01, 0.985, 0.955, 0.925];
const AI_LAT = [-17, 13, -11, 18, -14];

export class Race {
  constructor(opts) {
    this.canvas = opts.canvas;
    this.ctx = this.canvas.getContext('2d');
    this.minimap = opts.minimap || null;
    this.mctx = this.minimap ? this.minimap.getContext('2d') : null;
    this.track = opts.track;
    this.sound = opts.sound;
    this.input = opts.input || { left: false, right: false, gas: false, brake: false, steer: 0 };
    this.onHud = opts.onHud || (() => {});
    this.onToast = opts.onToast || (() => {});
    this.onBanner = opts.onBanner || (() => {});
    this.onFinish = opts.onFinish || (() => {});
    this.mode = opts.mode === 'trial' ? 'trial' : opts.mode === 'career' ? 'career' : 'race';
    this.trial = this.mode === 'trial';
    this.career = this.mode === 'career' && opts.career ? opts.career : null;
    this.stage = this.career ? Math.max(1, Math.min(CAREER_LEVELS, opts.career.stage || 1)) : null;
    this.isBoss = this.mode === 'career' && this.stage === CAREER_LEVELS;
    this.boxesEnabled = !this.trial && opts.itemBoxes !== false;
    this.dayNightMode = opts.dayNight || 'day';
    this.cinematic = opts.cinematic === true && !this.trial;
    this.night = this.dayNightMode === 'night' ? 1 : 0;

    const built = makeWorldCanvas(this.track);
    this.world = built.canvas;
    this.geom = built.geom;
    this.L = this.geom.length;
    this.half = this.geom.width / 2;
    this.totalDist = this.L * LAPS;
    this.buildBarrierRuns();

    this.state = 'intro';
    this.intro = opts.intro === false ? 0 : 1.65;
    if (this.intro <= 0) this.state = 'countdown';
    this.countdown = 3.0;
    this.lastCount = 4;
    this.time = 0;
    this.raceTime = 0;
    this.frame = 0;
    this.finishTimer = 0;
    this.finalized = false;

    this.items = [];
    this.boxes = [];
    this.hazards = [];
    this.shots = [];
    this.particles = [];
    this.floaters = [];

    this.zoom = 0.9; this.baseZoom = 0.9; this.camAngle = 0;
    this.w = 400; this.h = 700; this.dpr = 1; this.mw = 114; this.mh = 78;
    this.cam = { x: 0, y: 0 };
    this.shake = 0;

    this.buildKarts(opts.car, this.track.difficulty);
    this.buildBoxes();
    this.resize();
    this.cam.x = this.player.x;
    this.cam.y = this.player.y;
    this.clampCamera();

    this._loop = this._loop.bind(this);
    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);
    this.raf = 0;
    this.running = false;
    this.paused = false;
    this.lastTs = 0;
    this.sound.engineStart?.();
  }

  _mod(v) { v %= this.L; return v < 0 ? v + this.L : v; }

  buildBarrierRuns() {
    const S = this.geom.samples, n = this.geom.n;
    const runs = [];
    let cur = null;
    for (let i = 0; i < n; i++) {
      // Guardrails hug every corner, plus short protective stretches on straights.
      const on = Math.abs(S[i].curv) > 0.00055 || (i % 128) < 44;
      if (on) {
        if (!cur) { cur = [i, i]; runs.push(cur); }
        else cur[1] = i;
      } else cur = null;
    }
    this.barrierRuns = runs;
  }

  buildKarts(car, difficulty) {
    const g = this.geom, step = g.step, half = this.half;
    const gridLat = half * 0.34;
    const slots = [];
    for (let row = 0; row < 3; row++) for (let col = 0; col < 2; col++) slots.push({ dist: -112 - row * 104, lat: (col === 0 ? -1 : 1) * gridLat });
    const D = difficulty === 3 ? 0.995 : difficulty === 2 ? 0.965 : 0.925;
    const playerMax = 372 + car.stats.speed * 8;
    const startHint = (dist) => Math.floor(this._mod(dist) / step) % g.n;
    const careerScale = this.career ? CAREER_AI_SCALE[this.stage - 1] : 1;
    const bossSpec = this.isBoss ? CAREER_BOSSES[this.track.id] : null;

    this.karts = [];
    if (!this.trial) {
      for (let i = 0; i < RACERS - 1; i++) {
        const isBoss = !!bossSpec && i === 0;
        const r = isBoss
          ? { name: bossSpec.name, style: bossSpec.style, number: bossSpec.number, color: bossSpec.color, accent: bossSpec.accent, hat: bossSpec.hat }
          : RIVALS[i];
        const slot = slots[i];
        const carObj = {
          id: 'rival' + i, name: r.name, style: r.style, number: r.number, hat: r.hat || 'none',
          palette: { body: r.color, body2: shade(r.color, -0.28), roof: isBoss ? '#FFF0B0' : '#FFF3DC', accent: r.accent, glass: '#1A2140', glow: r.accent }
        };
        let baseMax = 412 * D * AI_SKILL[i] * careerScale + (playerMax - 420) * 0.3;
        if (isBoss) baseMax *= 1.055;
        const p = pointAt(g, slot.dist, slot.lat);
        this.karts.push({
          id: 'r' + i, name: r.name, isPlayer: false, isBoss, car: carObj, color: r.color, accent: r.accent,
          x: p.x, y: p.y, angle: p.angle, speed: 0, baseMax, maxSpeed: baseMax,
          accel: (215 + D * 130) * careerScale * (isBoss ? 1.08 : 1),
          raceDist: slot.dist, lateral: slot.lat, lastS: this._mod(slot.dist), hint: startHint(slot.dist),
          spin: 0, spinAngle: 0, star: 0, boost: 0, boostType: null, item: null, itemCooldown: 0,
          aiPhase: i * 1.7 + 0.4, aiOffset: AI_LAT[i], aiItemTimer: 0, aiCorner: 0,
          finished: false, finishTime: null, place: i + 1, hitFlash: 0, oilGrace: 0, steerVis: 0
        });
      }
    }

    // Time trials start solo on the front row, right behind the line.
    const slot = this.trial ? { dist: -70, lat: 0 } : slots[RACERS - 1];
    const p = pointAt(g, slot.dist, slot.lat);
    this.player = {
      id: 'player', name: 'You', isPlayer: true, car, color: car.palette.body, accent: car.palette.accent,
      x: p.x, y: p.y, angle: p.angle, speed: 0, vx: 0, vy: 0, maxSpeed: playerMax, accel: 320 + car.stats.accel * 38,
      turnRate: 3.15 + car.stats.handling * 0.14, raceDist: slot.dist, lateral: slot.lat,
      lastS: this._mod(slot.dist), hint: startHint(slot.dist), spin: 0, spinAngle: 0, spinBase: p.angle, star: 0, boost: 0,
      boostType: null, item: null, itemCooldown: 0, steerVis: 0, finished: false, finishTime: null,
      place: this.trial ? 1 : RACERS, hitFlash: 0, oilGrace: 0, skidTimer: 0, lastBoostFrame: -1
    };
    this.karts.push(this.player);
  }

  buildBoxes() {
    if (!this.boxesEnabled) return;
    // Ten well-spaced boxes: five rows, two lanes each, with wide gaps between rows.
    const fracs = [0.10, 0.285, 0.47, 0.655, 0.84];
    const lats = [-46, 46];
    for (const f of fracs) {
      for (const lat of lats) {
        this.boxes.push({ raceDist: this.L * f, lateral: lat, active: true, respawn: 0, phase: Math.random() * TAU, pop: 0 });
      }
    }
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(1, rect.width || window.innerWidth);
    const h = Math.max(1, rect.height || window.innerHeight);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.w = w; this.h = h; this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.baseZoom = clamp(Math.min(w / 430, h / 720), 0.66, 1.25);
    if (!this.cinematic) this.zoom = this.baseZoom;
    if (this.minimap) {
      this.mw = this.minimap.clientWidth || 114;
      this.mh = this.minimap.clientHeight || 78;
      this.minimap.width = Math.round(this.mw * dpr);
      this.minimap.height = Math.round(this.mh * dpr);
    }
    if (this.cam) this.clampCamera();
  }

  clampCamera() {
    const rot = Math.abs(this.camAngle || 0);
    const margin = 1 + Math.min(0.32, rot * 1.7);
    const vw = (this.w / this.zoom) * margin, vh = (this.h / this.zoom) * margin;
    const minX = Math.min(WORLD.w / 2, vw / 2), maxX = Math.max(minX, WORLD.w - minX);
    const minY = Math.min(WORLD.h / 2, vh / 2), maxY = Math.max(minY, WORLD.h - minY);
    this.cam.x = clamp(this.cam.x, minX, maxX);
    this.cam.y = clamp(this.cam.y, minY, maxY);
  }

  start() {
    if (this.running) return;
    this.running = true; this.paused = false; this.lastTs = 0;
    this.raf = requestAnimationFrame(this._loop);
  }

  pause() {
    if (!this.running || this.paused) return;
    this.paused = true;
    cancelAnimationFrame(this.raf);
    this.sound.engineUpdate?.(0, false);
  }

  resume() {
    if (!this.running || !this.paused) return;
    this.paused = false; this.lastTs = 0;
    this.raf = requestAnimationFrame(this._loop);
  }

  destroy() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this._onResize);
    this.sound.engineStop?.();
  }

  _loop(ts) {
    if (!this.running || this.paused) return;
    if (!this.lastTs) this.lastTs = ts;
    const dt = Math.min(0.07, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    this.update(dt);
    this.draw();
    this.raf = requestAnimationFrame(this._loop);
  }

  // ============================================================
  // UPDATE
  // ============================================================
  update(dt) {
    this.time += dt;
    this.frame++;

    // Day / night lighting. Cycle fades smoothly from day to night and back.
    if (this.dayNightMode === 'night') this.night = 1;
    else if (this.dayNightMode === 'day') this.night = 0;
    else this.night = 0.5 - 0.5 * Math.cos((this.time / 42) * TAU);

    if (this.state === 'intro') {
      this.intro -= dt;
      this.updateEffects(dt);
      this.updateCamera(dt);
      this.updateHud();
      if (this.intro <= 0) {
        this.state = 'countdown';
        this.countdown = 3.0;
        this.lastCount = 4;
      }
      return;
    }

    if (this.state === 'countdown') {
      this.countdown -= dt;
      const c = Math.ceil(this.countdown);
      if (c !== this.lastCount && c > 0) { this.lastCount = c; this.sound.countdown?.(c); }
      if (this.countdown <= 0) {
        this.state = 'racing';
        this.raceTime = 0;
        this.sound.go?.();
        this.onBanner('GO!', 'go');
        this.updateRanking();
      }
      this.updateEffects(dt);
      this.updateCamera(dt);
      this.updateHud();
      return;
    }

    if (this.state === 'racing') {
      this.raceTime += dt;
      this.updatePlayer(dt);
      this.updateAI(dt);
      this.updateBoxes(dt);
      this.updateHazards(dt);
      this.updateShots(dt);
      this.resolveCollisions(dt);
      this.updateRanking();
      this.updateEffects(dt);
      this.updateCamera(dt);
      this.checkFinish();
      this.updateHud();
      this.sound.engineUpdate?.(clamp(Math.abs(this.player.speed) / this.player.maxSpeed, 0, 1.5), !this.player.finished);
      return;
    }

    if (this.state === 'finishing') {
      this.raceTime += dt;
      this.finishTimer -= dt;
      this.autoPilot(this.player, dt);
      this.updateAI(dt);
      this.updateBoxes(dt);
      this.updateHazards(dt);
      this.updateShots(dt);
      this.updateRanking();
      this.updateEffects(dt);
      this.updateCamera(dt);
      this.updateHud();
      this.sound.engineUpdate?.(0.22, true);
      if (this.finishTimer <= 0 && !this.finalized) {
        this.finalized = true;
        this.finalize();
      }
    }
  }

  _tickTimers(k, dt) {
    k.spin = Math.max(0, k.spin - dt);
    k.star = Math.max(0, k.star - dt);
    k.boost = Math.max(0, k.boost - dt);
    k.itemCooldown = Math.max(0, k.itemCooldown - dt);
    k.hitFlash = Math.max(0, k.hitFlash - dt * 3);
    k.oilGrace = Math.max(0, k.oilGrace - dt);
    if (k.star <= 0 && k.boostType === 'star') { k.boostType = null; k.boost = 0; }
    if (k.boost <= 0 && k.boostType === 'nitro') k.boostType = null;
  }

  updatePlayer(dt) {
    const k = this.player, g = this.geom;
    const wasSpin = k.spin > 0;
    this._tickTimers(k, dt);

    if (this.state === 'finishing' || k.finished) { this.autoPilot(k, dt); return; }

    // Fully manual steering — no hidden auto-turn steering assist. Buttons and
    // the analog joystick both feed the same slidey manual steering input.
    const keySteer = (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);
    const joySteer = Number.isFinite(this.input.steer) ? clamp(this.input.steer, -1, 1) : 0;
    const playerSteer = clamp(keySteer + joySteer, -1, 1);
    k.steerVis = lerp(k.steerVis, playerSteer, 1 - Math.exp(-13 * dt));

    let boostMult = 1;
    if (k.star > 0) boostMult = 1.28;
    else if (k.boost > 0) boostMult = 1.34;
    const maxSpeed = k.maxSpeed * boostMult;
    const fx = Math.cos(k.angle), fy = Math.sin(k.angle);

    if (k.spin > 0) {
      // Spin animation returns the kart to the heading it had before the hit.
      k.angle += dt * 11;
      const damp = Math.exp(-2.4 * dt);
      k.vx *= damp; k.vy *= damp;
      k.speed = k.vx * fx + k.vy * fy;
      k.steerVis = 0;
    } else {
      // Loose, slidey steering: heading rotates faster than velocity can follow,
      // so the tail drifts wide through corners. Player input is the only steering.
      const vmag = Math.hypot(k.vx, k.vy);
      const spdFactor = clamp(vmag / 130, 0, 1);
      k.angle += playerSteer * k.turnRate * (boostMult > 1 ? 0.92 : 1) * spdFactor * dt;

      const nfx = Math.cos(k.angle), nfy = Math.sin(k.angle);
      if (this.input.brake) {
        k.vx -= nfx * 760 * dt;
        k.vy -= nfy * 760 * dt;
      } else {
        // Automatic acceleration keeps the kart rolling.
        k.vx += nfx * k.accel * dt * (boostMult > 1 ? 1.55 : 1);
        k.vy += nfy * k.accel * dt * (boostMult > 1 ? 1.55 : 1);
      }

      // Split velocity into forward + lateral slip. Low lateral grip = drift.
      let fwd = k.vx * nfx + k.vy * nfy;
      let lat = -k.vx * nfy + k.vy * nfx;
      const sliding = Math.abs(lat) > 34;
      const grip = sliding ? 2.15 : 2.55;
      lat *= Math.exp(-grip * dt);
      // Braking/coasting bleeds forward speed; auto-throttle caps at max speed.
      if (this.input.brake) fwd -= Math.sign(fwd) * Math.min(Math.abs(fwd), 620 * dt);
      if (fwd < -155) fwd = -155;
      if (fwd > maxSpeed) fwd = Math.max(maxSpeed, fwd - 980 * dt);
      k.vx = nfx * fwd - nfy * lat;
      k.vy = nfy * fwd + nfx * lat;
      k.speed = fwd;

      // Drift smoke when the tail slides out.
      if (vmag > 240 && sliding && this.frame % 3 === 0) {
        const bx = k.x - nfx * 22 - nfy * lat * 0.02, by = k.y - nfy * 22 + nfx * lat * 0.02;
        this.addParticle({
          x: bx, y: by, vx: -nfx * 36 + (Math.random() - 0.5) * 40 - nfy * lat * 0.16,
          vy: -nfy * 36 + (Math.random() - 0.5) * 40 + nfx * lat * 0.16,
          life: 0.42, size: 7, color: 'rgba(255,255,255,0.5)', shape: 'smoke', drag: 1.5
        });
      }
    }

    k.x += k.vx * dt;
    k.y += k.vy * dt;
    this.trackPlayer(k, dt);

    if (wasSpin && k.spin <= 0) {
      k.angle = k.spinBase;
      const nfx = Math.cos(k.angle), nfy = Math.sin(k.angle);
      let fwd = k.vx * nfx + k.vy * nfy, lat = -k.vx * nfy + k.vy * nfx;
      lat *= 0.25;
      k.vx = nfx * fwd - nfy * lat; k.vy = nfy * fwd + nfx * lat;
      k.speed = fwd;
    }
  }

  trackPlayer(k, dt) {
    const g = this.geom, step = g.step, L = this.L;
    const ns = nearestSample(g, k.x, k.y, k.hint, 16);
    k.hint = ns.index;
    const S = g.samples[ns.index];
    let local = ((k.x - S.x) * S.tx + (k.y - S.y) * S.ty) / step;
    local = clamp(local, -0.5, 0.5);
    const s = this._mod((ns.index + local) * step);
    k.raceDist += wrapDelta(s - k.lastS, L);
    k.lastS = s;
    k.lateral = ns.lateral;

    // Physical guardrail: cars stay on the road and slide along the barrier.
    const limit = this.half - 9;
    if (Math.abs(ns.lateral) > limit) {
      const sgn = Math.sign(ns.lateral);
      const over = sgn * (Math.abs(ns.lateral) - limit);
      k.x -= S.nx * over; k.y -= S.ny * over;
      k.lateral = sgn * limit;
      const nx = S.nx * sgn, ny = S.ny * sgn; // outward wall normal
      const vn = k.vx * nx + k.vy * ny;
      if (vn > 0) {
        // Cancel outward momentum, keep tangential glide.
        k.vx -= nx * vn * 1.08;
        k.vy -= ny * vn * 1.08;
      }
      const fric = Math.max(0.93, 1 - 0.65 * dt);
      k.vx *= fric; k.vy *= fric;
      k.speed = k.vx * Math.cos(k.angle) + k.vy * Math.sin(k.angle);
      if (Math.hypot(k.vx, k.vy) > 150 && this.frame % 4 === 0) this.emitSparks(k.x, k.y, 2);
    }
  }

  autoPilot(k, dt) {
    k.spin = 0;
    k.speed = Math.max(190, k.speed - 460 * dt);
    k.raceDist += k.speed * dt;
    k.lastS = this._mod(k.raceDist);
    const p = pointAt(this.geom, k.raceDist, clamp(k.lateral, -this.half + 30, this.half - 30));
    k.x = p.x; k.y = p.y;
    k.angle += angleDiff(p.angle + Math.sin(this.time * 9) * 0.16, k.angle) * Math.min(1, 10 * dt);
    k.steerVis = Math.sin(this.time * 7) * 0.5;
  }

  updateAI(dt) {
    const g = this.geom, L = this.L, half = this.half, p = this.player, t = this.time;
    const total = this.totalDist;
    for (const k of this.karts) {
      if (k.isPlayer) continue;
      this._tickTimers(k, dt);

      const boostMult = k.star > 0 ? 1.26 : (k.boost > 0 ? 1.32 : 1);
      const ia = Math.floor(this._mod(k.raceDist + 140, L) / g.step) % g.n;
      const ib = Math.floor(this._mod(k.raceDist + 250, L) / g.step) % g.n;
      const cv = (g.samples[ia].curv + g.samples[ib].curv) / 2;

      let target = k.baseMax * boostMult;
      if (k.finished) {
        target = 175;
      } else {
        const gap = k.raceDist - p.raceDist;
        // Rubber-banding keeps the pack close without feeling unfair.
        if (gap > 100) target *= 1 - clamp((gap - 100) / 1500, 0, 0.22);
        else if (gap < -100) target *= 1 + clamp((-gap - 100) / 1100, 0, 0.26);
        target *= 1 - clamp(Math.abs(cv) * 95, 0, 0.18);
        if (k.spin > 0) target = 75;
      }

      const acc = target > k.speed ? k.accel * (boostMult > 1 ? 1.5 : 1) : 420;
      k.speed += clamp(target - k.speed, -acc * dt, acc * dt);
      if (k.speed < 0) k.speed = 0;
      k.raceDist += k.speed * dt;

      if (!k.finished && k.raceDist >= total) {
        const over = k.raceDist - total;
        k.finished = true;
        k.finishTime = this.raceTime - over / Math.max(120, k.speed);
      }

      let targetLat = k.aiOffset + Math.sin(t * 0.75 + k.aiPhase) * 11;
      if (!k.finished) targetLat += clamp(cv * 7000, -28, 28);
      // Rivals steer toward power-up boxes when they have a free item slot.
      if (!k.item && !k.finished && k.itemCooldown <= 0) {
        let want = null, wg = 135;
        for (const b of this.boxes) {
          if (!b.active) continue;
          const gapB = wrapDelta(b.raceDist - k.raceDist, this.L);
          if (gapB > 8 && gapB < wg) { wg = gapB; want = b; }
        }
        if (want) targetLat = want.lateral + clamp(k.aiOffset * 0.3, -10, 10);
      }
      for (const h of this.hazards) {
        if (h.dead || (h.kind !== 'oil' && h.kind !== 'bomb')) continue;
        const gapH = wrapDelta(h.raceDist - k.raceDist, L);
        if (gapH > 5 && gapH < 240 && Math.abs(h.lateral - targetLat) < 58) {
          let dir = h.lateral > 0 ? -1 : 1;
          if (Math.abs(h.lateral + dir * 72) > half - 26) dir = -dir;
          targetLat = clamp(h.lateral + dir * 72, -(half - 27), half - 27);
        }
      }
      targetLat = clamp(targetLat, -(half - 27), half - 27);
      const oldLat = k.lateral;
      const latSpeed = k.finished ? 40 : 108;
      k.lateral += clamp(targetLat - k.lateral, -latSpeed * dt, latSpeed * dt);
      const latV = (k.lateral - oldLat) / Math.max(dt, 1e-4);

      const pt = pointAt(g, k.raceDist, k.lateral);
      k.x = pt.x; k.y = pt.y;
      k.spinAngle = k.spin > 0 ? k.spinAngle + dt * 11 : k.spinAngle;
      k.angle = pt.angle + (k.spin > 0 ? k.spinAngle : clamp(latV / Math.max(160, k.speed), -0.3, 0.3));
      k.steerVis = clamp(latV / 70, -1, 1);

      if (k.item && !k.finished && k.spin <= 0 && k.itemCooldown <= 0) {
        k.aiItemTimer -= dt;
        if (k.aiItemTimer <= 0) {
          if (this.aiWantsUse(k)) this.applyItem(k);
          else k.aiItemTimer = 0.7;
        }
      }

      // Boost exhaust puffs.
      if (k.boost > 0 && !k.finished && this.frame % 3 === 0) {
        const bx = k.x - Math.cos(k.angle) * 25, by = k.y - Math.sin(k.angle) * 25;
        this.addParticle({ x: bx, y: by, vx: -Math.cos(k.angle) * 70 + (Math.random() - 0.5) * 40, vy: -Math.sin(k.angle) * 70 + (Math.random() - 0.5) * 40, life: 0.32, size: 5, color: k.boostType === 'star' ? '#FFD23F' : '#FF9F1C', shape: 'circle', drag: 2 });
      }
    }
  }

  aiWantsUse(k) {
    const it = k.item;
    if (it === 'nitro' || it === 'star') return true;
    if (it === 'oil' || it === 'bomb') {
      for (const o of this.karts) {
        if (o === k) continue;
        const gap = wrapDelta(k.raceDist - o.raceDist, this.L);
        if (gap > 15 && gap < 560) return true;
      }
      return Math.random() < 0.02;
    }
    if (it === 'rocket' || it === 'seeker') {
      for (const o of this.karts) {
        if (o === k || o.finished) continue;
        const gap = wrapDelta(o.raceDist - k.raceDist, this.L);
        if (gap > 20 && gap < 860) return true;
      }
    }
    return false;
  }

  updateBoxes(dt) {
    for (const b of this.boxes) {
      if (!b.active) {
        b.respawn -= dt;
        if (b.respawn <= 0) { b.active = true; b.pop = 1; }
        continue;
      }
      if (b.pop > 0) b.pop = Math.max(0, b.pop - dt * 3);
      const pt = pointAt(this.geom, b.raceDist, b.lateral);
      for (const k of this.karts) {
        if (k.finished || k.item || k.itemCooldown > 0) continue;
        const dx = k.x - pt.x, dy = k.y - pt.y;
        if (dx * dx + dy * dy < 31 * 31) {
          k.item = this.pickItem(k);
          k.itemCooldown = 0.4;
          if (k.isPlayer) {
            this.sound.pickup?.();
            const meta = CAR_ITEMS[k.item];
            this.onToast(`${ITEM_ICON[k.item]} ${meta.name}!`, 'item');
            this.floaters.push({ x: pt.x, y: pt.y - 22, text: meta.name, color: meta.color, life: 1, maxLife: 1 });
          } else {
            k.aiItemTimer = 1.3 + Math.random() * 2.6;
          }
          b.active = false; b.respawn = 3.6; b.pop = 0;
          this.emitBurst(pt.x, pt.y, 9, ['#FFFFFF', '#FFD23F', '#FF5FA2', CAR_ITEMS[k.item].color], 170, 4.5, 0.45);
          break;
        }
      }
    }
  }

  pickItem(k) {
    if (this.trial) return null;
    const pool = k.place === 1
      ? ['bomb', 'bomb', 'oil', 'oil', 'rocket', 'seeker', 'nitro', 'star']
      : ['bomb', 'rocket', 'rocket', 'rocket', 'oil', 'seeker', 'seeker', 'nitro', 'star'];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  spawnShot(kind, k, extra = {}) {
    const lat = clamp(k.lateral, -(this.half - 26), this.half - 26);
    const rd = k.raceDist + (kind === 'seeker' ? 40 : 46);
    const p = pointAt(this.geom, rd, lat);
    this.shots.push({
      kind, raceDist: rd, lateral: lat, owner: k, speed: Math.max(300, k.speed) + (kind === 'seeker' ? 640 : 560),
      life: kind === 'seeker' ? 5.0 : 2.8, target: extra.target || null, dead: false,
      x: p.x, y: p.y, angle: p.angle, trail: 0
    });
  }

  applyItem(k) {
    const item = k.item;
    if (!item) return;
    k.item = null;
    k.itemCooldown = 0.6;
    const lat = clamp(k.lateral, -(this.half - 26), this.half - 26);
    if (item === 'bomb') {
      const rd = k.raceDist - 48;
      const p = pointAt(this.geom, rd, lat);
      this.hazards.push({ kind: 'bomb', raceDist: rd, lateral: lat, fuse: 1.15, life: 1.15, owner: k, dead: false, x: p.x, y: p.y, seed: 0 });
      if (k.isPlayer) this.sound.use?.();
    } else if (item === 'oil') {
      const rd = k.raceDist - 58;
      const p = pointAt(this.geom, rd, lat);
      this.hazards.push({ kind: 'oil', raceDist: rd, lateral: lat, life: 8, arm: 0.75, owner: k, radius: 46, dead: false, x: p.x, y: p.y, seed: Math.random() * 10 });
      if (k.isPlayer) this.sound.use?.();
    } else if (item === 'nitro') {
      k.boost = 2.0; k.boostType = 'nitro';
      if (k.isPlayer) { this.sound.boost?.(); this.onToast('⚡ NITRO!', 'boost'); this.emitBoostBurst(k); }
    } else if (item === 'star') {
      k.star = 4.8; k.boost = 4.8; k.boostType = 'star';
      if (k.isPlayer) { this.sound.boost?.(); this.onToast('⭐ STAR POWER!', 'boost'); this.emitBoostBurst(k); }
    } else if (item === 'rocket') {
      this.spawnShot('rocket', k);
      if (k.isPlayer) this.sound.use?.();
    } else if (item === 'seeker') {
      let best = null, bg = Infinity;
      for (const o of this.karts) {
        if (o === k || o.finished) continue;
        const gap = wrapDelta(o.raceDist - k.raceDist, this.L);
        if (gap > 5 && gap < bg && gap < this.L * 0.49) { bg = gap; best = o; }
      }
      this.spawnShot('seeker', k, { target: best });
      if (k.isPlayer) { this.sound.use?.(); if (best) this.onToast(`🎯 Locked on ${best.name}!`, 'item'); }
    }
  }

  useItem() {
    if (this.trial) return false;
    if (this.state !== 'racing' && this.state !== 'finishing') return false;
    const k = this.player;
    if (!k.item || k.itemCooldown > 0 || k.spin > 0 || k.finished) return false;
    this.applyItem(k);
    return true;
  }

  updateHazards(dt) {
    for (const h of this.hazards) {
      if (h.dead) continue;
      const pt = pointAt(this.geom, h.raceDist, h.lateral);
      h.x = pt.x; h.y = pt.y;
      if (h.kind === 'bomb') {
        h.fuse -= dt;
        if (h.fuse <= 0) { h.dead = true; this.explodeBomb(h); }
      } else if (h.kind === 'oil') {
        h.life -= dt; h.arm = Math.max(0, h.arm - dt);
        if (h.life <= 0) { h.dead = true; continue; }
        for (const k of this.karts) {
          if (k.finished || k.star > 0 || k.oilGrace > 0) continue;
          if (k === h.owner && h.arm > 0) continue;
          const dx = k.x - h.x, dy = k.y - h.y;
          if (dx * dx + dy * dy < h.radius * h.radius) {
            k.oilGrace = 1.6;
            this.spinOut(k, 0.95, 'slip');
            this.emitBurst(k.x, k.y, 8, ['#9B6BFF', '#3A2A5C', '#E4D5FF'], 150, 4, 0.42);
          }
        }
      }
    }
    this.hazards = this.hazards.filter(h => !h.dead);
  }

  explodeBomb(h) {
    this.sound.explode?.();
    if (this.player) this.shake = Math.max(this.shake, 16);
    this.emitBurst(h.x, h.y, 34, ['#FFE14D', '#FF9F1C', '#FF5A3C', '#5A3A55', '#FFFFFF'], 380, 7, 0.65);
    this.addParticle({ x: h.x, y: h.y, life: 0.45, size: 146, color: '#FFB347', shape: 'ring' });
    for (const k of this.karts) {
      if (k.finished) continue;
      const dx = k.x - h.x, dy = k.y - h.y;
      if (dx * dx + dy * dy < 146 * 146) {
        const hit = this.spinOut(k, 1.5, 'blast');
        if (hit && k.isPlayer) { k.x += dx * 0.03; k.y += dy * 0.03; }
      }
    }
  }

  updateShots(dt) {
    for (const s of this.shots) {
      if (s.dead) continue;
      s.life -= dt;
      if (s.life <= 0) {
        s.dead = true;
        this.emitBurst(s.x, s.y, 6, ['#FFFFFF', '#FFD23F'], 120, 3.5, 0.35);
        continue;
      }
      s.raceDist += s.speed * dt;
      if (s.kind === 'seeker' && s.target && !s.target.finished) {
        s.lateral += clamp(s.target.lateral - s.lateral, -1, 1) * 270 * dt;
      }
      s.lateral = clamp(s.lateral, -(this.half - 14), this.half - 14);
      const pt = pointAt(this.geom, s.raceDist, s.lateral);
      s.x = pt.x; s.y = pt.y; s.angle = pt.angle;
      if (s.kind === 'seeker' && this.frame % 2 === 0) {
        this.addParticle({ x: pt.x - Math.cos(pt.angle) * 16, y: pt.y - Math.sin(pt.angle) * 16, vx: -Math.cos(pt.angle) * 30 + (Math.random() - 0.5) * 24, vy: -Math.sin(pt.angle) * 30 + (Math.random() - 0.5) * 24, life: 0.3, size: 4, color: '#38D996', shape: 'circle', drag: 2 });
      }
      for (const k of this.karts) {
        if (k === s.owner || k.finished) continue;
        if (s.kind === 'seeker' && s.target && k !== s.target) continue;
        const dx = k.x - s.x, dy = k.y - s.y;
        if (dx * dx + dy * dy < 36 * 36) {
          if (k.star > 0) {
            this.emitBurst(s.x, s.y, 10, ['#FFD23F', '#FFFFFF', '#FF8A3C'], 190, 4, 0.4);
            s.dead = true; break;
          }
          const hit = this.spinOut(k, s.kind === 'seeker' ? 1.7 : 1.35, 'hit');
          this.emitBurst(s.x, s.y, 16, ['#FFD23F', '#FF7A3C', '#FF4D4D', '#FFFFFF'], 270, 5, 0.5);
          s.dead = true;
          if (hit && k.isPlayer) this.sound.hit?.();
          else if (hit) this.sound.hit?.();
          break;
        }
      }
    }
    this.shots = this.shots.filter(s => !s.dead);
  }

  spinOut(k, dur, cause) {
    if (k.star > 0 || k.finished) return false;
    if (k.spin > 0) { k.spin = Math.max(k.spin, k.isPlayer ? dur : dur * 0.72); return false; }
    k.spin = k.isPlayer ? dur : dur * 0.72;
    k.hitFlash = 1;
    if (k.boostType === 'nitro') { k.boost = 0; k.boostType = null; }
    if (k.isPlayer) {
      k.spinBase = k.angle;
      k.speed *= 0.3;
      k.vx *= 0.3; k.vy *= 0.3;
      this.shake = Math.max(this.shake, 11);
      this.sound.hit?.();
      this.onToast(cause === 'slip' ? '💦 Slipped on oil!' : cause === 'star' ? '💫 Bumped a star!' : '💥 Spun out!', 'bad');
      this.emitBurst(k.x, k.y, 12, ['#FFD23F', '#FF7A3C', '#FFFFFF'], 210, 5, 0.45);
    } else {
      k.speed *= 0.35;
    }
    return true;
  }

  resolveCollisions(dt) {
    const p = this.player, karts = this.karts;
    const bump = (k, nx, ny, overlap) => {
      const side = (k.lateral - p.lateral) >= 0 ? 1 : -1;
      k.lateral = clamp(k.lateral + side * 55 * dt, -(this.half - 27), this.half - 27);
    };
    for (const k of karts) {
      if (k.isPlayer) continue;
      const dx = k.x - p.x, dy = k.y - p.y, d2 = dx * dx + dy * dy;
      if (d2 >= 38 * 38 || d2 < 0.0001) continue;
      const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, overlap = 38 - d;
      if (p.star > 0 && k.star <= 0) {
        if (this.spinOut(k, 1.1, 'star')) {
          this.sound.hit?.();
          this.emitBurst(k.x, k.y, 12, ['#FFD23F', '#FFFFFF', '#FF8A3C'], 230, 5, 0.45);
        }
      } else if (k.star > 0 && p.star <= 0) {
        if (this.spinOut(p, 1.1, 'star')) { p.x -= nx * overlap * 0.4; p.y -= ny * overlap * 0.4; }
      } else if (p.spin <= 0) {
        p.x -= nx * overlap * 0.5; p.y -= ny * overlap * 0.5;
        p.speed *= 1 - 1.1 * dt;
        p.vx *= 1 - 1.1 * dt; p.vy *= 1 - 1.1 * dt;
        bump(k, nx, ny, overlap);
        if (this.frame % 6 === 0) this.emitSparks((p.x + k.x) / 2, (p.y + k.y) / 2, 1);
      }
    }
    // Rival-rival soft separation (keeps the pack from stacking).
    for (let i = 0; i < karts.length - 1; i++) {
      for (let j = i + 1; j < karts.length - 1; j++) {
        const a = karts[i], b = karts[j];
        const dx = b.x - a.x, dy = b.y - a.y;
        if (dx * dx + dy * dy < 34 * 34) {
          const dir = a.lateral <= b.lateral ? -1 : 1;
          a.lateral = clamp(a.lateral + dir * 26 * dt, -(this.half - 27), this.half - 27);
          b.lateral = clamp(b.lateral - dir * 26 * dt, -(this.half - 27), this.half - 27);
        }
      }
    }
  }

  updateRanking() {
    const sorted = [...this.karts].sort((a, b) => {
      if (a.finished && b.finished) return a.finishTime - b.finishTime;
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.raceDist - a.raceDist;
    });
    sorted.forEach((k, i) => { k.place = i + 1; });
  }

  checkFinish() {
    const p = this.player;
    if (p.finished) return;
    const lapNow = Math.floor(Math.max(0, p.raceDist) / this.L);
    if (lapNow !== this.lastLapShown && lapNow >= 1 && lapNow < LAPS) {
      this.lastLapShown = lapNow;
      this.sound.lap?.();
      if (lapNow === LAPS - 1) this.onBanner('FINAL LAP!', 'final');
      else this.onBanner(`LAP ${lapNow + 1}`, 'lap');
    }
    if (p.raceDist >= this.totalDist) {
      p.finished = true;
      p.finishTime = this.raceTime;
      p.star = 0; p.boost = 0; p.boostType = null; p.spin = 0;
      this.state = 'finishing';
      this.finishTimer = 1.7;
      this.shake = Math.max(this.shake, 9);
      this.sound.finish?.(p.place);
      this.onBanner('FINISH!', 'finish');
      this.emitConfetti(p.x, p.y, 90);
    }
  }

  finalize() {
    const total = this.totalDist;
    for (const k of this.karts) {
      if (k.finishTime == null) {
        const remaining = Math.max(0, total - k.raceDist);
        const sp = Math.max(160, k.isPlayer ? 280 : (k.speed || 260));
        k.finishTime = this.raceTime + remaining / sp;
      }
    }
    const order = [...this.karts].sort((a, b) => a.finishTime - b.finishTime);
    order.forEach((k, i) => { k.place = i + 1; });
    this.sound.engineStop?.();
    this.onFinish({
      track: this.track,
      mode: this.mode,
      stage: this.stage,
      isBoss: this.isBoss,
      bossName: this.isBoss ? (CAREER_BOSSES[this.track.id]?.name || 'Boss') : null,
      placement: this.player.place,
      time: this.player.finishTime,
      targetTime: this.track.targetTime,
      standings: order.map(k => ({
        name: k.name, isPlayer: k.isPlayer, place: k.place, time: k.finishTime,
        isBoss: !!k.isBoss,
        color: k.isPlayer ? k.car.palette.body : k.color
      }))
    });
  }

  updateCamera(dt) {
    const p = this.player;
    const cinematic = this.cinematic && (this.state === 'racing' || this.state === 'finishing' || this.state === 'countdown');
    if (cinematic) {
      // Cinematic mode: angled chase view, dynamic zoom and racing-line swing.
      const speedRatio = clamp(Math.hypot(p.vx || 0, p.vy || 0) / Math.max(1, p.maxSpeed), 0, 1.4);
      const steer = p.steerVis || 0;
      const angTarget = clamp(-steer * 0.17 + Math.sin(this.time * 0.55) * 0.035, -0.19, 0.19);
      this.camAngle = lerp(this.camAngle, angTarget, 1 - Math.exp(-2.4 * dt));
      const zoomTarget = this.baseZoom * (1.07 - 0.15 * Math.min(1, speedRatio) + Math.sin(this.time * 0.8) * 0.022);
      this.zoom = lerp(this.zoom, zoomTarget, 1 - Math.exp(-2.2 * dt));
      const look = clamp(Math.hypot(p.vx || 0, p.vy || 0) * 0.34, 20, 170);
      const swing = Math.sin(this.time * 0.45) * 26;
      const tx = p.x + Math.cos(p.angle) * look - Math.sin(p.angle) * swing;
      const ty = p.y + Math.sin(p.angle) * look + Math.cos(p.angle) * swing;
      const f = 1 - Math.exp(-3.4 * dt);
      this.cam.x = lerp(this.cam.x, tx, f);
      this.cam.y = lerp(this.cam.y, ty, f);
    } else {
      this.camAngle = lerp(this.camAngle || 0, 0, 1 - Math.exp(-6 * dt));
      if (Math.abs(this.camAngle) < 0.001) this.camAngle = 0;
      if (Math.abs(this.zoom - this.baseZoom) > 0.001) {
        this.zoom = lerp(this.zoom, this.baseZoom, 1 - Math.exp(-5 * dt));
      } else this.zoom = this.baseZoom;
      const look = clamp((p.speed || 0) * 0.22, -30, 90);
      const tx = p.x + Math.cos(p.angle) * look, ty = p.y + Math.sin(p.angle) * look;
      const f = 1 - Math.exp(-5.5 * dt);
      this.cam.x = lerp(this.cam.x, tx, f);
      this.cam.y = lerp(this.cam.y, ty, f);
    }
    this.clampCamera();
  }

  updateHud() {
    const p = this.player;
    const lap = p.finished ? LAPS : clamp(Math.floor(Math.max(0, p.raceDist) / this.L) + 1, 1, LAPS);
    const meta = p.item ? CAR_ITEMS[p.item] : null;
    this.onHud({
      state: this.state, countdown: this.countdown, intro: this.intro, lap, totalLaps: LAPS,
      place: p.place, total: this.karts.length, time: this.raceTime,
      mode: this.mode, target: this.track.targetTime || 0,
      stage: this.stage, isBoss: this.isBoss, night: this.night, cinematic: this.cinematic,
      boxesEnabled: this.boxesEnabled,
      item: p.item, itemName: meta ? meta.name : '', itemColor: meta ? meta.color : '#FFD23F',
      boost: p.star > 0 ? 2 : p.boost > 0 ? 1 : 0
    });
  }

  // ============================================================
  // EFFECTS
  // ============================================================
  addParticle(p) {
    const life = p.life ?? 0.5;
    this.particles.push({
      vx: 0, vy: 0, size: 4, color: '#fff', shape: 'circle', drag: 2.2, grav: 0,
      rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 10, ...p, life, maxLife: p.maxLife ?? life
    });
    if (this.particles.length > 460) this.particles.splice(0, this.particles.length - 460);
  }

  emitBurst(x, y, count, colors, speed, size, life) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * TAU, sp = speed * (0.3 + Math.random() * 0.8);
      this.addParticle({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, size: size * (0.5 + Math.random() * 0.8),
        color: colors[(Math.random() * colors.length) | 0], shape: 'circle', life: life * (0.6 + Math.random() * 0.7)
      });
    }
  }

  emitSparks(x, y, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * TAU, sp = 120 + Math.random() * 160;
      this.addParticle({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, size: 3 + Math.random() * 2.5, color: Math.random() > 0.5 ? '#FFE14D' : '#FF9F1C', shape: 'spark', life: 0.28, drag: 3 });
    }
  }

  emitBoostBurst(k) {
    const cols = k.boostType === 'star' ? ['#FFD23F', '#FFFFFF', '#FF9F1C', '#FF5FA2'] : ['#FFD23F', '#FF9F1C', '#FF5A3C', '#FFFFFF'];
    for (let i = 0; i < 18; i++) {
      const a = k.angle + Math.PI + (Math.random() - 0.5) * 1.5, sp = 160 + Math.random() * 260;
      this.addParticle({ x: k.x - Math.cos(k.angle) * 22, y: k.y - Math.sin(k.angle) * 22, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, size: 4 + Math.random() * 4, color: cols[(Math.random() * cols.length) | 0], shape: 'circle', life: 0.5, drag: 3 });
    }
  }

  emitConfetti(x, y, count) {
    const cols = ['#FF4D8D', '#FFC53D', '#31E6FF', '#7B4DFF', '#3DDC97', '#FFFFFF', '#FF7A3C'];
    for (let i = 0; i < count; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, sp = 180 + Math.random() * 380;
      this.addParticle({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, size: 5 + Math.random() * 5, color: cols[(Math.random() * cols.length) | 0], shape: 'confetti', life: 1.2 + Math.random() * 0.8, drag: 1.2, grav: 260, vr: (Math.random() - 0.5) * 16 });
    }
  }

  updateEffects(dt) {
    this.shake = Math.max(0, this.shake - dt * 34);
    for (const p of this.particles) {
      p.life -= dt;
      const drag = Math.exp(-p.drag * dt);
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= drag; p.vy = p.vy * drag + p.grav * dt;
      p.rot += p.vr * dt;
    }
    if (this.particles.length) this.particles = this.particles.filter(p => p.life > 0);
    for (const f of this.floaters) { f.life -= dt; f.y -= 26 * dt; }
    if (this.floaters.length) this.floaters = this.floaters.filter(f => f.life > 0);

    const p = this.player;
    if (this.state === 'racing' && p.star > 0 && this.frame % 2 === 0) {
      const a = Math.random() * TAU, r = 22 + Math.random() * 16;
      this.addParticle({ x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r, vx: Math.cos(a) * 40, vy: Math.sin(a) * 40 - 30, size: 4 + Math.random() * 3, color: `hsl(${(this.time * 300 + Math.random() * 90) % 360},100%,72%)`, shape: 'circle', life: 0.5, drag: 1.5 });
    }
    if (this.state === 'racing' && p.boost > 0 && p.boostType === 'nitro' && this.frame % 2 === 0) {
      const bx = p.x - Math.cos(p.angle) * 24, by = p.y - Math.sin(p.angle) * 24;
      this.addParticle({ x: bx + (Math.random() - 0.5) * 8, y: by + (Math.random() - 0.5) * 8, vx: -Math.cos(p.angle) * 80 + (Math.random() - 0.5) * 50, vy: -Math.sin(p.angle) * 80 + (Math.random() - 0.5) * 50, size: 5 + Math.random() * 4, color: Math.random() > 0.4 ? '#FF9F1C' : '#FFE14D', shape: 'circle', life: 0.34, drag: 2.4 });
    }
  }

  // ============================================================
  // DRAW
  // ============================================================
  draw() {
    const ctx = this.ctx, { w, h, dpr, zoom } = this;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0E0A24';
    ctx.fillRect(0, 0, w, h);

    const sh = this.shake > 0.3 ? this.shake : 0;
    const shx = (Math.random() - 0.5) * sh, shy = (Math.random() - 0.5) * sh;
    const angle = this.camAngle || 0;
    const cosA = Math.abs(Math.cos(angle)), sinA = Math.abs(Math.sin(angle));
    const vw = (w * cosA + h * sinA) / zoom + 4;
    const vh = (w * sinA + h * cosA) / zoom + 4;
    const sw = Math.min(WORLD.w, vw), sh2 = Math.min(WORLD.h, vh);
    const sx = clamp(this.cam.x - sw / 2, 0, Math.max(0, WORLD.w - sw));
    const sy = clamp(this.cam.y - sh2 / 2, 0, Math.max(0, WORLD.h - sh2));
    ctx.imageSmoothingEnabled = true;

    // Blit only the visible slice of the prerendered world, with optional cinematic rotation.
    ctx.save();
    ctx.translate(w / 2 + shx, h / 2 + shy);
    if (angle) ctx.rotate(angle);
    ctx.scale(zoom, zoom);
    ctx.translate(-this.cam.x, -this.cam.y);
    ctx.drawImage(this.world, sx, sy, sw, sh2, sx, sy, sw, sh2);
    ctx.restore();

    // Night-time darkening over the world; headlights are added on top in world space.
    const night = this.night;
    if (night > 0.015) {
      ctx.fillStyle = `rgba(4,7,30,${0.5 * night})`;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.save();
    ctx.translate(w / 2 + shx, h / 2 + shy);
    if (angle) ctx.rotate(angle);
    ctx.scale(zoom, zoom);
    ctx.translate(-this.cam.x, -this.cam.y);

    if (night > 0.015) this.drawNightLights(ctx, night);
    this.drawBarriers(ctx);
    this.drawHazards(ctx);
    this.drawBoxes(ctx);

    const sorted = [...this.karts].sort((a, b) => a.y - b.y);
    for (const k of sorted) this.drawKartFx(ctx, k);
    this.drawShots(ctx);
    this.drawParticles(ctx);
    this.drawFloaters(ctx);
    ctx.restore();

    this.drawMinimap();
  }

  drawNightLights(ctx, night) {
    const sprite = lightPoolSprite();
    const viewR = Math.hypot(this.w, this.h) / (this.zoom * 2) + 110;
    const cx = this.cam.x, cy = this.cam.y;
    const S = this.geom.samples, n = this.geom.n;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Track-side lamps: cached light sprite, culled to the visible area.
    for (let i = 0; i < n; i += 28) {
      const s = S[i];
      for (const side of [-1, 1]) {
        const lx = s.x + s.nx * side * (this.half + 22), ly = s.y + s.ny * side * (this.half + 22);
        if (Math.abs(lx - cx) > viewR || Math.abs(ly - cy) > viewR) continue;
        if (sprite) {
          ctx.globalAlpha = 0.15 * night;
          ctx.drawImage(sprite, lx - 58, ly - 58, 116, 116);
          ctx.globalAlpha = 1;
        }
        // Tiny lamp fixture.
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = 'rgba(26,28,46,0.9)';
        ctx.beginPath(); ctx.arc(lx, ly, 3.6, 0, TAU); ctx.fill();
        ctx.fillStyle = `rgba(255,244,190,${0.5 + 0.45 * night})`;
        ctx.beginPath(); ctx.arc(lx, ly, 2, 0, TAU); ctx.fill();
        ctx.globalCompositeOperation = 'lighter';
      }
    }

    // Compact flat headlight cones and cached road pools cast by every kart.
    for (const k of this.karts) {
      if (Math.abs(k.x - cx) > viewR + 140 || Math.abs(k.y - cy) > viewR + 140) continue;
      const reach = 128;
      ctx.save();
      ctx.translate(k.x, k.y);
      ctx.rotate(k.angle);
      ctx.fillStyle = `rgba(255,246,198,${0.13 * night})`;
      for (const sy of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(20, sy * 4.5);
        ctx.lineTo(reach, sy * 32);
        ctx.lineTo(reach, sy * 7);
        ctx.lineTo(20, sy * 1.4);
        ctx.closePath(); ctx.fill();
      }
      if (sprite) {
        ctx.globalAlpha = 0.2 * night;
        ctx.drawImage(sprite, 54 - 48, -32, 96, 64);
        ctx.globalAlpha = 0.16 * night;
        ctx.drawImage(sprite, 22 - 24, -24, 48, 48);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  drawBarriers(ctx) {
    const S = this.geom.samples, half = this.half;
    if (!this.barrierRuns || !this.barrierRuns.length) return;
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const side of [-1, 1]) {
      for (const [a, b] of this.barrierRuns) {
        const len = b - a;
        if (len < 2) continue;
        const path = new Path2D();
        for (let i = a; i <= b; i++) {
          const s = S[i % this.geom.n];
          const x = s.x + s.nx * side * (half + 5), y = s.y + s.ny * side * (half + 5);
          if (i === a) path.moveTo(x, y); else path.lineTo(x, y);
        }
        // Hard cel-style shadow, dark outline, bright guardrail and highlight.
        ctx.save();
        ctx.translate(2.5, 3.5); ctx.strokeStyle = 'rgba(8,10,26,0.28)'; ctx.lineWidth = 9; ctx.stroke(path);
        ctx.restore();
        ctx.strokeStyle = '#14152B'; ctx.lineWidth = 8.5; ctx.stroke(path);
        ctx.strokeStyle = side > 0 ? '#FFD23F' : '#FF5A5A'; ctx.lineWidth = 4.2; ctx.stroke(path);
        ctx.strokeStyle = 'rgba(255,255,255,0.72)'; ctx.lineWidth = 1.4; ctx.stroke(path);
        // Posts.
        for (let i = a; i <= b; i += 4) {
          const s = S[i % this.geom.n];
          const x = s.x + s.nx * side * (half + 5), y = s.y + s.ny * side * (half + 5);
          ctx.fillStyle = '#14152B'; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, TAU); ctx.fill();
          ctx.fillStyle = '#FFF3C4'; ctx.beginPath(); ctx.arc(x - 0.6, y - 0.7, 1.4, 0, TAU); ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  drawHazards(ctx) {
    const t = this.time;
    for (const h of this.hazards) {
      if (h.kind === 'oil') {
        const fade = Math.min(1, h.life / 1.2);
        const grow = Math.min(1, (8 - h.life) / 0.3 + 0.2);
        ctx.save();
        ctx.translate(h.x, h.y); ctx.globalAlpha = 0.92 * fade; ctx.rotate(h.seed * 1.3); ctx.scale(grow, grow * 0.76);
        const grd = ctx.createRadialGradient(0, 0, 4, 0, 0, 56);
        grd.addColorStop(0, 'rgba(40,22,78,0.96)');
        grd.addColorStop(0.55, 'rgba(86,48,160,0.9)');
        grd.addColorStop(0.86, 'rgba(155,107,255,0.55)');
        grd.addColorStop(1, 'rgba(155,107,255,0)');
        ctx.fillStyle = grd; ctx.beginPath(); ctx.ellipse(0, 0, 56, 42, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(226,208,255,0.6)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
          const a = h.seed * 2 + i * 2.1 + t * 0.5;
          ctx.beginPath(); ctx.ellipse(Math.cos(a) * 14, Math.sin(a) * 9, 15, 7, a, 0, Math.PI * 1.05); ctx.stroke();
        }
        ctx.restore();
      } else if (h.kind === 'bomb') {
        const prog = clamp(1 - h.fuse / 1.15, 0, 1);
        const blink = Math.sin(h.fuse * 34) > 0;
        ctx.save();
        ctx.strokeStyle = `rgba(255,90,90,${0.3 + 0.5 * prog})`; ctx.lineWidth = 3.5;
        ctx.setLineDash([8, 8]); ctx.lineDashOffset = -t * 46;
        ctx.beginPath(); ctx.arc(h.x, h.y, 20 + prog * 18, 0, TAU); ctx.stroke();
        ctx.setLineDash([]);
        ctx.translate(h.x, h.y);
        ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(2, 6, 14, 10, 0, 0, TAU); ctx.fill();
        const grad = ctx.createRadialGradient(-4, -5, 2, 0, 0, 15);
        grad.addColorStop(0, '#646a92'); grad.addColorStop(0.5, '#282c4a'); grad.addColorStop(1, '#101226');
        ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#0b0d1c'; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.strokeStyle = '#c8a26a'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(3, -11); ctx.quadraticCurveTo(10, -19, 7, -24); ctx.stroke();
        ctx.fillStyle = blink ? '#FFF4B0' : '#FF8A1F';
        ctx.shadowColor = '#FFB020'; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(7, -25, 4.2, 0, TAU); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(255,255,255,0.24)'; ctx.beginPath(); ctx.ellipse(-5, -6, 4.5, 2.8, -0.6, 0, TAU); ctx.fill();
        ctx.restore();
      }
    }
  }

  drawBoxes(ctx) {
    const t = this.time;
    for (const b of this.boxes) {
      if (!b.active) continue;
      const pt = pointAt(this.geom, b.raceDist, b.lateral);
      const bob = Math.sin(t * 3 + b.phase) * 3.5;
      const pop = b.pop > 0 ? 1 + b.pop * 0.35 : 1;
      ctx.save();
      ctx.translate(pt.x, pt.y + bob);
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 36);
      glow.addColorStop(0, 'rgba(255,255,255,0.4)');
      glow.addColorStop(0.5, 'rgba(123,77,255,0.28)');
      glow.addColorStop(1, 'rgba(123,77,255,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, 36, 0, TAU); ctx.fill();
      ctx.rotate(Math.sin(t * 1.6 + b.phase) * 0.17);
      ctx.scale(pop, pop);
      rr(ctx, -16, -16, 32, 32, 7);
      const g = ctx.createLinearGradient(-16, -16, 16, 16);
      g.addColorStop(0, '#FFD23F'); g.addColorStop(0.35, '#FF5FA2'); g.addColorStop(0.7, '#7B4DFF'); g.addColorStop(1, '#31E6FF');
      ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.stroke();
      ctx.fillStyle = 'rgba(22,13,56,0.82)'; rr(ctx, -10.5, -10.5, 21, 21, 5.5); ctx.fill();
      ctx.font = '800 21px "Baloo 2", "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFFFF'; ctx.fillText('?', 0, 1.5);
      ctx.restore();
    }
  }

  drawFlames(ctx, k) {
    if (k.boost > 0 && k.boostType === 'nitro') {
      ctx.save();
      ctx.translate(k.x, k.y); ctx.rotate(k.angle); ctx.globalCompositeOperation = 'lighter';
      for (const sy of [-6.5, 6.5]) {
        const len = 20 + Math.sin(this.time * 48 + sy * 2 + (k.isPlayer ? 0 : k.aiPhase)) * 7;
        const grd = ctx.createLinearGradient(-22, 0, -24 - len, 0);
        grd.addColorStop(0, 'rgba(255,244,190,0.96)');
        grd.addColorStop(0.45, 'rgba(255,150,40,0.82)');
        grd.addColorStop(1, 'rgba(255,80,20,0)');
        ctx.fillStyle = grd;
        ctx.beginPath(); ctx.moveTo(-22, sy - 4.6); ctx.lineTo(-24 - len, sy); ctx.lineTo(-22, sy + 4.6); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
  }

  drawKartFx(ctx, k) {
    // Player-only Star Up cosmetic: earned star levels orbit the player's kart.
    const starLevel = k.isPlayer ? (k.car.stars || 0) : 0;
    if (starLevel > 0) {
      ctx.save();
      ctx.translate(k.x, k.y);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < starLevel; i++) {
        const a = this.time * 1.5 + i * (TAU / starLevel);
        const sx = Math.cos(a) * 34, sy = Math.sin(a) * 25;
        const pulse = 0.55 + 0.35 * Math.sin(this.time * 4.5 + i * 1.4);
        ctx.fillStyle = `rgba(255,224,90,${pulse})`;
        ctx.beginPath();
        for (let j = 0; j < 8; j++) {
          const aa = j * Math.PI / 4 + a * 2;
          const rr = (j % 2 ? 1.5 : 4.2) * (0.85 + starLevel * 0.04);
          const px = sx + Math.cos(aa) * rr, py = sy + Math.sin(aa) * rr;
          if (j === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    if (k.star > 0) {
      ctx.save();
      ctx.translate(k.x, k.y); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 50);
      g.addColorStop(0, 'rgba(255,242,160,0.6)'); g.addColorStop(0.5, 'rgba(255,170,60,0.28)'); g.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 50, 0, TAU); ctx.fill();
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = `hsla(${(this.time * 260 + i * 120) % 360},100%,72%,0.88)`;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(0, 0, 35 - i * 6, [35, 25, 15][i], this.time * 3 + i, 0, Math.PI * 1.3); ctx.stroke();
      }
      ctx.restore();
    }
    this.drawFlames(ctx, k);
    let alpha = 1;
    if (k.hitFlash > 0) alpha = 0.72 + 0.28 * Math.sin(this.time * 48);
    drawKart(ctx, k.car, k.x, k.y, k.angle, {
      scale: k.isPlayer ? 0.98 : (k.isBoss ? 1.04 : 0.95), player: k.isPlayer, steer: k.steerVis || 0,
      glow: true, alpha, shadow: true, night: this.night,
      time: this.time + (k.isPlayer ? 0 : (k.aiPhase || 0))
    });
    if (!k.isPlayer) {
      const label = k.isBoss ? `👑 ${k.name}` : k.name;
      ctx.save();
      ctx.font = k.isBoss ? '800 14px "Baloo 2", "Trebuchet MS", sans-serif' : '700 13px "Baloo 2", "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 4; ctx.strokeStyle = k.isBoss ? 'rgba(48,20,4,0.88)' : 'rgba(12,10,34,0.78)'; ctx.lineJoin = 'round';
      ctx.strokeText(label, k.x, k.y - 36);
      ctx.fillStyle = k.isBoss ? '#FFE066' : '#FFFFFF'; ctx.fillText(label, k.x, k.y - 36);
      ctx.restore();
    }
    if (k.isPlayer && k.spin > 0) {
      ctx.save();
      ctx.translate(k.x, k.y - 44);
      ctx.font = '700 18px "Baloo 2", "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center'; ctx.fillStyle = '#FFE14D';
      ctx.fillText('💫', 0, 0);
      ctx.restore();
    }
  }

  drawShots(ctx) {
    // Target lock reticle for homing seekers.
    for (const s of this.shots) {
      if (s.kind === 'seeker' && s.target && !s.target.dead) {
        const tk = s.target;
        ctx.save();
        ctx.translate(tk.x, tk.y); ctx.rotate(this.time * 2.2);
        ctx.strokeStyle = '#38D996'; ctx.lineWidth = 3; ctx.setLineDash([9, 7]);
        ctx.beginPath(); ctx.arc(0, 0, 38 + Math.sin(this.time * 12) * 3, 0, TAU); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#38D996';
        for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.fillRect(-2.5, -44, 5, 12); }
        ctx.restore();
      }
    }
    for (const s of this.shots) {
      ctx.save();
      ctx.translate(s.x, s.y); ctx.rotate(s.angle);
      if (s.kind === 'rocket') {
        const fl = 14 + Math.sin(this.time * 50 + s.life * 10) * 5;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const fg = ctx.createLinearGradient(-12, 0, -12 - fl, 0);
        fg.addColorStop(0, 'rgba(255,224,130,0.95)'); fg.addColorStop(1, 'rgba(255,90,40,0)');
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.moveTo(-10, -6); ctx.lineTo(-12 - fl, 0); ctx.lineTo(-10, 6); ctx.closePath(); ctx.fill();
        ctx.restore();
        ctx.fillStyle = '#F4F7FF';
        ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(8, -7); ctx.lineTo(-10, -7); ctx.lineTo(-12, 0); ctx.lineTo(-10, 7); ctx.lineTo(8, 7); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(10,12,30,0.5)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#FF4D5E';
        ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(9, -6); ctx.lineTo(9, 6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#4DA8FF'; ctx.beginPath(); ctx.arc(2, 0, 4.2, 0, TAU); ctx.fill();
        ctx.fillStyle = '#D93A25';
        ctx.beginPath(); ctx.moveTo(-12, -6); ctx.lineTo(-19, -12); ctx.lineTo(-9, -8); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-12, 6); ctx.lineTo(-19, 12); ctx.lineTo(-9, 8); ctx.closePath(); ctx.fill();
      } else {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 26);
        glow.addColorStop(0, 'rgba(56,217,150,0.7)'); glow.addColorStop(1, 'rgba(56,217,150,0)');
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.fillStyle = '#EFFFF8';
        ctx.beginPath(); ctx.moveTo(19, 0); ctx.lineTo(2, -8); ctx.lineTo(-12, -5); ctx.lineTo(-8, 0); ctx.lineTo(-12, 5); ctx.lineTo(2, 8); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(8,40,30,0.55)'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#38D996';
        ctx.beginPath(); ctx.moveTo(19, 0); ctx.lineTo(4, -6); ctx.lineTo(4, 6); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#FFD23F'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-2, -9); ctx.lineTo(-8, -12); ctx.moveTo(-2, 9); ctx.lineTo(-8, 12); ctx.stroke();
        ctx.fillStyle = '#0E3B2C'; ctx.beginPath(); ctx.arc(6, 0, 2.6, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
  }

  drawParticles(ctx) {
    for (const p of this.particles) {
      const a = clamp(p.life / p.maxLife, 0, 1);
      ctx.save();
      if (p.shape === 'circle' || p.shape === 'smoke') {
        ctx.globalAlpha = a * (p.shape === 'smoke' ? 0.7 : 1);
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (p.shape === 'smoke' ? (1.6 - a * 0.8) : (0.4 + 0.6 * a)), 0, TAU); ctx.fill();
      } else if (p.shape === 'spark') {
        ctx.globalAlpha = a; ctx.strokeStyle = p.color; ctx.lineWidth = p.size * 0.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035); ctx.stroke();
      } else if (p.shape === 'ring') {
        const t = 1 - a;
        ctx.globalAlpha = a * 0.9; ctx.strokeStyle = p.color; ctx.lineWidth = 10 * a + 2;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (0.18 + 0.82 * Math.sqrt(t)), 0, TAU); ctx.stroke();
      } else if (p.shape === 'confetti') {
        ctx.globalAlpha = Math.min(1, a * 2.2);
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size * 0.34, p.size, p.size * 0.68);
      }
      ctx.restore();
    }
  }

  drawFloaters(ctx) {
    for (const f of this.floaters) {
      const a = clamp(f.life / f.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = Math.min(1, a * 1.6);
      ctx.font = '800 20px "Baloo 2", "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(14,10,40,0.82)'; ctx.lineJoin = 'round';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color || '#fff'; ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }
  }

  drawMinimap() {
    if (!this.mctx || !this.minimap) return;
    const ctx = this.mctx, w = this.mw, h = this.mh, dpr = this.dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const s = Math.min((w - 16) / WORLD.w, (h - 12) / WORLD.h);
    const ox = (w - WORLD.w * s) / 2, oy = (h - WORLD.h * s) / 2;
    ctx.save();
    ctx.translate(ox, oy); ctx.scale(s, s);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 92; ctx.stroke(this.geom.path);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 46; ctx.stroke(this.geom.path);
    ctx.restore();
    for (const k of this.karts) {
      const x = ox + k.x * s, y = oy + k.y * s;
      if (k.isPlayer) {
        ctx.fillStyle = '#FFD23F'; ctx.strokeStyle = '#1B1545'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill(); ctx.stroke();
      } else {
        ctx.fillStyle = k.star > 0 ? '#FFD23F' : k.color;
        ctx.beginPath(); ctx.arc(x, y, 3.3, 0, TAU); ctx.fill();
      }
    }
  }
}
