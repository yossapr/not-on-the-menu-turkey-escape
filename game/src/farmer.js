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
      let pace = base * stage.farmerPace;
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

/** One step of the farmer; it may push knives into the run and events for sound and text. */
export function updateFarmer(run, stage, dt) {
  const farmer = run.farmer;
  const turkey = run.turkey;
  farmer.anim += dt;
  farmer.timer += dt;
  farmer.bubbleTime = Math.max(0, farmer.bubbleTime - dt);
  farmer.confused = Math.max(0, farmer.confused - dt);
  farmer.throwCooldown -= dt;
  farmer.lungeCooldown -= dt;
  const gap = farmerGap(run);

  // Hiding turkey: he slows to a search, his suspicion grows faster the nearer he is.
  if (turkey.hidden && farmer.state !== 'search' && farmer.state !== 'lunge' && farmer.state !== 'windup') {
    farmer.state = 'search';
    farmer.timer = 0;
    farmer.suspicion = 0;
    say(farmer, '?', 99);
  }
  if (farmer.state === 'search') {
    if (!turkey.hidden) {
      farmer.state = 'chase';
      farmer.confused = Math.min(HIDE.confusedMax, turkey.lastHideTime * HIDE.confusedPerSecond);
      say(farmer, farmer.confused > 1.2 ? '??' : '?', farmer.confused);
    } else {
      const rate = gap < HIDE.suspicionNear ? HIDE.suspicionRate : HIDE.suspicionFarRate;
      farmer.suspicion = Math.min(100, farmer.suspicion + rate * dt);
      if (farmer.suspicion >= 100 || gap < 1.6) {
        run.events.push({ type: 'spotted', reason: 'hide' });
        farmer.state = 'windup';
        farmer.timer = FARMER.lungeWindup * 0.4;
        say(farmer, '!', 1);
      }
    }
  }

  if (farmer.state === 'chase') {
    if (gap < FARMER.lungeRange && farmer.lungeCooldown <= 0 && farmer.confused <= 0) {
      farmer.state = 'windup';
      farmer.timer = 0;
      say(farmer, '!', 0.9);
      run.events.push({ type: 'spotted', reason: 'lunge' });
    } else if (gap < FARMER.throwRange && farmer.throwCooldown <= 0 && farmer.confused <= 0) {
      farmer.state = 'throw';
      farmer.timer = 0;
      farmer.lane = run.rng.chance(stage.id === 'farmyard' ? 0.25 : 0.45) ? 'high' : 'low';
      run.events.push({ type: 'throwWarn', lane: farmer.lane });
    }
  } else if (farmer.state === 'throw' && farmer.timer >= KNIFE.telegraph) {
    throwKnife(run);
    farmer.state = 'chase';
    farmer.throwCooldown = run.rng.range(stage.throwEvery[0], stage.throwEvery[1]);
  } else if (farmer.state === 'windup' && farmer.timer >= FARMER.lungeWindup) {
    farmer.state = 'lunge';
    farmer.timer = 0;
  } else if (farmer.state === 'lunge' && farmer.timer >= FARMER.lungeTime) {
    farmer.state = 'recover';
    farmer.timer = 0;
    farmer.lungeCooldown = 3.2;
    say(farmer, 'Oof!', 0.7);
    run.events.push({ type: 'farmerFlop', x: farmer.x });
  } else if ((farmer.state === 'recover' && farmer.timer >= 0.7) || (farmer.state === 'trip' && farmer.timer >= FARMER.tripTime)) {
    farmer.state = 'chase';
  } else if (farmer.state === 'stunned' && farmer.timer >= 0.9) {
    farmer.state = 'chase';
    farmer.lungeCooldown = 2.5;
  }

  farmer.speed = paceFor(farmer, run, stage);
  farmer.x += farmer.speed * dt;

  // Mud trips him up now and then.
  if (farmer.state === 'chase') {
    for (const thing of run.things) {
      if (thing.kind === 'mud' && !thing.farmerTested && farmer.x > thing.x + 40) {
        thing.farmerTested = true;
        if (run.rng.chance(0.55)) {
          farmer.state = 'trip';
          farmer.timer = 0;
          say(farmer, 'Whoa!', 0.9);
          run.events.push({ type: 'farmerTrip', x: farmer.x });
        }
      }
    }
  }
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
