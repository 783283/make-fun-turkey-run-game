// Gobble's Great Escape: the world that scrolls past the turkey —
// obstacles, corn, falling carving knives and haystacks to hide in, the
// three stages from farmyard to kitchen, and every collision. The world
// reports what happened as events; game.js owns score, lives and screens.

import { CONFIG, STAGES, OBSTACLES } from './config.js';
import { createRng } from './rng.js';
import { turkeyBox, turkeyHide, turkeyIsVulnerable } from './turkey.js';
import { farmerSearch } from './farmer.js';

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(seed) {
  const world = {
    rng: createRng(seed || 1),
    scrollX: 0,
    distance: 0,
    speed: CONFIG.baseSpeed,
    stageIndex: 0,
    spawnTimer: 0.9,
    lastObstacleX: 0,
    obstacles: [], // {kind, x, y, width, height, hit}
    knives: [], // {x, y, state: 'warn'|'fall'|'stuck', timer}
    corn: [], // {x, y, golden, taken}
    haystacks: [], // {x, used}
    time: 0,
  };
  return world;
}

export function resetWorld(world, seed) {
  const fresh = createWorld(seed);
  Object.assign(world, fresh);
}

export function stageFor(distance) {
  let index = 0;
  for (let i = 0; i < STAGES.length; i += 1) {
    if (distance >= STAGES[i].start) index = i;
  }
  return index;
}

function currentSpeed(world, input, turkey) {
  let speed = CONFIG.baseSpeed + world.stageIndex * CONFIG.speedPerStage + world.distance * 0.02;
  if (speed > CONFIG.maxSpeed) speed = CONFIG.maxSpeed;
  if (input.keys.has('sprint')) speed *= 1.25;
  if (input.keys.has('slow')) speed *= 0.55;
  if (turkey.stumbleTimer > 0) speed *= 0.5;
  if (turkey.hidden) speed *= 0.35; // the turkey waits, crouched in the hay
  return speed;
}

function spawnPattern(world, ctx) {
  const rng = world.rng;
  const stage = STAGES[world.stageIndex];
  const spawnX = 1280 + rng.range(40, 160);

  // A haystack to hide in, farmyard and barn only — the kitchen has none.
  if (world.stageIndex < 2 && rng.chance(0.16)) {
    world.haystacks.push({ x: spawnX, used: false });
    return;
  }

  // A carving knife drops from above: a warning flash, then it falls.
  if (rng.chance(stage.knifeChance)) {
    world.knives.push({
      x: spawnX + rng.range(0, 120),
      y: -80,
      state: 'warn',
      timer: CONFIG.knifeWarnTime,
    });
  }

  const kind = rng.pick(stage.obstacles);
  const shape = OBSTACLES[kind];
  world.obstacles.push({
    kind,
    x: spawnX,
    y: CONFIG.groundY - shape.height,
    width: shape.width,
    height: shape.height,
    hit: false,
  });
  world.lastObstacleX = spawnX;

  // Corn: a row on the ground, an arc over the obstacle, or a high line.
  const roll = rng.next();
  if (roll < 0.4) {
    for (let i = 0; i < 4; i += 1) {
      world.corn.push({ x: spawnX + 140 + i * 42, y: CONFIG.groundY - 34, golden: false, taken: false });
    }
  } else if (roll < 0.75) {
    for (let i = 0; i < 5; i += 1) {
      const t = i / 4;
      world.corn.push({
        x: spawnX - 30 + i * 44,
        y: CONFIG.groundY - 40 - Math.sin(t * Math.PI) * 130,
        golden: false,
        taken: false,
      });
    }
  } else if (rng.chance(0.25)) {
    world.corn.push({ x: spawnX + 60, y: CONFIG.groundY - 200, golden: true, taken: false });
  }
}

function updateKnives(world, dt) {
  for (const knife of world.knives) {
    if (knife.state === 'warn') {
      knife.timer -= dt;
      if (knife.timer <= 0) knife.state = 'fall';
    } else if (knife.state === 'fall') {
      knife.y += CONFIG.knifeFallSpeed * dt;
      if (knife.y >= CONFIG.groundY - 64) {
        knife.y = CONFIG.groundY - 64;
        knife.state = 'stuck';
        knife.timer = CONFIG.knifeStickTime;
      }
    } else {
      knife.timer -= dt;
    }
  }
  world.knives = world.knives.filter((k) => !(k.state === 'stuck' && k.timer <= 0) && k.x > -120);
}

