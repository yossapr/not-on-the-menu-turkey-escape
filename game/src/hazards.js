// What every thing on the course is and does: its size, its hitbox, what touching it means (trip,
// hurt, slow, hide or pick up), and the moving parts: the oven's warn-blast-rest cycle, the carving
// knives the farmer throws, the knives that drop from the kitchen rack and stick in the floor.
import { GROUND_Y, KNIFE, OVEN } from './config.js';

/** Effects: trip slows the turkey, hurt costs a feather (a life), slow is mud, hide is cover. */
export const KINDS = {
  hay: { effect: 'trip', w: 98, h: 64, inset: 14 },
  fence: { effect: 'trip', w: 34, h: 84, inset: 4 },
  crate: { effect: 'trip', w: 76, h: 72, inset: 10 },
  crates: { effect: 'trip', w: 76, h: 138, inset: 10 },
  laundry: { effect: 'trip', w: 180, h: 0, top: GROUND_Y - 230, bottom: GROUND_Y - 60, inset: 16 },
  beam: { effect: 'trip', w: 150, h: 0, top: GROUND_Y - 400, bottom: GROUND_Y - 60, inset: 6 },
  mud: { effect: 'slow', w: 170, h: 14, inset: 10 },
  pitchfork: { effect: 'hurt', w: 116, h: 26, inset: 16 },
  pan: { effect: 'hurt', w: 96, h: 30, inset: 16 },
  pots: { effect: 'trip', w: 74, h: 86, inset: 10 },
  rolling_pin: { effect: 'trip', w: 86, h: 30, inset: 6 },
  pumpkin: { effect: 'trip', w: 72, h: 58, inset: 12 },
  scarecrow: { effect: 'trip', w: 48, h: 150, inset: 6 },
  wheelbarrow: { effect: 'trip', w: 126, h: 64, inset: 16 },
  oven: { effect: 'hurt', w: OVEN.width, h: 96, inset: 18 },
  knife: { effect: 'hurt', w: 84, h: 16, inset: 4 },
  falling_knife: { effect: 'hurt', w: 18, h: 80, inset: 2 },
  stuck_knife: { effect: 'hurt', w: 22, h: 44, inset: 3 },
  knife_rack: { effect: null, w: 120, h: 0 },
  hide_hay: { effect: 'hide', w: 170, h: 100, inset: 34 },
  hide_table: { effect: 'hide', w: 230, h: 104, inset: 50 },
  corn: { effect: 'pickup', w: 30, h: 40, inset: 0 },
  pie: { effect: 'pickup', w: 46, h: 34, inset: 0 },
  feather: { effect: 'pickup', w: 34, h: 52, inset: 0 },
  gate: { effect: null, w: 160, h: 0 },
  woods: { effect: null, w: 400, h: 0 },
};

export function makeThing(kind, x, extra = {}) {
  const spec = KINDS[kind];
  return { kind, x, y: GROUND_Y - spec.h, w: spec.w, h: spec.h, age: 0, hit: false, done: false, ...extra };
}

/** The rectangles of `thing` that can touch the turkey this frame, in world pixels. */
export function hitboxes(thing) {
  const spec = KINDS[thing.kind];
  const inset = spec.inset ?? 0;
  if (thing.kind === 'oven') {
    const boxes = [{ x: thing.x + inset, y: GROUND_Y - spec.h + 10, w: thing.w - inset * 2, h: spec.h - 10 }];
    if (thing.phase === 'blast') {
      const reach = OVEN.flameLength * Math.min(1, thing.phaseTime / 0.12);
      boxes.push({ x: thing.x - reach + 10, y: GROUND_Y - OVEN.flameHeight, w: reach, h: OVEN.flameHeight, flame: true });
    }
    return boxes;
  }
  if (spec.top !== undefined) return [{ x: thing.x + inset, y: spec.top, w: thing.w - inset * 2, h: spec.bottom - spec.top }];
  if (thing.kind === 'knife') return [{ x: thing.x + inset, y: thing.y - 7, w: thing.w - inset * 2, h: 14 }];
  if (thing.kind === 'falling_knife') return [{ x: thing.x - 8, y: thing.y - 60, w: 16, h: 60 }];
  if (thing.kind === 'stuck_knife') return [{ x: thing.x - 10, y: GROUND_Y - 44, w: 20, h: 44 }];
  if (thing.kind === 'corn' || thing.kind === 'pie' || thing.kind === 'feather') {
    return [{ x: thing.x - thing.w / 2, y: thing.y - thing.h / 2, w: thing.w, h: thing.h }];
  }
  return [{ x: thing.x + inset, y: thing.y + Math.min(inset, 6), w: thing.w - inset * 2, h: thing.h - Math.min(inset, 6) }];
}

