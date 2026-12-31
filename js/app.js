// Turbo Town — app shell, menus, garage, shop, race wiring and results.
import { TRACKS, CARS, CAR_ITEMS, ITEM_IDS, DIFFICULTY, LAPS, RACERS, FIRST_CLEAR_BONUS } from './data.js';
import { makeThumbnail, formatTime } from './world.js';
import { renderCarPreview } from './karts.js';
import { store } from './store.js';
import { SoundEngine } from './audio.js';
import { Race } from './race.js';

const $ = (id) => document.getElementById(id);
const ITEM_ICON = { bomb: '💣', rocket: '🚀', oil: '🛢️', nitro: '⚡', seeker: '🎯', star: '⭐' };
const ORD = ['1st', '2nd', '3rd', '4th', '5th', '6th'];
const ordinal = (n) => ORD[n - 1] || `${n}th`;
const STAT_DEFS = [['speed', 'Speed', '💨'], ['accel', 'Accel', '🚀'], ['handling', 'Handling', '🎯']];
const FEATURED = ['playground', 'candyland', 'space', 'volcano'];
const FILTERS = [
  { id: 'all', label: 'All Tracks' }, { id: '1', label: 'Easy' }, { id: '2', label: 'Medium' },
  { id: '3', label: 'Hard' }, { id: 'cleared', label: '✓ Cleared' }
];

const sound = new SoundEngine(store.state.sound);
const input = { left: false, right: false, gas: false, brake: false };
const thumbCache = new Map();
let race = null;
let raceTrack = null;
let currentScreen = 'home';
let trackFilter = 'all';
let garageFocus = null;
let shopFocus = null;
let thumbObserver = null;
let appToastTimer = 0;
const hudCache = { place: '', lap: '', time: '', item: undefined, count: null };

// ------------------------------------------------------------------
// Small helpers
// ------------------------------------------------------------------
function thumbUrl(track) {
  if (!thumbCache.has(track.id)) {
    try {
      const c = makeThumbnail(track, 360, 240);
      thumbCache.set(track.id, c.toDataURL('image/jpeg', 0.86));
    } catch (err) {
      thumbCache.set(track.id, '');
    }
  }
  return thumbCache.get(track.id);
}

function updateCoins(animate) {
  const text = store.state.coins.toLocaleString('en-US');
  document.querySelectorAll('.coin-count').forEach(el => {
    if (el.textContent !== text) {
      el.textContent = text;
      if (animate) {
        const pill = el.closest('.coin-pill');
        if (pill) { pill.classList.remove('bump'); void pill.offsetWidth; pill.classList.add('bump'); }
      }
    }
  });
}

function showAppToast(msg) {
  const el = $('fx-toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(appToastTimer);
  appToastTimer = setTimeout(() => el.classList.remove('show'), 1900);
}

function syncSoundUi() {
  const btn = $('sound-btn');
  const on = store.state.sound;
  btn.textContent = on ? '🔊' : '🔇';
  btn.classList.toggle('off', !on);
  btn.setAttribute('aria-label', on ? 'Mute sound' : 'Unmute sound');
  sound.setEnabled(on);
}

// ------------------------------------------------------------------
// Screens
// ------------------------------------------------------------------
function showScreen(name) {
  currentScreen = name;
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === `screen-${name}`));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.screen === name));
  $('screens').scrollTop = 0;
  sound.soft();
  if (name === 'home') renderHome();
  else if (name === 'tracks') renderTracks();
  else if (name === 'garage') renderGarage();
  else if (name === 'shop') renderShop();
}

