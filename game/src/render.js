// Draws a run's scene in order: the backdrop for where the camera is, the course behind the
// runners, the farmer and the turkey, the things in front of them, then particles and floating
// words, all shaken by the effects' screen shake.
import { GROUND_Y, TURKEY } from './config.js';
import { drawBackdrop } from './draw/sceneryArt.js';
import { drawThing } from './draw/propsArt.js';
import { drawFarmer } from './draw/farmerArt.js';
import { drawTurkey } from './draw/turkeyArt.js';
import { drawParticles, drawWords } from './particles.js';
import { turkeyPose } from './turkey.js';

const FRONT = new Set(['knife', 'falling_knife', 'corn', 'pie', 'feather', 'hide_hay', 'hide_table', 'laundry', 'beam']);

export function drawRunScene(ctx, run, t) {
  const fx = run.fx;
  ctx.save();
  if (fx.shake > 0) ctx.translate((Math.sin(t * 97) * fx.shake) | 0, (Math.cos(t * 83) * fx.shake) | 0);
  const cam = run.cameraX;
  drawBackdrop(ctx, cam, t);
  for (const thing of run.things) if (!FRONT.has(thing.kind)) drawThing(ctx, thing, cam, t, run);

  const farmer = run.farmer;
  const fxs = farmer.x - cam;
  if (fxs > -200 && fxs < 1500) {
    const bubble = farmer.bubbleTime > 0 ? farmer.bubble : '';
    drawFarmer(ctx, fxs, GROUND_Y, farmer.state, farmer.anim, { bubble, holding: run.over === 'caught' });
  }

  const turkey = run.turkey;
  const pose = turkeyPose(turkey);
  if (!(run.over === 'caught' && run.endTimer > 0.15) && pose !== 'hidden') {
    const blink = turkey.invuln > 0 && Math.floor(t * 16) % 2 === 0;
    const escaped = run.over === 'escaped';
    drawTurkey(ctx, turkey.x - cam, turkey.y, escaped ? 'run' : pose, turkey.anim, {
      alpha: blink ? 0.45 : 1,
      scale: TURKEY.drawScale,
      groundY: GROUND_Y,
      mood: escaped ? 'happy' : undefined,
    });
  }

  for (const thing of run.things) if (FRONT.has(thing.kind)) drawThing(ctx, thing, cam, t, run);
  drawParticles(ctx, fx, cam);
  drawWords(ctx, fx, cam);
  ctx.restore();
}
