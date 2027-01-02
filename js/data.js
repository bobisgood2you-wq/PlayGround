// Turbo Town — game data. Everything here is plain data so both the UI and the
// race engine can read from one source of truth.

export const WORLD = { w: 2400, h: 1600 };
export const TRACK_WIDTH = 172;
export const LAPS = 3;
export const RACERS = 6;
export const SAVE_KEY = 'turbo-town-save-v2';

export const CAR_ITEMS = {
  bomb: {
    id: 'bomb', name: 'Bomb', color: '#FF6B4A',
    desc: 'Drop it behind you. Big boom after a short fuse.'
  },
  rocket: {
    id: 'rocket', name: 'Rocket', color: '#4DA8FF',
    desc: 'Blasts straight ahead and spins out the first kart it hits.'
  },
  oil: {
    id: 'oil', name: 'Oil Spill', color: '#9B6BFF',
    desc: 'Leaves a slippery slick for the racers behind you.'
  },
  nitro: {
    id: 'nitro', name: 'Nitro', color: '#FFB020',
    desc: 'A short, glorious burst of blistering speed.'
  },
  seeker: {
    id: 'seeker', name: 'Target Lock', color: '#38D996',
    desc: 'Locks onto the kart ahead and hunts it down.'
  },
  star: {
    id: 'star', name: 'Star', color: '#FFD43B',
    desc: 'Invincible, faster and glowing for a few seconds.'
  }
};
export const ITEM_IDS = Object.keys(CAR_ITEMS);

export const SHOP_REFRESH_MS = 4 * 60 * 1000;

// Career mode: every location has 5 progressive stages. Stage 5 is a boss race.
export const CAREER_LEVELS = 5;
export const CAREER_AI_SCALE = [0.86, 0.91, 0.96, 1.01, 1.08];
export const MAX_CAR_STARS = 5;
export const STAR_BASE_COST = 400;
export const STAR_COST_STEP = 350;

// Garage paint jobs. `stock` keeps each kart's original palette.
export const PAINTS = [
  { id: 'stock', name: 'Stock', body: null },
  { id: 'crimson', name: 'Crimson', body: '#FF3D5A', body2: '#B3122E', accent: '#FFE066', glow: '#FF5A6E' },
  { id: 'sunset', name: 'Sunset', body: '#FF8A1F', body2: '#C24E00', accent: '#FFE45C', glow: '#FFA53D' },
  { id: 'lemon', name: 'Lemon', body: '#FFD43B', body2: '#D19A00', accent: '#FF7A3C', glow: '#FFE66D' },
  { id: 'lime', name: 'Lime', body: '#59D95B', body2: '#248F3A', accent: '#FFF176', glow: '#7DFF8A' },
  { id: 'teal', name: 'Teal', body: '#20D6C2', body2: '#0B8E8A', accent: '#FFF3B0', glow: '#5CFFE8' },
  { id: 'ocean', name: 'Ocean', body: '#2F8BFF', body2: '#1448B5', accent: '#FFE066', glow: '#63B3FF' },
  { id: 'violet', name: 'Violet', body: '#8A5CFF', body2: '#4E24C4', accent: '#FFD166', glow: '#B28CFF' },
  { id: 'pink', name: 'Bubblegum', body: '#FF5FA8', body2: '#C32470', accent: '#FFFFFF', glow: '#FF8CC6' },
  { id: 'midnight', name: 'Midnight', body: '#2B3358', body2: '#11162E', accent: '#00F5FF', glow: '#6FE8FF' },
  { id: 'pearl', name: 'Pearl', body: '#F4F6FF', body2: '#B9C2DF', accent: '#FF4D8D', glow: '#DCE7FF' },
  { id: 'mint', name: 'Mint', body: '#7FF5C8', body2: '#25B889', accent: '#FFFFFF', glow: '#9BFFE0' },
  { id: 'coral', name: 'Coral', body: '#FF7A6E', body2: '#C43E46', accent: '#FFE79A', glow: '#FF9E93' },
  { id: 'indigo', name: 'Indigo', body: '#3B3F9E', body2: '#1C1E63', accent: '#FFD166', glow: '#7B82FF' },
  { id: 'gold', name: 'Gold Rush', body: '#F6C344', body2: '#A56B12', accent: '#FFFFFF', glow: '#FFE27A' },
  { id: 'emerald', name: 'Emerald', body: '#1FBF75', body2: '#0B7047', accent: '#FFF176', glow: '#5CFFB0' },
  { id: 'cyan', name: 'Cyan', body: '#29D9F2', body2: '#0B84B5', accent: '#FFFFFF', glow: '#7DF4FF' },
  { id: 'magenta', name: 'Magenta', body: '#F03CCF', body2: '#931B8C', accent: '#FFE066', glow: '#FF7AE8' },
  { id: 'peach', name: 'Peach', body: '#FFB38A', body2: '#D96B55', accent: '#FFF3D6', glow: '#FFD1B0' },
  { id: 'arctic', name: 'Arctic', body: '#C9F1FF', body2: '#69B7E8', accent: '#FF5FA2', glow: '#B8F4FF' },
  { id: 'graphite', name: 'Graphite', body: '#4A4F63', body2: '#1E2230', accent: '#FF8A3C', glow: '#FFB36B' },
  { id: 'rosegold', name: 'Rose Gold', body: '#F2A0B5', body2: '#A64F72', accent: '#FFF0D0', glow: '#FFC4D6' },
  { id: 'ultraviolet', name: 'Ultraviolet', body: '#6A2CFF', body2: '#2A0E8A', accent: '#00FFD5', glow: '#B56BFF' }
];