// ------------------------------------------------------------------
// HOME
// ------------------------------------------------------------------
function featuredCardHTML(track) {
  const url = thumbUrl(track);
  const diff = DIFFICULTY[track.difficulty];
  const cleared = !!store.state.completed[track.id];
  return `<button class="mini-track" data-race="${track.id}">
    ${url ? `<img src="${url}" alt="${track.name}">` : '<div class="track-thumb-placeholder"></div>'}
    <div class="mt-body">
      <div class="mt-name">${track.name}</div>
      <div class="mt-meta">
        <span class="badge diff-${track.difficulty}" style="position:static;box-shadow:none">${diff.label}</span>
        <span class="go">${cleared ? '✓ Cleared' : 'Race ▶'}</span>
      </div>
    </div>
  </button>`;
}

function renderHomeItems() {
  $('home-items').innerHTML = ITEM_IDS.map(id => {
    const it = CAR_ITEMS[id];
    return `<div class="item-tile"><div class="item-ic" style="--c:${it.color}">${ITEM_ICON[id]}</div><div><b>${it.name}</b><p>${it.desc}</p></div></div>`;
  }).join('');
}

function renderHome() {
  const car = store.car();
  $('home-car-name').textContent = car.name;
  $('home-car-tagline').textContent = car.tagline;
  const cleared = TRACKS.filter(t => store.state.completed[t.id]).length;
  $('home-progress').textContent = `${cleared}/${TRACKS.length}`;
  $('home-wins').textContent = store.state.wins;
  $('home-cars').textContent = `${store.state.owned.length}/${CARS.length}`;
  $('home-tracks').innerHTML = FEATURED.map(id => featuredCardHTML(TRACKS.find(t => t.id === id))).join('');
  requestAnimationFrame(() => renderCarPreview($('home-car-preview'), car));
}

// ------------------------------------------------------------------
// TRACKS
// ------------------------------------------------------------------
function trackCardHTML(track) {
  const cleared = !!store.state.completed[track.id];
  const best = store.state.bestTimes[track.id];
  const diff = DIFFICULTY[track.difficulty];
  return `<article class="track-card" data-id="${track.id}">
    <div class="track-thumb-wrap" data-race="${track.id}">
      <div class="track-thumb-placeholder"></div>
      <span class="badge diff-${track.difficulty}">${diff.label}</span>
      ${cleared ? '<span class="badge cleared">✓ Cleared</span>' : ''}
    </div>
    <div class="track-body">
      <div class="track-title-row"><h3>${track.name}</h3><span class="track-env">${track.env}</span></div>
      <p class="track-tagline">${track.tagline}</p>
      <div class="track-foot">
        <div class="track-meta">
          ${best ? `<span class="meta-pill">⏱ ${formatTime(best)}</span>` : ''}
          ${!cleared ? `<span class="meta-pill gold">🪙 +${FIRST_CLEAR_BONUS} first clear</span>` : ''}
          <span class="meta-pill dim">${LAPS} laps</span>
        </div>
        <button class="btn btn-race" data-race="${track.id}">Race ▶</button>
      </div>
    </div>
  </article>`;
}

function renderFilters() {
  $('track-filters').innerHTML = FILTERS.map(f => `<button class="chip${f.id === trackFilter ? ' active' : ''}" data-filter="${f.id}">${f.label}</button>`).join('');
}

function renderTracks() {
  renderFilters();
  $('tracks-sub').textContent = `${TRACKS.length} circuits · ${LAPS} laps · ${RACERS - 1} rivals`;
  const list = TRACKS.filter(t => {
    if (trackFilter === 'all') return true;
    if (trackFilter === 'cleared') return !!store.state.completed[t.id];
    return t.difficulty === +trackFilter;
  });
  if (!list.length) {
    $('track-list').innerHTML = `<div class="empty-note">No tracks here yet! Clear a circuit and it will show up under “Cleared”.</div>`;
    return;
  }
  $('track-list').innerHTML = list.map(trackCardHTML).join('');
  observeThumbs();
}

