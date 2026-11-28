// Gobble's Great Escape: tuning, palette and stages. One place for every
// number the game balances on, so a playtest can retune without hunting
// through the simulation.

export const CONFIG = {
  canvasWidth: 1280,
  canvasHeight: 720,
  groundY: 600,
  turkeyX: 300,
  pixelsPerMetre: 50,
  escapeDistance: 2400, // metres to the woods: reach it and the turkey lives
  startLives: 3,
  gravity: 2600, // px / s^2
  jumpVelocity: -980, // px / s: clears ~185 px, a fence is 70
  slideTime: 0.55, // seconds a slide lasts
  baseSpeed: 330, // px / s at the farm gate
  maxSpeed: 560,
  speedPerStage: 45,
  invulnerableTime: 1.5, // seconds of mercy after a hit
  hideTime: 1.6, // seconds tucked in a haystack
  farmerGapStart: 240, // px between turkey and farmer at the start
  farmerGapMax: 260,
  farmerGapCaught: 30, // gap at or below this: the farmer grabs the turkey
  farmerGapRegen: 14, // px / s the gap grows while running clean
  farmerGapStumble: 75, // px lost on every hit
  farmerGapCorn: 3, // px gained per corn (a snack buys a little room)
  farmerGapHide: 50, // px gained by hiding in a haystack
  cornScore: 25,
  goldenCornScore: 100,
  stageBonus: 250,
  escapeBonus: 500,
  lifeBonus: 100, // per life left, on escape
  spawnIntervalStart: 1.15, // seconds between obstacle spawns
  spawnIntervalMin: 0.68,
  knifeFallSpeed: 1500,
  knifeWarnTime: 0.55, // seconds of warning before a knife drops
  knifeStickTime: 1.2, // seconds a knife stays in the ground
};

// The run crosses three places on the way to the woods. Each stage has
// its own sky, ground and obstacles, and the farmer gets faster.
export const STAGES = [
  {
    name: 'THE FARMYARD',
    start: 0,
    sky: ['#ffd98a', '#ffb347'],
    ground: '#8a6b3d',
    grass: '#7fae4c',
    obstacles: ['fence', 'haybale', 'barrel'],
    knifeChance: 0.12,
  },
  {
    name: 'THE BARN',
    start: 800,
    sky: ['#c98a5a', '#8a4f2e'],
    ground: '#6b4a2f',
    grass: '#a8873f',
    obstacles: ['haybale', 'barrel', 'fence', 'crate'],
    knifeChance: 0.2,
  },
  {
    name: 'THE KITCHEN',
    start: 1600,
    sky: ['#e8b48a', '#b06a3a'],
    ground: '#9c6b4f',
    grass: '#c98a5a',
    obstacles: ['oven', 'crate', 'barrel', 'fence'],
    knifeChance: 0.3,
  },
];

// Obstacle shapes: width, height, and how high the turkey must jump to
// clear them. The oven is the tallest thing in the game.
export const OBSTACLES = {
  fence: { width: 46, height: 72, clear: 90 },
  haybale: { width: 74, height: 66, clear: 84 },
  barrel: { width: 58, height: 62, clear: 80 },
  crate: { width: 66, height: 66, clear: 84 },
  oven: { width: 128, height: 118, clear: 136 },
};

export const PALETTE = {
  turkeyBody: '#8b5a2b',
  turkeyWing: '#6e451f',
  turkeyHead: '#a06a35',
  turkeyBeak: '#e8a13a',
  turkeyWattle: '#c0392b',
  turkeyFeather: '#5d3a17',
  turkeyLeg: '#e8a13a',
  farmerShirt: '#3a6ea5',
  farmerOveralls: '#2e4a6b',
  farmerHat: '#d9c27a',
  farmerSkin: '#e8b48a',
  corn: '#ffd23e',
  cornHusk: '#7fae4c',
  knifeBlade: '#dfe6ea',
  knifeHandle: '#3a2e22',
  ovenBody: '#4a4a52',
  ovenDoor: '#2e2e34',
  hudPanel: 'rgba(40, 24, 8, 0.72)',
  hudText: '#ffe9b0',
  hudAccent: '#ffd23e',
};
