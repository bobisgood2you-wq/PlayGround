// Turbo Town — app shell, menus, garage, shop, race wiring and results.
import {
  TRACKS, CARS, CAR_ITEMS, ITEM_IDS, DIFFICULTY, LAPS, RACERS, FIRST_CLEAR_BONUS,
  PAINTS, HATS, UNDERGLOWS, CAREER_LEVELS, CAREER_BOSSES, MAX_CAR_STARS, FIRST_STAR_LEVEL
} from './data.js';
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
const CAREER_STAGE_NAMES = ['Warm-Up', 'Slipstream', 'Apex Rush', 'Final Heat', 'Boss Showdown'];

const sound = new SoundEngine(store.state.sound);
const input = { left: false, right: false, gas: false, brake: false, steer: 0 };
const thumbCache = new Map();
let race = null;
let raceTrack = null;
let raceMode = 'race';
let raceStage = null;
let currentScreen = 'home';
let trackFilter = 'all';
let garageFocus = null;
let shopFocus = null;
let thumbObserver = null;
let appToastTimer = 0;
let shopTimerId = 0;
let introTimerId = 0;
let starupTimerId = 0;
let resultsNextStage = null;
const hudCache = {
  place: '', lap: '', time: '', item: undefined, count: null, target: '',
  mode: '', stage: '', boxes: null
};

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