function observeThumbs() {
  if (thumbObserver) thumbObserver.disconnect();
  const placeholders = document.querySelectorAll('#track-list .track-thumb-placeholder');
  const load = (ph) => {
    const wrap = ph.closest('.track-thumb-wrap');
    if (!wrap) return;
    const track = TRACKS.find(t => t.id === wrap.dataset.race);
    const url = track ? thumbUrl(track) : '';
    if (url) {
      const img = new Image();
      img.src = url; img.alt = track.name; img.className = 'track-thumb';
      wrap.replaceChild(img, ph);
    } else {
      ph.style.animation = 'none';
    }
  };
  if (!('IntersectionObserver' in window)) { placeholders.forEach(load); return; }
  thumbObserver = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { thumbObserver.unobserve(e.target); load(e.target); }
    }
  }, { root: $('screens'), rootMargin: '320px 0px' });
  placeholders.forEach(ph => thumbObserver.observe(ph));
}

// ------------------------------------------------------------------
// GARAGE
// ------------------------------------------------------------------
function statsHTML(car) {
  return STAT_DEFS.map(([key, label, icon]) => `
    <div class="stat-line">
      <span class="sl-label">${icon} ${label}</span>
      <div class="sl-bar"><div class="sl-fill" style="width:${car.stats[key] * 10}%"></div></div>
      <span class="sl-val">${car.stats[key]}</span>
    </div>`).join('');
}

function renderGarage() {
  if (!garageFocus || !store.isOwned(garageFocus)) garageFocus = store.state.car;
  const car = store.car(garageFocus);
  $('garage-name').textContent = car.name;
  $('garage-tagline').textContent = car.tagline;
  $('garage-stats').innerHTML = statsHTML(car);
  $('garage-count').textContent = `${store.state.owned.length} / ${CARS.length}`;
  $('garage-grid').innerHTML = CARS.map(c => {
    const owned = store.isOwned(c.id);
    const equipped = store.state.car === c.id;
    const status = equipped ? '✓ Equipped' : owned ? (c.id === garageFocus ? 'Selected' : 'Tap to equip') : `🔒 ${c.price.toLocaleString('en-US')} in Shop`;
    return `<button class="car-card${equipped ? ' equipped' : ''}${owned ? '' : ' locked'}" data-car="${c.id}">
      <canvas class="cc-preview" data-car="${c.id}"></canvas>
      <div class="cc-name">${c.name}</div>
      <div class="cc-status">${status}</div>
    </button>`;
  }).join('');
  requestAnimationFrame(() => {
    renderCarPreview($('garage-preview'), car);
    $('garage-grid').querySelectorAll('canvas[data-car]').forEach(cv => {
      renderCarPreview(cv, store.car(cv.dataset.car), { angle: -0.5 });
    });
  });
}

