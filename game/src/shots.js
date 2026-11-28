// The screenshot scenes behind ?shot=<name>: the game's own state set to a moment of a run (a seed,
// a distance, the farmer's state, the things on screen) and drawn once by the game's own renderer,
// so the same URL always gives the same frame. Names: title, help, farm, barn, kitchen, patch,
// caught, escaped.
import { GROUND_Y, KNIFE, PX_PER_M, STAGES, TURKEY_SCREEN_X } from './config.js';
import { createRun } from './world.js';
import { makeThing } from './hazards.js';
import { stageAt } from './spawner.js';
import { burst, say } from './particles.js';

function placeRun(seed, m, gap) {
  const run = createRun(seed);
  run.things = run.things.filter((thing) => thing.kind === 'gate' || thing.kind === 'woods');
  const x = m * PX_PER_M;
  run.turkey.x = x;
  run.lastMetre = Math.floor(m);
  run.stageIndex = STAGES.indexOf(stageAt(m));
  run.stageBanner = 0;
  run.screenX = TURKEY_SCREEN_X;
  run.cameraX = x - TURKEY_SCREEN_X;
  run.farmer.x = x - gap * PX_PER_M;
  run.spawner.nextX = run.cameraX + 4000;
  run.time = 40;
  return run;
}

/** Put a thing at a screen x (view pixels) in this run. */
function put(run, kind, screenX, extra = {}) {
  const thing = makeThing(kind, run.cameraX + screenX, extra);
  run.things.push(thing);
  return thing;
}

function cornArc(run, sx, count, peak, width) {
  for (let i = 0; i < count; i += 1) {
    const u = i / (count - 1);
    put(run, 'corn', sx + u * width, { y: GROUND_Y - 48 - Math.sin(u * Math.PI) * peak });
  }
}

function airborne(turkey, height, flap) {
  turkey.y = GROUND_Y - height;
  turkey.onGround = false;
  turkey.vy = -200;
  turkey.flapAnim = flap ? 0.2 : 0;
  turkey.flapUsed = flap;
}

