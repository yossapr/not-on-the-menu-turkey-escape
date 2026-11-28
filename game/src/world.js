// One run of the escape: the turkey, the farmer, the course and the score, stepped by the rules.
// It reads the controls, moves everyone, settles every touch (trip, hurt, mud, cover, corn), keeps
// the combo and the stage, and ends the run as CAUGHT or ESCAPED.
import { FARMER, FINISH_M, GROUND_Y, HIDE, MODES, PX_PER_M, SCORE, STAGES, TURKEY, TURKEY_SCREEN_X } from './config.js';
import { createRng } from './rng.js';
import { createTurkey, hurtTurkey, startHiding, stopHiding, stumbleTurkey, turkeyBox, updateTurkey } from './turkey.js';
import { createFarmer, farmerGap, farmerGrabs, shakeOffFarmer, updateFarmer } from './farmer.js';
import { KINDS, hitboxes, updateThings } from './hazards.js';
import { createSpawner, spawnAhead, stageAt } from './spawner.js';
import { burst, createEffects, flash, say, shake, updateEffects } from './particles.js';

export function createRun(seed, modeId = 'normal') {
  const mode = MODES.find((m) => m.id === modeId) ?? MODES[1];
  const turkey = createTurkey();
  turkey.lives = mode.lives;
  const run = {
    seed,
    mode,
    sneaks: 0,
    rng: createRng(seed),
    fxRng: createRng(seed * 7 + 3),
    turkey,
    farmer: createFarmer(turkey.x),
    things: [],
    spawner: createSpawner(),
    fx: createEffects(),
    events: [],
    cameraX: turkey.x - TURKEY_SCREEN_X,
    screenX: TURKEY_SCREEN_X,
    time: 0,
    stageIndex: 0,
    stageBanner: 2.6,
    score: 0,
    corn: 0,
    combo: 0,
    comboTimer: 0,
    closeShaves: 0,
    hides: 0,
    hits: 0,
    over: null,
    endTimer: 0,
    leafTimer: 0,
    danger: 0,
  };
  spawnAhead(run);
  return run;
}

export function metres(run) {
  return Math.max(0, run.turkey.x / PX_PER_M);
}

