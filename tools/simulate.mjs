// Play-tests the game's rules without a browser: a simple bot plays many seeded runs through
// game/src/world.js and reports how far it gets, how runs end and what hurt it, so tuning changes
// can be checked in seconds. Usage: node tools/simulate.mjs [runs] [skill 0..1]
import { createRun, metres, stepRun } from '../game/src/world.js';
import { GROUND_Y, KNIFE, STEP, PX_PER_M } from '../game/src/config.js';
import { hitboxes, KINDS } from '../game/src/hazards.js';
import { farmerGap } from '../game/src/farmer.js';

const runs = Number(process.argv[2] ?? 200);
const skill = Number(process.argv[3] ?? 0.8);

function botControls(run, rng) {
  const t = run.turkey;
  const c = { left: false, right: false, rightPressed: false, jump: false, jumpHeld: false, slide: false, slideHeld: false, dash: false, hide: false };
  const lookAhead = t.speed * 0.2;
  const gap = farmerGap(run);
  for (const thing of run.things) {
    const effect = KINDS[thing.kind].effect;
    if (effect !== 'trip' && effect !== 'hurt') continue;
    for (const box of hitboxes(thing)) {
      const ahead = box.x - (t.x + 35);
      if (thing.kind === 'knife') {
        const behind = t.x - (box.x + box.w);
        const closing = thing.vx - t.speed;
        if (behind > 0 && behind / closing < 0.28) {
          if (thing.lane === 'low') c.jump = t.onGround;
          else c.slide = c.slideHeld = true;
        }
        continue;
      }
      const low = box.y + box.h < GROUND_Y - 50;
      if (low && ahead < lookAhead * 1.5 && ahead > -box.w) c.slide = c.slideHeld = true;
      if (ahead < 0 || ahead > lookAhead) continue;
      if (low) continue;
      else if (t.onGround) c.jump = true;
      else if (box.h > 100 && t.vy > -100) c.jump = true;
    }
  }
  // Ovens: jump early enough, flap over a blast.
  if (run.farmer.state === 'windup' && run.farmer.timer > 0.36 && t.onGround) c.jump = true;
  if (!t.onGround && t.vy > 0 && t.y < GROUND_Y - 40) c.jumpHeld = true;
  c.jumpHeld = c.jumpHeld || c.jump;
  if (gap < 9 && t.stamina > 25) c.right = true;
  if (gap < 5 && t.stamina > 40) c.dash = true;
  if (rng() > skill) {
    c.jump = false;
    c.slide = false;
  }
  return c;
}

let seedRng = 12345;
const rng = () => {
  seedRng = (seedRng * 1103515245 + 12345) & 0x7fffffff;
  return seedRng / 0x7fffffff;
};

const results = [];
for (let i = 0; i < runs; i += 1) {
  const run = createRun(1000 + i);
  const causes = {};
  let steps = 0;
  while (!run.over && steps < 120 * 600) {
    const controls = botControls(run, rng);
    const events = stepRun(run, controls, STEP);
    for (const e of events) if (['hurt', 'stumble', 'grabbed'].includes(e.type)) causes[e.type + ':' + e.kind] = (causes[e.type + ':' + e.kind] ?? 0) + 1;
    steps += 1;
  }
  results.push({ over: run.over, m: Math.floor(metres(run)), t: steps * STEP, score: run.score, causes, stage: run.stageIndex });
}
const escaped = results.filter((r) => r.over === 'escaped');
const byStage = [0, 0, 0, 0];
results.filter((r) => r.over !== 'escaped').forEach((r) => (byStage[r.stage] += 1));
const avg = (list, key) => (list.reduce((s, r) => s + r[key], 0) / Math.max(1, list.length)).toFixed(0);
console.log(`runs ${runs} skill ${skill}: escaped ${escaped.length}, caught by stage ${byStage.join('/')}, timeouts ${results.filter((r) => !r.over).length}`);
console.log(`avg metres ${avg(results, 'm')}, avg seconds ${avg(results, 't')}, avg score ${avg(results, 'score')}, escape time ${avg(escaped, 't')}s`);
const total = {};
results.forEach((r) => Object.entries(r.causes).forEach(([k, v]) => (total[k] = (total[k] ?? 0) + v)));
console.log('events per run', Object.fromEntries(Object.entries(total).map(([k, v]) => [k, (v / runs).toFixed(2)])));