// Cosmetic car hats. Drawn on the roof of every kart, preview and shop card.
export const HATS = [
  { id: 'none', name: 'No Hat', icon: '🚫' },
  { id: 'cap', name: 'Racer Cap', icon: '🧢' },
  { id: 'crown', name: 'Crown', icon: '👑' },
  { id: 'tophat', name: 'Top Hat', icon: '🎩' },
  { id: 'propeller', name: 'Propeller', icon: '🚁' },
  { id: 'bunny', name: 'Bunny Ears', icon: '🐰' },
  { id: 'halo', name: 'Halo', icon: '😇' },
  { id: 'horns', name: 'Horns', icon: '😈' },
  { id: 'wizard', name: 'Wizard Hat', icon: '🧙' },
  { id: 'party', name: 'Party Hat', icon: '🥳' },
  { id: 'antenna', name: 'Alien Antenna', icon: '📡' }
];

export function paintById(id) {
  return PAINTS.find(p => p.id === id) || PAINTS[0];
}

export function applyPaint(car, paintId) {
  const paint = paintById(paintId);
  if (!paint || !paint.body) return { ...car, palette: { ...car.palette } };
  return {
    ...car,
    paint: paint.id,
    palette: { ...car.palette, body: paint.body, body2: paint.body2, accent: paint.accent, glow: paint.glow }
  };
}

