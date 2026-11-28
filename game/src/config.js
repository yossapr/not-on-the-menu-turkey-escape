// Tuning for "Not On The Menu!": the view, the physics, the four stages of the escape and the
// scoring. Every number a designer would tweak lives here, so the rest of the code reads as rules.

/** The logical canvas; the page scales it to fit the window and keeps 16:9. */
export const VIEW = { width: 1280, height: 720 };

/** Fixed simulation step, seconds. */
export const STEP = 1 / 120;

/** Floor line in view pixels and how many pixels make a metre of the run. */
export const GROUND_Y = 604;
export const PX_PER_M = 30;

/** Where the camera keeps the turkey on screen. */
export const TURKEY_SCREEN_X = 500;

export const TURKEY = {
  width: 56,
  height: 104,
  slideHeight: 54,
  drawScale: 1.15,
  gravity: 2000,
  jumpSpeed: 900,
  flapSpeed: 720,
  coyoteTime: 0.1,
  jumpBuffer: 0.12,
  slideTime: 0.8,
  sprintBoost: 0.3,
  brakeFactor: 0.32,
  dashBoost: 0.95,
  dashTime: 0.42,
  dashCost: 34,
  sprintDrain: 22,
  staminaRegen: 16,
  staminaMax: 100,
  stumbleTime: 0.55,
  stumbleSpeed: 0.35,
  hurtInvuln: 1.4,
  startLives: 3,
  maxLives: 4,
};

export const FARMER = {
  startGap: 11,
  reach: 0.8,
  lungeRange: 4.2,
  lungeWindup: 0.5,
  lungeTime: 0.34,
  lungeDistance: 4.6,
  searchPace: 0.24,
  confusedPace: 0.5,
  furiousGap: 21,
  furiousBoost: 0.14,
  throwRange: 19,
  throwWindup: 0.62,
  tripTime: 0.9,
  freeGap: 6,
};

export const HIDE = {
  suspicionNear: 6,
  suspicionRate: 46,
  suspicionFarRate: 9,
  confusedPerSecond: 1.25,
  confusedMax: 3.2,
  sneakyBonus: 200,
};

export const KNIFE = {
  telegraph: 0.72,
  extraSpeed: 560,
  lowY: GROUND_Y - 34,
  highY: GROUND_Y - 96,
  dropTelegraph: 0.85,
  dropSpeed: 1250,
};

export const OVEN = {
  width: 150,
  height: 128,
  flameLength: 250,
  flameHeight: 62,
  warn: 0.62,
  blast: 0.95,
  rest: 1.35,
};

/**
 * The run, farmyard to woods. `pace` is the turkey's cruising speed in px/s, `farmerPace` the farmer's
 * share of it, `throwEvery` his knife cooldown range in seconds, and `pool` the obstacle patterns the
 * spawner draws from (see spawner.js).
 */
export const STAGES = [
  {
    id: 'farmyard',
    name: 'The Farmyard',
    tagline: 'Outrun Farmer Bramble!',
    from: 0,
    to: 420,
    pace: 330,
    farmerPace: 0.965,
    throwEvery: [8, 11],
    pool: ['hay', 'fence', 'mud', 'laundry', 'corn_arc', 'hide_hay', 'hay_fence', 'crate'],
    tempo: 118,
  },
  {
    id: 'barn',
    name: 'The Old Barn',
    tagline: 'Hide in the hay. He has a lantern.',
    from: 420,
    to: 840,
    pace: 352,
    farmerPace: 0.985,
    throwEvery: [6, 8.5],
    pool: ['crate', 'beam', 'hide_hay', 'pitchfork', 'hay', 'crate_beam', 'corn_arc', 'mud'],
    tempo: 124,
  },
  {
    id: 'kitchen',
    name: 'The Kitchen',
    tagline: 'Mind the oven. Mind the knives.',
    from: 840,
    to: 1260,
    pace: 372,
    farmerPace: 1.0,
    throwEvery: [4.6, 6.4],
    pool: ['oven', 'knife_rack', 'pan', 'rolling_pin', 'hide_table', 'oven', 'pots', 'corn_arc'],
    tempo: 132,
  },
  {
    id: 'patch',
    name: 'The Pumpkin Patch',
    tagline: 'The woods are close. RUN!',
    from: 1260,
    to: 1600,
    pace: 396,
    farmerPace: 1.02,
    throwEvery: [3.6, 5],
    pool: ['pumpkin', 'pumpkins', 'scarecrow', 'wheelbarrow', 'corn_arc', 'knife_rack', 'hide_hay'],
    tempo: 140,
  },
];

export const FINISH_M = STAGES[STAGES.length - 1].to;

export const SCORE = {
  perMetre: 10,
  corn: 25,
  pie: 150,
  feather: 250,
  closeShave: 150,
  escapeBonus: 5000,
  perLifeLeft: 1000,
  comboWindow: 1.6,
};

/** Rank titles shown on the end screen, best first, by share of the run completed and the score. */
export const RANKS = [
  { min: 1.0, title: 'FREE BIRD', note: 'Not on the menu this year!' },
  { min: 0.75, title: 'LEFTOVERS', note: 'So close to the woods.' },
  { min: 0.5, title: 'GRAVY DODGER', note: 'Past the oven, at least.' },
  { min: 0.25, title: 'DRUMSTICK', note: 'The barn was too much.' },
  { min: 0, title: 'STUFFING', note: 'Barely left the yard.' },
];

/** Difficulty modes, picked on the title screen. */
export const MODES = [
  { id: 'easy', name: 'EASY', lives: 5, maxLives: 5, farmerPace: 0.96, throwScale: 1.3, scoreScale: 0.75 },
  { id: 'normal', name: 'NORMAL', lives: 3, maxLives: 4, farmerPace: 1, throwScale: 1, scoreScale: 1 },
  { id: 'hard', name: 'HARD', lives: 2, maxLives: 3, farmerPace: 1.035, throwScale: 0.75, scoreScale: 1.5 },
];

/** Feats: goals that stay unlocked across runs, shown on the end screen. */
export const FEATS = [
  { id: 'kitchen', text: 'Reach the Kitchen', test: (run, m) => m >= 840 },
  { id: 'corn', text: '50 corn in one run', test: (run) => run.corn >= 50 },
  { id: 'shaves', text: '3 close shaves', test: (run) => run.closeShaves >= 3 },
  { id: 'sneaky', text: 'Sneak away twice', test: (run) => run.sneaks >= 2 },
  { id: 'escape', text: 'Escape to the woods', test: (run) => run.over === 'escaped' },
  { id: 'hard', text: 'Escape on HARD', test: (run) => run.over === 'escaped' && run.mode.id === 'hard' },
];

/** The autumn palette every drawing uses. */
export const PALETTE = {
  ink: '#2a1a12',
  cream: '#fff3dc',
  paper: '#f7e3bf',
  pumpkin: '#e8781e',
  rust: '#b5461b',
  cranberry: '#b3203a',
  gold: '#f3b53f',
  corn: '#ffd447',
  leaf: '#d9582b',
  olive: '#6f7a33',
  bark: '#6b3d22',
  wood: '#9a5b2e',
  sky1: '#ffcf8a',
  sky2: '#f08a4b',
  danger: '#ff3b30',
  safe: '#5fcf6e',
};

export const FONT = '"Arial Black", "Segoe UI Black", Impact, sans-serif';
export const FONT_BODY = '"Trebuchet MS", "Segoe UI", Arial, sans-serif';
