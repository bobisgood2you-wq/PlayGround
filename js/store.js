// Persistent save data for Turbo Town.
import {
  CARS, SAVE_KEY, PLACEMENT_PRIZES, FIRST_CLEAR_BONUS, DIFFICULTY_BONUS,
  PAINTS, SHOP_REFRESH_MS, applyPaint
} from './data.js';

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
  sound: true,
  races: 0,
  wins: 0,
  shopOffers: [],
  shopNextRefresh: 0
};

function clone(v) { return JSON.parse(JSON.stringify(v)); }
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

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

    const seen = new Set();
    s.shopOffers = Array.isArray(s.shopOffers)
      ? s.shopOffers
        .filter(o => o && paidIds.has(o.carId) && !seen.has(o.carId) && seen.add(o.carId))
        .map(o => ({ carId: o.carId, lucky: !!o.lucky, cost: o.lucky ? 2 : 1 }))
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

export const store = {
  get state() { return state; },
  save: persist,
  car(id) {
    const base = CARS.find(c => c.id === (id ?? state.car)) || CARS[0];
    return applyPaint(base, state.paints[base.id]);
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
  selectCar(id) {
    if (!this.isOwned(id)) return false;
    state.car = id; persist(); return true;
  },
  // Cars are unlocked with blueprints (1 normally, 2 for the lucky pick).
  buyCar(id, cost = 1) {
    const car = CARS.find(c => c.id === id);
    cost = Math.max(1, Math.floor(cost));
    if (!car || this.isOwned(id) || state.blueprints < cost) return false;
    state.blueprints -= cost;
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
          .sort((a, b) => a.price - b.price)
          .map(c => ({ carId: c.id, lucky: c.id === luckyId, cost: c.id === luckyId ? 2 : 1 }));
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