export const CARS = [
  {
    id: 'bolt', name: 'Bolt Buggy', price: 0, style: 'hatch',
    tagline: 'The cheerful all-rounder. Quick off the line and easy to love.',
    stats: { speed: 6, accel: 6, handling: 7 },
    palette: { body: '#FF5A3C', body2: '#D93A25', roof: '#FFF1D6', accent: '#FFD23F', glass: '#23335C', glow: '#FFD23F' },
    number: 7
  },
  {
    id: 'mochi', name: 'Mochi Mini', price: 0, style: 'bug',
    tagline: 'Small, squishy and ridiculously grippy through tight corners.',
    stats: { speed: 4, accel: 7, handling: 9 },
    palette: { body: '#45D6B0', body2: '#20A98A', roof: '#FFF0B8', accent: '#FF7CA8', glass: '#1F3355', glow: '#FFE066' },
    number: 3
  },
  {
    id: 'ranger', name: 'Ranger Roamer', price: 0, style: 'truck',
    tagline: 'Built tough to muscle past the pack. Big, blue and fearless.',
    stats: { speed: 7, accel: 5, handling: 5 },
    palette: { body: '#2F7DE1', body2: '#1C55A6', roof: '#E8F2FF', accent: '#FFC53D', glass: '#16284C', glow: '#FFC53D' },
    number: 12
  },
  {
    id: 'comet', name: "Comet '84", price: 900, style: 'racer',
    tagline: 'A retro rocket with serious top-end and a spoiler to match.',
    stats: { speed: 8, accel: 6, handling: 6 },
    palette: { body: '#7B4DFF', body2: '#5128C9', roof: '#FFE9A8', accent: '#FFD166', glass: '#181A3D', glow: '#FFD166' },
    number: 84
  },
  {
    id: 'bubbles', name: 'Bubbles', price: 1400, style: 'bug',
    tagline: 'A sunny beach buggy that loves the wet and wild tracks.',
    stats: { speed: 6, accel: 7, handling: 9 },
    palette: { body: '#FFD43B', body2: '#F0A81E', roof: '#DDF8FF', accent: '#39B9F2', glass: '#1D3B60', glow: '#7DE8FF' },
    number: 5
  },
  {
    id: 'phantom', name: 'Phantom', price: 2000, style: 'ghost',
    tagline: 'Silent, spooky and spookily quick in a straight line.',
    stats: { speed: 9, accel: 7, handling: 6 },
    palette: { body: '#3D3277', body2: '#241B4D', roof: '#9D8BFF', accent: '#7DF9FF', glass: '#101431', glow: '#7DF9FF' },
    number: 13
  },
  {
    id: 'sprout', name: 'Sprout', price: 2700, style: 'hatch', leaf: true,
    tagline: 'A leafy little climber that sticks to every apex like ivy.',
    stats: { speed: 7, accel: 8, handling: 10 },
    palette: { body: '#69CC48', body2: '#3E9C2A', roof: '#FFF3C4', accent: '#FFE66D', glass: '#193A2C', glow: '#C6FF6B' },
    number: 21
  },
  {
    id: 'solar', name: 'Solar Flare', price: 3500, style: 'futuristic',
    tagline: 'Sun-powered speed with a glowing personality. Literally.',
    stats: { speed: 9, accel: 8, handling: 7 },
    palette: { body: '#FF8A1F', body2: '#D65E0C', roof: '#2D2A4A', accent: '#FFE45C', glass: '#161A3A', glow: '#FFB347' },
    number: 42
  },
  {
    id: 'dragon', name: 'Dragon Drift', price: 4500, style: 'dragon',
    tagline: 'A fire-breathing grand tourer for fearless racers.',
    stats: { speed: 10, accel: 8, handling: 7 },
    palette: { body: '#E63946', body2: '#A9142B', roof: '#2B1B1B', accent: '#FFC300', glass: '#241018', glow: '#FF7A18' },
    number: 88
  },
  {
    id: 'apex', name: 'Apex Zero', price: 6000, style: 'hyper',
    tagline: 'The ultimate hypercar. Nothing else comes close.',
    stats: { speed: 10, accel: 10, handling: 9 },
    palette: { body: '#141A28', body2: '#070B14', roof: '#1F2A44', accent: '#00F5FF', glass: '#0B1224', glow: '#FF3DF2' },
    number: 0
  },
  {
    id: 'titan', name: 'Titan Warlord', price: 8200, style: 'mech',
    tagline: 'A six-wheeled juggernaut plated in gunmetal and pure attitude.',
    stats: { speed: 10, accel: 8, handling: 8 },
    palette: { body: '#4E5A78', body2: '#232A40', roof: '#FF7A1A', accent: '#FFB020', glass: '#101526', glow: '#FF7A1A' },
    number: 66
  },
  {
    id: 'nova', name: 'Nova Pulse', price: 11500, style: 'quantum',
    tagline: 'A hovering prototype wrapped in a crackling plasma aura.',
    stats: { speed: 10, accel: 10, handling: 9 },
    palette: { body: '#7A4DFF', body2: '#2E1B86', roof: '#00F5FF', accent: '#7DF9FF', glass: '#0E1030', glow: '#B56BFF' },
    number: 77
  },
  {
    id: 'sovereign', name: 'Sovereign X', price: 16000, style: 'sovereign',
    tagline: 'The crown jewel of the garage. Gold, glass and limitless speed.',
    stats: { speed: 10, accel: 10, handling: 10 },
    palette: { body: '#F3C64B', body2: '#9C6B12', roof: '#FFF6DA', accent: '#FFFFFF', glass: '#1A1430', glow: '#FFE066' },
    number: 1
  }
];