export function currentStage(run) {
  return STAGES[run.stageIndex];
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function addScore(run, points, x, y, label) {
  run.score += points;
  if (label) say(run.fx, label, x, y, '#ffe27a', 26, 0.9);
}

function collectPickup(run, thing) {
  thing.done = true;
  const turkey = run.turkey;
  if (thing.kind === 'corn') {
    run.combo = run.comboTimer > 0 ? run.combo + 1 : 1;
    run.comboTimer = SCORE.comboWindow;
    run.corn += 1;
    const points = SCORE.corn * Math.min(5, run.combo);
    addScore(run, points, thing.x, thing.y - 26, `+${points}`);
    burst(run.fx, 'spark', thing.x, thing.y, 6, run.fxRng);
    run.events.push({ type: 'corn' });
  } else if (thing.kind === 'pie') {
    turkey.stamina = TURKEY.staminaMax;
    turkey.pieTimer = 3;
    addScore(run, SCORE.pie, thing.x, thing.y - 40, 'PIE RUSH!');
    burst(run.fx, 'spark', thing.x, thing.y, 14, run.fxRng);
    run.events.push({ type: 'pie' });
  } else if (thing.kind === 'feather') {
    if (turkey.lives < run.mode.maxLives) {
      turkey.lives += 1;
      addScore(run, SCORE.feather, thing.x, thing.y - 40, '+1 FEATHER!');
    } else addScore(run, SCORE.feather * 2, thing.x, thing.y - 40, `+${SCORE.feather * 2}`);
    burst(run.fx, 'spark', thing.x, thing.y, 16, run.fxRng);
    run.events.push({ type: 'pie' });
  }
}

function endRun(run, outcome) {
  if (run.over) return;
  run.over = outcome;
  run.endTimer = 0;
  if (outcome === 'escaped') {
    run.score += SCORE.escapeBonus + run.turkey.lives * SCORE.perLifeLeft;
    run.events.push({ type: 'escaped' });
  } else {
    run.events.push({ type: 'caught' });
    shake(run.fx, 14);
    flash(run.fx, '#ff3b30', 0.6);
  }
}

function hurt(run, x, y, what, kind) {
  const turkey = run.turkey;
  run.hits += 1;
  burst(run.fx, 'feather', turkey.x, turkey.y - 50, 12, run.fxRng);
  shake(run.fx, 11);
  flash(run.fx, '#ff3b30', 0.45);
  say(run.fx, what, turkey.x, turkey.y - 150, '#ff6a5a', 34, 1.1);
  run.events.push({ type: 'hurt', kind });
  if (hurtTurkey(turkey)) {
    run.farmer.x = turkey.x - 0.5 * PX_PER_M;
    endRun(run, 'caught');
  }
}

/** Settle every touch between the turkey and the course. */
function settleTouches(run) {
  const turkey = run.turkey;
  const body = turkeyBox(turkey);
  turkey.inMud = false;
  turkey.nearHide = null;
  for (const thing of run.things) {
    const effect = KINDS[thing.kind].effect;
    if (!effect || thing.done) continue;
    for (const box of hitboxes(thing)) {
      if (!overlaps(body, box)) continue;
      if (effect === 'pickup') collectPickup(run, thing);
      else if (effect === 'slow') turkey.inMud = true;
      else if (effect === 'hide') turkey.nearHide = thing;
      else if (turkey.hidden || turkey.invuln > 0 || thing.hit) continue;
      else if (effect === 'trip') {
        thing.hit = true;
        stumbleTurkey(turkey);
        run.hits += 1;
        burst(run.fx, 'dust', turkey.x + 20, GROUND_Y - 10, 10, run.fxRng);
        say(run.fx, 'TRIPPED!', turkey.x, turkey.y - 140, '#ffb36b', 28, 0.9);
        shake(run.fx, 6);
        run.events.push({ type: 'stumble', kind: thing.kind });
        run.combo = 0;
      } else if (effect === 'hurt') {
        thing.hit = true;
        if (thing.kind === 'knife') thing.done = true;
        const what = box.flame ? 'ROASTED!' : thing.kind === 'oven' ? 'HOT OVEN!' : thing.kind.includes('knife') ? 'SLICED!' : 'OUCH!';
        hurt(run, box.x, box.y, what, box.flame ? 'flame' : thing.kind);
      }
      break;
    }
  }
}

function updateHiding(run, controls) {
  const turkey = run.turkey;
  if (turkey.hidden) {
    if (controls.hide || controls.jump || controls.rightPressed) {
      turkey.lastHideTime = turkey.hideTime;
      const gap = farmerGap(run);
      stopHiding(turkey);
      run.events.push({ type: 'unhide' });
      if (gap < 9 && run.farmer.suspicion < 100) {
        run.sneaks += 1;
        addScore(run, HIDE.sneakyBonus, turkey.x, turkey.y - 150, 'SNEAKY! +200');
      }
    }
    return;
  }
  if (controls.hide && turkey.nearHide && turkey.onGround) {
    startHiding(turkey, turkey.nearHide);
    run.hides += 1;
    run.events.push({ type: 'hide' });
  }
}

/** Advance the run by dt seconds. `controls` are this step's held keys and fresh presses. */
export function stepRun(run, controls, dt) {
  run.time += dt;
  run.events.length = 0;
  updateEffects(run.fx, dt);
  if (run.over) {
    run.endTimer += dt;
    updateCatchScene(run, dt);
    return run.events;
  }
  const turkey = run.turkey;
  const stage = stageAt(metres(run));
  const stageIndex = STAGES.indexOf(stage);
  if (stageIndex !== run.stageIndex) {
    run.stageIndex = stageIndex;
    run.stageBanner = 2.6;
    run.events.push({ type: 'stage', stage: stageIndex });
  }
  run.stageBanner = Math.max(0, run.stageBanner - dt);

  updateHiding(run, controls);
  updateTurkey(turkey, controls, stage.pace, dt, run.events);
  if (turkey.hidden && run.farmer.state === 'lunge' && farmerGap(run) < 1.4) {
    turkey.lastHideTime = 0;
    stopHiding(turkey);
  }
  updateFarmer(run, stage, dt);
  updateThings(run, dt);
  settleTouches(run);

  if (run.farmer.state === 'windup' && turkey.hidden && run.farmer.timer > 0.25) {
    turkey.lastHideTime = 0;
    stopHiding(turkey);
    say(run.fx, 'SPOTTED!', turkey.x, turkey.y - 150, '#ff6a5a', 36, 1);
  }

  if (!run.over && farmerGrabs(run)) {
    if (turkey.invuln > 0 && run.farmer.state !== 'lunge') {
      run.farmer.x = Math.min(run.farmer.x, turkey.x - FARMER.reach * PX_PER_M);
    } else {
      run.hits += 1;
      run.events.push({ type: 'grabbed', kind: run.farmer.state });
      burst(run.fx, 'feather', turkey.x, turkey.y - 50, 16, run.fxRng);
      if (hurtTurkey(turkey)) endRun(run, 'caught');
      else {
        shakeOffFarmer(run);
        say(run.fx, 'WRIGGLED FREE!', turkey.x, turkey.y - 150, '#ffe27a', 32, 1.2);
        shake(run.fx, 10);
      }
    }
  }

  // Score by distance, combo decay, the danger meter the HUD and music read.
  const m = metres(run);
  run.score = Math.max(run.score, 0);
  if (m > (run.lastMetre ?? 0)) {
    run.score += Math.round(Math.floor(m - (run.lastMetre ?? 0)) * SCORE.perMetre * run.mode.scoreScale);
    run.lastMetre = (run.lastMetre ?? 0) + Math.floor(m - (run.lastMetre ?? 0));
  }
  run.comboTimer = Math.max(0, run.comboTimer - dt);
  if (run.comboTimer === 0) run.combo = 0;
  const gap = farmerGap(run);
  run.danger += ((gap < 6 ? 1 : gap < 11 ? 0.5 : 0) - run.danger) * Math.min(1, dt * 3);

  for (const event of run.events) {
    if (event.type === 'closeShave') {
      run.closeShaves += 1;
      addScore(run, SCORE.closeShave, event.x, event.y, 'CLOSE SHAVE! +150');
    } else if (event.type === 'land' || event.type === 'jump') burst(run.fx, 'dust', turkey.x, GROUND_Y - 4, 5, run.fxRng);
    else if (event.type === 'flap') burst(run.fx, 'feather', turkey.x - 20, turkey.y - 50, 4, run.fxRng);
    else if (event.type === 'oven') burst(run.fx, 'ember', event.x, GROUND_Y - 40, 18, run.fxRng);
    else if (event.type === 'farmerTrip') burst(run.fx, 'dust', event.x, GROUND_Y - 10, 12, run.fxRng);
  }
  if (turkey.onGround && !turkey.hidden && run.fxRng.chance(dt * 9)) burst(run.fx, 'dust', turkey.x - 20, GROUND_Y - 4, 1, run.fxRng);
  for (const thing of run.things) {
    if (thing.kind === 'oven' && thing.phase === 'blast' && run.fxRng.chance(dt * 30)) burst(run.fx, 'ember', thing.x, GROUND_Y - 30, 1, run.fxRng);
  }
  run.leafTimer -= dt;
  if (run.leafTimer <= 0 && stage.id !== 'kitchen' && stage.id !== 'barn') {
    run.leafTimer = 0.35;
    burst(run.fx, 'leaf', run.cameraX + run.fxRng.range(200, 1500), -10, 1, run.fxRng);
  }

  // Camera: the turkey drifts ahead on screen when it sprints and falls back when it brakes.
  const targetScreen = TURKEY_SCREEN_X + (turkey.speedFactor - 1) * 160;
  run.screenX += (targetScreen - run.screenX) * Math.min(1, dt * 3);
  run.cameraX = turkey.x - run.screenX;
  spawnAhead(run);

  if (m >= FINISH_M) endRun(run, 'escaped');
  return run.events;
}

/** After the run ends the farmer closes in (caught) or the turkey runs into the woods (escaped). */
function updateCatchScene(run, dt) {
  const turkey = run.turkey;
  if (run.over === 'caught') {
    const target = turkey.x - 0.9 * PX_PER_M;
    run.farmer.x += (target - run.farmer.x) * Math.min(1, dt * 8);
    run.farmer.state = 'grab';
    turkey.vy += 2600 * dt;
    turkey.y = Math.min(GROUND_Y, turkey.y + turkey.vy * dt);
  } else {
    turkey.x += 380 * dt;
    run.farmer.x += 120 * dt;
    run.farmer.state = 'gasp';
    run.cameraX += (turkey.x - 640 - run.cameraX) * Math.min(1, dt * 1.5);
  }
}
