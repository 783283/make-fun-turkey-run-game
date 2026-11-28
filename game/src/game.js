// Gobble's Great Escape: the game itself — screens, score, lives, the
// farmer's gap, and the events the world reports. The world moves the
// turkey's feet; this module decides what a run means.

import { CONFIG, STAGES } from './config.js';
import { createTurkey, updateTurkey, turkeyStumble } from './turkey.js';
import { createFarmer, updateFarmer, farmerCatch, FARMER_CHASING } from './farmer.js';
import { createWorld, resetWorld, updateWorld } from './world.js';
import { createAudio } from './audio.js';

export const SCREENS = {
  TITLE: 'title',
  PLAYING: 'playing',
  PAUSED: 'paused',
  CAUGHT: 'caught',
  ESCAPED: 'escaped',
};

export function createGame(seed) {
  return {
    screen: SCREENS.TITLE,
    seed: seed || 1,
    turkey: createTurkey(),
    farmer: createFarmer(),
    world: createWorld(seed || 1),
    audio: createAudio(),
    score: 0,
    bonusScore: 0,
    cornEaten: 0,
    lives: CONFIG.startLives,
    best: 0,
    time: 0,
    banner: null, // {text, sub, timer}
    muted: false,
    shotReady: false,
  };
}

export function startRun(game) {
  resetWorld(game.world, game.seed + Math.floor(Math.random() * 100000));
  game.turkey = createTurkey();
  game.farmer = createFarmer();
  game.score = 0;
  game.bonusScore = 0;
  game.cornEaten = 0;
  game.lives = CONFIG.startLives;
  game.time = 0;
  game.banner = null;
  game.screen = SCREENS.PLAYING;
}

function showBanner(game, text, sub, seconds) {
  game.banner = { text, sub: sub || '', timer: seconds || 1.8 };
}

function endRunCaught(game, reason) {
  game.screen = SCREENS.CAUGHT;
  game.caughtReason = reason;
  farmerCatch(game.farmer);
  game.audio.caught();
  if (game.score > game.best) game.best = game.score;
}

function endRunEscaped(game) {
  game.bonusScore += CONFIG.escapeBonus + game.lives * CONFIG.lifeBonus;
  game.score = Math.floor(game.world.distance) + game.bonusScore;
  game.screen = SCREENS.ESCAPED;
  game.audio.escaped();
  if (game.score > game.best) game.best = game.score;
}

function handleEvents(game, events) {
  for (const event of events) {
    if (event.type === 'corn') {
      const points = event.golden ? CONFIG.goldenCornScore : CONFIG.cornScore;
      game.bonusScore += points;
      game.cornEaten += 1;
      game.farmer.gap = Math.min(CONFIG.farmerGapMax, game.farmer.gap + CONFIG.farmerGapCorn);
      game.audio.corn();
    } else if (event.type === 'hit') {
      game.lives -= 1;
      turkeyStumble(game.turkey);
      game.farmer.gap = Math.max(0, game.farmer.gap - CONFIG.farmerGapStumble);
      game.audio.hit();
      showBanner(game, event.what === 'knife' ? 'OUCH! A KNIFE!' : 'STUMBLE!', 'The farmer gains on you…', 1.2);
      if (game.lives <= 0) {
        endRunCaught(game, 'out of lives');
        return;
      }
    } else if (event.type === 'stage') {
      game.bonusScore += CONFIG.stageBonus;
      game.audio.stage();
      showBanner(game, STAGES[event.index].name, `+${CONFIG.stageBonus} — it gets harder from here`, 2.2);
    } else if (event.type === 'hide') {
      game.bonusScore += 25;
      game.farmer.gap = Math.min(CONFIG.farmerGapMax, game.farmer.gap + CONFIG.farmerGapHide);
      game.audio.hide();
      showBanner(game, 'HIDDEN!', 'The farmer searches the yard…', 1.4);
    } else if (event.type === 'escape') {
      endRunEscaped(game);
      return;
    }
  }
}

// One fixed step of the game. The caller renders every frame.
export function updateGame(game, input, dt) {
  if (input.pressed.has('mute')) {
    game.muted = game.audio.toggleMute();
  }

  if (game.screen === SCREENS.TITLE) {
    game.time += dt;
    game.turkey.runPhase += dt * 2;
    if (input.pressed.has('confirm') || input.mouse.clicked) {
      game.audio.unlock();
      startRun(game);
    }
    return;
  }

  if (game.screen === SCREENS.PAUSED) {
    if (input.pressed.has('pause') || input.pressed.has('confirm')) {
      game.screen = SCREENS.PLAYING;
    } else if (input.pressed.has('restart')) {
      startRun(game);
    } else if (input.pressed.has('title')) {
      game.screen = SCREENS.TITLE;
    }
    return;
  }

  if (game.screen === SCREENS.CAUGHT || game.screen === SCREENS.ESCAPED) {
    if (input.pressed.has('restart') || input.pressed.has('confirm') || input.mouse.clicked) {
      startRun(game);
    } else if (input.pressed.has('title')) {
      game.screen = SCREENS.TITLE;
    }
    return;
  }

  // PLAYING
  if (input.pressed.has('pause')) {
    game.screen = SCREENS.PAUSED;
    return;
  }
  if (input.pressed.has('restart')) {
    startRun(game);
    return;
  }
  if (input.pressed.has('title')) {
    game.screen = SCREENS.TITLE;
    return;
  }

  game.time += dt;
  if (input.pressed.has('jump')) game.audio.unlock();
  if (input.pressed.has('jump') && game.turkey.onGround && !game.turkey.sliding) game.audio.jump();

  const events = [];
  updateTurkey(game.turkey, input, dt, true);
  updateWorld(game.world, { turkey: game.turkey, farmer: game.farmer, input, events }, dt);
  updateFarmer(game.farmer, dt, true);

  // A clean run opens the gap again; a stumble closes it.
  if (game.farmer.state === FARMER_CHASING && game.turkey.stumbleTimer <= 0) {
    game.farmer.gap = Math.min(CONFIG.farmerGapMax, game.farmer.gap + CONFIG.farmerGapRegen * dt);
  }

  // The farmer shouts when he is close enough to smell the stuffing.
  if (game.farmer.gap < 90 && game.farmer.shoutTimer <= 0) {
    game.farmer.shoutTimer = 2.5;
  }

  handleEvents(game, events);
  if (game.screen !== SCREENS.PLAYING) return; // an event ended the run

  // The farmer catches the turkey when the gap closes.
  if (game.farmer.gap <= CONFIG.farmerGapCaught) {
    endRunCaught(game, 'the farmer caught up');
    return;
  }

  game.score = Math.floor(game.world.distance) + game.bonusScore;
  if (game.banner) {
    game.banner.timer -= dt;
    if (game.banner.timer <= 0) game.banner = null;
  }
}

// The live numbers the HUD shows and the headless test hook reads.
export function hudState(game) {
  return {
    score: game.score,
    distance: Math.floor(game.world.distance),
    lives: game.lives,
    stage: STAGES[game.world.stageIndex].name,
    stageIndex: game.world.stageIndex,
    gap: Math.round(game.farmer.gap),
    speed: Math.round(game.world.speed),
    best: game.best,
    time: Math.round(game.time * 10) / 10,
    turkeyY: Math.round(game.turkey.y),
    turkeyHidden: game.turkey.hidden,
    farmerState: game.farmer.state,
  };
}