function onGarageClick(e) {
  const card = e.target.closest('.car-card');
  if (!card) return;
  const id = card.dataset.car;
  if (store.isOwned(id)) {
    if (store.state.car === id && garageFocus === id) { sound.soft(); return; }
    store.selectCar(id);
    garageFocus = id;
    sound.select();
    renderGarage();
  } else {
    shopFocus = id;
    sound.click();
    showScreen('shop');
    requestAnimationFrame(() => {
      const el = document.querySelector(`.shop-card[data-car="${id}"]`);
      if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
  }
}

// ------------------------------------------------------------------
// SHOP
// ------------------------------------------------------------------
function shopCardHTML(c) {
  const owned = store.isOwned(c.id);
  const equipped = store.state.car === c.id;
  const canAfford = store.state.coins >= c.price;
  let action;
  if (equipped) action = `<button class="btn-buy equipped" disabled>✓ Equipped</button>`;
  else if (owned) action = `<button class="btn-buy equip" data-action="equip" data-car="${c.id}">Equip</button>`;
  else if (canAfford) action = `<button class="btn-buy" data-action="buy" data-car="${c.id}">Buy · 🪙 ${c.price.toLocaleString('en-US')}</button>`;
  else action = `<button class="btn-buy cant" data-action="buy" data-car="${c.id}">Need 🪙 ${(c.price - store.state.coins).toLocaleString('en-US')} more</button>`;
  const mini = STAT_DEFS.map(([key, label]) => `
    <div class="mini-stat"><span>${label.slice(0, 3).toUpperCase()}</span><div class="ms-bar"><div class="ms-fill" style="width:${c.stats[key] * 10}%"></div></div><b>${c.stats[key]}</b></div>`).join('');
  return `<article class="shop-card${owned ? ' owned' : ''}${equipped ? ' equipped' : ''}${shopFocus === c.id ? ' in-shop' : ''}" data-car="${c.id}">
    <div class="sc-preview">
      <canvas data-car="${c.id}"></canvas>
      <span class="sc-price-tag">🪙 ${c.price.toLocaleString('en-US')}</span>
    </div>
    <div class="sc-info">
      <div class="sc-name">
        <h3>${c.name}</h3>
        ${owned ? `<span class="sc-tag green">Owned</span>` : ''}
        ${equipped ? `<span class="sc-tag">Equipped</span>` : ''}
      </div>
      <p class="sc-desc">${c.tagline}</p>
      <div class="sc-stats">${mini}</div>
      ${action}
    </div>
  </article>`;
}

function renderShop() {
  const list = CARS.filter(c => c.price > 0).sort((a, b) => a.price - b.price);
  $('shop-list').innerHTML = list.map(shopCardHTML).join('');
  const scrollTop = $('screens').scrollTop;
  requestAnimationFrame(() => {
    $('shop-list').querySelectorAll('canvas[data-car]').forEach(cv => {
      renderCarPreview(cv, store.car(cv.dataset.car), { angle: -0.5 });
    });
    $('screens').scrollTop = scrollTop;
  });
}

function onShopClick(e) {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action, id = btn.dataset.car;
  const car = store.car(id);
  if (action === 'buy') {
    if (store.state.coins < car.price) {
      sound.deny();
      showAppToast(`You need ${(car.price - store.state.coins).toLocaleString('en-US')} more coins — go win some races!`);
      return;
    }
    if (store.buyCar(id)) {
      sound.buy();
      updateCoins(true);
      showAppToast(`🎉 ${car.name} unlocked and equipped!`);
      renderShop();
    }
  } else if (action === 'equip') {
    if (store.selectCar(id)) {
      sound.select();
      showAppToast(`🚗 ${car.name} equipped!`);
      renderShop();
    }
  }
}

// ------------------------------------------------------------------
// RACE
// ------------------------------------------------------------------
function clearInputs() { input.left = input.right = input.gas = input.brake = false; document.querySelectorAll('.ctrl.pressed').forEach(b => b.classList.remove('pressed')); }

function bindHold(btn, on, off) {
  const down = (e) => {
    e.preventDefault();
    sound.unlock();
    try { btn.setPointerCapture(e.pointerId); } catch (err) {}
    btn.classList.add('pressed'); on();
  };
  const up = (e) => {
    if (e) e.preventDefault();
    btn.classList.remove('pressed'); off();
  };
  btn.addEventListener('pointerdown', down);
  btn.addEventListener('pointerup', up);
  btn.addEventListener('pointercancel', up);
  btn.addEventListener('lostpointercapture', up);
  btn.addEventListener('contextmenu', (e) => e.preventDefault());
}

function setItemButton(item, color, name) {
  const btn = $('item-btn'), icon = $('item-icon'), label = $('item-label');
  if (item) {
    btn.classList.remove('empty'); btn.classList.add('ready');
    btn.style.setProperty('--item-color', color || '#FFD23F');
    icon.textContent = ITEM_ICON[item] || '❔';
    label.textContent = (name || CAR_ITEMS[item]?.name || 'ITEM').toUpperCase();
  } else {
    btn.classList.add('empty'); btn.classList.remove('ready');
    icon.textContent = '?'; label.textContent = 'ITEM';
  }
}

function resetHud() {
  hudCache.place = ''; hudCache.lap = ''; hudCache.time = ''; hudCache.item = undefined; hudCache.count = null;
  $('hud-pos').textContent = '6th'; $('hud-lap').textContent = `LAP 1/${LAPS}`; $('hud-time').textContent = '0:00.00';
  setItemButton(null);
  $('countdown').classList.remove('show'); $('countdown').textContent = '';
  $('banner').classList.remove('show'); $('banner').textContent = '';
  $('toast').classList.remove('show'); $('toast').textContent = '';
}

function showCountdown(text) {
  const el = $('countdown');
  el.textContent = text;
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
}

function updateHud(h) {
  if (h.state === 'countdown') {
    const n = Math.ceil(Math.max(0, h.countdown));
    if (n > 0 && n !== hudCache.count) { hudCache.count = n; showCountdown(String(n)); }
  } else if (hudCache.count !== 0) {
    hudCache.count = 0;
    $('countdown').classList.remove('show');
  }
  const place = ordinal(h.place);
  if (place !== hudCache.place) { hudCache.place = place; $('hud-pos').textContent = place; }
  const lap = `LAP ${h.lap}/${h.totalLaps}`;
  if (lap !== hudCache.lap) { hudCache.lap = lap; $('hud-lap').textContent = lap; }
  const time = formatTime(h.time);
  if (time !== hudCache.time) { hudCache.time = time; $('hud-time').textContent = time; }
  if (h.item !== hudCache.item) {
    hudCache.item = h.item;
    setItemButton(h.item, h.itemColor, h.itemName);
  }
}

function raceToast(msg, kind) {
  const el = $('toast');
  el.textContent = msg;
  el.className = 'toast';
  void el.offsetWidth;
  el.className = `toast show${kind ? ' ' + kind : ''}`;
}

function raceBanner(text, kind) {
  const el = $('banner');
  el.textContent = text;
  el.className = 'banner';
  void el.offsetWidth;
  el.className = `banner show${kind ? ' ' + kind : ''}`;
}

function destroyRace() {
  if (race) {
    try { race.destroy(); } catch (err) {}
    race = null;
  }
  clearInputs();
  sound.engineStop?.();
}

function buildRace(track) {
  try {
    race = new Race({
      canvas: $('race-canvas'), minimap: $('minimap'), track, car: store.car(), sound, input,
      onHud: updateHud, onToast: raceToast, onBanner: raceBanner, onFinish: handleFinish
    });
    resetHud();
    race.start();
    $('loading-overlay').classList.add('hidden');
  } catch (err) {
    console.error('Race failed to start', err);
    $('loading-overlay').classList.add('hidden');
    leaveRace();
    showAppToast('Could not start the race. Please try again.');
  }
}

function startRace(trackId) {
  const track = TRACKS.find(t => t.id === trackId);
  if (!track) return;
  sound.unlock(); sound.click();
  destroyRace();
  raceTrack = track;
  $('results-layer').classList.add('hidden');
  $('pause-overlay').classList.add('hidden');
  $('loading-title').textContent = `Loading ${track.name}...`;
  $('loading-overlay').classList.remove('hidden');
  $('pause-track').textContent = track.name;
  $('race-layer').classList.remove('hidden');
  clearInputs(); resetHud();
  requestAnimationFrame(() => {
    setTimeout(() => {
      if (raceTrack !== track) return;
      if ($('race-layer').classList.contains('hidden')) return;
      buildRace(track);
    }, 40);
  });
}

function leaveRace() {
  destroyRace();
  $('race-layer').classList.add('hidden');
  $('pause-overlay').classList.add('hidden');
  $('loading-overlay').classList.add('hidden');
}

function pauseRace() {
  if (!race || race.paused) return;
  race.pause();
  $('pause-overlay').classList.remove('hidden');
  sound.soft();
}

function resumeRace() {
  if (!race) return;
  $('pause-overlay').classList.add('hidden');
  race.resume();
  sound.soft();
}

function restartRace() {
  const id = raceTrack?.id;
  if (!id) return;
  leaveRace();
  startRace(id);
}

function quitRace() {
  const id = raceTrack?.id;
  leaveRace();
  showScreen('tracks');
  if (id) {
    requestAnimationFrame(() => {
      const card = document.querySelector(`.track-card[data-id="${id}"]`);
      if (card) card.scrollIntoView({ block: 'center' });
    });
  }
}

// ------------------------------------------------------------------
// RESULTS
// ------------------------------------------------------------------
function handleFinish(result) {
  const rewards = store.recordRace(result.track, result.placement, result.time);
  destroyRace();
  $('race-layer').classList.add('hidden');
  $('pause-overlay').classList.add('hidden');
  updateCoins(true);
  sound.coin();
  renderResults(result, rewards);
  $('results-layer').classList.remove('hidden');
  $('results-layer').scrollTop = 0;
}

function renderResults(result, rewards) {
  const place = result.placement;
  const medal = $('results-medal');
  medal.textContent = place === 1 ? '🏆' : place === 2 ? '🥈' : place === 3 ? '🥉' : '🏁';
  medal.className = 'medal' + (place === 2 ? ' silver' : place === 3 ? ' bronze' : place > 3 ? ' plain' : '');
  $('results-title').textContent = `${ordinal(place)} Place!`;
  $('results-sub').textContent = `${result.track.name} · ${DIFFICULTY[result.track.difficulty].label}`;
  $('results-time').textContent = formatTime(result.time);
  $('results-best-chip').classList.toggle('hidden', !rewards.newBest);
  if (rewards.newBest) $('results-best-chip').textContent = rewards.firstTime ? 'FIRST CLEAR!' : 'NEW BEST!';

  const rows = [
    { label: `${ordinal(place)} place finish`, value: rewards.base, show: true },
    { label: 'First clear bonus', value: rewards.firstClear, show: rewards.firstClear > 0, zeroText: 'Already claimed' },
    { label: `Difficulty bonus · ${DIFFICULTY[result.track.difficulty].label}`, value: rewards.diff, show: true, zeroText: '+0' }
  ];
  $('results-rewards').innerHTML = rows.map(r => {
    const zero = r.value <= 0;
    const val = zero ? (r.zeroText || '+0') : `+${r.value.toLocaleString('en-US')}`;
    return `<div class="reward-row${zero ? ' zero' : ''}"><span>${r.label}</span><b>${val}</b></div>`;
  }).join('');
  $('results-total').textContent = `+${rewards.total.toLocaleString('en-US')}`;

  $('results-board').innerHTML = `<div class="board-title">Race Results</div>` + result.standings.map(s => `
    <div class="board-row${s.isPlayer ? ' me' : ''}">
      <span class="br-pos">${s.place}</span>
      <span class="br-dot" style="background:${s.color}"></span>
      <span class="br-name">${s.isPlayer ? 'You' : s.name}</span>
      <span class="br-time">${formatTime(s.time)}</span>
    </div>`).join('');
}

function hideResults() { $('results-layer').classList.add('hidden'); }

// ------------------------------------------------------------------
// Input binding
// ------------------------------------------------------------------
function bindInputs() {
  $('sound-btn').addEventListener('click', () => {
    sound.unlock();
    store.setSound(!store.state.sound);
    syncSoundUi();
    if (race) sound.engineStart?.();
    sound.click();
  });

  $('bottom-nav').addEventListener('click', (e) => {
    const btn = e.target.closest('.nav-btn');
    if (!btn) return;
    shopFocus = null;
    showScreen(btn.dataset.screen);
  });

  // Home
  $('btn-quick-race').addEventListener('click', () => { sound.click(); showScreen('tracks'); });
  $('btn-all-tracks').addEventListener('click', () => { sound.click(); showScreen('tracks'); });
  $('btn-go-garage').addEventListener('click', () => { shopFocus = null; showScreen('garage'); });
  $('home-tracks').addEventListener('click', (e) => {
    const card = e.target.closest('[data-race]');
    if (card) startRace(card.dataset.race);
  });

  // Tracks
  $('track-filters').addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    trackFilter = chip.dataset.filter;
    sound.click();
    renderTracks();
  });
  $('track-list').addEventListener('click', (e) => {
    const target = e.target.closest('[data-race]');
    if (target) startRace(target.dataset.race);
  });

  // Garage / Shop
  $('garage-grid').addEventListener('click', onGarageClick);
  $('shop-list').addEventListener('click', onShopClick);

  // Race controls
  bindHold($('btn-left'), () => { input.left = true; }, () => { input.left = false; });
  bindHold($('btn-right'), () => { input.right = true; }, () => { input.right = false; });
  bindHold($('btn-gas'), () => { input.gas = true; }, () => { input.gas = false; });
  bindHold($('btn-brake'), () => { input.brake = true; }, () => { input.brake = false; });
  $('item-btn').addEventListener('pointerdown', (e) => {
    e.preventDefault();
    sound.unlock();
    if (race) race.useItem();
  });
  $('item-btn').addEventListener('contextmenu', (e) => e.preventDefault());

  // Pause
  $('btn-pause').addEventListener('click', pauseRace);
  $('btn-resume').addEventListener('click', resumeRace);
  $('btn-restart').addEventListener('click', restartRace);
  $('btn-quit').addEventListener('click', quitRace);

  // Results
  $('btn-again').addEventListener('click', () => { if (raceTrack) { hideResults(); startRace(raceTrack.id); } });
  $('btn-change').addEventListener('click', () => { hideResults(); sound.click(); showScreen('tracks'); });
  $('btn-results-garage').addEventListener('click', () => { hideResults(); shopFocus = null; showScreen('garage'); });

  // Keyboard
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', clearInputs);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && race && !race.paused && !$('race-layer').classList.contains('hidden')) pauseRace();
  });
}

