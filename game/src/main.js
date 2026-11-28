// Boots "Not On The Menu!": sizes the canvas, runs the fixed-step loop, and moves between the
// screens (title, how to play, the run, pause, the end) on keys and mouse clicks. It turns run
// events into sounds and keeps the screen-reader status line. ?shot=<name> shows a screenshot scene.
import { FEATS, MODES, STEP, VIEW } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { loadRecords, saveRun } from './storage.js';
import { createRun, currentStage, metres, stepRun } from './world.js';
import { drawRunScene } from './render.js';
import { drawHud } from './hud.js';
import { createUi, drawEnd, drawHowTo, drawPause, drawTitle } from './screens.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();
const ui = createUi();

const game = {
  screen: 'title',
  run: null,
  records: loadRecords(),
  lastRecord: null,
  seed: (Date.now() % 100000) + 1,
  clock: 0,
  musicStage: -1,
  modeIndex: 1,
};

function fitCanvas() {
  const ratio = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  const cssW = Math.floor(VIEW.width * ratio);
  const cssH = Math.floor(VIEW.height * ratio);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
}

function announce(text) {
  if (status.textContent !== text) status.textContent = text;
}

function startRun() {
  game.seed += 1;
  game.run = createRun(game.seed, MODES[game.modeIndex].id);
  game.screen = 'play';
  game.musicStage = -1;
  audio.play('gobble');
  announce('Run started. Outrun Farmer Bramble to the woods.');
}

function finishRun() {
  const run = game.run;
  const featsNow = FEATS.filter((feat) => feat.test(run, metres(run))).map((feat) => feat.id);
  game.lastRecord = saveRun(run.score, Math.floor(metres(run)), run.over === 'escaped', featsNow);
  game.records = loadRecords();
  game.screen = 'end';
  audio.stopMusic();
  announce(run.over === 'escaped' ? `Escaped! Score ${run.score}.` : `Caught at ${Math.floor(metres(run))} metres. Score ${run.score}.`);
}

const SOUND_FOR = {
  jump: 'jump',
  flap: 'flap',
  slide: 'slide',
  dash: 'dash',
  corn: 'corn',
  pie: 'pie',
  stumble: 'stumble',
  hurt: 'hurt',
  grabbed: 'hurt',
  knife: 'knife',
  clang: 'clang',
  oven: 'oven',
  warn: 'warn',
  throwWarn: 'warn',
  spotted: 'spotted',
  hide: 'hide',
  unhide: 'hide',
  stage: 'stage',
  caught: 'caught',
  escaped: 'escaped',
  closeShave: 'gobble',
};

function playEvents(events) {
  for (const event of events) {
    const name = SOUND_FOR[event.type];
    if (name) audio.play(name);
    if (event.type === 'stage') announce(`Stage ${event.stage + 1}: ${currentStage(game.run).name}`);
    if (event.type === 'spotted') announce('Spotted! The farmer lunges. Jump!');
  }
}

function readControls() {
  const clicked = input.mouse.clicked;
  return {
    left: input.held('left'),
    right: input.held('right'),
    rightPressed: input.hit('right'),
    jump: input.hit('jump') || clicked,
    jumpHeld: input.held('jump') || input.mouse.down,
    slide: input.hit('slide'),
    slideHeld: input.held('slide'),
    dash: input.hit('dash'),
    hide: input.hit('hide'),
  };
}

function act(action) {
  audio.play('click');
  if (action === 'start' || action === 'restart') startRun();
  else if (action === 'help') game.screen = 'help';
  else if (action === 'back' || action === 'menu') {
    game.screen = 'title';
    audio.stopMusic();
  } else if (action === 'mute') audio.toggleMute();
  else if (action === 'mode') game.modeIndex = (game.modeIndex + 1) % MODES.length;
  else if (action === 'resume') game.screen = 'play';
}

function clickedButton() {
  if (!input.mouse.clicked) return null;
  const { x, y } = input.mouse;
  const hit = ui.buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  return hit ? hit.action : null;
}