const ALL_TRACKS = [
  {
    id: 'playground', env: 'Playground', name: 'Playground Palooza',
    tagline: 'Recess is over. Hit the swings-side chicane!',
    targetTime: 43.5, difficulty: 1, fx: 'sparkles',
    palette: { bg1: '#B9E8B2', bg2: '#8DD3A6', surface: '#F2A542', border: '#9A4F1F', curbA: '#FF5A4E', curbB: '#FFF8E7', lane: '#FFF1CC', laneStyle: 'dash' },
    points: [[1062,1353],[1428,1351],[1808,1267],[1995,1028],[2005,769],[1974,508],[1722,294],[1338,247],[972,249],[592,333],[405,572],[395,831],[426,1092],[678,1306]]
  },
  {
    id: 'jungle', env: 'Jungle', name: 'Jungle Jam',
    tagline: 'Dusty trails, giant leaves and zero shortcuts.',
    targetTime: 45.25, difficulty: 1, fx: 'leaves',
    palette: { bg1: '#226B48', bg2: '#3C9B5F', surface: '#B97B45', border: '#55351B', curbA: '#F7D04B', curbB: '#6E4423', lane: '#F3D9A4', laneStyle: 'dash' },
    points: [[1188,1456],[1579,1361],[1877,1179],[2097,950],[2085,668],[1799,481],[1494,392],[1210,249],[761,149],[355,326],[349,658],[549,897],[647,1094],[811,1340]]
  },
  {
    id: 'riverside', env: 'Riverside', name: 'Riverside Run', playable: false,
    tagline: 'A boardwalk blast beside the rippling river.',
    difficulty: 1, fx: 'dragonflies',
    palette: { bg1: '#2C86CE', bg2: '#1D5FA8', surface: '#C98C4E', border: '#3B2617', curbA: '#FFD166', curbB: '#6C4A2E', lane: '#FFF0D0', laneStyle: 'planks' },
    points: [[1408,1402],[1801,1311],[2014,1063],[1981,797],[1949,546],[1778,296],[1382,225],[1020,278],[696,371],[378,535],[193,804],[409,1068],[759,1185],[1036,1320]]
  },
  {
    id: 'northpole', env: 'North Pole', name: 'North Pole Sprint',
    tagline: 'Slide across the ice past the penguin pit crew.',
    targetTime: 42.75, difficulty: 1, fx: 'snow',
    palette: { bg1: '#D6EEFF', bg2: '#F4FBFF', surface: '#A6DDF7', border: '#2E5B88', curbA: '#2F80C9', curbB: '#FFFFFF', lane: '#FFFFFF', laneStyle: 'dash' },
    points: [[1182,1447],[1588,1384],[1862,1176],[1906,921],[1917,697],[1893,436],[1626,218],[1218,153],[812,216],[538,424],[494,679],[483,903],[507,1164],[774,1382]]
  },
  {
    id: 'waterpark', env: 'Waterpark', name: 'Waterpark Splash', playable: false,
    tagline: 'Slip, splash and slide around the pool deck.',
    difficulty: 1, fx: 'bubbles',
    palette: { bg1: '#4CC3E0', bg2: '#1D96BE', surface: '#FFB84D', border: '#0D5E88', curbA: '#FF5A5F', curbB: '#FFFFFF', lane: '#FFF4D6', laneStyle: 'dash' },
    points: [[1304,1465],[1710,1367],[1946,1125],[1973,864],[1894,635],[1758,422],[1497,223],[1096,135],[690,233],[454,475],[427,736],[506,965],[642,1178],[903,1377]]
  },
  {
    id: 'haunted', env: 'Haunted House', name: 'Haunted Hollow',
    tagline: 'Spooky turns and ghostly overtakes after dark.',
    targetTime: 43.0, difficulty: 2, fx: 'wisps', glow: '#9B7BFF',
    palette: { bg1: '#2B1B47', bg2: '#150F2B', surface: '#6E589B', border: '#0D0919', curbA: '#82F29A', curbB: '#2B1B47', lane: '#BCA9E8', laneStyle: 'dash' },
    points: [[1381,1355],[1774,1301],[2060,1087],[2009,803],[1878,578],[1742,338],[1414,163],[996,175],[722,382],[544,581],[256,796],[308,1093],[689,1235],[1028,1312]]
  },
  {
    id: 'candyland', env: 'Candyland', name: 'Candyland Cruise',
    tagline: 'A sugar-coated circuit with sprinkles on top.',
    targetTime: 45.25, difficulty: 1, fx: 'candy',
    palette: { bg1: '#FFB7DA', bg2: '#FFD9EC', surface: '#FFF3F9', border: '#C83E84', curbA: '#FF5FA2', curbB: '#FFFFFF', lane: '#FF92C4', laneStyle: 'sprinkles' },
    points: [[968,1301],[1299,1288],[1683,1294],[2062,1150],[2140,853],[2012,588],[1784,374],[1432,299],[1101,312],[717,306],[338,450],[260,747],[388,1012],[616,1226]]
  },
  {
    id: 'desert', env: 'Desert', name: 'Desert Dash',
    tagline: 'Cactus dodging at high noon in the golden dunes.',
    targetTime: 44.0, difficulty: 2, fx: 'dust',
    palette: { bg1: '#F5C36C', bg2: '#E6A147', surface: '#CA8A4C', border: '#74451F', curbA: '#F8E2B4', curbB: '#B36E2D', lane: '#FBE7BE', laneStyle: 'dash' },
    points: [[714,1406],[1157,1324],[1458,1223],[1750,1137],[2111,977],[2175,685],[1893,459],[1621,274],[1252,174],[878,271],[637,455],[520,668],[338,901],[296,1245]]
  },
  {
    id: 'space', env: 'Space Station', name: 'Orbital Station',
    tagline: 'Zero-gravity vibes on a neon-ringed space deck.',
    targetTime: 40.0, difficulty: 3, fx: 'stars', glow: '#31E6FF',
    palette: { bg1: '#060B2B', bg2: '#111A4A', surface: '#2C3F78', border: '#0B1436', curbA: '#31E6FF', curbB: '#FF4FD8', lane: '#89F2FF', laneStyle: 'dash' },
    points: [[1176,1457],[1572,1369],[1868,1184],[2057,951],[2038,683],[1808,485],[1533,351],[1222,206],[779,155],[420,352],[397,659],[529,894],[608,1107],[793,1348]]
  },
  {
    id: 'arcade', env: 'Arcade', name: 'Arcade Alley',
    tagline: 'High scores, pixel power-ups and pure neon.',
    targetTime: 42.75, difficulty: 3, fx: 'pixels', glow: '#FF2BD6',
    palette: { bg1: '#170A36', bg2: '#290D52', surface: '#1C123D', border: '#0A0620', curbA: '#00F5FF', curbB: '#FF2BD6', lane: '#FFE66D', laneStyle: 'dash' },
    points: [[1287,1434],[1626,1287],[1741,1042],[1974,870],[2204,571],[1965,295],[1500,239],[1130,294],[844,392],[552,510],[237,712],[238,1019],[586,1205],[916,1330]]
  },
  {
    id: 'museum', env: 'Museum', name: 'Museum Mayhem',
    tagline: 'Please do not touch the exhibits. Or the walls.',
    targetTime: 43.5, difficulty: 2, fx: 'sparkles',
    palette: { bg1: '#F3E9D7', bg2: '#E5D4B7', surface: '#8A2435', border: '#3B151D', curbA: '#D9A441', curbB: '#F8E7C0', lane: '#E8C577', laneStyle: 'diamond' },
    points: [[1408,1291],[1756,1228],[2018,1030],[2167,762],[2080,463],[1700,315],[1316,317],[992,309],[644,372],[382,570],[233,838],[320,1137],[700,1285],[1084,1283]]
  },
  {
    id: 'underwater', env: 'Underwater', name: 'Coral Cove',
    tagline: 'Bubble-powered racing across the ocean floor.',
    targetTime: 44.0, difficulty: 2, fx: 'bubbles',
    palette: { bg1: '#07405A', bg2: '#0D7680', surface: '#E6D09D', border: '#0A4654', curbA: '#FF7E6B', curbB: '#9BEFE0', lane: '#FFF2C9', laneStyle: 'shells' },
    points: [[1195,1369],[1558,1322],[1965,1223],[2209,964],[2036,672],[1762,497],[1531,333],[1205,233],[835,268],[448,384],[187,635],[354,930],[651,1096],[864,1274]]
  },
  {
    id: 'bedroom', env: 'Bedroom', name: 'Bedroom Blitz', playable: false,
    tagline: 'Toy-box turbo on the biggest rug in the house.',
    difficulty: 1, fx: 'dust',
    palette: { bg1: '#C98B5E', bg2: '#B07348', surface: '#3D9FA7', border: '#F3DFC0', curbA: '#F3DFC0', curbB: '#E86554', lane: '#FBEED8', laneStyle: 'diamond' },
    points: [[1352,1460],[1761,1359],[1990,1107],[1989,837],[1873,614],[1714,415],[1449,226],[1048,140],[639,241],[410,493],[411,763],[527,986],[686,1185],[951,1374]]
  },
  {
    id: 'mall', env: 'Mall', name: 'Mall Madness', playable: false,
    tagline: 'Window shopping at full throttle on the marble concourse.',
    difficulty: 2, fx: 'sparkles',
    palette: { bg1: '#F5EEE5', bg2: '#E3D8CC', surface: '#E6D5FF', border: '#5B2A86', curbA: '#FFD166', curbB: '#FFFFFF', lane: '#FFFFFF', laneStyle: 'dash' },
    points: [[1120,1343],[1478,1330],[1881,1256],[2117,1013],[2041,727],[1878,501],[1631,314],[1280,257],[922,270],[519,344],[283,587],[359,873],[522,1099],[769,1286]]
  },
  {
    id: 'supermarket', env: 'Supermarket', name: 'Supermarket Sprint', playable: false,
    tagline: 'Aisle-to-aisle action in the weekly shop.',
    difficulty: 2, fx: 'none',
    palette: { bg1: '#F8F1E2', bg2: '#D5E9DA', surface: '#6A8CA8', border: '#27475F', curbA: '#FFD23F', curbB: '#FFFFFF', lane: '#FFE89A', laneStyle: 'dash' },
    points: [[863,1406],[1260,1303],[1524,1175],[1889,1117],[2190,895],[2064,612],[1812,401],[1540,188],[1125,168],[838,380],[641,543],[352,719],[249,1007],[454,1287]]
  },
  {
    id: 'winter', env: 'Winter Wonderland', name: 'Winter Wonderland', playable: false,
    tagline: 'Twinkling lights, frosty pines and cozy chaos.',
    difficulty: 3, fx: 'snow', glow: '#FFD166',
    palette: { bg1: '#5C72B0', bg2: '#A8C6EE', surface: '#F7FBFF', border: '#30457A', curbA: '#E63946', curbB: '#FFF7E8', lane: '#9CC4EA', laneStyle: 'dash' },
    points: [[1250,1406],[1611,1313],[1889,1134],[2075,903],[2008,639],[1838,409],[1536,239],[1153,228],[782,279],[485,453],[379,704],[357,968],[555,1195],[883,1331]]
  },
  {
    id: 'volcano', env: 'Volcano', name: 'Volcano Velocity',
    tagline: 'Race the lava on a road that is definitely too hot.',
    targetTime: 41.0, difficulty: 3, fx: 'embers', glow: '#FF5A1A',
    palette: { bg1: '#211415', bg2: '#3E1E18', surface: '#4B3B3D', border: '#150C0D', curbA: '#FF7A18', curbB: '#FFD23F', lane: '#FFB347', laneStyle: 'dash' },
    points: [[1167,1319],[1517,1311],[1921,1230],[2126,976],[1970,703],[1805,498],[1616,264],[1242,140],[844,226],[623,456],[469,661],[278,916],[414,1192],[807,1306]]
  },
  {
    id: 'future', env: 'Future City', name: 'Neon City 2099',
    tagline: 'Sky-high highways through a city that never sleeps.',
    targetTime: 41.0, difficulty: 3, fx: 'stars', glow: '#00F0FF',
    palette: { bg1: '#050A22', bg2: '#111B49', surface: '#1B233C', border: '#050914', curbA: '#00F0FF', curbB: '#FF3DF2', lane: '#7DF9FF', laneStyle: 'dash' },
    points: [[1237,1464],[1616,1343],[1774,1090],[1860,886],[2036,645],[2009,323],[1607,155],[1170,246],[877,378],[567,481],[313,684],[335,960],[556,1180],[843,1366]]
  },
  {
    id: 'cyberharbor', env: 'Cyber Harbor', name: 'Neon Harbor',
    tagline: 'Holographic cranes and glowing docks over midnight water.',
    targetTime: 41.5, difficulty: 3, fx: 'stars', glow: '#00FFD5',
    palette: { bg1: '#041326', bg2: '#0A2A4A', surface: '#182B4A', border: '#06101F', curbA: '#00FFD5', curbB: '#FF3D9A', lane: '#7DF9FF', laneStyle: 'arrows' },
    points: [[1118,1418],[1492,1388],[1856,1252],[2104,1010],[2082,724],[1858,504],[1560,364],[1228,238],[826,208],[478,370],[318,648],[398,934],[604,1152],[846,1342]]
  },
  {
    id: 'skyway', env: 'Skyway Grid', name: 'Skyway Grid',
    tagline: 'Floating sky lanes above the clouds in a city on stilts.',
    targetTime: 40.5, difficulty: 3, fx: 'stars', glow: '#B26BFF',
    palette: { bg1: '#1A1040', bg2: '#402A86', surface: '#2B2352', border: '#130A2C', curbA: '#C084FC', curbB: '#FFD166', lane: '#FFE9A8', laneStyle: 'diamond' },
    points: [[1280,1432],[1648,1338],[1882,1118],[1884,846],[2048,606],[1886,320],[1508,186],[1122,214],[780,354],[566,574],[302,772],[334,1058],[622,1224],[928,1340]]
  }
];

