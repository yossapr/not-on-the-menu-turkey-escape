// Farmer Bramble, the chaser. He runs after the turkey at the stage's pace, gets furious and faster
// when it pulls away, winds up and throws carving knives down a lane, lunges to grab when he gets
// close (jump to dodge), searches with a lantern when the turkey hides, gets confused when it slips
// away, and trips in the mud.
import { FARMER, GROUND_Y, HIDE, KNIFE, PX_PER_M } from './config.js';
import { makeThing } from './hazards.js';

export function createFarmer(turkeyX) {
  return {
    x: turkeyX - FARMER.startGap * PX_PER_M,
    state: 'chase',
    timer: 0,
    throwCooldown: 4,
    lungeCooldown: 1.5,
    suspicion: 0,
    confused: 0,
    lane: 'low',
    anim: 0,
    bubble: '',
    bubbleTime: 0,
    speed: 0,
  };
}

export function farmerGap(run) {
  return (run.turkey.x - run.farmer.x) / PX_PER_M;
}

function say(farmer, text, time = 1) {
  farmer.bubble = text;
  farmer.bubbleTime = time;
}

function paceFor(farmer, run, stage) {
  const base = stage.pace;
  const gap = farmerGap(run);
  switch (farmer.state) {
    case 'search':
      return base * FARMER.searchPace;
    case 'trip':
      return base * 0.15;
    case 'recover':
      return base * 0.42;
    case 'windup':
      return base * 0.55;
    case 'lunge':
      return (FARMER.lungeDistance * PX_PER_M) / FARMER.lungeTime + base * 0.4;
    case 'stunned':
      return 0;
    default: {
      let pace = base * stage.farmerPace * run.mode.farmerPace;
      if (farmer.confused > 0) pace = base * FARMER.confusedPace;
      else if (gap > FARMER.furiousGap) pace *= 1 + FARMER.furiousBoost;
      if (farmer.state === 'throw') pace *= 0.8;
      return pace;
    }
  }
}

function throwKnife(run) {
  const farmer = run.farmer;
  const y = farmer.lane === 'low' ? KNIFE.lowY : KNIFE.highY;
  const startX = Math.max(farmer.x + 40, run.cameraX - 90);
  run.things.push(makeThing('knife', startX, { y, vx: run.turkey.speed + KNIFE.extraSpeed, spin: 0, lane: farmer.lane }));
  run.events.push({ type: 'knife' });
}

function setState(farmer, state) {
  farmer.state = state;
  farmer.timer = 0;
}

/** The turkey ducked into cover: slow to a lantern search, suspicion rising faster the nearer he is. */
function searchForTurkey(run, gap, dt) {
  const farmer = run.farmer;
  const turkey = run.turkey;
  if (farmer.state !== 'search') {
    if (!turkey.hidden || farmer.state === 'lunge' || farmer.state === 'windup') return;
    setState(farmer, 'search');
    farmer.suspicion = 0;
    say(farmer, '?', 99);
  }
  if (!turkey.hidden) {
    // It slipped out: he stands there confused for a while.
    setState(farmer, 'chase');
    farmer.confused = Math.min(HIDE.confusedMax, turkey.lastHideTime * HIDE.confusedPerSecond);
    say(farmer, farmer.confused > 1.2 ? '??' : '?', farmer.confused);
    return;
  }
  const rate = gap < HIDE.suspicionNear ? HIDE.suspicionRate : HIDE.suspicionFarRate;
  farmer.suspicion = Math.min(100, farmer.suspicion + rate * dt);
  if (farmer.suspicion >= 100 || gap < 1.6) {
    run.events.push({ type: 'spotted', reason: 'hide' });
    setState(farmer, 'windup');
    farmer.timer = FARMER.lungeWindup * 0.4;
    say(farmer, '!', 1);
  }
}

/** Chasing: corner and lunge when close, wind up a knife throw when in range. */
function chaseTurkey(run, stage, gap) {
  const farmer = run.farmer;
  if (farmer.confused > 0) return;
  if (gap < FARMER.lungeRange && farmer.lungeCooldown <= 0) cornerAndLunge(run);
  else if (gap < FARMER.throwRange && farmer.throwCooldown <= 0) windUpThrow(run, stage);
}

