// Gobble's Great Escape: the turkey. A side-view runner with gravity —
// jump to clear fences and ovens, slide to duck under the low-hanging
// things and to slip into a haystack. A hit costs a life and a stumble;
// a stumble lets the farmer close in.

import { CONFIG } from './config.js';

export const TURKEY_WIDTH = 56;
export const TURKEY_HEIGHT = 62;
export const TURKEY_SLIDE_HEIGHT = 34;

export function createTurkey() {
  return {
    x: CONFIG.turkeyX,
    y: CONFIG.groundY - TURKEY_HEIGHT, // top edge; feet sit on the ground
    vy: 0,
    onGround: true,
    sliding: false,
    slideTimer: 0,
    hidden: false, // tucked inside a haystack
    hideTimer: 0,
    invulnerableTimer: 0,
    stumbleTimer: 0, // the wobble after a hit
    runPhase: 0, // leg animation
    width: TURKEY_WIDTH,
    height: TURKEY_HEIGHT,
  };
}

// The turkey's collision box: shorter while sliding, nothing while hidden.
export function turkeyBox(turkey) {
  if (turkey.hidden) return { x: -1000, y: -1000, width: 0, height: 0 };
  const height = turkey.sliding ? TURKEY_SLIDE_HEIGHT : TURKEY_HEIGHT;
  return {
    x: turkey.x,
    y: turkey.y + TURKEY_HEIGHT - height,
    width: TURKEY_WIDTH,
    height,
  };
}

export function turkeyFeetY(turkey) {
  return turkey.y + TURKEY_HEIGHT;
}

export function updateTurkey(turkey, input, dt, running) {
  if (turkey.invulnerableTimer > 0) turkey.invulnerableTimer -= dt;
  if (turkey.stumbleTimer > 0) turkey.stumbleTimer -= dt;

  if (turkey.hidden) {
    turkey.hideTimer -= dt;
    if (turkey.hideTimer <= 0) {
      turkey.hidden = false;
      turkey.invulnerableTimer = Math.max(turkey.invulnerableTimer, 0.5);
    }
    return;
  }

  // Jump: only from the ground, and not while sliding.
  if (running && input.pressed.has('jump') && turkey.onGround && !turkey.sliding) {
    turkey.vy = CONFIG.jumpVelocity;
    turkey.onGround = false;
  }

  // Slide: hold Down / S while on the ground.
  if (running && turkey.onGround && input.keys.has('slide')) {
    if (!turkey.sliding) {
      turkey.sliding = true;
      turkey.slideTimer = CONFIG.slideTime;
    }
  }
  if (turkey.sliding) {
    turkey.slideTimer -= dt;
    if (turkey.slideTimer <= 0 || !input.keys.has('slide')) turkey.sliding = false;
  }

  // Gravity and landing.
  if (!turkey.onGround) {
    turkey.vy += CONFIG.gravity * dt;
    turkey.y += turkey.vy * dt;
    const floor = CONFIG.groundY - TURKEY_HEIGHT;
    if (turkey.y >= floor) {
      turkey.y = floor;
      turkey.vy = 0;
      turkey.onGround = true;
    }
  }

  turkey.runPhase += dt * (turkey.onGround ? 14 : 4);
}

// A hit: the turkey stumbles, loses a life, and gets a short mercy window.
export function turkeyStumble(turkey) {
  turkey.stumbleTimer = 0.6;
  turkey.invulnerableTimer = CONFIG.invulnerableTime;
  turkey.sliding = false;
}

// Slip into a haystack: the turkey vanishes inside it while the farmer
// searches the yard. Returns true when the hide starts.
export function turkeyHide(turkey) {
  if (turkey.hidden || !turkey.onGround) return false;
  turkey.hidden = true;
  turkey.hideTimer = CONFIG.hideTime;
  turkey.sliding = false;
  return true;
}

export function turkeyIsVulnerable(turkey) {
  return !turkey.hidden && turkey.invulnerableTimer <= 0;
}
