// Gobble's Great Escape: the farmer. He runs behind the turkey the whole
// way, and the gap between them is the run's real health bar. He chases
// when the turkey stumbles, he searches — confused, hat in hand — when
// the turkey hides in a haystack, and he grabs the turkey when the gap
// closes. He never teleports: his gap only moves by the rules in game.js.

import { CONFIG } from './config.js';

export const FARMER_CHASING = 'chasing';
export const FARMER_SEARCHING = 'searching';
export const FARMER_CAUGHT = 'caught';

export function createFarmer() {
  return {
    gap: CONFIG.farmerGapStart,
    state: FARMER_CHASING,
    searchTimer: 0,
    runPhase: 0,
    shoutTimer: 0, // counts down to his next "COME BACK HERE!"
  };
}

// Screen x of the farmer, from the gap behind the turkey.
export function farmerX(farmer, turkeyX) {
  return turkeyX - farmer.gap - 70;
}

export function updateFarmer(farmer, dt, running) {
  farmer.runPhase += dt * (farmer.state === FARMER_CHASING ? 12 : 3);
  if (farmer.shoutTimer > 0) farmer.shoutTimer -= dt;
  if (farmer.state === FARMER_SEARCHING) {
    farmer.searchTimer -= dt;
    if (farmer.searchTimer <= 0) farmer.state = FARMER_CHASING;
  }
}

// The farmer loses the turkey's trail: he stops, looks around, and the
// gap opens back up while he scratches his head.
export function farmerSearch(farmer, seconds) {
  farmer.state = FARMER_SEARCHING;
  farmer.searchTimer = seconds;
}

// The farmer has the turkey. He stops running and raises both arms.
export function farmerCatch(farmer) {
  farmer.state = FARMER_CAUGHT;
}
