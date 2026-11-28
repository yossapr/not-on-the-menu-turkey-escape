// Lays the course out ahead of the camera, one pattern at a time from the current stage's pool,
// with a gap measured in seconds of running so a pattern always leaves time to react. Stage doors
// sit on the stage lines with clear ground around them, and the woods wait at the finish.
import { FINISH_M, PX_PER_M, STAGES, VIEW, GROUND_Y } from './config.js';
import { makeThing } from './hazards.js';

const SAFE_START = 900;
const DOOR_CLEARANCE = 260;

function cornLine(things, x, count, height = 40, spacing = 46) {
  for (let i = 0; i < count; i += 1) things.push(makeThing('corn', x + i * spacing, { y: GROUND_Y - height }));
}

function cornArc(things, x, count, peak, width) {
  for (let i = 0; i < count; i += 1) {
    const u = count === 1 ? 0.5 : i / (count - 1);
    things.push(makeThing('corn', x + u * width, { y: GROUND_Y - 48 - Math.sin(u * Math.PI) * peak }));
  }
}

/** Each pattern places its things from x and returns how many pixels it spans. */
const PATTERNS = {
  hay(t, x) {
    t.push(makeThing('hay', x));
    cornArc(t, x - 40, 4, 120, 180);
    return 100;
  },
  fence(t, x) {
    t.push(makeThing('fence', x));
    return 40;
  },
  hay_fence(t, x) {
    t.push(makeThing('hay', x));
    t.push(makeThing('fence', x + 330));
    cornLine(t, x + 140, 3);
    return 370;
  },
  crate(t, x, rng) {
    if (rng.chance(0.4)) {
      t.push(makeThing('crates', x));
      cornArc(t, x - 60, 5, 200, 200);
    } else t.push(makeThing('crate', x));
    return 80;
  },
  mud(t, x) {
    t.push(makeThing('mud', x));
    cornLine(t, x + 10, 3, 150, 56);
    return 180;
  },
  laundry(t, x) {
    t.push(makeThing('laundry', x));
    cornLine(t, x + 30, 3, 26, 50);
    return 190;
  },
  beam(t, x) {
    t.push(makeThing('beam', x));
    cornLine(t, x + 20, 3, 26, 46);
    return 160;
  },
  crate_beam(t, x) {
    t.push(makeThing('crate', x));
    t.push(makeThing('beam', x + 340));
    return 500;
  },
  pitchfork(t, x) {
    t.push(makeThing('pitchfork', x));
    cornArc(t, x - 20, 4, 110, 160);
    return 120;
  },
  hide_hay(t, x, rng) {
    t.push(makeThing('hide_hay', x));
    if (rng.chance(0.5)) t.push(makeThing('pie', x + 340, { y: GROUND_Y - 60 }));
    return 380;
  },
  hide_table(t, x) {
    t.push(makeThing('hide_table', x));
    cornLine(t, x + 260, 3);
    return 420;
  },
  oven(t, x, rng, run) {
    t.push(makeThing('oven', x, { phase: 'closed', phaseTime: rng.range(0, 1.2) }));
    cornArc(t, x - 40, 5, 150, 230);
    return 160;
  },
  knife_rack(t, x, rng) {
    t.push(makeThing('knife_rack', x));
    if (rng.chance(0.5)) cornLine(t, x + 160, 3);
    return 140;
  },
  pan(t, x) {
    t.push(makeThing('pan', x));
    cornArc(t, x - 20, 3, 100, 130);
    return 100;
  },
  rolling_pin(t, x) {
    t.push(makeThing('rolling_pin', x + 200));
    return 120;
  },
  pots(t, x) {
    t.push(makeThing('pots', x));
    return 80;
  },
  pumpkin(t, x) {
    t.push(makeThing('pumpkin', x));
    cornArc(t, x - 40, 4, 110, 160);
    return 80;
  },
  pumpkins(t, x) {
    t.push(makeThing('pumpkin', x));
    t.push(makeThing('pumpkin', x + 300));
    return 380;
  },
  scarecrow(t, x) {
    t.push(makeThing('scarecrow', x));
    cornArc(t, x - 80, 6, 230, 220);
    return 60;
  },
  wheelbarrow(t, x) {
    t.push(makeThing('wheelbarrow', x));
    return 130;
  },
  corn_arc(t, x, rng) {
    cornArc(t, x, 6, rng.range(60, 140), 260);
    if (rng.chance(0.18)) t.push(makeThing('feather', x + 320, { y: GROUND_Y - 150 }));
    return 280;
  },
};

export function stageAt(metres) {
  for (const stage of STAGES) if (metres < stage.to) return stage;
  return STAGES[STAGES.length - 1];
}

export function createSpawner(rng) {
  return { nextX: SAFE_START, doorsPlaced: false, last: '' };
}

/** Place doors and the woods once, then fill the course up to just past the right edge. */
export function spawnAhead(run) {
  const spawner = run.spawner;
  const things = run.things;
  if (!spawner.doorsPlaced) {
    spawner.doorsPlaced = true;
    STAGES.slice(1).forEach((stage, i) => {
      things.push(makeThing('gate', stage.from * PX_PER_M - 80, { stage: i + 1 }));
      // A golden feather just through each door: a checkpoint life for the harder stage ahead.
      things.push(makeThing('feather', stage.from * PX_PER_M + 170, { y: GROUND_Y - 120 }));
    });
    things.push(makeThing('woods', FINISH_M * PX_PER_M - 60));
  }
  const horizon = run.cameraX + VIEW.width + 500;
  while (spawner.nextX < horizon && spawner.nextX < FINISH_M * PX_PER_M - 500) {
    const metres = spawner.nextX / PX_PER_M;
    const stage = stageAt(metres);
    const nextDoor = STAGES.find((s) => s.from * PX_PER_M > spawner.nextX - DOOR_CLEARANCE);
    if (nextDoor && nextDoor.from > 0 && Math.abs(nextDoor.from * PX_PER_M - spawner.nextX) < DOOR_CLEARANCE) {
      spawner.nextX = nextDoor.from * PX_PER_M + DOOR_CLEARANCE;
      continue;
    }
    let name = run.rng.pick(stage.pool);
    if (name === spawner.last) name = run.rng.pick(stage.pool);
    spawner.last = name;
    const span = PATTERNS[name](things, spawner.nextX, run.rng, run);
    const index = STAGES.indexOf(stage);
    const travel = run.rng.range(1.05, 1.6) - index * 0.08;
    spawner.nextX += span + stage.pace * travel;
  }
}