function checkCollisions(world, ctx) {
  const { turkey, farmer } = ctx;
  const box = turkeyBox(turkey);
  const vulnerable = turkeyIsVulnerable(turkey);

  for (const ob of world.obstacles) {
    if (!ob.hit && vulnerable && overlaps(box, ob)) {
      ob.hit = true;
      ctx.events.push({ type: 'hit', what: ob.kind });
    }
  }
  for (const knife of world.knives) {
    if (knife.state !== 'warn' && vulnerable && overlaps(box, { x: knife.x, y: knife.y, width: 26, height: 64 })) {
      knife.state = 'stuck';
      knife.timer = 0.4;
      ctx.events.push({ type: 'hit', what: 'knife' });
    }
  }
  for (const c of world.corn) {
    if (!c.taken && overlaps(box, { x: c.x - 14, y: c.y - 14, width: 28, height: 28 })) {
      c.taken = true;
      ctx.events.push({ type: 'corn', golden: c.golden });
    }
  }
  for (const hay of world.haystacks) {
    if (!hay.used && turkey.sliding && turkey.onGround) {
      const hayBox = { x: hay.x, y: CONFIG.groundY - 84, width: 96, height: 84 };
      if (overlaps(box, hayBox) && turkeyHide(turkey)) {
        hay.used = true;
        farmerSearch(farmer, CONFIG.hideTime);
        ctx.events.push({ type: 'hide' });
      }
    }
  }
}

// Advance the world one step. ctx carries the turkey, the farmer, the
// input and an events array the caller drains. Returns nothing; game.js
// reads the events and owns score, lives and the end of the run.
export function updateWorld(world, ctx, dt) {
  world.time += dt;
  const { turkey, input } = ctx;

  world.speed = currentSpeed(world, input, turkey);
  world.scrollX += world.speed * dt;
  world.distance = world.scrollX / CONFIG.pixelsPerMetre;

  // Crossing into a new stage: a bonus, a chime, and harder spawns.
  const stageIndex = stageFor(world.distance);
  if (stageIndex !== world.stageIndex) {
    world.stageIndex = stageIndex;
    ctx.events.push({ type: 'stage', index: stageIndex });
  }

  // Reaching the woods: the run is won.
  if (world.distance >= CONFIG.escapeDistance) {
    ctx.events.push({ type: 'escape' });
    return;
  }

  const move = world.speed * dt;
  for (const list of [world.obstacles, world.knives, world.corn, world.haystacks]) {
    for (const item of list) item.x -= move;
  }
  world.obstacles = world.obstacles.filter((o) => o.x > -220);
  world.corn = world.corn.filter((c) => !c.taken && c.x > -120);
  world.haystacks = world.haystacks.filter((h) => h.x > -220);

  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0) {
    spawnPattern(world, ctx);
    const interval = Math.max(
      CONFIG.spawnIntervalMin,
      CONFIG.spawnIntervalStart - world.stageIndex * 0.16 - world.distance * 0.00008,
    );
    world.spawnTimer = interval * world.rng.range(0.85, 1.25);
  }

  updateKnives(world, dt);
  checkCollisions(world, ctx);
}

// Deterministic scenery: a hash of the segment index decides whether a
// tree, a fence post, a barn or a pumpkin sits there, so the background
// is stable as the world scrolls and needs no stored list.
export function sceneryAt(segment) {
  let h = (segment * 2654435761) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0x5bd1e995) >>> 0;
  h ^= h >>> 15;
  const r = h / 4294967296;
  if (r < 0.3) return { kind: 'tree', variant: h % 3 };
  if (r < 0.5) return { kind: 'fence' };
  if (r < 0.62) return { kind: 'pumpkin' };
  if (r < 0.7) return { kind: 'barn' };
  return { kind: 'none' };
}