function updateBlueprints(animate) {
  const text = store.state.blueprints.toLocaleString('en-US');
  document.querySelectorAll('.bp-count').forEach(el => {
    if (el.textContent !== text) {
      el.textContent = text;
      if (animate) {
        const pill = el.closest('.shop-wallet') || el.closest('.bp-pill');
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
  const sw = $('set-sound');
  if (sw) sw.setAttribute('aria-checked', on ? 'true' : 'false');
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
  else if (name === 'career') renderCareer();
  else if (name === 'tracks') renderTracks();
  else if (name === 'garage') renderGarage();
  else if (name === 'shop') { store.ensureShopOffers(); updateShopTimer(); renderShop(); }
  else if (name === 'settings') renderSettings();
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
// CAREER (separate 5-stage ladder per location; stage 5 is a boss race)
// ------------------------------------------------------------------
function careerCardHTML(track) {
  const cleared = store.careerProgress(track.id);
  const done = cleared >= CAREER_LEVELS;
  const nextStage = done ? null : cleared + 1;
  const boss = CAREER_BOSSES[track.id] || { name: 'Boss' };
  const activeBoss = nextStage === CAREER_LEVELS;
  const ctaStage = done ? CAREER_LEVELS : nextStage;
  const pips = Array.from({ length: CAREER_LEVELS }, (_, idx) => {
    const stage = idx + 1;
    const isBoss = stage === CAREER_LEVELS;
    const unlocked = stage <= cleared + 1;
    const isDone = stage <= cleared;
    const isCur = !isDone && stage === nextStage;
    const cls = `stage-pip${isDone ? ' done' : ''}${isCur ? ' current' : ''}${!unlocked ? ' locked' : ''}${isBoss ? ' boss' : ''}`;
    const attr = unlocked ? `data-career="${track.id}" data-stage="${stage}"` : 'disabled';
    const title = `${CAREER_STAGE_NAMES[idx]}${isBoss ? ` · Boss: ${boss.name}` : ''}`;
    return `<button class="${cls}" ${attr} aria-label="Stage ${stage}: ${title}" title="${title}">${isBoss ? '👑' : stage}</button>`;
  });
  let cta;
  if (done) cta = `<button class="career-start done" data-career="${track.id}" data-stage="${CAREER_LEVELS}">👑 Boss Rematch</button>`;
  else if (activeBoss) cta = `<button class="career-start boss" data-career="${track.id}" data-stage="${CAREER_LEVELS}">👑 Boss Race</button>`;
  else cta = `<button class="career-start" data-career="${track.id}" data-stage="${nextStage}">▶ Stage ${nextStage}</button>`;
  return `<article class="career-card${done ? ' done' : ''}${activeBoss ? ' boss-active' : ''}" data-id="${track.id}">
    <div class="career-top">
      <button class="career-thumb" data-career="${track.id}" data-stage="${ctaStage}" aria-label="Play ${track.name} career stage ${ctaStage}">
        <img data-src-track="${track.id}" alt="${track.name}">
        <span class="ct-glow"></span>
      </button>
      <div class="career-info">
        <h3>${track.name}</h3>
        <div class="cc-env">${track.env}</div>
        <p>${done ? 'All five stages cleared — boss defeated!' : `Next: Stage ${nextStage} · ${CAREER_STAGE_NAMES[nextStage - 1]}`}</p>
        <div class="stage-pips">${pips}</div>
      </div>
    </div>
    <div class="career-foot">
      <div class="career-meta">
        <span class="career-tag${done ? ' green' : ''}">${cleared}/${CAREER_LEVELS} stages</span>
        <span class="career-tag ${activeBoss || done ? 'boss' : 'gold'}">👑 ${boss.name}</span>
        ${activeBoss ? '<span class="career-tag boss">Faster boss · finish 1st</span>' : ''}
      </div>
      ${cta}
    </div>
  </article>`;
}

function hydrateCareerThumbs() {
  const imgs = document.querySelectorAll('#career-list img[data-src-track]');
  const load = (img) => {
    const track = TRACKS.find(t => t.id === img.dataset.srcTrack);
    if (!track) return;
    img.dataset.srcTrack = '';
    img.src = thumbUrl(track);
  };
  if (!('IntersectionObserver' in window)) { imgs.forEach(load); return; }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { io.unobserve(e.target); load(e.target); }
    }
  }, { root: $('screens'), rootMargin: '280px 0px' });
  imgs.forEach(img => io.observe(img));
}

function renderCareer() {
  const totalStages = TRACKS.length * CAREER_LEVELS;
  const clearedTotal = TRACKS.reduce((n, t) => n + Math.min(CAREER_LEVELS, store.careerProgress(t.id)), 0);
  const bosses = TRACKS.filter(t => store.careerProgress(t.id) >= CAREER_LEVELS).length;
  $('career-summary').innerHTML = `<div class="cs-copy">
      <b>Career Ladder</b>
      <span>Each location has 5 progressive stages. Beat the boss on stage 5 to conquer it.</span>
    </div>
    <div class="cs-badges">
      <div class="cs-badge"><b>${clearedTotal}/${totalStages}</b><span>Stages</span></div>
      <div class="cs-badge"><b>${bosses}/${TRACKS.length}</b><span>Bosses</span></div>
    </div>`;
  $('career-list').innerHTML = TRACKS.map(careerCardHTML).join('');
  hydrateCareerThumbs();
}

// ------------------------------------------------------------------
// SETTINGS
// ------------------------------------------------------------------
function renderSettings() {
  document.querySelectorAll('#set-daynight button').forEach(b => {
    b.classList.toggle('active', b.dataset.daynight === store.state.dayNight);
  });
  document.querySelectorAll('#set-controls button').forEach(b => {
    b.classList.toggle('active', b.dataset.controls === store.state.controls);
  });
  const setSw = (id, on) => {
    const el = $(id);
    if (el) el.setAttribute('aria-checked', on ? 'true' : 'false');
  };
  setSw('set-itemboxes', store.state.itemBoxes);
  setSw('set-cinematic', store.state.cinematic);
  setSw('set-sound', store.state.sound);
}

// ------------------------------------------------------------------
// TRACKS
// ------------------------------------------------------------------
function trackCardHTML(track) {
  const cleared = !!store.state.completed[track.id];
  const best = store.state.bestTimes[track.id];
  const trialBest = store.state.trialBest[track.id];
  const beaten = !!store.state.trialBeaten[track.id];
  const diff = DIFFICULTY[track.difficulty];
  const glow = track.glow || track.palette.curbA || '#7b4dff';
  return `<article class="track-card" data-id="${track.id}" style="--glow:${glow}">
    <div class="track-thumb-wrap" data-race="${track.id}">
      <div class="track-thumb-placeholder"></div>
      <span class="badge diff-${track.difficulty}">${diff.label}</span>
      ${cleared ? '<span class="badge cleared">✓ Cleared</span>' : ''}
    </div>
    <div class="track-body">
      <div class="track-title-row"><h3>${track.name}</h3><span class="track-env">${track.env}</span></div>
      <p class="track-tagline">${track.tagline}</p>
      <div class="track-meta">
        <span class="meta-pill target">🎯 Beat ${formatTime(track.targetTime)}</span>
        ${trialBest ? `<span class="meta-pill">⏱ ${formatTime(trialBest)}${beaten ? ' ✓' : ''}</span>` : best ? `<span class="meta-pill">⏱ ${formatTime(best)}</span>` : ''}
        ${!cleared ? `<span class="meta-pill gold">🪙 +${FIRST_CLEAR_BONUS} first clear</span>` : ''}
        <span class="meta-pill dim">${LAPS} laps</span>
      </div>
      <div class="track-foot">
        <span class="track-mode-hint">Auto-drive on · manual steering</span>
        <div class="track-actions">
          <button class="btn btn-trial" data-trial="${track.id}">⏱ Trial</button>
          <button class="btn btn-race" data-race="${track.id}">Race ▶</button>
        </div>
      </div>
    </div>
  </article>`;
}

function renderFilters() {
  $('track-filters').innerHTML = FILTERS.map(f => `<button class="chip${f.id === trackFilter ? ' active' : ''}" data-filter="${f.id}">${f.label}</button>`).join('');
}

function renderTracks() {
  renderFilters();
  $('tracks-sub').textContent = `${TRACKS.length} circuits · ${LAPS} laps · Race or Time Trial`;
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
  const baseCar = CARS.find(c => c.id === garageFocus) || CARS[0];
  const currentPaint = store.paintOf(garageFocus);
  const paint = PAINTS.find(p => p.id === currentPaint) || PAINTS[0];
  $('paint-name').textContent = paint.name;
  $('paint-picker').innerHTML = PAINTS.map(p => {
    const selected = p.id === currentPaint;
    const c1 = p.body || baseCar.palette.body;
    const c2 = p.body2 || baseCar.palette.body2;
    return `<button class="paint-swatch${selected ? ' selected' : ''}${p.id === 'stock' ? ' stock' : ''}" data-paint="${p.id}" style="--c1:${c1};--c2:${c2};--cglow:${p.glow || baseCar.palette.glow}" aria-label="${p.name} paint" title="${p.name}">${p.id === 'stock' ? '★' : ''}</button>`;
  }).join('');

  // Selectable underglow color (stock "Auto" follows the paint/car glow).
  const currentGlow = store.underglowOf(garageFocus);
  const glowDef = UNDERGLOWS.find(u => u.id === currentGlow) || UNDERGLOWS[0];
  const autoGlow = car.palette.glow || baseCar.palette.glow;
  $('underglow-name').textContent = glowDef.name;
  $('underglow-picker').innerHTML = UNDERGLOWS.map(u => {
    const selected = u.id === currentGlow;
    const col = u.color || autoGlow;
    return `<button class="underglow-swatch${selected ? ' selected' : ''}${u.id === 'auto' ? ' auto' : ''}" data-underglow="${u.id}" style="--cglow:${col}" aria-label="${u.name} underglow" title="${u.name}">${u.id === 'auto' ? 'AUTO' : ''}</button>`;
  }).join('');

  // Cosmetic hats.
  const currentHat = store.hatOf(garageFocus);
  const hatDef = HATS.find(h => h.id === currentHat) || HATS[0];
  $('hat-name').textContent = `${hatDef.icon} ${hatDef.name}`;
  $('hat-picker').innerHTML = HATS.map(h => `
    <button class="hat-option${h.id === currentHat ? ' selected' : ''}" data-hat="${h.id}" aria-label="${h.name}" title="${h.name}">
      <span class="ho-ic" aria-hidden="true">${h.icon}</span><span>${h.name}</span>
    </button>`).join('');

  // Explicit star-up panel (stars never arrive automatically).
  const stars = store.getStars(garageFocus);
  const starCost = store.starUpCost(garageFocus);
  $('garage-stars-pips').innerHTML = Array.from({ length: MAX_CAR_STARS }, (_, i) =>
    `<span class="${i < stars ? '' : 'off'}">★</span>`).join('');
  const note = $('garage-stars-note');
  const starBtn = $('btn-starup');
  if (starCost == null) {
    note.textContent = `Fully starred at Lv ${MAX_CAR_STARS}! Every stat has its maximum star bonus.`;
    starBtn.textContent = '★ Maxed';
    starBtn.disabled = true;
  } else {
    const canPay = store.state.coins >= starCost;
    if (stars < FIRST_STAR_LEVEL) {
      note.textContent = `First star required: unlock it for 🪙 ${starCost.toLocaleString('en-US')}. Later star tiers open only after the first star is maxed.${canPay ? '' : ' Not enough coins yet.'}`;
      starBtn.textContent = `⭐ Unlock 1st Star · 🪙 ${starCost.toLocaleString('en-US')}`;
    } else {
      note.textContent = `First star maxed ✓ · Lv ${stars}/${MAX_CAR_STARS} · Next Star Up costs 🪙 ${starCost.toLocaleString('en-US')} and boosts every stat.${canPay ? '' : ' Not enough coins yet.'}`;
      starBtn.textContent = `⭐ Star Up · 🪙 ${starCost.toLocaleString('en-US')}`;
    }
    starBtn.disabled = false;
  }

  $('garage-grid').innerHTML = CARS.map(c => {
    const owned = store.isOwned(c.id);
    const equipped = store.state.car === c.id;
    const status = equipped ? '✓ Equipped' : owned ? (c.id === garageFocus ? 'Selected' : 'Tap to equip') : '🔒 Unlock in Shop';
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

function closeStarUpFx() {
  clearTimeout(starupTimerId);
  starupTimerId = 0;
  $('starup-fx').classList.add('hidden');
}

function showStarUpFx(carName, stars) {
  const fx = $('starup-fx');
  const sparkles = $('starup-sparkles');
  const glyphs = ['⭐', '✨', '🌟', '💫', '✦', '⭐'];
  sparkles.innerHTML = Array.from({ length: 30 }, (_, i) => {
    const top = 12 + Math.random() * 76;
    const left = 4 + Math.random() * 92;
    const size = 16 + Math.round(Math.random() * 28);
    const delay = (Math.random() * 0.7).toFixed(2);
    return `<span style="top:${top}%;left:${left}%;font-size:${size}px;animation-delay:${delay}s">${glyphs[i % glyphs.length]}</span>`;
  }).join('');
  $('starup-level').textContent = `★ Lv ${stars}`;
  $('starup-note').innerHTML = stars === FIRST_STAR_LEVEL
    ? `<b>${carName}</b> maxed out its first star! Later Star Ups are now unlocked.`
    : `<b>${carName}</b> powered up! Every stat +0.4 stars.`;
  fx.classList.remove('hidden');
  // Retrigger the entrance animations.
  const panel = fx.querySelector('.starup-panel');
  if (panel) { panel.style.animation = 'none'; void panel.offsetWidth; panel.style.animation = ''; }
  clearTimeout(starupTimerId);
  starupTimerId = setTimeout(closeStarUpFx, 4200);
}

function doStarUp() {
  if (!garageFocus) return;
  const carName = store.car(garageFocus).name;
  const res = store.starUpCar(garageFocus);
  if (!res.ok) {
    sound.deny();
    if (res.reason === 'coins') {
      showAppToast(`You need ${(res.cost - store.state.coins).toLocaleString('en-US')} more coins for Star Up — race and clear stages to earn more!`);
    } else if (res.reason === 'first-star') {
      showAppToast('Max out the first star before starting later Star Ups!');
    }
    return;
  }
  updateCoins(true);
  sound.buy();
  sound.coin?.();
  renderGarage();
  showStarUpFx(carName, res.stars);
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
function shopCardHTML(c, offer) {
  const owned = store.isOwned(c.id);
  const equipped = store.state.car === c.id;
  const cost = offer.cost || 1;
  const lucky = !!offer.lucky;
  const canAfford = store.state.blueprints >= cost;
  let action;
  if (equipped) action = `<button class="btn-buy equipped" disabled>✓ Equipped</button>`;
  else if (owned) action = `<button class="btn-buy equip" data-action="equip" data-car="${c.id}">Equip</button>`;
  else if (canAfford) action = `<button class="btn-buy${lucky ? ' lucky' : ''}" data-action="buy" data-car="${c.id}" data-cost="${cost}">Buy · 📐 ${cost}</button>`;
  else action = `<button class="btn-buy cant" data-action="buy" data-car="${c.id}" data-cost="${cost}">Need ${cost - store.state.blueprints} more 📐</button>`;
  const mini = STAT_DEFS.map(([key, label]) => `
    <div class="mini-stat"><span>${label.slice(0, 3).toUpperCase()}</span><div class="ms-bar"><div class="ms-fill" style="width:${c.stats[key] * 10}%"></div></div><b>${c.stats[key]}</b></div>`).join('');
  return `<article class="shop-card${owned ? ' owned' : ''}${equipped ? ' equipped' : ''}${lucky ? ' lucky' : ''}${shopFocus === c.id ? ' in-shop' : ''}" data-car="${c.id}">
    <div class="sc-preview">
      <canvas data-car="${c.id}"></canvas>
      <span class="sc-price-tag">${lucky ? '🍀 Lucky · ' : ''}📐 ${cost}</span>
      ${lucky ? '<span class="sc-lucky">LUCKY</span>' : ''}
    </div>
    <div class="sc-info">
      <div class="sc-name">
        <h3>${c.name}</h3>
        ${owned ? `<span class="sc-tag green">Owned</span>` : ''}
        ${equipped ? `<span class="sc-tag">Equipped</span>` : ''}
        ${lucky ? '<span class="sc-tag gold">Lucky Pick</span>' : ''}
      </div>
      <p class="sc-desc">${c.tagline} <span class="sc-value">🪙 ${c.price.toLocaleString('en-US')} value</span></p>
      <div class="sc-stats">${mini}</div>
      ${action}
    </div>
  </article>`;
}

function renderShop() {
  store.ensureShopOffers();
  const offers = store.state.shopOffers
    .map(o => ({ ...o, car: CARS.find(c => c.id === o.carId) }))
    .filter(o => o.car);
  if (!offers.length) {
    $('shop-list').innerHTML = '<div class="empty-note">You own every kart in Turbo Town! 🏆<br>Show off your paint jobs in the garage.</div>';
    return;
  }
  $('shop-list').innerHTML = offers.map(o => shopCardHTML(o.car, o)).join('');
  const scrollTop = $('screens').scrollTop;
  requestAnimationFrame(() => {
    $('shop-list').querySelectorAll('canvas[data-car]').forEach(cv => {
      renderCarPreview(cv, store.car(cv.dataset.car), { angle: -0.5 });
    });
    $('screens').scrollTop = scrollTop;
  });
}

function updateShopTimer() {
  const changed = store.ensureShopOffers();
  const left = Math.max(0, store.state.shopNextRefresh - Date.now());
  const m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000);
  const el = $('shop-timer');
  if (el) el.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  if (changed) {
    updateBlueprints(false);
    if (currentScreen === 'shop') renderShop();
  }
}

function onShopClick(e) {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action, id = btn.dataset.car;
  const car = store.car(id);
  if (action === 'buy') {
    const offer = store.state.shopOffers.find(o => o.carId === id);
    const cost = Math.max(1, Math.floor(+(btn.dataset.cost || offer?.cost || 1)));
    if (store.state.blueprints < cost) {
      sound.deny();
      showAppToast(`You need ${cost - store.state.blueprints} more blueprint${cost - store.state.blueprints === 1 ? '' : 's'} — race, podium or beat time trials!`);
      return;
    }
    if (store.buyCar(id, cost)) {
      sound.buy();
      updateBlueprints(true);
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
function clearInputs() {
  input.left = input.right = input.brake = false;
  input.steer = 0;
  document.querySelectorAll('.ctrl.pressed').forEach(b => b.classList.remove('pressed'));
  const joy = $('joystick'), knob = $('joystick-knob');
  if (joy) { joy.classList.remove('active'); joy.setAttribute('aria-valuenow', '0'); }
  if (knob) knob.style.transform = '';
}

function bindJoystick() {
  const joy = $('joystick'), knob = $('joystick-knob');
  if (!joy || !knob) return;
  const base = joy.querySelector('.joystick-base');
  let pointerId = null;
  const update = (e) => {
    const r = base.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const radius = Math.max(24, r.width * 0.31);
    let dx = e.clientX - cx, dy = e.clientY - cy;
    const len = Math.hypot(dx, dy);
    if (len > radius) { dx *= radius / len; dy *= radius / len; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    let steer = dx / radius;
    if (Math.abs(steer) < 0.08) steer = 0;
    input.steer = Math.max(-1, Math.min(1, steer));
    joy.setAttribute('aria-valuenow', input.steer.toFixed(2));
  };
  const end = () => {
    pointerId = null;
    input.steer = 0;
    knob.style.transform = '';
    joy.classList.remove('active');
    joy.setAttribute('aria-valuenow', '0');
  };
  joy.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    sound.unlock();
    pointerId = e.pointerId;
    try { joy.setPointerCapture(e.pointerId); } catch (err) {}
    joy.classList.add('active');
    update(e);
  });
  joy.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pointerId) return;
    e.preventDefault();
    update(e);
  });
  const finish = (e) => {
    if (pointerId == null) return;
    if (e && e.pointerId !== undefined && e.pointerId !== pointerId && e.type !== 'lostpointercapture') return;
    if (e && e.preventDefault) e.preventDefault();
    end();
  };
  joy.addEventListener('pointerup', finish);
  joy.addEventListener('pointercancel', finish);
  joy.addEventListener('lostpointercapture', finish);
  joy.addEventListener('contextmenu', (e) => e.preventDefault());
}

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

function hideTrackIntro() {
  clearTimeout(introTimerId);
  introTimerId = 0;
  const el = $('track-intro');
  if (el) el.classList.add('hidden');
}

function showTrackIntro(track) {
  clearTimeout(introTimerId);
  const el = $('track-intro');
  const img = $('ti-img');
  const url = thumbUrl(track);
  if (url) img.src = url; else img.removeAttribute('src');
  const boss = CAREER_BOSSES[track.id];
  if (raceMode === 'career') {
    $('ti-eyebrow').textContent = raceStage === CAREER_LEVELS
      ? `CAREER · BOSS STAGE ${raceStage}/${CAREER_LEVELS}`
      : `CAREER · STAGE ${raceStage}/${CAREER_LEVELS} · ${CAREER_STAGE_NAMES[raceStage - 1]}`;
    $('ti-sub').textContent = raceStage === CAREER_LEVELS
      ? `👑 ${boss?.name || 'Boss'} · ${track.env} · 3 laps`
      : `${track.env} · ${DIFFICULTY[track.difficulty].label} · 3 laps`;
  } else if (raceMode === 'trial') {
    $('ti-eyebrow').textContent = 'TIME TRIAL · SOLO RUN';
    $('ti-sub').textContent = `🎯 Beat ${formatTime(track.targetTime)} · ${track.env}`;
  } else {
    $('ti-eyebrow').textContent = `QUICK RACE · ${DIFFICULTY[track.difficulty].label.toUpperCase()}`;
    $('ti-sub').textContent = `${track.env} · ${LAPS} laps`;
  }
  $('ti-name').textContent = track.name;
  el.classList.remove('hidden');
  el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  const zoomImg = $('ti-img');
  zoomImg.style.animation = 'none'; void zoomImg.offsetWidth; zoomImg.style.animation = '';
}

function resetHud() {
  hudCache.place = ''; hudCache.lap = ''; hudCache.time = ''; hudCache.item = undefined;
  hudCache.count = null; hudCache.target = ''; hudCache.mode = ''; hudCache.stage = ''; hudCache.boxes = null;
  $('hud-pos').textContent = raceMode === 'trial' ? 'SOLO' : '6th';
  $('hud-pos-total').textContent = raceMode === 'trial' ? '' : '/ 6';
  $('hud-lap').textContent = `LAP 1/${LAPS}`; $('hud-time').textContent = '0:00.00';
  $('hud-target').classList.toggle('hidden', raceMode !== 'trial');
  $('hud-stage').classList.add('hidden');
  $('hud-stage').classList.remove('boss');
  $('race-layer').classList.remove('no-items');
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
  // The track card stays up for the whole intro state, then gives way to the countdown.
  if (h.state !== 'intro' && !$('track-intro').classList.contains('hidden')) hideTrackIntro();
  if (h.state === 'countdown') {
    const n = Math.ceil(Math.max(0, h.countdown));
    if (n > 0 && n !== hudCache.count) { hudCache.count = n; showCountdown(String(n)); }
  } else if (hudCache.count !== 0) {
    hudCache.count = 0;
    $('countdown').classList.remove('show');
  }
  const trial = h.mode === 'trial';
  const career = h.mode === 'career';
  if (hudCache.mode !== h.mode) {
    hudCache.mode = h.mode;
    $('race-layer').classList.toggle('trial-mode', trial);
    $('hud-target').classList.toggle('hidden', !trial);
  }
  if (h.boxesEnabled !== hudCache.boxes) {
    hudCache.boxes = h.boxesEnabled;
    $('race-layer').classList.toggle('no-items', !h.boxesEnabled);
  }
  if (career) {
    const stageText = h.isBoss ? '👑 BOSS STAGE' : `STAGE ${h.stage}/${CAREER_LEVELS}`;
    if (hudCache.stage !== stageText) {
      hudCache.stage = stageText;
      const el = $('hud-stage');
      el.textContent = stageText;
      el.classList.remove('hidden');
      el.classList.toggle('boss', !!h.isBoss);
    }
  } else if (hudCache.stage !== '') {
    hudCache.stage = '';
    $('hud-stage').classList.add('hidden');
    $('hud-stage').classList.remove('boss');
  }
  if (trial) {
    if (hudCache.place !== 'SOLO') {
      hudCache.place = 'SOLO';
      $('hud-pos').textContent = 'SOLO';
      $('hud-pos-total').textContent = '';
    }
    const targetText = `🎯 ${formatTime(h.target)}`;
    if (targetText !== hudCache.target) { hudCache.target = targetText; $('hud-target').textContent = targetText; }
  } else {
    const place = ordinal(h.place);
    if (place !== hudCache.place) {
      hudCache.place = place;
      $('hud-pos').textContent = place;
      $('hud-pos-total').textContent = `/ ${h.total}`;
    }
  }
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
  hideTrackIntro();
  clearInputs();
  sound.engineStop?.();
}

function buildRace(track) {
  try {
    const careerOpts = raceMode === 'career' ? { stage: raceStage } : null;
    race = new Race({
      canvas: $('race-canvas'), minimap: $('minimap'), track, car: store.car(), sound, input,
      mode: raceMode, career: careerOpts,
      itemBoxes: store.state.itemBoxes,
      cinematic: store.state.cinematic,
      dayNight: store.state.dayNight,
      onHud: updateHud, onToast: raceToast, onBanner: raceBanner, onFinish: handleFinish
    });
    resetHud();
    showTrackIntro(track);
    race.start();
    $('loading-overlay').classList.add('hidden');
  } catch (err) {
    console.error('Race failed to start', err);
    $('loading-overlay').classList.add('hidden');
    leaveRace();
    showAppToast('Could not start the race. Please try again.');
  }
}

function startRace(trackId, mode = 'race', stage = null) {
  const track = TRACKS.find(t => t.id === trackId);
  if (!track) return;
  sound.unlock(); sound.click();
  destroyRace();
  raceTrack = track;
  raceMode = mode === 'trial' ? 'trial' : mode === 'career' ? 'career' : 'race';
  raceStage = raceMode === 'career' ? Math.max(1, Math.min(CAREER_LEVELS, Math.floor(+stage || 1))) : null;
  $('results-layer').classList.add('hidden');
  $('pause-overlay').classList.add('hidden');
  $('loading-title').textContent = raceMode === 'trial'
    ? `Time Trial · ${track.name} (beat ${formatTime(track.targetTime)})`
    : raceMode === 'career'
      ? `Career · ${track.name} · Stage ${raceStage}/${CAREER_LEVELS}${raceStage === CAREER_LEVELS ? ' · BOSS' : ''}`
      : `Loading ${track.name}...`;
  $('loading-sub').textContent = raceMode === 'trial'
    ? 'Solo run — no rivals, no power-ups, pure driving'
    : `Auto-drive on · manual steering${store.state.itemBoxes ? ' · items on' : ' · item boxes off'}${store.state.cinematic ? ' · cinematic camera' : ''}`;
  $('loading-overlay').classList.remove('hidden');
  $('pause-track').textContent = raceMode === 'trial'
    ? `Time Trial · ${track.name}`
    : raceMode === 'career'
      ? `Career Stage ${raceStage}/${CAREER_LEVELS} · ${track.name}`
      : track.name;
  $('race-layer').classList.remove('hidden');
  $('race-layer').classList.toggle('trial-mode', raceMode === 'trial');
  $('race-layer').classList.toggle('joystick-on', store.state.controls === 'joystick');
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
  const mode = raceMode, stage = raceStage;
  leaveRace();
  startRace(id, mode, stage);
}

function quitRace() {
  const id = raceTrack?.id;
  const mode = raceMode;
  leaveRace();
  showScreen(mode === 'career' ? 'career' : 'tracks');
  if (id) {
    requestAnimationFrame(() => {
      const sel = mode === 'career' ? `.career-card[data-id="${id}"]` : `.track-card[data-id="${id}"]`;
      const card = document.querySelector(sel);
      if (card) card.scrollIntoView({ block: 'center' });
    });
  }
}

// ------------------------------------------------------------------
// RESULTS
// ------------------------------------------------------------------
function handleFinish(result) {
  let rewards;
  if (result.mode === 'trial') rewards = store.recordTrial(result.track, result.time);
  else if (result.mode === 'career') rewards = store.recordCareer(result.track, result.stage, result.placement, result.time);
  else rewards = store.recordRace(result.track, result.placement, result.time);
  destroyRace();
  $('race-layer').classList.add('hidden');
  $('pause-overlay').classList.add('hidden');
  updateCoins(true);
  updateBlueprints(true);
  sound.coin();
  renderResults(result, rewards);
  $('results-layer').classList.remove('hidden');
  $('results-layer').scrollTop = 0;
}

function rewardRowsHTML(rows) {
  return rows.map(r => {
    const zero = r.zero ?? r.value <= 0;
    const val = r.raw ?? (zero ? (r.zeroText || '+0') : `+${r.value.toLocaleString('en-US')}`);
    return `<div class="reward-row${zero ? ' zero' : ''}"><span>${r.label}</span><b>${val}</b></div>`;
  }).join('');
}

function renderResults(result, rewards) {
  const medal = $('results-medal');
  $('results-time').textContent = formatTime(result.time);
  const bestChip = $('results-best-chip');
  resultsNextStage = null;
  $('btn-again').textContent = '↻ Race Again';
  $('btn-change').textContent = '🏁 Change Track';

  if (result.mode === 'career') {
    const place = result.placement;
    const cleared = rewards.cleared;
    const isBoss = rewards.isBoss;
    const bossName = result.bossName || CAREER_BOSSES[result.track.id]?.name || 'Boss';
    if (cleared) {
      medal.textContent = place === 1 ? '🏆' : place === 2 ? '🥈' : '🥉';
      medal.className = 'medal' + (place === 2 ? ' silver' : place === 3 ? ' bronze' : '');
      $('results-title').textContent = isBoss ? 'Boss Defeated!' : `${ordinal(place)} Place!`;
    } else {
      medal.textContent = isBoss ? '👑' : '💥';
      medal.className = 'medal plain';
      $('results-title').textContent = 'Stage Failed';
    }
    $('results-sub').textContent = `${result.track.name} · Career Stage ${result.stage}/${CAREER_LEVELS}${isBoss ? ` · 👑 ${bossName}` : ''}`;
    bestChip.classList.toggle('hidden', !(rewards.firstClear || rewards.newBest));
    bestChip.textContent = rewards.bossBeaten ? 'BOSS BEATEN!' : rewards.firstClear ? 'STAGE CLEAR!' : 'NEW BEST!';
    $('results-rewards').innerHTML = rewardRowsHTML([
      { label: `${ordinal(place)} place finish`, value: rewards.base },
      { label: `Difficulty bonus · ${DIFFICULTY[result.track.difficulty].label}`, value: rewards.diff, zeroText: '+0' },
      {
        label: isBoss ? 'Boss victory bonus' : 'Stage clear bonus', value: rewards.clearBonus,
        zeroText: !cleared ? (isBoss ? 'Finish 1st to clear' : 'Finish top 3 to clear') : 'Already cleared'
      },
      { label: 'Blueprints earned', raw: rewards.blueprints ? `+${rewards.blueprints} 📐` : 'None', zero: rewards.blueprints <= 0 }
    ]);
    $('results-total').textContent = `+${rewards.total.toLocaleString('en-US')}`;
    let note;
    if (cleared && rewards.nextStage) {
      note = `Stage ${result.stage} cleared! Next up: Stage ${rewards.nextStage}${rewards.nextStage === CAREER_LEVELS ? ' · 👑 Boss Showdown' : ` · ${CAREER_STAGE_NAMES[rewards.nextStage - 1]}`}.`;
    } else if (cleared && isBoss) {
      note = `You defeated ${bossName} and conquered ${result.track.name} in Career!`;
    } else if (cleared) {
      note = 'Stage cleared! Keep climbing the career ladder.';
    } else {
      note = `Finish ${isBoss ? '1st' : 'in the top 3'} to clear this stage. Career progress is separate from Quick Race.`;
    }
    $('results-board').innerHTML = `<div class="board-title">${isBoss ? '👑 Boss Race Results' : 'Career Stage Results'}</div>` + result.standings.map(s => `
      <div class="board-row${s.isPlayer ? ' me' : ''}">
        <span class="br-pos">${s.place}</span>
        <span class="br-dot" style="background:${s.color}"></span>
        <span class="br-name">${s.isPlayer ? 'You' : `${s.isBoss ? '👑 ' : ''}${s.name}`}</span>
        <span class="br-time">${formatTime(s.time)}</span>
      </div>`).join('') + `<div class="board-note">${note}</div>`;
    resultsNextStage = cleared && rewards.nextStage ? rewards.nextStage : null;
    $('btn-again').textContent = resultsNextStage
      ? `▶ Next Stage (${resultsNextStage})`
      : cleared && isBoss ? '👑 Boss Rematch' : '↻ Retry Stage';
    $('btn-change').textContent = '🏆 Career';
    return;
  }

  if (result.mode === 'trial') {
    const beat = rewards.beat;
    medal.textContent = beat ? '🏆' : '⏱';
    medal.className = 'medal' + (beat ? '' : ' plain');
    $('results-title').textContent = beat ? 'Target Beaten!' : 'Trial Complete';
    $('results-sub').textContent = `${result.track.name} · Time Trial · Beat ${formatTime(rewards.target)}`;
    bestChip.classList.toggle('hidden', !(rewards.firstBeat || rewards.newBest));
    bestChip.textContent = rewards.firstBeat ? 'TARGET BEAT!' : 'NEW BEST!';
    $('results-rewards').innerHTML = rewardRowsHTML([
      { label: 'Time trial finish', value: rewards.finishCoins },
      { label: 'Beat the target', value: rewards.beatBonus, zeroText: 'Missed target' },
      { label: 'First target clear', value: rewards.firstBeatBonus, zero: !rewards.firstBeat, zeroText: beat ? 'Already beaten' : 'Not beaten yet' },
      { label: 'Blueprints earned', raw: rewards.blueprints ? `+${rewards.blueprints} 📐` : 'None', zero: rewards.blueprints <= 0 }
    ]);
    $('results-total').textContent = `+${rewards.total.toLocaleString('en-US')}`;
    const diff = result.time - rewards.target;
    const note = beat
      ? `You beat the target by ${formatTime(Math.max(0, -diff))} — solo, no power-ups, pure driving!`
      : `You missed the target by ${formatTime(Math.max(0, diff))}. Steer clean lines and try again!`;
    $('results-board').innerHTML = `<div class="board-title">Time Trial</div>
      <div class="board-row"><span class="br-pos">🎯</span><span class="br-dot" style="background:#ffd23f"></span><span class="br-name">Target to beat</span><span class="br-time">${formatTime(rewards.target)}</span></div>
      <div class="board-row me"><span class="br-pos">🏁</span><span class="br-dot" style="background:${result.standings[0]?.color || '#7b4dff'}"></span><span class="br-name">Your time</span><span class="br-time">${formatTime(result.time)}</span></div>
      <div class="board-note">${note}</div>`;
    return;
  }

  const place = result.placement;
  medal.textContent = place === 1 ? '🏆' : place === 2 ? '🥈' : place === 3 ? '🥉' : '🏁';
  medal.className = 'medal' + (place === 2 ? ' silver' : place === 3 ? ' bronze' : place > 3 ? ' plain' : '');
  $('results-title').textContent = `${ordinal(place)} Place!`;
  $('results-sub').textContent = `${result.track.name} · ${DIFFICULTY[result.track.difficulty].label} · 🎯 ${formatTime(result.track.targetTime)}`;
  bestChip.classList.toggle('hidden', !rewards.newBest);
  if (rewards.newBest) bestChip.textContent = rewards.firstTime ? 'FIRST CLEAR!' : 'NEW BEST!';

  $('results-rewards').innerHTML = rewardRowsHTML([
    { label: `${ordinal(place)} place finish`, value: rewards.base },
    { label: 'First clear bonus', value: rewards.firstClear, zeroText: 'Already claimed' },
    { label: `Difficulty bonus · ${DIFFICULTY[result.track.difficulty].label}`, value: rewards.diff, zeroText: '+0' },
    { label: 'Blueprints earned', raw: rewards.blueprints ? `+${rewards.blueprints} 📐` : 'None', zero: rewards.blueprints <= 0 }
  ]);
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
    if (currentScreen === 'settings') renderSettings();
    if (race) sound.engineStart?.();
    sound.click();
  });
  $('settings-btn').addEventListener('click', () => { sound.click(); showScreen('settings'); });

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

  // Career
  $('career-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-career]');
    if (!btn || btn.disabled) return;
    const trackId = btn.dataset.career;
    const stage = +(btn.dataset.stage || 1);
    const cleared = store.careerProgress(trackId);
    if (stage > cleared + 1) { sound.deny(); showAppToast('Clear the previous stage first!'); return; }
    startRace(trackId, 'career', stage);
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
    const trial = e.target.closest('[data-trial]');
    if (trial) { startRace(trial.dataset.trial, 'trial'); return; }
    const target = e.target.closest('[data-race]');
    if (target) startRace(target.dataset.race, 'race');
  });

  // Garage / Shop
  $('garage-grid').addEventListener('click', onGarageClick);
  $('paint-picker').addEventListener('click', (e) => {
    const sw = e.target.closest('[data-paint]');
    if (!sw || !garageFocus) return;
    if (store.setPaint(garageFocus, sw.dataset.paint)) {
      sound.select();
      renderGarage();
    }
  });
  $('underglow-picker').addEventListener('click', (e) => {
    const sw = e.target.closest('[data-underglow]');
    if (!sw || !garageFocus) return;
    if (store.setUnderglow(garageFocus, sw.dataset.underglow)) {
      sound.select();
      renderGarage();
    }
  });
  $('hat-picker').addEventListener('click', (e) => {
    const opt = e.target.closest('[data-hat]');
    if (!opt || !garageFocus) return;
    if (store.setHat(garageFocus, opt.dataset.hat)) {
      sound.select();
      renderGarage();
    }
  });
  $('btn-starup').addEventListener('click', () => {
    sound.unlock();
    doStarUp();
  });
  $('starup-close').addEventListener('click', () => { sound.click(); closeStarUpFx(); });
  $('starup-fx').addEventListener('click', (e) => {
    if (e.target === $('starup-fx') || e.target.classList.contains('starup-rays')) closeStarUpFx();
  });
  $('shop-list').addEventListener('click', onShopClick);

  // Settings
  $('set-daynight').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-daynight]');
    if (!btn) return;
    store.setDayNight(btn.dataset.daynight);
    sound.select();
    renderSettings();
    const label = btn.dataset.daynight === 'night' ? 'Night — headlights on!' : btn.dataset.daynight === 'day' ? 'Day' : 'Cycle — day fades into night';
    showAppToast(`Lighting: ${label}`);
  });
  $('set-controls').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-controls]');
    if (!btn) return;
    store.setControls(btn.dataset.controls);
    sound.select();
    renderSettings();
    showAppToast(store.state.controls === 'joystick' ? 'Steering: analog joystick' : 'Steering: on-screen buttons');
  });
  $('set-itemboxes').addEventListener('click', () => {
    store.setItemBoxes(!store.state.itemBoxes);
    sound.click();
    renderSettings();
    showAppToast(store.state.itemBoxes ? 'Item boxes enabled in races' : 'Item boxes disabled in races');
  });
  $('set-cinematic').addEventListener('click', () => {
    store.setCinematic(!store.state.cinematic);
    sound.click();
    renderSettings();
    showAppToast(store.state.cinematic ? 'Cinematic camera on (Time Trials stay standard)' : 'Cinematic camera off');
  });
  $('set-sound').addEventListener('click', () => {
    sound.unlock();
    store.setSound(!store.state.sound);
    syncSoundUi();
    renderSettings();
    if (store.state.sound) sound.click();
  });

  // Race controls
  bindHold($('btn-left'), () => { input.left = true; }, () => { input.left = false; });
  bindHold($('btn-right'), () => { input.right = true; }, () => { input.right = false; });
  bindHold($('btn-brake'), () => { input.brake = true; }, () => { input.brake = false; });
  bindJoystick();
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
  $('btn-again').addEventListener('click', () => {
    if (!raceTrack) return;
    hideResults();
    if (raceMode === 'career') startRace(raceTrack.id, 'career', resultsNextStage || raceStage || 1);
    else startRace(raceTrack.id, raceMode, raceStage);
  });
  $('btn-change').addEventListener('click', () => {
    hideResults(); sound.click();
    showScreen(raceMode === 'career' ? 'career' : 'tracks');
  });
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
  ArrowDown: 'brake', KeyS: 'brake'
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
  store.ensureShopOffers();
  syncSoundUi();
  updateCoins(false);
  updateBlueprints(false);
  renderHomeItems();
  bindInputs();
  showScreen('home');
  updateShopTimer();
  if (!shopTimerId) shopTimerId = setInterval(updateShopTimer, 1000);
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
  store, input, TRACKS, CARS, PAINTS, HATS, UNDERGLOWS, CAREER_BOSSES, CAREER_LEVELS, MAX_CAR_STARS,
  get race() { return race; },
  get raceMode() { return raceMode; },
  get raceStage() { return raceStage; },
  get screen() { return currentScreen; },
  startRace, showScreen, pauseRace, resumeRace, quitRace, restartRace, buildRace,
  renderGarage, renderShop, renderCareer, renderSettings, updateShopTimer,
  doStarUp, showStarUpFx, hideTrackIntro
};

boot();
