// Persistent save data for Turbo Town.
import { CARS, SAVE_KEY, PLACEMENT_PRIZES, FIRST_CLEAR_BONUS, DIFFICULTY_BONUS } from './data.js';

const DEFAULTS = {
  coins: 300,
  car: 'bolt',
  owned: ['bolt', 'mochi', 'ranger'],
  completed: {},
  bestTimes: {},
  sound: true,
  races: 0,
  wins: 0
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
    const owned = Array.isArray(s.owned) ? s.owned.filter(id => ids.has(id)) : [];
    for (const c of CARS) if (c.price === 0 && !owned.includes(c.id)) owned.push(c.id);
    s.owned = Array.from(new Set(owned));
    if (!ids.has(s.car) || !s.owned.includes(s.car)) s.car = CARS[0].id;
    s.coins = Number.isFinite(+s.coins) ? Math.max(0, Math.floor(+s.coins)) : DEFAULTS.coins;
    s.completed = s.completed && typeof s.completed === 'object' ? s.completed : {};
    s.bestTimes = s.bestTimes && typeof s.bestTimes === 'object' ? s.bestTimes : {};
    s.sound = s.sound !== false;
    s.races = Math.max(0, Math.floor(+s.races) || 0);
    s.wins = Math.max(0, Math.floor(+s.wins) || 0);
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
  car(id) { return CARS.find(c => c.id === (id ?? state.car)) || CARS[0]; },
  isOwned(id) { return state.owned.includes(id); },
  selectCar(id) {
    if (!this.isOwned(id)) return false;
    state.car = id; persist(); return true;
  },
  buyCar(id) {
    const car = CARS.find(c => c.id === id);
    if (!car || this.isOwned(id) || state.coins < car.price) return false;
    state.coins -= car.price;
    state.owned.push(id);
    state.car = id;
    persist();
    return true;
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
    if (newBest) state.bestTimes[track.id] = time;
    state.completed[track.id] = true;
    state.coins += total;
    state.races += 1;
    if (placement === 1) state.wins += 1;
    persist();
    return { base, firstClear, diff, total, newBest, firstTime, prevBest };
  }
};
