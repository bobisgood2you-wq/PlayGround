// Persistent save data for Turbo Town.
import {
  CARS, SAVE_KEY, PLACEMENT_PRIZES, FIRST_CLEAR_BONUS, DIFFICULTY_BONUS,
  PAINTS, HATS, UNDERGLOWS, SHOP_REFRESH_MS, CAREER_LEVELS, MAX_CAR_STARS,
  FIRST_STAR_LEVEL, STAR_BASE_COST, STAR_COST_STEP, applyPaint,
  underglowById, blueprintCostFor
} from './data.js';

const DAY_NIGHT_MODES = ['day', 'night', 'cycle'];
const CONTROL_MODES = ['buttons', 'joystick'];
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const clampInt = (v, lo, hi, fallback = lo) => {
  const n = Number.isFinite(+v) ? Math.floor(+v) : fallback;
  return Math.max(lo, Math.min(hi, n));
};

const DEFAULTS = {
  coins: 300,
  blueprints: 0,
  car: 'bolt',
  owned: ['bolt', 'mochi', 'ranger'],
  completed: {},
  bestTimes: {},
  trialBest: {},
  trialBeaten: {},
  paints: {},
  hats: {},
  underglows: {},
  stars: {},
  career: {},
  sound: true,
  controls: 'buttons',
  dayNight: 'cycle',
  itemBoxes: true,
  cinematic: false,
  races: 0,
  wins: 0,
  shopOffers: [],
  shopNextRefresh: 0
};

function clone(v) { return JSON.parse(JSON.stringify(v)); }

function load() {
  const fallback = clone(DEFAULTS);
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return fallback;
    const s = { ...fallback, ...parsed };
    const ids = new Set(CARS.map(c => c.id));
    const paidIds = new Set(CARS.filter(c => c.price > 0).map(c => c.id));
    const owned = Array.isArray(s.owned) ? s.owned.filter(id => ids.has(id)) : [];
    for (const c of CARS) if (c.price === 0 && !owned.includes(c.id)) owned.push(c.id);
    s.owned = Array.from(new Set(owned));
    if (!ids.has(s.car) || !s.owned.includes(s.car)) s.car = CARS[0].id;
    s.coins = Number.isFinite(+s.coins) ? Math.max(0, Math.floor(+s.coins)) : DEFAULTS.coins;
    s.blueprints = Number.isFinite(+s.blueprints) ? Math.max(0, Math.floor(+s.blueprints)) : 0;
    s.completed = isObj(s.completed) ? s.completed : {};
    s.bestTimes = isObj(s.bestTimes) ? s.bestTimes : {};
    s.trialBest = isObj(s.trialBest) ? s.trialBest : {};
    s.trialBeaten = isObj(s.trialBeaten) ? s.trialBeaten : {};
    s.sound = s.sound !== false;
    s.controls = CONTROL_MODES.includes(s.controls) ? s.controls : 'buttons';
    s.dayNight = DAY_NIGHT_MODES.includes(s.dayNight) ? s.dayNight : 'cycle';
    s.itemBoxes = s.itemBoxes !== false;
    s.cinematic = s.cinematic === true;
    s.races = Math.max(0, Math.floor(+s.races) || 0);
    s.wins = Math.max(0, Math.floor(+s.wins) || 0);

    const paintIds = new Set(PAINTS.map(p => p.id));
    const paints = {};
    if (isObj(s.paints)) {
      for (const [carId, paintId] of Object.entries(s.paints)) {
        if (ids.has(carId) && paintIds.has(paintId) && paintId !== 'stock') paints[carId] = paintId;
      }
    }
    s.paints = paints;

    const hatIds = new Set(HATS.map(h => h.id));
    const hats = {};
    if (isObj(s.hats)) {
      for (const [carId, hatId] of Object.entries(s.hats)) {
        if (ids.has(carId) && hatIds.has(hatId) && hatId !== 'none') hats[carId] = hatId;
      }
    }
    s.hats = hats;

    const underglowIds = new Set(UNDERGLOWS.map(u => u.id));
    const underglows = {};
    if (isObj(s.underglows)) {
      for (const [carId, glowId] of Object.entries(s.underglows)) {
        if (ids.has(carId) && underglowIds.has(glowId) && glowId !== 'auto') underglows[carId] = glowId;
      }
    }
    s.underglows = underglows;

    const stars = {};
    if (isObj(s.stars)) {
      for (const [carId, count] of Object.entries(s.stars)) {
        if (ids.has(carId)) {
          const n = clampInt(count, 0, MAX_CAR_STARS, 0);
          if (n > 0) stars[carId] = n;
        }
      }
    }
    s.stars = stars;

    const career = {};
    if (isObj(s.career)) {
      for (const [trackId, progress] of Object.entries(s.career)) {
        if (!isObj(progress)) continue;
        const cleared = clampInt(progress.cleared, 0, CAREER_LEVELS, 0);
        const best = {};
        if (isObj(progress.best)) {
          for (const [stage, time] of Object.entries(progress.best)) {
            const st = clampInt(stage, 1, CAREER_LEVELS, 0);
            if (st > 0 && Number.isFinite(+time) && +time > 0) best[st] = +time;
          }
        }
        if (cleared > 0 || Object.keys(best).length) career[trackId] = { cleared, best };
      }
    }
    s.career = career;

    const seen = new Set();
    s.shopOffers = Array.isArray(s.shopOffers)
      ? s.shopOffers
        .filter(o => o && paidIds.has(o.carId) && !seen.has(o.carId) && seen.add(o.carId))
        .map(o => {
          const car = CARS.find(c => c.id === o.carId);
          return { carId: o.carId, lucky: !!o.lucky, cost: blueprintCostFor(car, !!o.lucky) };
        })
      : [];
    s.shopNextRefresh = Number.isFinite(+s.shopNextRefresh) && +s.shopNextRefresh > 0 ? +s.shopNextRefresh : 0;
    return s;
  } catch (err) {
    return fallback;
  }
}

