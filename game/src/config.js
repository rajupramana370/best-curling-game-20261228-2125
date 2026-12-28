// Button & Broom Curling Club — sheet geometry, teams and tuning constants.
// World units are canvas pixels on a 1280x800 stage; the sheet runs left
// (hack) to right (house) so the whole end is visible from above at once.

const STAGE_W = 1280;
const STAGE_H = 800;

const SHEET = {
  left: 56, right: 1046, top: 138, bottom: 676,
  centerY: 407,
  hackX: 132,          // delivery point
  hogX: 628,           // a delivered stone must cross this to stay in play
  backX: 1022,         // stones fully past this line are out
  teeX: 884,           // house centre
  houseR: 132,         // 12-foot ring
  ring8R: 90,
  ring4R: 48,
  buttonR: 17,
};

const STONE_R = 17;
const STONES_PER_END = 8;
const DEFAULT_ENDS = 4;

const TEAMS = {
  red:    { id: 'red',    name: 'RED',    club: 'Ember',  main: '#d7263d', dark: '#8f1428', light: '#ff7a8a' },
  yellow: { id: 'yellow', name: 'YELLOW', club: 'Harvest', main: '#f2b705', dark: '#a87c00', light: '#ffe27a' },
};

const PHYSICS = {
  friction: 62,        // px/s^2 of slide deceleration on fresh pebble
  sweptFriction: 40,   // sweeping polishes the path: the stone runs farther
  curlAccel: 12,       // lateral px/s^2 at full grip, grows as the stone slows
  sweptCurl: 0.32,     // sweeping straightens the line to this share of curl
  restitution: 0.94,   // granite on granite is lively
  stopSpeed: 4,        // below this a stone is at rest
  minWeight: 150,      // softest delivery speed, px/s
  maxWeight: 545,      // heaviest take-out weight
};

// Deterministic RNG (mulberry32) so ice pebble and screenshot scenes are
// identical on every load.
function makeRng(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(value, lo, hi) { return Math.max(lo, Math.min(hi, value)); }
function dist2(ax, ay, bx, by) { const dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; }
function otherTeam(team) { return team === 'red' ? 'yellow' : 'red'; }