// 14 selectable circuits, balanced across Easy / Medium / Hard. The remaining
// themed environments stay available in the data as bonus scenery for tests.
export const TRACKS = ALL_TRACKS.filter(t => t.playable !== false);
export const EXTRA_TRACKS = ALL_TRACKS.filter(t => t.playable === false);

// Boss rivals for stage 5 of each location's career ladder.
export const CAREER_BOSSES = {
  playground: { name: 'Baron Burnout', style: 'racer', color: '#FF3D77', accent: '#FFE066', number: 99, hat: 'cap' },
  jungle: { name: 'Mamba Miko', style: 'truck', color: '#2FA45A', accent: '#FFE066', number: 66, hat: 'horns' },
  northpole: { name: 'Frost Queen', style: 'sovereign', color: '#8FE3FF', accent: '#FFFFFF', number: 1, hat: 'crown' },
  haunted: { name: 'Boo Baron', style: 'ghost', color: '#6D4AC0', accent: '#82F29A', number: 13, hat: 'wizard' },
  candyland: { name: 'Sugar Rush', style: 'bug', color: '#FF5FA2', accent: '#FFF176', number: 5, hat: 'party' },
  desert: { name: 'Dune Raider', style: 'truck', color: '#D9822B', accent: '#FFE066', number: 21, hat: 'cap' },
  space: { name: 'Commander Nova', style: 'futuristic', color: '#31E6FF', accent: '#FF4FD8', number: 7, hat: 'antenna' },
  arcade: { name: 'Pixel King', style: 'hyper', color: '#FF2BD6', accent: '#00F5FF', number: 64, hat: 'crown' },
  museum: { name: 'Curator Chaos', style: 'racer', color: '#8A2435', accent: '#D9A441', number: 8, hat: 'tophat' },
  underwater: { name: 'Captain Coral', style: 'bug', color: '#FF7E6B', accent: '#9BEFE0', number: 3, hat: 'bunny' },
  volcano: { name: 'Magma Max', style: 'dragon', color: '#FF5A1A', accent: '#FFD23F', number: 66, hat: 'horns' },
  future: { name: 'Neon Overlord', style: 'quantum', color: '#00F0FF', accent: '#FF3DF2', number: 1, hat: 'crown' },
  cyberharbor: { name: 'Harbor Phantom', style: 'quantum', color: '#00FFD5', accent: '#FF3D9A', number: 77, hat: 'propeller' },
  skyway: { name: 'Sky Marshal', style: 'mech', color: '#C084FC', accent: '#FFD166', number: 9, hat: 'halo' }
};

export const DIFFICULTY = {
  1: { label: 'Easy', color: '#2BB673', bg: '#E4F7EC' },
  2: { label: 'Medium', color: '#E8930C', bg: '#FFF3DC' },
  3: { label: 'Hard', color: '#E5484D', bg: '#FFE8E8' }
};

export const PLACEMENT_PRIZES = [700, 450, 320, 220, 150, 100];
export const PLACEMENT_LABELS = ['1st', '2nd', '3rd', '4th', '5th', '6th'];
export const FIRST_CLEAR_BONUS = 250;
export const DIFFICULTY_BONUS = { 1: 0, 2: 50, 3: 100 };

export const RIVALS = [
  { name: 'Rex', color: '#FF7A3C', accent: '#FFE066', style: 'racer', number: 1 },
  { name: 'Luna', color: '#A56BFF', accent: '#7DF9FF', style: 'bug', number: 2 },
  { name: 'Kiko', color: '#32D583', accent: '#FFF1A8', style: 'hatch', number: 4 },
  { name: 'Mika', color: '#FF6FAE', accent: '#FFFFFF', style: 'ghost', number: 6 },
  { name: 'Zed', color: '#35C5F0', accent: '#FFE066', style: 'truck', number: 8 }
];
