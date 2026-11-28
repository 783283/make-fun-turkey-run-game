// Gobble's Great Escape: boot and the main loop. Fixed-step-feeling
// simulation with a clamped frame delta, render every animation frame,
// and a small test hook (window.__turkey) so a headless browser can read
// the HUD and drive the controls without a human at the keyboard.

import { CONFIG } from './config.js';
import { createInput } from './input.js';
import { createGame, updateGame, hudState, SCREENS } from './game.js';
import { renderGame as drawGame } from './render.js';
import { parseShotParams, applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / CONFIG.canvasWidth, window.innerHeight / CONFIG.canvasHeight);
  canvas.style.width = `${Math.floor(CONFIG.canvasWidth * scale)}px`;
  canvas.style.height = `${Math.floor(CONFIG.canvasHeight * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const input = createInput(canvas);
const { shot, seed } = parseShotParams(window.location.search);
const game = createGame(seed);
if (shot) applyShot(game, shot, seed);

let last = performance.now();
let shotReadyFrames = 0;

function frame(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
  last = now;
  updateGame(game, input, dt);
  input.endFrame();
  drawGame(ctx, game, game.time);

  // After a few settled frames the staged scene is ready to capture.
  shotReadyFrames += 1;
  if (shot && shotReadyFrames > 40) {
    game.shotReady = true;
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

// Test hook for headless playtests: the live HUD numbers, the screen,
// and a way to press a control from an automation script.
window.__turkey = {
  game,
  state() {
    return {
      screen: game.screen,
      ...hudState(game),
      turkeyX: Math.round(game.turkey.x),
      onGround: game.turkey.onGround,
      sliding: game.turkey.sliding,
      obstacles: game.world.obstacles.length,
      corn: game.world.corn.length,
      knives: game.world.knives.length,
      haystacks: game.world.haystacks.length,
    };
  },
  press(action) {
    input.pressed.add(action);
    input.keys.add(action);
    setTimeout(() => input.keys.delete(action), 120);
  },
  hold(action, ms = 500) {
    input.keys.add(action);
    setTimeout(() => input.keys.delete(action), ms);
  },
};

window.addEventListener('error', (e) => {
  const el = document.getElementById('error');
  if (el) {
    el.style.display = 'block';
    el.textContent = `Error: ${e.message}`;
  }
});

requestAnimationFrame(frame);