const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'brake', KeyS: 'brake'
};

function onKeyDown(e) {
  if ($('race-layer').classList.contains('hidden')) return;
  if (e.code === 'Escape' || e.code === 'KeyP') {
    e.preventDefault();
    if ($('pause-overlay').classList.contains('hidden')) pauseRace(); else resumeRace();
    return;
  }
  if (e.code === 'Space' || e.code === 'KeyE' || e.code === 'KeyX') {
    e.preventDefault();
    sound.unlock();
    if (!e.repeat && race && $('pause-overlay').classList.contains('hidden')) race.useItem();
    return;
  }
  const act = KEYMAP[e.code];
  if (act) {
    e.preventDefault();
    sound.unlock();
    input[act] = true;
  }
}

function onKeyUp(e) {
  const act = KEYMAP[e.code];
  if (act) input[act] = false;
}

// ------------------------------------------------------------------
// Boot
// ------------------------------------------------------------------
function init() {
  syncSoundUi();
  updateCoins(false);
  renderHomeItems();
  bindInputs();
  showScreen('home');
}

async function boot() {
  try {
    const fontsReady = Promise.all([
      document.fonts?.load('800 40px "Baloo 2"'),
      document.fonts?.load('700 20px "Nunito"'),
      document.fonts?.ready
    ]);
    await Promise.race([fontsReady, new Promise((res) => setTimeout(res, 1500))]);
  } catch (err) {}
  init();
}

// Debug / test hooks.
window.__turbo = {
  store, input, TRACKS, CARS,
  get race() { return race; },
  get screen() { return currentScreen; },
  startRace, showScreen, pauseRace, resumeRace, quitRace, restartRace, buildRace
};

boot();
