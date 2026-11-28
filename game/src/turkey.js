// The player: a turkey called Tom Gobbleson running for his life. Running speed (sprint, brake,
// dash), the jump and the mid-air flap, the slide, hiding in cover, stamina, and the stumble and
// hurt states the course and the farmer put him in.
import { GROUND_Y, TURKEY } from './config.js';

export function createTurkey() {
  return {
    x: 0,
    y: GROUND_Y,
    vy: 0,
    onGround: true,
    coyote: 0,
    jumpBuffer: 0,
    flapUsed: false,
    slideTimer: 0,
    dashTimer: 0,
    stumbleTimer: 0,
    invuln: 0,
    stamina: TURKEY.staminaMax,
    lives: TURKEY.startLives,
    hidden: false,
    hideTime: 0,
    hideSpot: null,
    nearHide: null,
    speed: 0,
    speedFactor: 1,
    pieTimer: 0,
    inMud: false,
    height: TURKEY.height,
    anim: 0,
    flapAnim: 0,
    hurtFlash: 0,
  };
}

/** The turkey's body as a rectangle in world pixels (narrower than the art, so near misses are fair). */
export function turkeyBox(turkey) {
  const w = TURKEY.width;
  return { x: turkey.x - w / 2, y: turkey.y - turkey.height, w, h: turkey.height };
}

export function startHiding(turkey, spot) {
  turkey.hidden = true;
  turkey.hideTime = 0;
  turkey.hideSpot = spot;
  turkey.x = spot.x + spot.w / 2;
  turkey.slideTimer = 0;
  turkey.dashTimer = 0;
}

export function stopHiding(turkey) {
  turkey.hidden = false;
  turkey.hideSpot = null;
}

/** One step of the turkey's own movement; returns the sound and effect events it caused. */
export function updateTurkey(turkey, controls, pace, dt, events) {
  turkey.anim += dt;
  turkey.invuln = Math.max(0, turkey.invuln - dt);
  turkey.hurtFlash = Math.max(0, turkey.hurtFlash - dt);
  turkey.pieTimer = Math.max(0, turkey.pieTimer - dt);
  turkey.flapAnim = Math.max(0, turkey.flapAnim - dt);

  if (turkey.hidden) {
    turkey.hideTime += dt;
    turkey.speed = 0;
    turkey.stamina = Math.min(TURKEY.staminaMax, turkey.stamina + TURKEY.staminaRegen * 1.6 * dt);
    return;
  }

  // Speed: cruise at the stage's pace, sprint on right (costs stamina), brake on left, dash on shift.
  let factor = 1;
  const sprinting = controls.right && turkey.stamina > 0;
  if (sprinting) {
    factor += TURKEY.sprintBoost;
    turkey.stamina = Math.max(0, turkey.stamina - TURKEY.sprintDrain * dt);
  } else if (turkey.dashTimer <= 0) {
    turkey.stamina = Math.min(TURKEY.staminaMax, turkey.stamina + TURKEY.staminaRegen * dt);
  }
  if (controls.left) factor -= TURKEY.brakeFactor;
  if (controls.dash && turkey.dashTimer <= 0 && turkey.stamina >= TURKEY.dashCost) {
    turkey.dashTimer = TURKEY.dashTime;
    turkey.stamina -= TURKEY.dashCost;
    events.push({ type: 'dash' });
  }
  if (turkey.dashTimer > 0) {
    turkey.dashTimer -= dt;
    factor += TURKEY.dashBoost;
  }
  if (turkey.pieTimer > 0) factor += 0.3;
  if (turkey.stumbleTimer > 0) {
    turkey.stumbleTimer -= dt;
    factor *= TURKEY.stumbleSpeed;
  }
  if (turkey.inMud && turkey.onGround) factor *= 0.6;
  turkey.speedFactor += (factor - turkey.speedFactor) * Math.min(1, dt * 10);
  turkey.speed = pace * turkey.speedFactor;
  turkey.x += turkey.speed * dt;

  // Jumping: a buffered press and a little coyote time, then one flap in the air.
  turkey.jumpBuffer = controls.jump ? TURKEY.jumpBuffer : Math.max(0, turkey.jumpBuffer - dt);
  turkey.coyote = turkey.onGround ? TURKEY.coyoteTime : Math.max(0, turkey.coyote - dt);
  if (turkey.jumpBuffer > 0 && turkey.coyote > 0) {
    turkey.vy = -TURKEY.jumpSpeed;
    turkey.onGround = false;
    turkey.coyote = 0;
    turkey.jumpBuffer = 0;
    turkey.slideTimer = 0;
    events.push({ type: 'jump' });
  } else if (controls.jump && !turkey.onGround && !turkey.flapUsed) {
    turkey.vy = -TURKEY.flapSpeed;
    turkey.flapUsed = true;
    turkey.flapAnim = 0.35;
    turkey.jumpBuffer = 0;
    events.push({ type: 'flap', x: turkey.x, y: turkey.y - 50 });
  }

  // Sliding: hold down on the ground; down in the air dives back to the ground.
  if (controls.slide && turkey.onGround && turkey.slideTimer <= 0) {
    turkey.slideTimer = TURKEY.slideTime;
    events.push({ type: 'slide' });
  } else if (controls.slideHeld && !turkey.onGround) {
    turkey.vy = Math.max(turkey.vy, 900);
  }
  if (turkey.slideTimer > 0) {
    turkey.slideTimer -= dt;
    if (controls.slideHeld && turkey.slideTimer < 0.08) turkey.slideTimer = 0.08;
  }

  turkey.vy += TURKEY.gravity * dt * (controls.jumpHeld && turkey.vy < 0 ? 0.8 : 1);
  turkey.y += turkey.vy * dt;
  if (turkey.y >= GROUND_Y) {
    if (!turkey.onGround && turkey.vy > 500) events.push({ type: 'land', x: turkey.x });
    turkey.y = GROUND_Y;
    turkey.vy = 0;
    turkey.onGround = true;
    turkey.flapUsed = false;
  }
  const sliding = turkey.slideTimer > 0 && turkey.onGround;
  turkey.height += ((sliding ? TURKEY.slideHeight : TURKEY.height) - turkey.height) * Math.min(1, dt * 30);
}

/** The run's way of hurting the turkey; returns true when that was the last feather. */
export function hurtTurkey(turkey) {
  turkey.lives -= 1;
  turkey.invuln = TURKEY.hurtInvuln;
  turkey.stumbleTimer = TURKEY.stumbleTime;
  turkey.hurtFlash = 0.5;
  return turkey.lives <= 0;
}

export function stumbleTurkey(turkey) {
  turkey.stumbleTimer = TURKEY.stumbleTime;
  turkey.invuln = Math.max(turkey.invuln, 0.5);
}

/** A name for the drawing: which pose the turkey is in. */
export function turkeyPose(turkey) {
  if (turkey.hidden) return 'hidden';
  if (turkey.hurtFlash > 0) return 'hurt';
  if (!turkey.onGround) return turkey.flapAnim > 0 ? 'flap' : 'jump';
  if (turkey.slideTimer > 0) return 'slide';
  if (turkey.stumbleTimer > 0) return 'stumble';
  if (turkey.dashTimer > 0) return 'dash';
  return 'run';
}