/** The oven's cycle: closed, then a glowing warning, then a flame blast out of its door, then rest. */
function updateOven(oven, run, dt) {
  oven.phaseTime += dt;
  const limits = { closed: OVEN.rest, warn: OVEN.warn, blast: OVEN.blast };
  if (oven.phaseTime < limits[oven.phase]) return;
  oven.phaseTime = 0;
  if (oven.phase === 'closed') {
    oven.phase = 'warn';
    if (onScreen(oven, run)) run.events.push({ type: 'warn' });
  } else if (oven.phase === 'warn') {
    oven.phase = 'blast';
    if (onScreen(oven, run)) run.events.push({ type: 'oven', x: oven.x });
  } else {
    oven.phase = 'closed';
  }
}

/** A rack of carving knives on the kitchen wall: it drops one when the turkey comes near. */
function updateRack(rack, run) {
  if (rack.dropped) return;
  const lead = run.turkey.speed * (KNIFE.dropTelegraph + (GROUND_Y - 150) / KNIFE.dropSpeed) * 0.74;
  if (rack.x + rack.w / 2 - run.turkey.x < lead) {
    rack.dropped = true;
    run.things.push(makeThing('falling_knife', rack.x + rack.w / 2, { y: 150, delay: KNIFE.dropTelegraph, landX: rack.x + rack.w / 2 }));
    run.events.push({ type: 'warn' });
  }
}

function updateFallingKnife(knife, run, dt) {
  if (knife.delay > 0) {
    knife.delay -= dt;
    return;
  }
  knife.y += KNIFE.dropSpeed * dt;
  if (knife.y >= GROUND_Y + 8) {
    knife.done = true;
    run.things.push(makeThing('stuck_knife', knife.x, { wobble: 1 }));
    run.events.push({ type: 'clang', x: knife.x });
  }
}

function updateThrownKnife(knife, run, dt) {
  knife.x += knife.vx * dt;
  knife.spin += dt * 4;
  const turkey = run.turkey;
  if (!knife.passed && knife.x > turkey.x + 40) {
    knife.passed = true;
    if (!knife.hit && !turkey.hidden) {
      const top = turkey.y - turkey.height;
      const gap = knife.y < top ? top - knife.y : knife.y > turkey.y ? knife.y - turkey.y : 0;
      if (gap > 0 && gap < 34) run.events.push({ type: 'closeShave', x: turkey.x, y: top - 20 });
    }
  }
  if (knife.x > run.cameraX + 1800) knife.done = true;
}

function onScreen(thing, run) {
  return thing.x + thing.w > run.cameraX - 50 && thing.x < run.cameraX + 1330;
}

export function updateThings(run, dt) {
  for (const thing of run.things) {
    thing.age += dt;
    if (thing.kind === 'oven') updateOven(thing, run, dt);
    else if (thing.kind === 'knife_rack') updateRack(thing, run);
    else if (thing.kind === 'falling_knife') updateFallingKnife(thing, run, dt);
    else if (thing.kind === 'knife') updateThrownKnife(thing, run, dt);
    else if (thing.kind === 'rolling_pin') {
      thing.x -= 110 * dt;
      thing.roll = (thing.roll ?? 0) + dt * 4;
    } else if (thing.kind === 'stuck_knife') thing.wobble = Math.max(0, thing.wobble - dt * 1.6);
    if (thing.x + thing.w < run.cameraX - 600 && thing.kind !== 'woods') thing.done = true;
  }
  run.things = run.things.filter((thing) => !thing.done);
}