let state = load();

function persist() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (err) { /* private mode */ }
}

function decorateCar(base) {
  const painted = applyPaint(base, state.paints[base.id]);
  const glowId = state.underglows[base.id] || 'auto';
  const glowDef = underglowById(glowId);
  const palette = glowDef.color ? { ...painted.palette, glow: glowDef.color } : { ...painted.palette };
  const stars = state.stars[base.id] || 0;
  const stats = { ...base.stats };
  if (stars > 0) {
    for (const key of Object.keys(stats)) {
      stats[key] = Math.min(12, +(stats[key] + stars * 0.4).toFixed(1));
    }
  }
  return {
    ...painted,
    palette,
    underglow: glowDef.id,
    underglowColor: glowDef.color || palette.glow,
    hat: state.hats[base.id] || 'none',
    stars,
    stats
  };
}

export const store = {
  get state() { return state; },
  save: persist,
  car(id) {
    const base = CARS.find(c => c.id === (id ?? state.car)) || CARS[0];
    return decorateCar(base);
  },
  isOwned(id) { return state.owned.includes(id); },
  paintOf(carId) { return state.paints[carId] || 'stock'; },
  setPaint(carId, paintId) {
    const car = CARS.find(c => c.id === carId);
    if (!car || !PAINTS.some(p => p.id === paintId)) return false;
    if (paintId === 'stock') delete state.paints[carId];
    else state.paints[carId] = paintId;
    persist();
    return true;
  },
  hatOf(carId) { return state.hats[carId] || 'none'; },
  setHat(carId, hatId) {
    const car = CARS.find(c => c.id === carId);
    if (!car || !HATS.some(h => h.id === hatId)) return false;
    if (hatId === 'none') delete state.hats[carId];
    else state.hats[carId] = hatId;
    persist();
    return true;
  },
  underglowOf(carId) { return state.underglows[carId] || 'auto'; },
  setUnderglow(carId, glowId) {
    const car = CARS.find(c => c.id === carId);
    if (!car || !UNDERGLOWS.some(u => u.id === glowId)) return false;
    if (glowId === 'auto') delete state.underglows[carId];
    else state.underglows[carId] = glowId;
    persist();
    return true;
  },
  getStars(carId) { return state.stars[carId] || 0; },
  // The first star must be fully earned/maxed before later Star Up tiers unlock.
  firstStarMaxed(carId) { return this.getStars(carId) >= FIRST_STAR_LEVEL; },
  starUpCost(carId) {
    if (!this.isOwned(carId)) return null;
    const stars = this.getStars(carId);
    if (stars >= MAX_CAR_STARS) return null;
    return STAR_BASE_COST + stars * STAR_COST_STEP;
  },
  // Explicit player action only — stars are never awarded automatically.
  starUpCar(carId) {
    const cost = this.starUpCost(carId);
    if (cost == null) return { ok: false, reason: this.isOwned(carId) ? 'max' : 'not-owned', cost: 0 };
    const stars = this.getStars(carId);
    // Later star-up tiers stay locked until the first star is maxed.
    if (stars > 0 && !this.firstStarMaxed(carId)) return { ok: false, reason: 'first-star', cost };
    if (state.coins < cost) return { ok: false, reason: 'coins', cost };
    state.coins -= cost;
    state.stars[carId] = stars + 1;
    persist();
    return { ok: true, cost, stars: state.stars[carId], firstStar: state.stars[carId] === FIRST_STAR_LEVEL };
  },
  setControls(mode) {
    if (!CONTROL_MODES.includes(mode)) return false;
    state.controls = mode;
    persist();
    return true;
  },
  selectCar(id) {
    if (!this.isOwned(id)) return false;
    state.car = id; persist(); return true;
  },
  // Cars are unlocked with blueprints. Costs always come from the canonical
  // car blueprint cost (and lucky-pick multiplier), never a stale UI value.
  buyCar(id, cost = null) {
    const car = CARS.find(c => c.id === id);
    if (!car || this.isOwned(id)) return false;
    const offer = state.shopOffers.find(o => o.carId === id);
    const expected = offer
      ? blueprintCostFor(car, !!offer.lucky)
      : blueprintCostFor(car, false);
    if (cost != null && Math.floor(cost) !== expected) return false;
    if (state.blueprints < expected) return false;
    state.blueprints -= expected;
    state.owned.push(id);
    state.car = id;
    state.shopOffers = state.shopOffers.filter(o => o.carId !== id);
    persist();
    return true;
  },
  // Build/refresh the rotating blueprint shop. Called on boot, on shop open,
  // and by the shop countdown when the 4-minute window expires.
  ensureShopOffers(force = false) {
    const now = Date.now();
    const unowned = CARS.filter(c => c.price > 0 && !state.owned.includes(c.id));
    const current = Array.isArray(state.shopOffers) ? state.shopOffers : [];
    let offers = current.filter(o => unowned.some(c => c.id === o.carId));
    const expired = !state.shopNextRefresh || now >= state.shopNextRefresh;
    let changed = false;

    if (force || expired) {
      if (unowned.length) {
        const prev = new Set(current.map(o => o.carId));
        const pool = unowned.slice();
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        // Prefer showing different cars than the previous drop when possible.
        if (pool.length > 3) pool.sort((a, b) => (prev.has(a.id) ? 1 : 0) - (prev.has(b.id) ? 1 : 0));
        const picks = pool.slice(0, Math.min(3, pool.length));
        const luckyId = picks[Math.floor(Math.random() * picks.length)].id;
        offers = picks
          .slice()
          .sort((a, b) => blueprintCostFor(a) - blueprintCostFor(b))
          .map(c => {
            const lucky = c.id === luckyId;
            return { carId: c.id, lucky, cost: blueprintCostFor(c, lucky) };
          });
      } else {
        offers = [];
      }
      state.shopOffers = offers;
      state.shopNextRefresh = now + SHOP_REFRESH_MS;
      changed = true;
    } else if (offers.length !== current.length) {
      state.shopOffers = offers;
      changed = true;
    }
    if (!state.shopNextRefresh) {
      state.shopNextRefresh = now + SHOP_REFRESH_MS;
      changed = true;
    }
    if (changed) persist();
    return changed;
  },
  setSound(on) { state.sound = !!on; persist(); },
  setItemBoxes(on) { state.itemBoxes = !!on; persist(); },
  setCinematic(on) { state.cinematic = !!on; persist(); },
  setDayNight(mode) {
    if (!DAY_NIGHT_MODES.includes(mode)) return false;
    state.dayNight = mode;
    persist();
    return true;
  },
  careerProgress(trackId) {
    return state.career[trackId]?.cleared || 0;
  },
  careerBest(trackId, stage) {
    return state.career[trackId]?.best?.[stage] ?? null;
  },
  recordRace(track, placement, time) {
    const base = PLACEMENT_PRIZES[placement - 1] ?? 0;
    const firstClear = state.completed[track.id] ? 0 : FIRST_CLEAR_BONUS;
    const diff = DIFFICULTY_BONUS[track.difficulty] ?? 0;
    const total = base + firstClear + diff;
    const prevBest = state.bestTimes[track.id];
    const newBest = !prevBest || time < prevBest;
    const firstTime = !state.completed[track.id];
    const podiumBlueprints = placement === 1 ? 2 : placement <= 3 ? 1 : 0;
    const firstClearBlueprint = firstTime ? 1 : 0;
    const blueprints = podiumBlueprints + firstClearBlueprint;
    if (newBest) state.bestTimes[track.id] = time;
    state.completed[track.id] = true;
    state.coins += total;
    state.blueprints += blueprints;
    state.races += 1;
    if (placement === 1) state.wins += 1;
    persist();
    return {
      base, firstClear, diff, total, newBest, firstTime, prevBest,
      blueprints, podiumBlueprints, firstClearBlueprint
    };
  },
  recordCareer(track, stage, placement, time) {
    const stageNum = clampInt(stage, 1, CAREER_LEVELS, 1);
    const isBoss = stageNum === CAREER_LEVELS;
    const info = state.career[track.id] || { cleared: 0, best: {} };
    const prior = clampInt(info.cleared, 0, CAREER_LEVELS, 0);
    const cleared = isBoss ? placement === 1 : placement <= 3;
    const sequential = stageNum === prior + 1;
    const firstClear = cleared && sequential;
    const bossBeaten = isBoss && firstClear;
    const base = PLACEMENT_PRIZES[placement - 1] ?? 0;
    const diff = DIFFICULTY_BONUS[track.difficulty] ?? 0;
    const clearBonus = firstClear ? (isBoss ? 400 : 150 + stageNum * 40) : 0;
    const total = base + diff + clearBonus;
    const podiumBlueprints = placement === 1 ? 2 : placement <= 3 ? 1 : 0;
    const clearBlueprints = firstClear ? (isBoss ? 2 : 1) : 0;
    const blueprints = podiumBlueprints + clearBlueprints;
    const prevBest = info.best?.[stageNum];
    const newBest = !prevBest || time < prevBest;

    const nextInfo = { cleared: prior, best: { ...(info.best || {}) } };
    if (newBest) nextInfo.best[stageNum] = time;
    if (firstClear) nextInfo.cleared = stageNum;
    state.career[track.id] = nextInfo;
    state.coins += total;
    state.blueprints += blueprints;
    state.races += 1;
    if (placement === 1) state.wins += 1;
    persist();
    return {
      base, diff, clearBonus, total, blueprints, cleared, firstClear, prior,
      stage: stageNum, isBoss, bossBeaten, newBest, prevBest,
      nextStage: cleared && stageNum < CAREER_LEVELS ? stageNum + 1 : null
    };
  },
  recordTrial(track, time) {
    const target = track.targetTime;
    const beat = time <= target;
    const prevBest = state.bestTimes[track.id];
    const newBest = !prevBest || time < prevBest;
    const firstBeat = beat && !state.trialBeaten[track.id];
    const finishCoins = 120;
    const beatBonus = beat ? 250 : 0;
    const firstBeatBonus = firstBeat ? 100 : 0;
    const total = finishCoins + beatBonus + firstBeatBonus;
    const blueprints = beat ? 1 : 0;
    if (newBest) state.bestTimes[track.id] = time;
    if (!state.trialBest[track.id] || time < state.trialBest[track.id]) state.trialBest[track.id] = time;
    if (beat) state.trialBeaten[track.id] = true;
    state.coins += total;
    state.blueprints += blueprints;
    state.races += 1;
    persist();
    return {
      target, beat, firstBeat, newBest, prevBest, finishCoins,
      beatBonus, firstBeatBonus, total, blueprints
    };
  }
};
