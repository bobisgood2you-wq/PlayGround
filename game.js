(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const angleDiff = (a, b) => {
    let d = (a - b) % TAU;
    if (d > Math.PI) d -= TAU;
    if (d < -Math.PI) d += TAU;
    return d;
  };
  const rand = n => Math.abs(Math.sin(n * 127.1 + 31.7) * 43758.5453) % 1;

  /* ------------------------------------------------------------------ DATA */
  const NAMES = ['Dockside Loop','Neon Mile','Old Town Run','Riverside Cut','Market Circuit','Skyway Rush','Foundry 88','Rainline','Garden District','Redline Pass','Tunnel Vision','Midnight Oil','Sunset Strip','Blacktop Bay','Switchback','Iron Quarter','Ghost Town','Crosswind','Highrise','Salt Flats','Eastbound','Night Market','Dead End Derby','Last Light'];
  const AREAS = ['Harbor District','Neon Quarter','Old City','Riverside','Market Row','Skyway','Foundry Ward','Rainline','Garden District','Redline Pass','Tunnel District','Oilworks','Sunset Strip','Blacktop Bay','Switchback Hills','Iron Quarter','Ghost Town','Crosswind','Highrise','Salt Flats','Eastbound','Night Market','Dead End','Last Light'];
  const DESCS = ['Wide harbor sweep with room to swing.','Bright signs, tight corners, nowhere to hide.','Broken pavement and short straights.','A fast cut beside the water.','Crowded lanes and sharp exits.','High speed above the skyline.','Industrial corners and heavy grip.','Wet asphalt, low visibility.','Long bends through the park.','A high-heat pursuit route.','The tunnel never stays quiet.','Smoky streets and long slides.','A smooth run beneath the signs.','Open bends beside the docks.','Quick direction changes all the way.','Tight gaps and unforgiving walls.','Empty blocks, no easy exits.','Windy roads with blind turns.','A vertical city sprint.','Flat roads, nowhere to hide.','Fast lanes heading east.','A maze of side streets.','The toughest chase in town.','One final run before dawn.'];
  const DIFFICULTY = ['EASY','EASY','EASY','MEDIUM','MEDIUM','MEDIUM','MEDIUM','MEDIUM','MEDIUM','HARD','HARD','HARD','MEDIUM','MEDIUM','HARD','HARD','HARD','HARD','HARD','MEDIUM','HARD','HARD','EXTREME','EXTREME'];
  const HEATS = [1,1,1,2,2,2,2,2,2,3,3,3,2,2,3,3,3,3,3,2,3,3,4,4];
  const TRACKS = NAMES.map((name, i) => ({ name, area: AREAS[i], desc: DESCS[i], heat: HEATS[i], difficulty: DIFFICULTY[i] }));

  const CARS = [
    { name:'VOLT SPRINT', color:'#b8ed66', accent:'#16351c', cls:'TUNER · BALANCED', speed:3, grip:3, boost:3, handling:3 },
    { name:'KITSUNE GT', color:'#ee725d', accent:'#3d1511', cls:'JDM · AGILE', speed:4, grip:3, boost:2, handling:4 },
    { name:'NIGHTJAR R', color:'#70b8ec', accent:'#10283e', cls:'COUPE · PRECISE', speed:4, grip:4, boost:2, handling:3 },
    { name:'DUST DEVIL', color:'#e8a34c', accent:'#3d2508', cls:'RALLY · GRIPPY', speed:2, grip:5, boost:2, handling:3 },
    { name:'CHROME WIDOW', color:'#d6dbe0', accent:'#242a33', cls:'MUSCLE · HEAVY', speed:5, grip:3, boost:4, handling:2 },
    { name:'SILK ROAD', color:'#b77bdd', accent:'#2f1742', cls:'SPORT · SMOOTH', speed:4, grip:4, boost:3, handling:3 },
    { name:'BOLT CUTTER', color:'#62d5c1', accent:'#0e312c', cls:'COMPACT · QUICK', speed:3, grip:4, boost:3, handling:5 },
    { name:'PHANTOM S', color:'#6572ab', accent:'#141a32', cls:'GT · STABLE', speed:4, grip:5, boost:2, handling:2 },
    { name:'PAPER TIGER', color:'#ed6685', accent:'#3e1421', cls:'TUNER · SNAPPY', speed:3, grip:2, boost:4, handling:4 },
    { name:'BLACK ICE', color:'#6faaa0', accent:'#112a28', cls:'DRIFTER · LOOSE', speed:3, grip:1, boost:5, handling:4 },
    { name:'RED COMET', color:'#ea554b', accent:'#3d0d09', cls:'SUPERCAR · FAST', speed:5, grip:4, boost:3, handling:3 },
    { name:'LAST CALL', color:'#d8c272', accent:'#372e10', cls:'CLASSIC · ICONIC', speed:4, grip:3, boost:3, handling:2 }
  ];
  const HATS = ['None','Beanie','Crown','Cowboy','Party','Cap'];
  const PAINTS = [
    { name:'FACTORY', color:null }, { name:'LIME', color:'#c8f05c' }, { name:'EMBER', color:'#ff6658' },
    { name:'ICE', color:'#64b9ee' }, { name:'VIOLET', color:'#c180e9' }, { name:'GOLD', color:'#f3ba4f' }
  ];
  const UPGRADES = [
    { key:'speed', name:'ENGINE', icon:'▲', desc:'+ TOP SPEED', base:120 },
    { key:'grip', name:'TIRES', icon:'◎', desc:'+ ROAD GRIP', base:100 },
    { key:'boost', name:'NITRO', icon:'ϟ', desc:'+ DRIFT BOOST', base:150 },
    { key:'handling', name:'SUSPENSION', icon:'⌁', desc:'+ HANDLING', base:130 }
  ];

  const DEFAULT_STATE = { track:0, car:0, paint:0, hat:0, cash:250, wins:0, unlocked:1, upgrade:{ speed:0, grip:0, boost:0, handling:0 } };
  let state = JSON.parse(JSON.stringify(DEFAULT_STATE));
  try {
    const saved = JSON.parse(localStorage.getItem('nightshift-save') || 'null');
    if (saved && typeof saved === 'object') {
      state.track = clamp(Math.floor(Number(saved.track) || 0), 0, 23);
      state.car = clamp(Math.floor(Number(saved.car) || 0), 0, CARS.length - 1);
      state.paint = clamp(Math.floor(Number(saved.paint) || 0), 0, PAINTS.length - 1);
      state.hat = clamp(Math.floor(Number(saved.hat) || 0), 0, HATS.length - 1);
      state.cash = Math.max(0, Math.floor(Number(saved.cash) || 0));
      state.wins = Math.max(0, Math.floor(Number(saved.wins) || 0));
      state.unlocked = clamp(Math.floor(Number(saved.unlocked) || 1), 1, 24);
      const up = saved.upgrade || {};
      for (const u of UPGRADES) state.upgrade[u.key] = clamp(Math.floor(Number(up[u.key]) || 0), 0, 5);
      if (state.wins > 0) state.unlocked = 24;
    }
  } catch (e) { /* fresh save */ }
  function save() {
    try { localStorage.setItem('nightshift-save', JSON.stringify(state)); } catch (e) { /* private mode */ }
  }
  function isUnlocked(i) { return i < state.unlocked || state.wins > 0; }
  function paintFor(carIndex, paintIndex) {
    const p = PAINTS[paintIndex];
    return p && p.color ? p.color : CARS[carIndex].color;
  }
  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    const r = clamp(Math.round(((n >> 16) & 255) * f), 0, 255);
    const g = clamp(Math.round(((n >> 8) & 255) * f), 0, 255);
    const b = clamp(Math.round((n & 255) * f), 0, 255);
    return `rgb(${r},${g},${b})`;
  }

  /* ------------------------------------------------------------- WORLD DATA */
  const N = 240;
  const WORLD_W = 2200, WORLD_H = 1600, CX = 1100, CY = 800, RX = 735, RY = 485, HALF_ROAD = 92;
  const SHAPES = [
    { h2:.05, h3:.11, h4:.035, rot:0.00, ph:.2 },
    { h2:.10, h3:.04, h4:.040, rot:0.36, ph:1.3 },
    { h2:.04, h3:.13, h4:.060, rot:-0.28, ph:2.1 },
    { h2:.08, h3:.09, h4:.025, rot:0.62, ph:3.4 },
    { h2:.03, h3:.08, h4:.085, rot:-0.65, ph:4.2 },
    { h2:.11, h3:.06, h4:.030, rot:0.16, ph:5.1 },
    { h2:.06, h3:.12, h4:.050, rot:-0.42, ph:0.8 },
    { h2:.09, h3:.03, h4:.070, rot:0.82, ph:2.9 }
  ];
  const PALETTES = [
    { ground:'#0d1717', park:'#10201b', block:'#152321', roof:'#20332c', roof2:'#1a2a26', side:'#091111', grid:'rgba(155,192,162,.075)', glow:'rgba(62,104,75,.25)', curb:'#e34b54', accent:'#d7ff5c' },
    { ground:'#0e141d', park:'#121e27', block:'#17202d', roof:'#293247', roof2:'#20283a', side:'#080c13', grid:'rgba(147,170,207,.075)', glow:'rgba(72,86,142,.26)', curb:'#f2645e', accent:'#5ec8ff' },
    { ground:'#151412', park:'#1c1a13', block:'#211f1a', roof:'#343025', roof2:'#28251d', side:'#0e0c0a', grid:'rgba(197,181,143,.07)', glow:'rgba(130,104,64,.2)', curb:'#e0a43e', accent:'#ffc34d' },
    { ground:'#0c1618', park:'#0e2020', block:'#132526', roof:'#1d3838', roof2:'#172d2e', side:'#081012', grid:'rgba(129,188,187,.07)', glow:'rgba(47,123,124,.24)', curb:'#e34b54', accent:'#6ff0d0' }
  ];

  function trackPoints(index) {
    const sh = SHAPES[index % SHAPES.length];
    const phase = sh.ph + index * 0.73;
    const pts = [];
    const cr = Math.cos(sh.rot), sr = Math.sin(sh.rot);
    for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU;
      const wob = 1 + sh.h2 * Math.cos(a * 2 + phase) + sh.h3 * Math.cos(a * 3 + phase * 1.3) + sh.h4 * Math.sin(a * 4 + phase * .7) + .018 * Math.sin(a * 5 + phase * 2);
      const x0 = Math.cos(a) * RX * wob, y0 = Math.sin(a) * RY * wob;
      pts.push({ x: CX + x0 * cr - y0 * sr, y: CY + x0 * sr + y0 * cr });
    }
    return pts;
  }
  function pathLength(pts) {
    let len = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      len += Math.hypot(b.x - a.x, b.y - a.y);
    }
    return len;
  }
  function nearestOnTrack(world, x, y) {
    const pts = world.pts;
    let best = 0, bd = Infinity;
    for (let i = 0; i < pts.length; i++) {
      const dx = x - pts[i].x, dy = y - pts[i].y, d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = i; }
    }
    return { i: best, dist: Math.sqrt(bd), p: pts[best] };
  }
  function sampleTrack(world, t) {
    const pts = world.pts;
    const f = ((t % 1) + 1) % 1 * N;
    const i0 = Math.floor(f) % N, i1 = (i0 + 1) % N, fr = f - Math.floor(f);
    const a = pts[i0], b = pts[i1];
    const prev = pts[(i0 + N - 1) % N], next = pts[(i0 + 2) % N];
    let tx = next.x - prev.x, ty = next.y - prev.y;
    const tl = Math.hypot(tx, ty) || 1;
    tx /= tl; ty /= tl;
    return { x: lerp(a.x, b.x, fr), y: lerp(a.y, b.y, fr), tx, ty, nx: -ty, ny: tx, ang: Math.atan2(ty, tx) };
  }
  function distToTrack(pts, x, y) {
    let bd = Infinity;
    for (let i = 0; i < pts.length; i += 2) {
      const dx = x - pts[i].x, dy = y - pts[i].y, d = dx * dx + dy * dy;
      if (d < bd) bd = d;
    }
    return Math.sqrt(bd);
  }

  const worldCache = new Map();
  function getWorld(index) {
    if (worldCache.has(index)) return worldCache.get(index);
    const pts = trackPoints(index);
    const pal = PALETTES[index % PALETTES.length];
    const world = { index, pts, length: pathLength(pts), pal, canvas: buildWorldCanvas(index, pts, pal) };
    worldCache.set(index, world);
    if (worldCache.size > 2) worldCache.delete(worldCache.keys().next().value);
    return world;
  }

  function buildWorldCanvas(index, pts, pal) {
    const c = document.createElement('canvas');
    c.width = WORLD_W; c.height = WORLD_H;
    const g = c.getContext('2d');
    g.fillStyle = pal.ground; g.fillRect(0, 0, WORLD_W, WORLD_H);

    const glow = g.createRadialGradient(CX, CY, 80, CX, CY, 980);
    glow.addColorStop(0, pal.glow); glow.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = glow; g.fillRect(0, 0, WORLD_W, WORLD_H);

    // City street grid underneath the circuit.
    g.lineWidth = 1; g.strokeStyle = pal.grid;
    for (let x = 30; x < WORLD_W; x += 68) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, WORLD_H); g.stroke(); }
    for (let y = 20; y < WORLD_H; y += 68) { g.beginPath(); g.moveTo(0, y); g.lineTo(WORLD_W, y); g.stroke(); }

    // A couple of city parks / water basins for visual variety.
    for (let k = 0; k < 4; k++) {
      const px = 120 + rand(index * 11 + k * 3.7) * (WORLD_W - 360);
      const py = 100 + rand(index * 17 + k * 5.1) * (WORLD_H - 320);
      const pw = 210 + rand(index * 3 + k) * 220, ph = 140 + rand(index * 5 + k) * 160;
      if (distToTrack(pts, px + pw / 2, py + ph / 2) < 330) continue;
      g.fillStyle = k % 2 ? pal.park : (index % 2 ? 'rgba(18,48,54,.75)' : pal.park);
      g.fillRect(px, py, pw, ph);
      g.strokeStyle = 'rgba(255,255,255,.05)'; g.strokeRect(px + 1, py + 1, pw - 2, ph - 2);
    }

    // Road shadow.
    const trace = () => {
      g.beginPath();
      for (let i = 0; i < pts.length; i++) { const p = pts[i]; if (i === 0) g.moveTo(p.x, p.y); else g.lineTo(p.x, p.y); }
      g.closePath();
    };
    g.save(); g.translate(10, 15); trace(); g.lineJoin = 'round'; g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 236; g.stroke(); g.restore();
    trace(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = '#080e10'; g.lineWidth = 228; g.stroke();
    trace(); g.strokeStyle = '#d8d4b9'; g.lineWidth = 194; g.stroke();
    g.setLineDash([22, 22]); trace(); g.strokeStyle = pal.curb; g.lineWidth = 194; g.stroke(); g.setLineDash([]);
    trace(); g.strokeStyle = '#1b2328'; g.lineWidth = 178; g.stroke();
    trace(); g.strokeStyle = '#2d373d'; g.lineWidth = 158; g.stroke();

    // Asphalt patches / tar seams on the road surface.
    for (let i = 0; i < N; i += 9) {
      const p = pts[i], n = pts[(i + 1) % N];
      const ang = Math.atan2(n.y - p.y, n.x - p.x);
      g.save(); g.translate(p.x, p.y); g.rotate(ang);
      const side = (rand(index * 29 + i * 3.1) - .5) * 92;
      g.fillStyle = 'rgba(8,12,14,.28)';
      g.fillRect((rand(i + index) - .5) * 40, side - 12, 30 + rand(i) * 26, 11);
      g.restore();
    }

    // Lane edge lines and dashed center line.
    trace(); g.strokeStyle = 'rgba(228,231,211,.66)'; g.lineWidth = 2.4; g.stroke();
    g.setLineDash([15, 21]); trace(); g.strokeStyle = 'rgba(232,214,133,.72)'; g.lineWidth = 3; g.stroke(); g.setLineDash([]);

    // Directional arrows painted on the road.
    for (let i = 12; i < N; i += 16) {
      const p = pts[i], n = pts[(i + 1) % N];
      const ang = Math.atan2(n.y - p.y, n.x - p.x);
      g.save(); g.translate(p.x, p.y); g.rotate(ang);
      g.fillStyle = 'rgba(232,232,214,.42)';
      g.beginPath(); g.moveTo(12, 0); g.lineTo(-4, -7); g.lineTo(-1, 0); g.lineTo(-4, 7); g.closePath(); g.fill();
      g.restore();
    }

    // Start / finish checkered strip.
    const p0 = pts[0], p1 = pts[1];
    const a0 = Math.atan2(p1.y - p0.y, p1.x - p0.x);
    g.save(); g.translate(p0.x, p0.y); g.rotate(a0);
    const rows = 11, cols = 3, span = 154, cw = 8, ch = span / rows;
    for (let r = 0; r < rows; r++) {
      for (let k = 0; k < cols; k++) {
        g.fillStyle = (r + k) % 2 ? '#f1f2e6' : '#11171a';
        g.fillRect(-cw * cols / 2 + k * cw, -span / 2 + r * ch, cw + .5, ch + .5);
      }
    }
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; g.strokeRect(-cw * cols / 2, -span / 2, cw * cols, span);
    g.fillStyle = 'rgba(215,255,92,.95)'; g.font = '900 17px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.save(); g.rotate(-Math.PI / 2); g.fillText('FINISH', 0, 27); g.restore();
    g.restore();

    // City buildings, kept clear of the road corridor.
    let bi = 0;
    for (let gx = 65; gx < WORLD_W - 85; gx += 132) {
      for (let gy = 65; gy < WORLD_H - 85; gy += 126) {
        bi++;
        const bx = gx + (rand(index * 7 + bi * 2.3) - .5) * 42;
        const by = gy + (rand(index * 13 + bi * 4.1) - .5) * 38;
        const bw = 58 + rand(index + bi * 3.7) * 44, bh = 50 + rand(index * 2 + bi * 1.9) * 36;
        if (bx + bw > WORLD_W - 12 || by + bh > WORLD_H - 12) continue;
        const d = distToTrack(pts, bx + bw / 2, by + bh / 2);
        if (d < 178 || d > 560) continue;
        // shadow
        g.fillStyle = 'rgba(0,0,0,.48)';
        g.fillRect(bx + 15, by + 19, bw, bh);
        // extruded side
        g.fillStyle = pal.side;
        g.fillRect(bx + 8, by + 10, bw, bh);
        // roof
        g.fillStyle = bi % 3 === 0 ? pal.roof2 : pal.roof;
        g.fillRect(bx, by, bw, bh);
        g.strokeStyle = 'rgba(255,255,255,.09)'; g.lineWidth = 1; g.strokeRect(bx + .5, by + .5, bw - 1, bh - 1);
        // roof details / windows
        g.fillStyle = 'rgba(220,236,199,.18)';
        for (let wy = by + 9; wy < by + bh - 10; wy += 15) {
          for (let wx = bx + 8; wx < bx + bw - 10; wx += 13) {
            if (rand(wx * .3 + wy * .7 + index) > .38) g.fillRect(wx, wy, 6, 5);
          }
        }
        if (bi % 4 === 0) {
          g.fillStyle = pal.accent; g.globalAlpha = .55; g.fillRect(bx + bw - 16, by + 7, 8, 3); g.globalAlpha = 1;
        }
      }
    }

    // Street lights and barrier reflectors along both road edges.
    for (let i = 0; i < N; i += 10) {
      const p = pts[i], n = pts[(i + 1) % N];
      const ang = Math.atan2(n.y - p.y, n.x - p.x);
      const nx = -Math.sin(ang), ny = Math.cos(ang);
      for (const side of [-1, 1]) {
        const x = p.x + nx * side * (HALF_ROAD + 24), y = p.y + ny * side * (HALF_ROAD + 24);
        g.fillStyle = side > 0 ? 'rgba(255,210,118,.16)' : 'rgba(215,255,92,.13)';
        g.beginPath(); g.arc(x, y, 15, 0, TAU); g.fill();
        g.fillStyle = side > 0 ? '#ffd889' : pal.accent;
        g.beginPath(); g.arc(x, y, 3.4, 0, TAU); g.fill();
        g.fillStyle = '#0a1010'; g.fillRect(x - 8, y - 1.5, 16, 3);
      }
    }
    return c;
  }

  /* --------------------------------------------------------------- CAR SPRITES */
  function drawHat(g, hat, x, y, scale = 1) {
    if (!hat) return;
    g.save(); g.translate(x, y); g.scale(scale, scale);
    if (hat === 1) { // beanie
      g.fillStyle = '#e55a62'; g.beginPath(); g.arc(0, 0, 7, 0, TAU); g.fill();
      g.fillStyle = '#a52d3d'; g.fillRect(-7, -2.2, 14, 4.4);
      g.fillStyle = '#ffd8c8'; g.beginPath(); g.arc(0, -7.4, 2.2, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = .7; g.stroke();
    } else if (hat === 2) { // crown
      g.fillStyle = '#efcc4f'; g.strokeStyle = '#8c6c10'; g.lineWidth = .8;
      g.beginPath(); g.moveTo(-7.5, 3.5); g.lineTo(-7.5, -3.5); g.lineTo(-3.5, -.5); g.lineTo(0, -7); g.lineTo(3.5, -.5); g.lineTo(7.5, -3.5); g.lineTo(7.5, 3.5); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#ff5a66'; g.beginPath(); g.arc(0, 1, 1.5, 0, TAU); g.fill();
      g.fillStyle = '#64c8ff'; g.beginPath(); g.arc(-4.3, 1.2, 1.1, 0, TAU); g.arc(4.3, 1.2, 1.1, 0, TAU); g.fill();
    } else if (hat === 3) { // cowboy
      g.fillStyle = '#a8693b'; g.beginPath(); g.ellipse(0, 0, 10.5, 5.4, 0, 0, TAU); g.fill();
      g.fillStyle = '#7e4a27'; g.beginPath(); g.ellipse(0, -1, 5.6, 4.2, 0, 0, TAU); g.fill();
      g.strokeStyle = '#e8c477'; g.lineWidth = 1.1; g.beginPath(); g.ellipse(0, 1.8, 5.8, 2.2, 0, 0, TAU); g.stroke();
    } else if (hat === 4) { // party hat
      g.fillStyle = '#f06bd8'; g.beginPath(); g.moveTo(0, -8); g.lineTo(6.5, 6); g.lineTo(-6.5, 6); g.closePath(); g.fill();
      g.fillStyle = '#ffe45f'; g.beginPath(); g.arc(0, -8, 2.3, 0, TAU); g.fill();
      g.fillStyle = '#67dcc0'; g.beginPath(); g.arc(-2.3, 1, 1.2, 0, TAU); g.fill();
      g.fillStyle = '#78b7ff'; g.beginPath(); g.arc(2.2, 3.5, 1.2, 0, TAU); g.fill();
    } else if (hat === 5) { // cap
      g.fillStyle = '#3f7fe6'; g.beginPath(); g.arc(0, 0, 6.2, Math.PI, 0); g.lineTo(6.2, 1.5); g.lineTo(-6.2, 1.5); g.fill();
      g.fillStyle = '#2858ac'; g.beginPath(); g.ellipse(4.6, 1.8, 5.6, 2.1, 0, 0, TAU); g.fill();
      g.fillStyle = '#f2e273'; g.beginPath(); g.arc(0, -5.3, 1.1, 0, TAU); g.fill();
    }
    g.restore();
  }

  function traceCar(g) {
    g.beginPath();
    g.moveTo(23, -5); g.quadraticCurveTo(23, -10.5, 15, -11);
    g.lineTo(-15, -11); g.quadraticCurveTo(-23, -10.5, -23, -4);
    g.lineTo(-23, 4); g.quadraticCurveTo(-23, 10.5, -15, 11);
    g.lineTo(15, 11); g.quadraticCurveTo(23, 10.5, 23, 5);
    g.closePath();
  }

  function drawCarSprite(g, carIndex, paintIndex, hatIndex, opts = {}) {
    const car = CARS[carIndex];
    const color = paintFor(carIndex, paintIndex);
    const dark = shade(color.startsWith('#') ? color : '#cccccc', .62);
    g.save();
    // ground shadow
    g.fillStyle = 'rgba(0,0,0,.42)';
    g.beginPath(); g.ellipse(-1, 3, 25, 14, 0, 0, TAU); g.fill();
    // wheels
    g.fillStyle = '#090d0e';
    const wheelTurn = (opts.steer || 0) * .35;
    g.save(); g.translate(14, -12); g.rotate(wheelTurn); g.fillRect(-5, -2.4, 10, 4.8); g.restore();
    g.save(); g.translate(14, 12); g.rotate(wheelTurn); g.fillRect(-5, -2.4, 10, 4.8); g.restore();
    g.fillRect(-18, -12.6, 10, 4.8); g.fillRect(-18, 7.8, 10, 4.8);
    // body
    g.fillStyle = color; traceCar(g); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = .9; g.stroke();
    // side skirts / shading
    g.fillStyle = dark; g.globalAlpha = .75;
    g.fillRect(-20, -10.5, 38, 2); g.fillRect(-20, 8.5, 38, 2); g.globalAlpha = 1;
    // racing stripe
    g.fillStyle = car.accent; g.globalAlpha = .82;
    g.fillRect(10, -2, 12, 4); g.fillRect(-21, -2, 9, 4); g.globalAlpha = 1;
    // windshield, roof, rear glass
    g.fillStyle = '#0b171c';
    g.beginPath(); g.moveTo(9, -7.3); g.lineTo(14, -5.6); g.lineTo(14, 5.6); g.lineTo(9, 7.3); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-10, -7.2); g.lineTo(-15.5, -5.4); g.lineTo(-15.5, 5.4); g.lineTo(-10, 7.2); g.closePath(); g.fill();
    g.fillStyle = color;
    g.beginPath(); g.moveTo(-10, -7.4); g.lineTo(9, -7.4); g.lineTo(9, 7.4); g.lineTo(-10, 7.4); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(-9, -7.4, 17, 2.4);
    // headlights and tail lights
    g.fillStyle = 'rgba(255,245,190,.22)'; g.beginPath(); g.arc(21, -6.5, 5, 0, TAU); g.arc(21, 6.5, 5, 0, TAU); g.fill();
    g.fillStyle = '#fff4c5'; g.fillRect(21, -8.6, 2.6, 3.8); g.fillRect(21, 4.8, 2.6, 3.8);
    g.fillStyle = '#ff4251'; g.fillRect(-23.4, -8.4, 2.2, 3.6); g.fillRect(-23.4, 4.8, 2.2, 3.6);
    // hat on the roof
    drawHat(g, hatIndex, -2.5, 0, opts.hatScale || 1);
    g.restore();
  }

  function drawPoliceSprite(g, x, y, heading, time, index) {
    g.save(); g.translate(x, y); g.rotate(heading);
    const pulse = .78 + .22 * Math.sin(time * 8);
    const strobe = Math.sin(time * 10 + index * 1.7) > 0;

    // Deep, animated headlight cones.
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const side of [-1, 1]) {
      const grad = g.createLinearGradient(22, side * 6, 165, side * 44);
      grad.addColorStop(0, `rgba(255,247,199,${.34 * pulse})`);
      grad.addColorStop(.5, `rgba(255,232,158,${.13 * pulse})`);
      grad.addColorStop(1, 'rgba(255,225,120,0)');
      g.fillStyle = grad;
      g.beginPath(); g.moveTo(22, side * 3.5); g.lineTo(164, side * 48); g.lineTo(164, side * 9); g.closePath(); g.fill();
    }
    g.restore();

    // shadow and wheels
    g.fillStyle = 'rgba(0,0,0,.46)'; g.beginPath(); g.ellipse(-1, 3, 29, 15, 0, 0, TAU); g.fill();
    g.fillStyle = '#070b0d'; g.fillRect(-20, -14, 11, 5.2); g.fillRect(-20, 8.8, 11, 5.2);
    g.fillRect(11, -14, 11, 5.2); g.fillRect(11, 8.8, 11, 5.2);

    // interceptor body (longer and wider than the player's cars)
    g.fillStyle = '#0c1625';
    g.beginPath();
    g.moveTo(25, -6); g.quadraticCurveTo(25, -11.5, 16, -12); g.lineTo(-17, -12);
    g.quadraticCurveTo(-25, -11.5, -25, -5); g.lineTo(-25, 5); g.quadraticCurveTo(-25, 11.5, -17, 12);
    g.lineTo(16, 12); g.quadraticCurveTo(25, 11.5, 25, 6); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(140,180,255,.45)'; g.lineWidth = 1; g.stroke();

    // white door panels + police livery
    g.fillStyle = '#e9ece3';
    g.beginPath(); g.moveTo(-10, -12); g.lineTo(7, -12); g.lineTo(9, -9); g.lineTo(-12, -9); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-10, 12); g.lineTo(7, 12); g.lineTo(9, 9); g.lineTo(-12, 9); g.closePath(); g.fill();
    g.fillStyle = '#d7ff5c'; g.fillRect(-22, -10, 4, 20);
    g.fillStyle = '#ff4458'; g.fillRect(-17, -10, 2, 20);

    // glass
    g.fillStyle = '#06121a';
    g.beginPath(); g.moveTo(10, -8.2); g.lineTo(16, -6.2); g.lineTo(16, 6.2); g.lineTo(10, 8.2); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-12, -8); g.lineTo(-18.5, -5.8); g.lineTo(-18.5, 5.8); g.lineTo(-12, 8); g.closePath(); g.fill();

    // roof and light bar
    g.fillStyle = '#d9ded8'; g.fillRect(-11, -7.5, 21, 15);
    g.fillStyle = '#0a1119'; g.fillRect(-7, -9.5, 8, 19);
    // red / blue glowing roof bar
    g.fillStyle = strobe ? 'rgba(255,44,72,.38)' : 'rgba(255,44,72,.12)';
    g.beginPath(); g.arc(-3, -5.4, 9, 0, TAU); g.fill();
    g.fillStyle = strobe ? 'rgba(74,139,255,.12)' : 'rgba(74,139,255,.42)';
    g.beginPath(); g.arc(-3, 5.4, 9, 0, TAU); g.fill();
    g.fillStyle = strobe ? '#ff2c48' : '#791925'; g.fillRect(-5.5, -8.4, 5, 8.2);
    g.fillStyle = strobe ? '#1c3a73' : '#4b8dff'; g.fillRect(-5.5, .2, 5, 8.2);
    if (!strobe) { g.fillStyle = 'rgba(255,90,108,.9)'; g.fillRect(-2.2, -8.4, 1.7, 4.2); }

    // push bar, headlamps, tail lamps
    g.fillStyle = '#18242f'; g.fillRect(25, -10.5, 4, 21); g.fillRect(28, -8, 2.5, 16);
    g.fillStyle = `rgba(255,246,200,${pulse})`;
    g.beginPath(); g.ellipse(22, -7.2, 3.2, 2.2, 0, 0, TAU); g.ellipse(22, 7.2, 3.2, 2.2, 0, 0, TAU); g.fill();
    g.fillStyle = '#ff3e50'; g.fillRect(-26, -9, 2.4, 4); g.fillRect(-26, 5, 2.4, 4);
    // roof marking
    g.save(); g.rotate(Math.PI / 2); g.fillStyle = '#121a24'; g.font = '900 4.4px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('POLICE', 0, 4.8); g.restore();

    g.restore();
  }

  /* ------------------------------------------------------------------- CANVAS */
  const canvas = $('#game');
  const ctx = canvas.getContext('2d', { alpha: false });
  const previewCanvas = $('#preview');
  const pctx = previewCanvas.getContext('2d');
  const garageCanvas = $('#garage');
  const gctx = garageCanvas.getContext('2d');
  let view = { w: window.innerWidth, h: window.innerHeight, dpr: 1 };

  function fitCanvas(c, g, maxDpr = 1.5) {
    const r = c.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const pw = Math.max(1, Math.round(r.width * dpr));
    const ph = Math.max(1, Math.round(r.height * dpr));
    if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w: r.width, h: r.height, dpr };
  }
  function resizeMain() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, r.width < 760 ? 1.2 : 1.5);
    const pw = Math.max(1, Math.round(r.width * dpr));
    const ph = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    view = { w: r.width, h: r.height, dpr };
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  let toastTimeout = 0;
  function toast(msg, ms = 2200) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => t.classList.remove('show'), ms);
  }
  function updateWallet() {
    $('#wallet-amount').textContent = state.cash;
    const a = $('#garage-cash'); if (a) a.textContent = state.cash;
    const b = $('#upgrade-cash'); if (b) b.textContent = state.cash;
  }

  /* --------------------------------------------------------------- HOME / PREVIEW */
  function stars(n) { return '★'.repeat(n) + '☆'.repeat(5 - n); }
  function updatePreviewInfo() {
    const t = TRACKS[state.track];
    const pts = trackPoints(state.track);
    const km = (pathLength(pts) * .00072).toFixed(1);
    $('#track-area').textContent = t.area.toUpperCase();
    $('#track-name').textContent = t.name.toUpperCase();
    $('#track-desc').textContent = t.desc;
    $('#track-heat').textContent = stars(t.heat);
    $('#track-reward').textContent = '+' + (250 + state.track * 50);
    $('#track-length').textContent = km + ' KM';
    $('#track-status').textContent = isUnlocked(state.track) ? 'READY TO RUN' : 'LOCKED';
    $('#race-track-name').textContent = t.name.toUpperCase();
  }

  function drawPreview() {
    const size = fitCanvas(previewCanvas, pctx, 1.5);
    if (!size) return;
    const { w, h } = size;
    pctx.clearRect(0, 0, w, h);
    const bg = pctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#11201d'); bg.addColorStop(1, '#091210');
    pctx.fillStyle = bg; pctx.fillRect(0, 0, w, h);
    pctx.strokeStyle = 'rgba(160,200,170,.07)'; pctx.lineWidth = 1;
    for (let x = 24; x < w; x += 38) { pctx.beginPath(); pctx.moveTo(x, 0); pctx.lineTo(x, h); pctx.stroke(); }
    for (let y = 22; y < h; y += 38) { pctx.beginPath(); pctx.moveTo(0, y); pctx.lineTo(w, y); pctx.stroke(); }

    const pts = trackPoints(state.track);
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const p of pts) { if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x; if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y; }
    const padX = 36, padY = 28;
    const sc = Math.min((w - padX * 2 - 40) / (maxX - minX), (h - padY * 2 - 28) / (maxY - minY));
    pctx.save();
    pctx.translate(w / 2, h / 2);
    pctx.scale(sc, sc);
    pctx.translate(-(minX + maxX) / 2, -(minY + maxY) / 2);
    pctx.lineJoin = 'round'; pctx.lineCap = 'round';
    const trace = () => {
      pctx.beginPath();
      for (let i = 0; i < pts.length; i++) { const p = pts[i]; if (i === 0) pctx.moveTo(p.x, p.y); else pctx.lineTo(p.x, p.y); }
      pctx.closePath();
    };
    trace(); pctx.strokeStyle = 'rgba(0,0,0,.5)'; pctx.lineWidth = 238; pctx.stroke();
    trace(); pctx.strokeStyle = '#d8d4b9'; pctx.lineWidth = 204; pctx.stroke();
    pctx.setLineDash([24, 24]); trace(); pctx.strokeStyle = PALETTES[state.track % PALETTES.length].curb; pctx.lineWidth = 204; pctx.stroke(); pctx.setLineDash([]);
    trace(); pctx.strokeStyle = '#252e33'; pctx.lineWidth = 186; pctx.stroke();
    trace(); pctx.strokeStyle = '#343f45'; pctx.lineWidth = 158; pctx.stroke();
    pctx.setLineDash([15, 21]); trace(); pctx.strokeStyle = 'rgba(232,214,133,.7)'; pctx.lineWidth = 3; pctx.stroke(); pctx.setLineDash([]);

    // finish strip
    const p0 = pts[0], p1 = pts[1], ang = Math.atan2(p1.y - p0.y, p1.x - p0.x);
    pctx.save(); pctx.translate(p0.x, p0.y); pctx.rotate(ang);
    for (let r = 0; r < 9; r++) for (let k = 0; k < 2; k++) {
      pctx.fillStyle = (r + k) % 2 ? '#f2f3e6' : '#11171a';
      pctx.fillRect(-8 + k * 8, -70 + r * 15.6, 8, 15.6);
    }
    pctx.restore();

    // car marker at the start grid
    const cp = pts[6], cn = pts[7], ca = Math.atan2(cn.y - cp.y, cn.x - cp.x);
    pctx.save(); pctx.translate(cp.x, cp.y); pctx.rotate(ca); pctx.scale(2.5, 2.5);
    drawCarSprite(pctx, state.car, state.paint, state.hat);
    pctx.restore();
    pctx.restore();

    // tag
    pctx.fillStyle = 'rgba(215,255,92,.9)'; pctx.font = '700 9px ui-monospace, monospace'; pctx.textAlign = 'left';
    pctx.fillText('LIVE ROUTE PREVIEW', 12, h - 12);
  }

  function renderTracks() {
    const grid = $('#track-grid');
    grid.innerHTML = '';
    TRACKS.forEach((t, i) => {
      const locked = !isUnlocked(i);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'track-card' + (i === state.track ? ' selected' : '') + (locked ? ' locked' : '');
      b.innerHTML = `<span class="num">${String(i + 1).padStart(2, '0')}</span>` +
        `<span class="lock">${locked ? '🔒' : ''}</span>` +
        `<strong>${t.name}</strong>` +
        `<small data-short="${t.area}">${t.difficulty} · ${t.area}</small>` +
        `<span class="meta">${stars(t.heat)} · +${250 + i * 50}</span>`;
      b.addEventListener('click', () => {
        if (locked) { toast('FINISH ONE RUN TO UNLOCK ALL 24 CIRCUITS'); return; }
        state.track = i; save(); renderTracks(); drawPreview(); scheduleWorld(i);
      });
      grid.appendChild(b);
    });
    $('#open-count').textContent = String(state.unlocked).padStart(2, '0') + ' / 24 OPEN';
    updatePreviewInfo();
  }

  /* -------------------------------------------------------------------- GARAGE */
  function statSnapshot() {
    const car = CARS[state.car], up = state.upgrade;
    return {
      speedPct: clamp((car.speed + up.speed) / 10, 0, 1),
      gripPct: clamp((car.grip + up.grip) / 10, 0, 1),
      boostPct: clamp((car.boost + up.boost) / 10, 0, 1),
      handlingPct: clamp((car.handling + up.handling) / 10, 0, 1),
      topSpeed: Math.round((228 + car.speed * 5 + up.speed * 11) * .82),
      grip: (6 + car.grip * .58 + up.grip * .62).toFixed(1),
      boost: (1 + (car.boost + up.boost) * .08).toFixed(2),
      turn: (2.55 + car.handling * .10 + up.handling * .10).toFixed(2)
    };
  }
  function renderCarPicker() {
    const wrap = $('#car-picker');
    wrap.innerHTML = '';
    CARS.forEach((_, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = String(i + 1).padStart(2, '0');
      b.className = i === state.car ? 'active' : '';
      b.setAttribute('aria-label', CARS[i].name);
      b.addEventListener('click', () => selectCar(i));
      wrap.appendChild(b);
    });
  }
  function renderGarageStats() {
    const s = statSnapshot();
    const rows = [
      ['TOP SPEED', s.speedPct, s.topSpeed + ' KM/H'],
      ['ROAD GRIP', s.gripPct, s.grip],
      ['DRIFT BOOST', s.boostPct, 'x' + s.boost],
      ['HANDLING', s.handlingPct, s.turn]
    ];
    $('#car-stats').innerHTML = rows.map(([label, pct, val]) =>
      `<div class="stat-line"><span>${label}</span><div class="meter"><i style="width:${Math.round(pct * 100)}%"></i></div><em>${val}</em></div>`
    ).join('');
  }
  function renderHats() {
    const h = $('#hat-list'); h.innerHTML = '';
    HATS.forEach((name, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'chip' + (state.hat === i ? ' active' : ''); b.textContent = name;
      b.addEventListener('click', () => {
        state.hat = i; save(); renderHats(); drawGarage(); requestAnimationFrame(drawPreview);
      });
      h.appendChild(b);
    });
    const p = $('#paint-list'); p.innerHTML = '';
    PAINTS.forEach((paint, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'chip' + (state.paint === i ? ' active' : '');
      const swatch = paint.color || CARS[state.car].color;
      b.innerHTML = `<i style="background:${swatch}"></i>${paint.name}`;
      b.addEventListener('click', () => {
        state.paint = i; save(); renderHats(); drawGarage(); requestAnimationFrame(drawPreview);
      });
      p.appendChild(b);
    });
  }
  function selectCar(i) {
    state.car = (i + CARS.length) % CARS.length;
    save();
    renderGarage();
    requestAnimationFrame(drawGarage);
  }
  function renderGarage() {
    updateWallet();
    const car = CARS[state.car];
    $('#car-index').textContent = String(state.car + 1).padStart(2, '0') + ' / 12';
    $('#car-name').textContent = car.name;
    $('#car-class').textContent = car.cls;
    renderCarPicker();
    renderGarageStats();
    renderHats();
  }
  function drawGarage() {
    const size = fitCanvas(garageCanvas, gctx, 1.5);
    if (!size) return;
    const { w, h } = size;
    gctx.clearRect(0, 0, w, h);
    const bg = gctx.createRadialGradient(w * .5, h * .55, 12, w * .5, h * .55, w * .72);
    bg.addColorStop(0, '#304637'); bg.addColorStop(.55, '#152620'); bg.addColorStop(1, '#091310');
    gctx.fillStyle = bg; gctx.fillRect(0, 0, w, h);
    // floor lines
    gctx.strokeStyle = 'rgba(220,255,190,.08)'; gctx.lineWidth = 1;
    for (let x = -w; x < w * 2; x += 48) {
      gctx.beginPath(); gctx.moveTo(w * .5, h * .58); gctx.lineTo(x, h + 20); gctx.stroke();
    }
    gctx.strokeStyle = 'rgba(215,255,92,.17)'; gctx.lineWidth = 1.5;
    gctx.beginPath(); gctx.ellipse(w * .5, h * .62, Math.min(w * .36, 180), 44, 0, 0, TAU); gctx.stroke();
    gctx.fillStyle = 'rgba(0,0,0,.2)'; gctx.beginPath(); gctx.ellipse(w * .5, h * .62, Math.min(w * .35, 175), 40, 0, 0, TAU); gctx.fill();
    // car
    gctx.save();
    gctx.translate(w * .5, h * .55);
    gctx.rotate(-.30);
    gctx.scale(Math.min(w, 340) / 122, Math.min(w, 340) / 122);
    drawCarSprite(gctx, state.car, state.paint, state.hat, { hatScale: 1.05, steer: -.2 });
    gctx.restore();
    // corner label line
    gctx.fillStyle = 'rgba(215,255,92,.85)'; gctx.font = '700 8px ui-monospace, monospace'; gctx.textAlign = 'left';
    gctx.fillText(PAINTS[state.paint].name + ' PAINT / ' + HATS[state.hat].toUpperCase(), 10, h - 10);
  }

  function renderUpgrades() {
    updateWallet();
    const list = $('#upgrade-list');
    list.innerHTML = '';
    for (const u of UPGRADES) {
      const level = state.upgrade[u.key] || 0;
      const price = u.base * (level + 1);
      const row = document.createElement('div');
      row.className = 'upgrade';
      row.innerHTML = `<div class="upgrade-icon">${u.icon}</div>` +
        `<div class="upgrade-main"><strong>${u.name}</strong><small>${u.desc} · ${level >= 5 ? 'FULLY TUNED' : 'LEVEL ' + (level + 1)}</small></div>` +
        `<div class="upgrade-pips">${'◆'.repeat(level)}${'◇'.repeat(5 - level)}</div>`;
      const b = document.createElement('button');
      b.className = 'buy'; b.type = 'button';
      b.textContent = level >= 5 ? 'MAX' : price + ' ◈';
      b.disabled = level >= 5 || state.cash < price;
      b.addEventListener('click', () => {
        if (state.cash >= price && level < 5) {
          state.cash -= price;
          state.upgrade[u.key] = level + 1;
          save(); renderUpgrades(); renderGarage(); requestAnimationFrame(drawGarage);
          toast(u.name + ' UPGRADED · LEVEL ' + (level + 1));
        }
      });
      row.appendChild(b);
      list.appendChild(row);
    }
  }

  /* ------------------------------------------------------------- MENU / OVERLAYS */
  const SCREENS = ['play', 'garage', 'upgrades'];
  function setPage(page) {
    state.page = page;
    $$('.nav button').forEach(b => b.classList.toggle('active', b.dataset.page === page));
    $('#garage-overlay').classList.toggle('show', page === 'garage');
    $('#upgrade-overlay').classList.toggle('show', page === 'upgrades');
    if (page === 'garage') { renderGarage(); requestAnimationFrame(drawGarage); }
    if (page === 'upgrades') renderUpgrades();
  }
  function goHome() {
    $('#finish-overlay').classList.remove('show');
    $('#pause-overlay').classList.remove('show');
    $('#race').classList.remove('active');
    $('#app').classList.remove('racing');
    $('#home').classList.add('active');
    renderTracks();
    updateWallet();
    requestAnimationFrame(() => { drawPreview(); setPage('play'); });
  }

  /* ---------------------------------------------------------------------- INPUT */
  const keys = Object.create(null);
  const touch = { left:false, right:false, gas:false, brake:false, drift:false };
  const RACE_KEYS = new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space']);

  function clearInputs() {
    for (const k of Object.keys(keys)) keys[k] = false;
    for (const k of Object.keys(touch)) touch[k] = false;
    $$('.touch-btn').forEach(b => b.classList.remove('pressed'));
  }

  window.addEventListener('keydown', e => {
    const code = e.code;
    if (RACE_KEYS.has(code)) e.preventDefault();
    if ((code === 'KeyP' || code === 'Escape') && race.running && $('#race').classList.contains('active')) {
      if (!race.paused) pauseRace(); else resumeRace();
      return;
    }
    if (RACE_KEYS.has(code)) keys[code] = true;
  });
  window.addEventListener('keyup', e => { if (RACE_KEYS.has(e.code)) keys[e.code] = false; });
  window.addEventListener('blur', clearInputs);

  $$('.touch-btn').forEach(btn => {
    const action = btn.dataset.action;
    const press = e => {
      e.preventDefault();
      touch[action] = true;
      btn.classList.add('pressed');
      try { btn.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
    };
    const release = e => {
      if (e) e.preventDefault();
      touch[action] = false;
      btn.classList.remove('pressed');
    };
    btn.addEventListener('pointerdown', press);
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('lostpointercapture', release);
    btn.addEventListener('contextmenu', e => e.preventDefault());
  });

  /* --------------------------------------------------------------- RACE STATE */
  const race = {
    world:null, running:false, paused:false, finished:false, phase:'racing',
    x:0, y:0, heading:0, vx:0, vy:0, steer:0, speed:0, slip:0, drift:0,
    nearest:6, progress:.025, maxProgress:.025, escape:0, score:0, cash:0, time:0,
    cam:{ x:0, y:0, angle:0 }, smoke:[], skids:[], smokeTimer:0, lastSkid:null,
    finishBannerTimer:0, offroad:false, shake:0, hudTimer:0
  };

  function beginRace() {
    $('#garage-overlay').classList.remove('show');
    $('#upgrade-overlay').classList.remove('show');
    $('#finish-overlay').classList.remove('show');
    $('#pause-overlay').classList.remove('show');
    $('#home').classList.remove('active');
    $('#race').classList.add('active');
    $('#app').classList.add('racing');
    state.page = 'race';
    resizeMain();
    race.world = getWorld(state.track);
    resetRace();
    updateRaceHud();
  }

  function resetRace() {
    const world = race.world;
    const idx = 6;
    const p = world.pts[idx], n = world.pts[(idx + 1) % N];
    race.x = p.x; race.y = p.y;
    race.heading = Math.atan2(n.y - p.y, n.x - p.x);
    race.vx = 0; race.vy = 0; race.steer = 0; race.speed = 0; race.slip = 0; race.drift = 0;
    race.nearest = idx; race.progress = idx / N; race.maxProgress = idx / N;
    race.escape = 0; race.score = 0; race.cash = 0; race.time = 0;
    race.phase = 'racing'; race.running = true; race.paused = false; race.finished = false;
    race.cam.x = race.x; race.cam.y = race.y; race.cam.angle = race.heading;
    race.smoke = []; race.skids = []; race.lastSkid = null; race.smokeTimer = 0;
    race.finishBannerTimer = 0; race.offroad = false; race.shake = 0; race.hudTimer = 0;
    $('#finish-banner').classList.remove('show');
    $('#pause-overlay').classList.remove('show');
    clearInputs();
    const t = TRACKS[state.track];
    $('#race-track-name').textContent = t.name.toUpperCase();
    $('#race-phase-chip').textContent = 'NIGHT RUN';
    toast('ROUTE LIVE · ' + t.name.toUpperCase(), 1500);
  }

  function pauseRace() {
    if (!race.running || race.paused) return;
    race.paused = true;
    clearInputs();
    $('#pause-overlay').classList.add('show');
  }
  function resumeRace() {
    if (!race.running) return;
    race.paused = false;
    $('#pause-overlay').classList.remove('show');
    clearInputs();
  }

  function startFinish() {
    if (race.phase === 'finish' || race.finished) return;
    race.phase = 'finish';
    race.escape = 100;
    race.finishBannerTimer = 4.2;
    $('#finish-banner').classList.add('show');
    toast('ESCAPE COMPLETE · FINISH LINE AHEAD', 2600);
    updateRaceHud();
  }

  function finishRace() {
    if (race.finished) return;
    race.finished = true;
    race.running = false;
    race.paused = false;
    clearInputs();
    const reward = 250 + state.track * 50 + race.cash;
    state.cash += reward;
    state.wins += 1;
    state.unlocked = 24;
    save();
    updateWallet();
    const first = state.wins === 1;
    $('#finish-eyebrow').textContent = first ? 'FIRST RUN CLEARED' : 'CIRCUIT CLEARED';
    $('#finish-title').textContent = 'NIGHT OWNED.';
    $('#finish-copy').textContent =
      `You banked ${reward} credits and ${Math.floor(race.score).toLocaleString()} drift points.` +
      (first ? ' All 24 circuits are now open across the city.' : ' The tuning shop is ready for your next run.');
    $('#finish-reward').textContent = '+' + reward + ' CREDITS';
    $('#finish-overlay').classList.add('show');
  }

  function leaveRaceTo(page) {
    $('#finish-overlay').classList.remove('show');
    $('#pause-overlay').classList.remove('show');
    $('#race').classList.remove('active');
    $('#app').classList.remove('racing');
    $('#home').classList.add('active');
    race.running = false;
    renderTracks();
    updateWallet();
    setPage(page);
    if (page === 'play') requestAnimationFrame(drawPreview);
  }

  function quitRace() {
    if (!race.running) return;
    race.running = false; race.paused = false;
    leaveRaceTo('play');
    toast('RUN ENDED · NO REWARD');
  }

  function updateRaceHud() {
    if (!race.world) return;
    const speed = Math.round(race.speed * .82);
    $('#speed').textContent = String(speed).padStart(3, '0');
    $('#escape-fill').style.width = clamp(race.escape, 0, 100) + '%';
    const card = $('#escape-card');
    const note = $('#phase-note');
    const finish = race.phase === 'finish';
    let label = 'PATROL NEARBY';
    if (finish) label = 'EXIT OPEN';
    else if (race.escape > 80) label = 'UNITS CLOSING IN';
    else if (race.escape > 40) label = 'PURSUIT ACTIVE';
    $('#escape-label').textContent = label;
    let msg = 'DRIVE TO FILL THE ESCAPE BAR';
    if (finish) msg = 'AUTO-DRIVING TO THE FINISH LINE';
    else if (race.offroad) msg = 'OFF LINE · GET BACK ON THE ASPHALT';
    else if (race.escape > 80) msg = 'ESCAPE LOCKING · KEEP IT MOVING';
    else if (race.escape > 40) msg = 'DRIFT TO BOOST · KEEP THE PACE';
    note.textContent = msg;
    card.classList.toggle('finish', finish);
    note.classList.toggle('finish', finish);
    $('#distance').textContent = Math.min(100, Math.floor(race.maxProgress * 100)) + '%';
    $('#run-cash').textContent = '$' + race.cash;
    const chip = $('#race-phase-chip');
    if (finish) chip.textContent = 'FINAL SPRINT';
    else if (race.drift > .25) chip.textContent = 'DRIFTING';
    else if (race.offroad) chip.textContent = 'OFF TRACK';
    else chip.textContent = 'NIGHT RUN';
  }

  /* -------------------------------------------------------------- RACE PHYSICS */
  function updateRace(dt) {
    const world = race.world, pts = world.pts;
    const car = CARS[state.car], up = state.upgrade;
    race.time += dt;
    if (race.finishBannerTimer > 0) {
      race.finishBannerTimer -= dt;
      if (race.finishBannerTimer <= 0) $('#finish-banner').classList.remove('show');
    }

    let steerInput = (keys.KeyD || keys.ArrowRight || touch.right ? 1 : 0) - (keys.KeyA || keys.ArrowLeft || touch.left ? 1 : 0);
    let throttle = !!(keys.KeyW || keys.ArrowUp || touch.gas);
    let braking = !!(keys.KeyS || keys.ArrowDown || touch.brake);
    let drifting = !!(keys.Space || touch.drift);
    const finish = race.phase === 'finish';

    // Finish autopilot: follows the centre line and drives across the real finish strip.
    if (finish) {
      const look = pts[(race.nearest + 13) % N];
      const desired = Math.atan2(look.y - race.y, look.x - race.x);
      steerInput = clamp(angleDiff(desired, race.heading) * 2.5, -1, 1);
      throttle = true; braking = false; drifting = false;
    }

    const maxSpeed = 228 + car.speed * 5 + up.speed * 11;
    const accel = 138 + car.boost * 6 + up.boost * 7;
    const turnRate = 2.55 + car.handling * .10 + up.handling * .10;
    const baseGrip = 6.0 + car.grip * .58 + up.grip * .62;
    const off = race.offroad;

    let c = Math.cos(race.heading), s = Math.sin(race.heading);
    let fwd = race.vx * c + race.vy * s;
    let lat = -race.vx * s + race.vy * c;

    if (throttle) fwd += accel * dt * (off ? (finish ? .85 : .55) : 1);
    else fwd -= fwd * .42 * dt;
    if (braking) {
      if (fwd > 8) fwd -= 285 * dt;
      else fwd = Math.max(-78, fwd - 95 * dt);
    }
    fwd -= fwd * (off ? (finish ? 1.0 : 1.55) : .28) * dt;
    if (finish && fwd < 80) fwd += 125 * dt;
    if (fwd > maxSpeed) fwd += (maxSpeed - fwd) * Math.min(1, dt * 4);
    if (fwd < -78) fwd = -78;

    // Keep momentum in world space while the chassis rotates underneath it.
    race.vx = c * fwd - s * lat;
    race.vy = s * fwd + c * lat;

    const speedFactor = clamp(Math.abs(fwd) / 75, 0, 1) * (.72 + .28 * clamp(Math.abs(fwd) / maxSpeed, 0, 1));
    const steerTarget = steerInput * (drifting ? 1.42 : 1);
    race.steer += (steerTarget - race.steer) * Math.min(1, dt * 10);
    race.heading += race.steer * turnRate * speedFactor * (fwd >= 0 ? 1 : -1) * dt;

    c = Math.cos(race.heading); s = Math.sin(race.heading);
    fwd = race.vx * c + race.vy * s;
    lat = -race.vx * s + race.vy * c;

    let grip = baseGrip;
    if (drifting && Math.abs(fwd) > 42) grip *= .13;
    if (off) grip *= .52;
    lat *= Math.exp(-grip * dt);
    if (drifting && Math.abs(fwd) > 48) lat -= race.steer * Math.abs(fwd) * 1.10 * dt;
    race.vx = c * fwd - s * lat;
    race.vy = s * fwd + c * lat;

    race.x += race.vx * dt;
    race.y += race.vy * dt;

    // Road barriers: bounce the car softly back onto the asphalt.
    const near = nearestOnTrack(world, race.x, race.y);
    const dx = race.x - near.p.x, dy = race.y - near.p.y;
    const limit = HALF_ROAD - 12;
    if (near.dist > limit) {
      const nx = dx / (near.dist || 1), ny = dy / (near.dist || 1);
      race.x = near.p.x + nx * limit;
      race.y = near.p.y + ny * limit;
      const vn = race.vx * nx + race.vy * ny;
      if (vn > 0) { race.vx -= vn * nx * 1.15; race.vy -= vn * ny * 1.15; }
      race.vx *= .86; race.vy *= .86;
      race.shake = Math.min(1, race.shake + .16);
    }
    const trueDist = Math.hypot(race.x - near.p.x, race.y - near.p.y);
    race.offroad = trueDist > HALF_ROAD - 31;
    race.nearest = near.i;
    race.speed = Math.hypot(race.vx, race.vy);
    race.slip = Math.abs(lat);

    const sliding = (drifting && race.speed > 50 && Math.abs(race.steer) > .15) || (race.slip > 30 && race.speed > 50);
    if (sliding) {
      race.drift = Math.min(1, race.drift + dt * 3.2);
      const gain = (race.slip * 1.35 + race.speed * .16) * (1 + up.boost * .08) * dt;
      race.score += gain;
      race.cash = Math.floor(race.score / 18);
    } else {
      race.drift = Math.max(0, race.drift - dt * 1.8);
    }

    // Chase camera follows both the chassis angle and the car's position.
    const follow = 1 - Math.exp(-dt * 7);
    race.cam.x += (race.x + race.vx * .055 - race.cam.x) * follow;
    race.cam.y += (race.y + race.vy * .055 - race.cam.y) * follow;
    race.cam.angle += angleDiff(race.heading, race.cam.angle) * (1 - Math.exp(-dt * 6.5));

    // Lap progress: crossing the start/finish strip completes the run.
    const wrapped = near.i < 20 && race.maxProgress > .76;
    if (wrapped) {
      if (race.phase !== 'finish') startFinish();
      finishRace();
      return;
    }
    const lap = near.i / N;
    race.progress = lap;
    race.maxProgress = Math.max(race.maxProgress, lap);

    if (race.phase === 'racing') {
      const pace = clamp(race.speed / maxSpeed, 0, 1);
      race.escape = Math.min(99, race.escape + (.85 + 1.8 * pace) * dt);
      const minEscape = clamp((race.maxProgress - .30) / .54, 0, 1) * 99;
      if (minEscape > race.escape) race.escape = minEscape;
      if (race.maxProgress >= .84 && race.escape >= 98.5) startFinish();
    }

    updateTrail(dt);
    race.shake = Math.max(0, race.shake - dt * 2.5);
    race.hudTimer -= dt;
    if (race.hudTimer <= 0) { updateRaceHud(); race.hudTimer = .055; }
  }

  function updateTrail(dt) {
    const c = Math.cos(race.heading), s = Math.sin(race.heading);
    const nx = -s, ny = c;
    const rx = race.x - c * 15, ry = race.y - s * 15;
    if (race.drift > .25 && race.speed > 60) {
      if (race.lastSkid) {
        const dx = rx - race.lastSkid.x, dy = ry - race.lastSkid.y;
        if (dx * dx + dy * dy > 10) {
          race.skids.push({ x1: race.lastSkid.x, y1: race.lastSkid.y, x2: rx, y2: ry });
          if (race.skids.length > 110) race.skids.shift();
          race.lastSkid = { x: rx, y: ry };
        }
      } else {
        race.lastSkid = { x: rx, y: ry };
      }
      race.smokeTimer -= dt;
      if (race.smokeTimer <= 0) {
        race.smokeTimer = .055;
        for (const side of [-1, 1]) {
          race.smoke.push({
            x: rx + nx * side * 7 + (Math.random() - .5) * 4,
            y: ry + ny * side * 7 + (Math.random() - .5) * 4,
            vx: -c * (18 + Math.random() * 20) + (Math.random() - .5) * 22,
            vy: -s * (18 + Math.random() * 20) + (Math.random() - .5) * 22,
            life: .55 + Math.random() * .25, max: .8, size: 5 + Math.random() * 5
          });
        }
        if (race.smoke.length > 32) race.smoke.splice(0, race.smoke.length - 32);
      }
    } else {
      race.lastSkid = null;
      race.smokeTimer = 0;
    }
    for (const p of race.smoke) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.size += dt * 20; }
    race.smoke = race.smoke.filter(p => p.life > 0);
  }

  function drawCops(g, time) {
    const baseT = race.nearest / N;
    const heat = clamp(race.escape / 99, 0, 1);
    let gap = lerp(345, 112, heat);
    if (race.phase === 'finish') gap += Math.max(0, race.maxProgress - .84) * 1800;
    const count = state.track >= 8 ? 2 : 1;
    for (let k = 0; k < count; k++) {
      const t = baseT - gap * (k ? 1.55 : 1) / race.world.length;
      const sm = sampleTrack(race.world, t);
      const lateral = Math.sin(race.time * .8 + k * 2.1) * (k ? 22 : 16) + (k ? 18 : -10);
      drawPoliceSprite(g, sm.x + sm.nx * lateral, sm.y + sm.ny * lateral, sm.ang, time, k);
    }
  }

  function drawRace(time) {
    if (!race.world) return;
    const { w, h, dpr } = view;
    if (w < 2 || h < 2) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#07100f'; ctx.fillRect(0, 0, w, h);

    const zoom = w < 760 ? clamp(w / 410, .82, 1.05) : clamp(Math.min(w / 1200, h / 760) * 1.08, .92, 1.38);
    const cx = w * .5, cy = h * .60;
    const shake = race.shake > 0 ? race.shake * 5 : 0;
    const shakeX = shake ? (Math.random() - .5) * shake : 0;
    const shakeY = shake ? (Math.random() - .5) * shake : 0;

    ctx.save();
    ctx.translate(cx + shakeX, cy + shakeY);
    ctx.rotate(-race.cam.angle - Math.PI / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-race.cam.x, -race.cam.y);

    const half = Math.max(620, Math.ceil(Math.hypot(w, h) / (zoom * 2)) + 90);
    const sx = clamp(Math.floor(race.cam.x - half), 0, WORLD_W - 1);
    const sy = clamp(Math.floor(race.cam.y - half), 0, WORLD_H - 1);
    const sw = Math.min(WORLD_W - sx, half * 2);
    const sh = Math.min(WORLD_H - sy, half * 2);
    ctx.drawImage(race.world.canvas, sx, sy, sw, sh, sx, sy, sw, sh);

    // Tyre marks first, then smoke.
    if (race.skids.length) {
      ctx.beginPath();
      for (const seg of race.skids) { ctx.moveTo(seg.x1, seg.y1); ctx.lineTo(seg.x2, seg.y2); }
      ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(7,10,12,.38)'; ctx.stroke();
    }
    for (const p of race.smoke) {
      const a = clamp(p.life / p.max, 0, 1);
      ctx.globalAlpha = a * .28;
      ctx.fillStyle = '#d8e1d7';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Player headlight wash.
    ctx.save();
    ctx.translate(race.x, race.y); ctx.rotate(race.heading);
    const beam = ctx.createLinearGradient(20, 0, 120, 0);
    beam.addColorStop(0, 'rgba(255,246,195,.16)'); beam.addColorStop(1, 'rgba(255,246,195,0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(21, -6); ctx.lineTo(122, -31); ctx.lineTo(122, 31); ctx.lineTo(21, 6); ctx.closePath(); ctx.fill();
    ctx.restore();

    drawCops(ctx, time);

    // Player car.
    ctx.save();
    ctx.translate(race.x, race.y);
    ctx.rotate(race.heading);
    ctx.scale(1.06, 1.06);
    drawCarSprite(ctx, state.car, state.paint, state.hat, { steer: race.steer, hatScale: 1 });
    ctx.restore();

    ctx.restore();
  }

  /* ------------------------------------------------------------------- BOOT / LOOP */
  $$('.nav button').forEach(b => b.addEventListener('click', () => setPage(b.dataset.page)));
  $$('[data-close]').forEach(b => b.addEventListener('click', () => setPage('play')));
  $$('.overlay').forEach(o => {
    o.addEventListener('click', e => {
      if (e.target === o && o.id !== 'pause-overlay' && o.id !== 'finish-overlay') setPage('play');
    });
  });
  $('#start-race').addEventListener('click', beginRace);
  $('#quick-garage').addEventListener('click', () => setPage('garage'));
  $('#quick-tuning').addEventListener('click', () => setPage('upgrades'));
  $('#car-prev').addEventListener('click', () => selectCar(state.car - 1));
  $('#car-next').addEventListener('click', () => selectCar(state.car + 1));
  $('#pause').addEventListener('click', pauseRace);
  $('#resume').addEventListener('click', resumeRace);
  $('#quit-race').addEventListener('click', quitRace);
  $('#continue-race').addEventListener('click', () => {
    leaveRaceTo('play');
    toast('REWARD BANKED · ALL 24 CIRCUITS OPEN', 2400);
  });
  $('#finish-garage').addEventListener('click', () => leaveRaceTo('garage'));

  // Build the selected circuit map while the menu is idle so race start is immediate.
  function scheduleWorld(index) {
    if (!isUnlocked(index)) return;
    const build = () => {
      if (!$('#race').classList.contains('active')) getWorld(index);
    };
    if ('requestIdleCallback' in window) window.requestIdleCallback(build, { timeout: 1200 });
    else setTimeout(build, 180);
  }

  let resizeQueued = 0;
  function queueResize() {
    if (resizeQueued) return;
    resizeQueued = requestAnimationFrame(() => {
      resizeQueued = 0;
      resizeMain();
      if ($('#home').classList.contains('active')) {
        drawPreview();
        if ($('#garage-overlay').classList.contains('show')) drawGarage();
      }
    });
  }
  window.addEventListener('resize', queueResize);
  window.addEventListener('orientationchange', queueResize);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', queueResize);

  let lastFrame = performance.now();
  function frame(now) {
    const dt = Math.min(.04, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    if ($('#race').classList.contains('active')) {
      if (race.running && !race.paused) updateRace(dt);
      drawRace(now / 1000);
    }
    requestAnimationFrame(frame);
  }

  resizeMain();
  renderTracks();
  updateWallet();
  setPage('play');
  requestAnimationFrame(() => { drawPreview(); drawGarage(); });
  scheduleWorld(state.track);
  requestAnimationFrame(frame);

  // Small debug/automation hook; does not expose mutators beyond reading state.
  window.__nightshift = {
    get state() { return JSON.parse(JSON.stringify(state)); },
    get race() {
      return race.world ? {
        running: race.running, paused: race.paused, phase: race.phase, progress: race.maxProgress,
        escape: race.escape, speed: race.speed, x: race.x, y: race.y, heading: race.heading, nearest: race.nearest,
        score: race.score, cash: race.cash, offroad: race.offroad
      } : null;
    },
    points: trackPoints,
    beginRace, setPage
  };
})();
