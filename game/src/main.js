// Boot: canvas scaling, the frame loop, save persistence, sound wiring.
// All rules live in state.js, all drawing in render.js.

import { VIEW, SAVE_KEY } from './config.js';
import { createGame, emptySave, tick, remaining } from './state.js';
import { render } from './render.js';
import { handleClick, handleKey } from './input.js';
import { stageShot } from './shots.js';
import * as audio from './audio.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.w;
canvas.height = VIEW.h;

const params = new URLSearchParams(location.search);
const seed = params.get('seed') || 'wake-the-reef';

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return { ...emptySave(), ...JSON.parse(raw) };
  } catch { /* private mode: play unsaved */ }
  return emptySave();
}
function storeSave() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(game.save)); } catch { /* unsaved is fine */ }
}

const game = createGame(seed, loadSave());
const view = { time: 0, mouse: null, showHelp: false, reticleVisible: false, frozen: false };

const shot = params.get('shot');
if (shot) stageShot(game, view, shot);

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.w, window.innerHeight / VIEW.h);
  canvas.style.width = `${Math.floor(VIEW.w * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.h * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * VIEW.w / rect.width,
    y: (event.clientY - rect.top) * VIEW.h / rect.height,
  };
}

function react(result) {
  if (result === 'found') {
    audio.soundFound(game.streak);
    status.textContent = `Difference found. ${remaining(game)} left, ${game.woken.size} creatures awake.`;
    if (game.screen === 'won') { audio.soundWin(); storeSave(); }
  } else if (result === 'wrong') {
    audio.soundWrong();
    status.textContent = 'Not a difference. Five seconds lost.';
    if (game.screen === 'lost') audio.soundLose();
  } else if (result === 'hint') {
    audio.soundHint();
  } else if (result === 'start' || result === 'ui') {
    audio.soundClick();
  } else if (result === 'mute') {
    audio.setMuted(game.muted);
  }
}

canvas.addEventListener('pointermove', (event) => { view.mouse = canvasPoint(event); });
canvas.addEventListener('pointerdown', (event) => {
  canvas.focus();
  const p = canvasPoint(event);
  view.mouse = p;
  react(handleClick(game, view, p.x, p.y));
});
canvas.addEventListener('keydown', (event) => {
  if ([' ', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) event.preventDefault();
  if (event.key.toLowerCase() === 'l' || event.key === 'Shift') game.lens = true;
  react(handleKey(game, view, event.key));
});
canvas.addEventListener('keyup', (event) => {
  if (event.key.toLowerCase() === 'l' || event.key === 'Shift') game.lens = false;
});
canvas.focus();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!view.frozen) {
    view.time += dt;
    const wasHunting = game.screen === 'hunt';
    tick(game, dt);
    if (wasHunting && game.screen === 'lost') { audio.soundLose(); storeSave(); }
  }
  render(ctx, game, view);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for the play-test harness: the live game object, nothing else.
window.__reef = { game, view };
