// Screenshot staging: ?shot=start|play|kitchen|caught|escaped puts the
// game in a photogenic state so a headless browser can capture a real
// render of the game's own code with no interaction. The game itself is
// unchanged — these are just starting positions, scores and a few placed
// obstacles; the simulation keeps running from there, so each capture is
// a live frame of play, not a still.

import { CONFIG, OBSTACLES } from './config.js';
import { SCREENS, startRun } from './game.js';
import { resetWorld } from './world.js';
import { farmerCatch } from './farmer.js';

export const SHOTS = {
  start: { screen: SCREENS.TITLE },
  play: { screen: SCREENS.PLAYING },
  kitchen: { screen: SCREENS.PLAYING },
  caught: { screen: SCREENS.CAUGHT },
  escaped: { screen: SCREENS.ESCAPED },
};

export function parseShotParams(search) {
  const params = new URLSearchParams(search || '');
  return { shot: params.get('shot') || '', seed: Number(params.get('seed') || '1') };
}

function placeObstacle(world, kind, x) {
  const shape = OBSTACLES[kind];
  world.obstacles.push({
    kind,
    x,
    y: CONFIG.groundY - shape.height,
    width: shape.width,
    height: shape.height,
    hit: false,
  });
}

function placeCornRow(world, x, y, count, golden) {
  for (let i = 0; i < count; i += 1) {
    world.corn.push({ x: x + i * 42, y, golden: !!golden, taken: false });
  }
}

// Apply a shot preset to a fresh game. Returns true when a preset applied.
export function applyShot(game, name, seed) {
  const preset = SHOTS[name];
  if (!preset) return false;

  if (name === 'start') {
    game.screen = SCREENS.TITLE;
    game.best = 1250;
    return true;
  }

  startRun(game);
  // Deterministic spawns from here on: the same seed, the same farmyard.
  resetWorld(game.world, seed || 1);
  game.world.spawnTimer = 1.4;

  if (name === 'play') {
    // Mid-run in the farmyard: the turkey mid-jump over a fence, corn
    // arcing ahead, a haystack to hide in, the farmer on its heels.
    game.world.scrollX = 320 * CONFIG.pixelsPerMetre;
    game.world.distance = 320;
    game.bonusScore = 65;
    game.score = 385;
    game.farmer.gap = 190;
    game.turkey.y = CONFIG.groundY - 62 - 110;
    game.turkey.vy = 0;
    game.turkey.onGround = false;
    placeObstacle(game.world, 'fence', 880);
    placeObstacle(game.world, 'haybale', 1120);
    placeCornRow(game.world, 820, CONFIG.groundY - 170, 4, false);
    placeCornRow(game.world, 1000, CONFIG.groundY - 34, 3, false);
    game.world.haystacks.push({ x: 1180, used: false });
    game.world.knives.push({ x: 700, y: -80, state: 'warn', timer: CONFIG.knifeWarnTime });
  } else if (name === 'kitchen') {
    // Deep in the kitchen stage: an oven ahead, a knife dropping, two
    // lives left, the farmer close — the run at its hardest.
    game.world.scrollX = 1700 * CONFIG.pixelsPerMetre;
    game.world.distance = 1700;
    game.world.stageIndex = 2;
    game.bonusScore = 420;
    game.score = 2120;
    game.lives = 2;
    game.farmer.gap = 110;
    game.turkey.y = CONFIG.groundY - 62 - 90;
    game.turkey.vy = 0;
    game.turkey.onGround = false;
    placeObstacle(game.world, 'oven', 1020);
    placeObstacle(game.world, 'crate', 1240);
    placeCornRow(game.world, 900, CONFIG.groundY - 170, 3, false);
    placeCornRow(game.world, 760, CONFIG.groundY - 34, 2, true);
    game.world.knives.push({ x: 640, y: -40, state: 'fall', timer: 0 });
  } else if (name === 'caught') {
    // The end of a run: no lives left, the farmer has the bird.
    game.world.scrollX = 640 * CONFIG.pixelsPerMetre;
    game.world.distance = 640;
    game.bonusScore = 340;
    game.score = 980;
    game.best = 1250;
    game.lives = 0;
    game.farmer.gap = 25;
    game.turkey.stumbleTimer = 0.6;
    game.caughtReason = 'the farmer caught up';
    farmerCatch(game.farmer);
    game.screen = SCREENS.CAUGHT;
    return true;
  } else if (name === 'escaped') {
    // The run is won: the woods, two lives to spare, a big score.
    game.world.scrollX = CONFIG.escapeDistance * CONFIG.pixelsPerMetre;
    game.world.distance = CONFIG.escapeDistance;
    game.world.stageIndex = 2;
    game.bonusScore = 700;
    game.score = 3100;
    game.best = 3100;
    game.lives = 2;
    game.farmer.gap = 240;
    game.screen = SCREENS.ESCAPED;
    return true;
  }

  game.screen = SCREENS.PLAYING;
  return true;
}
