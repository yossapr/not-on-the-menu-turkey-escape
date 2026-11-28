// Keyboard and mouse. Keys are read as named actions (jump, slide, dash, hide, left, right...),
// held or freshly pressed this frame; the mouse gives its position in view pixels and clicks, which
// the menus use for their buttons and the run uses as a jump.
import { VIEW } from './config.js';

const BINDINGS = {
  jump: ['Space', 'ArrowUp', 'KeyW'],
  slide: ['ArrowDown', 'KeyS'],
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  dash: ['ShiftLeft', 'ShiftRight'],
  hide: ['KeyE'],
  confirm: ['Enter', 'NumpadEnter'],
  restart: ['KeyR'],
  pause: ['Escape', 'KeyP'],
  mute: ['KeyM'],
  help: ['KeyH'],
  mode: ['Tab', 'KeyN'],
};

const GAME_KEYS = new Set(Object.values(BINDINGS).flat());

export function createInput(canvas) {
  const down = new Set();
  const pressed = new Set();
  const mouse = { x: -1, y: -1, clicked: false, down: false, moved: false };
  const listeners = [];

  const toView = (event) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * VIEW.width;
    mouse.y = ((event.clientY - rect.top) / rect.height) * VIEW.height;
  };

  window.addEventListener('keydown', (event) => {
    if (GAME_KEYS.has(event.code)) event.preventDefault();
    if (!event.repeat) pressed.add(event.code);
    down.add(event.code);
    listeners.forEach((fn) => fn());
  });
  window.addEventListener('keyup', (event) => down.delete(event.code));
  window.addEventListener('blur', () => down.clear());
  canvas.addEventListener('mousemove', (event) => {
    toView(event);
    mouse.moved = true;
  });
  canvas.addEventListener('mousedown', (event) => {
    toView(event);
    if (event.button === 0) {
      mouse.clicked = true;
      mouse.down = true;
    }
    listeners.forEach((fn) => fn());
  });
  window.addEventListener('mouseup', () => {
    mouse.down = false;
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    mouse,
    held: (action) => BINDINGS[action].some((code) => down.has(code)),
    hit: (action) => BINDINGS[action].some((code) => pressed.has(code)),
    anyKey: () => pressed.size > 0,
    onFirstGesture: (fn) => listeners.push(fn),
    /** Call once a frame after the game has read this frame's presses. */
    endFrame: () => {
      pressed.clear();
      mouse.clicked = false;
    },
  };
}