const SCENES = {
  farm(seed) {
    const run = placeRun(seed, 286, 7.2);
    const { turkey, farmer } = run;
    turkey.anim = 3.1;
    turkey.lives = 3;
    turkey.stamina = 64;
    airborne(turkey, 120, false);
    farmer.state = 'throw';
    farmer.lane = 'low';
    farmer.anim = 2.2;
    farmer.timer = 0.4;
    put(run, 'hay', 690);
    cornArc(run, 650, 4, 120, 180);
    put(run, 'laundry', 930);
    put(run, 'fence', 1210);
    run.score = 3270;
    run.corn = 21;
    run.combo = 3;
    run.comboTimer = 1;
    burst(run.fx, 'dust', turkey.x - 10, GROUND_Y - 4, 6, run.fxRng);
    for (let i = 0; i < 9; i += 1) burst(run.fx, 'leaf', run.cameraX + 120 + i * 140, 80 + ((i * 97) % 400), 1, run.fxRng);
    say(run.fx, '+75', turkey.x + 120, GROUND_Y - 230, '#ffe27a', 26, 2);
    run.fx.words[0].age = 0.3;
    return { screen: 'play', run, clock: 40 };
  },
  barn(seed) {
    const run = placeRun(seed, 612, 6.4);
    const { turkey, farmer } = run;
    const spot = put(run, 'hide_hay', TURKEY_SCREEN_X - 75);
    turkey.hidden = true;
    turkey.hideSpot = spot;
    turkey.x = spot.x + spot.w / 2;
    turkey.lives = 2;
    farmer.state = 'search';
    farmer.anim = 1.3;
    farmer.suspicion = 58;
    farmer.bubble = '?';
    farmer.bubbleTime = 5;
    put(run, 'beam', 760);
    put(run, 'crate', 1020);
    put(run, 'pie', 1150, { y: GROUND_Y - 60 });
    run.score = 7140;
    run.corn = 38;
    run.hides = 2;
    return { screen: 'play', run, clock: 40 };
  },
  kitchen(seed) {
    // The cover: Stage 3, the farmer cornering Tom as he flaps over the oven's blast, knives flying.
    const run = placeRun(seed, 1046, 4.4);
    const { turkey, farmer } = run;
    turkey.anim = 1.7;
    turkey.lives = 2;
    turkey.stamina = 40;
    airborne(turkey, 150, true);
    const oven = put(run, 'oven', TURKEY_SCREEN_X + 200, { phase: 'blast', phaseTime: 0.45 });
    oven.age = 3;
    put(run, 'knife', 860, { y: KNIFE.highY, vx: 900, spin: 0.2, lane: 'high', passed: true });
    put(run, 'knife_rack', 1010, { dropped: true });
    const drop = put(run, 'falling_knife', 1070, { y: 360, delay: 0, landX: run.cameraX + 1070 });
    drop.x = run.cameraX + 1070;
    put(run, 'stuck_knife', 1210, { wobble: 0.6 });
    cornArc(run, 900, 4, 70, 130);
    farmer.state = 'windup';
    farmer.timer = 0.2;
    farmer.anim = 0.6;
    run.danger = 1;
    for (let i = 0; i < 10; i += 1) burst(run.fx, 'ember', oven.x - 60, GROUND_Y - 30, 2, run.fxRng);
    burst(run.fx, 'feather', turkey.x - 30, turkey.y - 60, 5, run.fxRng);
    run.score = 14320;
    run.corn = 57;
    run.combo = 3;
    run.comboTimer = 1;
    run.closeShaves = 4;
    say(run.fx, 'CLOSE SHAVE! +150', 900, KNIFE.highY - 44, '#ffe27a', 24, 2);
    run.fx.words[0].age = 0.25;
    run.fx.words[0].x = run.cameraX + 930;
    return { screen: 'play', run, clock: 40 };
  },
  patch(seed) {
    const run = placeRun(seed, 1402, 4.4);
    const { turkey, farmer } = run;
    turkey.anim = 0.9;
    turkey.lives = 1;
    turkey.dashTimer = 0.2;
    turkey.speedFactor = 1.6;
    farmer.state = 'windup';
    farmer.anim = 0.5;
    farmer.bubble = '!';
    farmer.bubbleTime = 1;
    put(run, 'pumpkin', 760);
    put(run, 'scarecrow', 1060);
    cornArc(run, 980, 5, 220, 200);
    run.score = 19880;
    run.corn = 71;
    return { screen: 'play', run, clock: 40 };
  },
  caught(seed) {
    const run = placeRun(seed, 1104, 0.9);
    run.over = 'caught';
    run.endTimer = 3;
    run.score = 15460;
    run.corn = 61;
    run.closeShaves = 5;
    run.hides = 3;
    return { screen: 'end', run, clock: 3.3, record: { best: 21950, isBest: false, feats: ['kitchen', 'corn', 'shaves', 'sneaky'], fresh: ['shaves'] }, mouse: { x: 820, y: 610 } };
  },
  escaped(seed) {
    const run = placeRun(seed, 1600, 30);
    run.over = 'escaped';
    run.endTimer = 3;
    run.stageIndex = 3;
    run.score = 26840;
    run.corn = 88;
    run.closeShaves = 7;
    run.hides = 4;
    return { screen: 'end', run, clock: 3.3, record: { best: 26840, isBest: true, feats: ['kitchen', 'corn', 'shaves', 'sneaky', 'escape'], fresh: ['escape'] }, mouse: { x: 820, y: 610 } };
  },
};

export function stageShot(name, seed) {
  const records = { best: 21950, escapes: 3, runs: 17, feats: ['kitchen', 'corn', 'shaves', 'sneaky'] };
  if (name === 'help') return { screen: 'help', run: null, clock: 2, records, mouse: { x: -1, y: -1 } };
  if (!SCENES[name]) return { screen: 'title', run: null, clock: 2.15, records, mouse: { x: 640, y: 257 } };
  return { records, ...SCENES[name](seed) };
}