function handleMenus() {
  const clicked = clickedButton();
  if (input.hit('mute')) audio.toggleMute();
  if (game.screen === 'title') {
    if (clicked) act(clicked);
    else if (input.hit('confirm') || input.hit('jump')) startRun();
    else if (input.hit('help')) game.screen = 'help';
    else if (input.hit('mode')) act('mode');
  } else if (game.screen === 'help') {
    if (clicked) act(clicked);
    else if (input.hit('confirm') || input.hit('jump')) startRun();
    else if (input.hit('pause') || input.hit('help')) game.screen = 'title';
  } else if (game.screen === 'paused') {
    if (clicked) act(clicked);
    else if (input.hit('pause')) game.screen = 'play';
    else if (input.hit('restart')) startRun();
    else if (input.hit('help')) game.screen = 'title';
  } else if (game.screen === 'end' && game.run.endTimer > 0.6) {
    if (clicked) act(clicked);
    else if (input.hit('restart') || input.hit('confirm') || input.hit('jump')) startRun();
    else if (input.hit('pause')) act('menu');
  }
}

function update(dt) {
  game.clock += dt;
  const before = game.screen;
  handleMenus();
  if (game.screen !== before) return;
  if (game.screen === 'play') {
    if (input.hit('pause')) {
      game.screen = 'paused';
      return;
    }
    if (input.hit('restart')) {
      startRun();
      return;
    }
    const controls = readControls();
    let first = true;
    game.accum = (game.accum ?? 0) + dt;
    while (game.accum >= STEP) {
      game.accum -= STEP;
      playEvents(stepRun(game.run, first ? controls : { ...controls, jump: false, slide: false, dash: false, hide: false, rightPressed: false }, STEP));
      first = false;
    }
    const run = game.run;
    if (!run.over && game.musicStage !== run.stageIndex) {
      game.musicStage = run.stageIndex;
      audio.startMusic(currentStage(run).tempo, run.stageIndex >= 2);
      audio.setTempo(currentStage(run).tempo, run.stageIndex >= 2);
    }
    if (run.over && run.endTimer > 1.4) finishRun();
  } else if (game.screen === 'end') {
    stepRun(game.run, {}, dt);
  }
}

function draw() {
  const scale = canvas.width / VIEW.width;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  const t = game.clock;
  const mouse = input.mouse;
  if (game.screen === 'title') drawTitle(ctx, ui, mouse, t, game.records, audio.muted, MODES[game.modeIndex]);
  else if (game.screen === 'help') drawHowTo(ctx, ui, mouse, t);
  else if (game.screen === 'end') drawEnd(ctx, ui, mouse, game.run, metres(game.run), game.lastRecord ?? { best: game.run.score, isBest: false }, t);
  else {
    drawRunScene(ctx, game.run, game.run.time);
    drawHud(ctx, game.run, game.records.best, game.run.time);
    if (game.screen === 'paused') drawPause(ctx, ui, mouse);
  }
  canvas.style.cursor = ui.hover && game.screen !== 'play' ? 'pointer' : 'default';
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  input.endFrame();
  requestAnimationFrame(frame);
}

let stillFrame = false;
fitCanvas();
window.addEventListener('resize', () => {
  fitCanvas();
  if (stillFrame) draw();
});
input.onFirstGesture(() => audio.unlock());

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  const scene = stageShot(shot, Number(params.get('seed') ?? 1));
  game.screen = scene.screen;
  game.run = scene.run;
  game.clock = scene.clock;
  game.lastRecord = scene.record;
  game.records = scene.records;
  if (scene.mouse) Object.assign(input.mouse, scene.mouse);
  stillFrame = true;
  draw();
  document.body.dataset.ready = 'yes';
} else {
  // ?debug=1 lets a test drive frames by hand (update, draw, input) from the console.
  if (params.has('debug')) window.notOnTheMenu = { game, update, draw, input, endFrame: () => input.endFrame() };
  announce('Not On The Menu! Press Enter or click Start Escape.');
  requestAnimationFrame(frame);
}