function cornerAndLunge(run) {
  const farmer = run.farmer;
  setState(farmer, 'windup');
  say(farmer, '!', 0.9);
  run.events.push({ type: 'spotted', reason: 'lunge' });
}

function windUpThrow(run, stage) {
  const farmer = run.farmer;
  setState(farmer, 'throw');
  farmer.lane = run.rng.chance(stage.id === 'farmyard' ? 0.25 : 0.45) ? 'high' : 'low';
  run.events.push({ type: 'throwWarn', lane: farmer.lane });
}

/** Timed states run out: the throw lands, the lunge dives and flops, a trip or a stun wears off. */
function finishTimedStates(run, stage) {
  const farmer = run.farmer;
  const { state, timer } = farmer;
  if (state === 'throw' && timer >= KNIFE.telegraph) {
    throwKnife(run);
    setState(farmer, 'chase');
    farmer.throwCooldown = run.rng.range(stage.throwEvery[0], stage.throwEvery[1]) * run.mode.throwScale;
  } else if (state === 'windup' && timer >= FARMER.lungeWindup) {
    setState(farmer, 'lunge');
  } else if (state === 'lunge' && timer >= FARMER.lungeTime) {
    setState(farmer, 'recover');
    farmer.lungeCooldown = 3.2;
    say(farmer, 'Oof!', 0.7);
    run.events.push({ type: 'farmerFlop', x: farmer.x });
  } else if ((state === 'recover' && timer >= 0.7) || (state === 'trip' && timer >= FARMER.tripTime)) {
    setState(farmer, 'chase');
  } else if (state === 'stunned' && timer >= 0.9) {
    setState(farmer, 'chase');
    farmer.lungeCooldown = 2.5;
  }
}

/** Mud he runs through trips him up now and then. */
function slipInMud(run) {
  const farmer = run.farmer;
  if (farmer.state !== 'chase') return;
  for (const thing of run.things) {
    if (thing.kind !== 'mud' || thing.farmerTested || farmer.x < thing.x + 40) continue;
    thing.farmerTested = true;
    if (run.rng.chance(0.55)) {
      setState(farmer, 'trip');
      say(farmer, 'Whoa!', 0.9);
      run.events.push({ type: 'farmerTrip', x: farmer.x });
    }
  }
}

/** One step of the farmer; it may push knives into the run and events for sound and text. */
export function updateFarmer(run, stage, dt) {
  const farmer = run.farmer;
  farmer.anim += dt;
  farmer.timer += dt;
  farmer.bubbleTime = Math.max(0, farmer.bubbleTime - dt);
  farmer.confused = Math.max(0, farmer.confused - dt);
  farmer.throwCooldown -= dt;
  farmer.lungeCooldown -= dt;
  const gap = farmerGap(run);
  searchForTurkey(run, gap, dt);
  if (farmer.state === 'chase') chaseTurkey(run, stage, gap);
  else finishTimedStates(run, stage);
  farmer.speed = paceFor(farmer, run, stage);
  farmer.x += farmer.speed * dt;
  slipInMud(run);
}

/** Is the farmer's grab reaching the turkey this frame? */
export function farmerGrabs(run) {
  const farmer = run.farmer;
  const turkey = run.turkey;
  if (turkey.hidden || farmer.state === 'stunned' || farmer.state === 'trip') return false;
  const gap = farmerGap(run);
  const airborne = GROUND_Y - turkey.y > 70;
  if (farmer.state === 'lunge') return gap < 1.4 && !airborne;
  return gap < FARMER.reach && !airborne;
}

/** After a grab the turkey wriggles free: the farmer is pushed back and stunned. */
export function shakeOffFarmer(run) {
  const farmer = run.farmer;
  farmer.x = run.turkey.x - FARMER.freeGap * PX_PER_M;
  farmer.state = 'stunned';
  farmer.timer = 0;
  say(farmer, 'Ow! It pecked me!', 1.1);
}
