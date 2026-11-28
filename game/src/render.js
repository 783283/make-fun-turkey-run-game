// Gobble's Great Escape: everything the player sees, drawn on one canvas
// with plain shapes — an autumn farmyard, barn and kitchen, the turkey,
// the farmer, the oven and the knives, the HUD and every screen. No
// images, no fonts from the network, no assets at all.

import { CONFIG, STAGES, OBSTACLES, PALETTE } from './config.js';
import { SCREENS } from './game.js';
import { farmerX, FARMER_SEARCHING, FARMER_CAUGHT } from './farmer.js';
import { sceneryAt } from './world.js';

const W = CONFIG.canvasWidth;
const H = CONFIG.canvasHeight;
const GROUND = CONFIG.groundY;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, str, x, y, size, color, align, font) {
  ctx.fillStyle = color;
  ctx.font = font || `bold ${size}px Verdana, Geneva, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// ---- background -------------------------------------------------------

function drawSky(ctx, game) {
  const stage = STAGES[game.world.stageIndex];
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND);
  grad.addColorStop(0, stage.sky[0]);
  grad.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, GROUND + 4);

  // A low autumn sun.
  ctx.fillStyle = '#fff3c4';
  ellipse(ctx, 1080, 110, 46, 46);
  ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
  ellipse(ctx, 1080, 110, 70, 70);

  // Clouds drift slower than the ground (parallax).
  ctx.fillStyle = 'rgba(255, 250, 235, 0.85)';
  const off = (game.world.scrollX * 0.15) % 900;
  for (let i = -1; i < 3; i += 1) {
    const cx = i * 900 - off + 200;
    ellipse(ctx, cx, 90, 70, 22);
    ellipse(ctx, cx + 45, 100, 55, 18);
    ellipse(ctx, cx - 50, 102, 50, 16);
  }
}

function drawScenery(ctx, game) {
  const stage = game.world.stageIndex;
  const scroll = game.world.scrollX;
  const spacing = 220;
  const first = Math.floor((scroll * 0.5) / spacing) - 1;
  for (let i = first; i < first + 10; i += 1) {
    const s = sceneryAt(i);
    if (s.kind === 'none') continue;
    const x = i * spacing - scroll * 0.5 + 60;
    if (x < -160 || x > W + 160) continue;
    if (s.kind === 'tree') {
      ctx.fillStyle = '#6b4423';
      ctx.fillRect(x - 7, GROUND - 130, 14, 130);
      ctx.fillStyle = stage === 2 ? '#c96a2e' : '#d97b2f';
      ellipse(ctx, x, GROUND - 160, 62, 52);
      ctx.fillStyle = stage === 2 ? '#a34d1d' : '#b85c1e';
      ellipse(ctx, x - 34, GROUND - 130, 34, 28);
      ellipse(ctx, x + 36, GROUND - 132, 30, 26);
    } else if (s.kind === 'fence') {
      ctx.fillStyle = '#8a6b3d';
      ctx.fillRect(x, GROUND - 58, 8, 58);
      ctx.fillRect(x + 70, GROUND - 58, 8, 58);
      ctx.fillRect(x - 10, GROUND - 52, 98, 9);
      ctx.fillRect(x - 10, GROUND - 30, 98, 9);
    } else if (s.kind === 'pumpkin') {
      ctx.fillStyle = '#e07b1f';
      ellipse(ctx, x, GROUND - 16, 26, 18);
      ctx.fillStyle = '#c85f10';
      ellipse(ctx, x, GROUND - 16, 12, 18);
      ctx.fillStyle = '#5d8a3a';
      ctx.fillRect(x - 3, GROUND - 38, 6, 12);
    } else if (s.kind === 'barn' && stage < 2) {
      ctx.fillStyle = '#a33c2a';
      ctx.fillRect(x - 70, GROUND - 150, 140, 150);
      ctx.fillStyle = '#7e2c1e';
      ctx.beginPath();
      ctx.moveTo(x - 80, GROUND - 150);
      ctx.lineTo(x, GROUND - 205);
      ctx.lineTo(x + 80, GROUND - 150);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5d1f14';
      ctx.fillRect(x - 26, GROUND - 92, 52, 92);
      ctx.strokeStyle = '#d9c27a';
      ctx.lineWidth = 3;
      ctx.strokeRect(x - 26, GROUND - 92, 52, 92);
    }
  }
}

function drawGround(ctx, game) {
  const stage = STAGES[game.world.stageIndex];
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND, W, H - GROUND);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND, W, 14);
  // Dirt speckles scrolling with the world.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
  const spacing = 90;
  const first = Math.floor(game.world.scrollX / spacing);
  for (let i = first; i < first + 16; i += 1) {
    const x = i * spacing - game.world.scrollX;
    const y = GROUND + 34 + ((i * 37) % 70);
    ellipse(ctx, x, y, 10, 4);
  }
  if (stage === 2) {
    // Kitchen tiles.
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 2;
    for (let x = -((game.world.scrollX % 80) + 80) % 80; x < W; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, GROUND + 60);
    ctx.lineTo(W, GROUND + 60);
    ctx.stroke();
  }
}

// ---- entities ---------------------------------------------------------

function drawCorn(ctx, c) {
  ctx.save();
  ctx.translate(c.x, c.y);
  if (c.golden) {
    ctx.fillStyle = 'rgba(255, 210, 62, 0.35)';
    ellipse(ctx, 0, 0, 26, 26);
  }
  ctx.fillStyle = PALETTE.cornHusk;
  ctx.beginPath();
  ctx.moveTo(-12, 8);
  ctx.lineTo(-22, -6);
  ctx.lineTo(-8, 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = c.golden ? '#ff9d00' : PALETTE.corn;
  ellipse(ctx, 0, 0, 9, 15);
  ctx.fillStyle = 'rgba(180, 120, 0, 0.5)';
  for (let i = -1; i <= 1; i += 1) {
    ellipse(ctx, i * 5, -6, 1.6, 3);
    ellipse(ctx, i * 5, 1, 1.6, 3);
    ellipse(ctx, i * 5, 8, 1.6, 3);
  }
  ctx.restore();
}

function drawHaystack(ctx, x, used) {
  ctx.fillStyle = used ? '#b08a3e' : '#d9a83e';
  ctx.beginPath();
  ctx.moveTo(x, GROUND);
  ctx.quadraticCurveTo(x + 10, GROUND - 84, x + 48, GROUND - 88);
  ctx.quadraticCurveTo(x + 86, GROUND - 84, x + 96, GROUND);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 80, 20, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 14 + i * 16, GROUND - 20 - i * 8);
    ctx.lineTo(x + 20 + i * 14, GROUND - 52 - i * 4);
    ctx.stroke();
  }
}

function drawObstacle(ctx, ob) {
  if (ob.kind === 'fence') {
    ctx.fillStyle = '#7a5a30';
    ctx.fillRect(ob.x, ob.y + 8, 8, ob.height - 8);
    ctx.fillRect(ob.x + ob.width - 8, ob.y + 8, 8, ob.height - 8);
    ctx.fillRect(ob.x - 4, ob.y + 14, ob.width + 8, 10);
    ctx.fillRect(ob.x - 4, ob.y + 40, ob.width + 8, 10);
    ctx.fillStyle = '#9c7740';
    ctx.fillRect(ob.x - 4, ob.y + 14, ob.width + 8, 4);
  } else if (ob.kind === 'haybale') {
    ctx.fillStyle = '#d9a83e';
    ellipse(ctx, ob.x + ob.width / 2, ob.y + ob.height / 2, ob.width / 2, ob.height / 2);
    ctx.strokeStyle = '#a67c1e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(ob.x + ob.width / 2, ob.y + ob.height / 2, ob.width / 2 - 8, ob.height / 2 - 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (ob.kind === 'barrel') {
    ctx.fillStyle = '#8a5a2e';
    rr(ctx, ob.x, ob.y, ob.width, ob.height, 8);
    ctx.fill();
    ctx.fillStyle = '#6e451f';
    ctx.fillRect(ob.x, ob.y + 10, ob.width, 6);
    ctx.fillRect(ob.x, ob.y + ob.height - 16, ob.width, 6);
  } else if (ob.kind === 'crate') {
    ctx.fillStyle = '#b08a4a';
    ctx.fillRect(ob.x, ob.y, ob.width, ob.height);
    ctx.strokeStyle = '#7a5a28';
    ctx.lineWidth = 4;
    ctx.strokeRect(ob.x + 2, ob.y + 2, ob.width - 4, ob.height - 4);
    ctx.beginPath();
    ctx.moveTo(ob.x, ob.y);
    ctx.lineTo(ob.x + ob.width, ob.y + ob.height);
    ctx.moveTo(ob.x + ob.width, ob.y);
    ctx.lineTo(ob.x, ob.y + ob.height);
    ctx.stroke();
  } else if (ob.kind === 'oven') {
    // The oven: the turkey's worst nightmare, big and hot.
    ctx.fillStyle = PALETTE.ovenBody;
    rr(ctx, ob.x, ob.y, ob.width, ob.height, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.ovenDoor;
    rr(ctx, ob.x + 12, ob.y + 34, ob.width - 24, ob.height - 46, 4);
    ctx.fill();
    // Fire glowing in the door window.
    ctx.fillStyle = '#ff7b1c';
    rr(ctx, ob.x + 24, ob.y + 48, ob.width - 48, 34, 4);
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    rr(ctx, ob.x + 34, ob.y + 56, ob.width - 68, 18, 4);
    ctx.fill();
    // Stovetop pots and a chimney.
    ctx.fillStyle = '#33333a';
    ctx.fillRect(ob.x + 14, ob.y - 8, ob.width - 28, 10);
    ctx.fillStyle = '#5a5a62';
    ellipse(ctx, ob.x + 34, ob.y - 12, 18, 8);
    ellipse(ctx, ob.x + ob.width - 34, ob.y - 12, 18, 8);
    ctx.fillStyle = '#3a3a42';
    ctx.fillRect(ob.x + ob.width - 26, ob.y - 44, 18, 40);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ellipse(ctx, ob.x + ob.width - 17, ob.y - 56, 10, 7);
    ellipse(ctx, ob.x + ob.width - 10, ob.y - 72, 13, 8);
    text(ctx, 'HOT!', ob.x + ob.width / 2, ob.y + 24, 15, '#ffb347', 'center');
  }
}

function drawKnife(ctx, knife) {
  if (knife.state === 'warn') {
    // A flashing warning where the knife will land.
    const blink = Math.floor(knife.timer * 12) % 2 === 0;
    if (blink) {
      ctx.fillStyle = 'rgba(220, 40, 30, 0.85)';
      ctx.font = 'bold 34px Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', knife.x + 13, knife.y + 180);
    }
    ctx.fillStyle = 'rgba(220, 40, 30, 0.35)';
    ellipse(ctx, knife.x + 13, GROUND + 6, 26, 7);
    return;
  }
  ctx.save();
  ctx.translate(knife.x + 13, knife.y + 32);
  ctx.fillStyle = PALETTE.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(-4, -32);
  ctx.lineTo(10, -32);
  ctx.lineTo(10, 12);
  ctx.lineTo(-4, 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.knifeHandle;
  ctx.fillRect(-7, -44, 17, 16);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.fillRect(0, -28, 3, 34);
  ctx.restore();
}

// ---- the turkey and the farmer -----------------------------------------

function drawTurkey(ctx, turkey, time) {
  if (turkey.hidden) return; // tucked inside a haystack
  const blink = turkey.invulnerableTimer > 0 && Math.floor(time * 14) % 2 === 0;
  if (blink) return;

  const x = turkey.x;
  const feetY = turkey.y + 62;
  const sliding = turkey.sliding;
  const legSwing = Math.sin(turkey.runPhase) * (turkey.onGround ? 10 : 4);
  ctx.save();
  ctx.translate(x + 28, feetY);
  if (sliding) ctx.scale(1.25, 0.62);

  // Legs.
  ctx.strokeStyle = PALETTE.turkeyLeg;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-6, -14);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(6, -14);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();

  // Tail feathers, fanned behind.
  ctx.fillStyle = PALETTE.turkeyFeather;
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(-22, -34);
    ctx.rotate(i * 0.35 - 0.4);
    ctx.beginPath();
    ctx.ellipse(-8, -14, 7, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body.
  ctx.fillStyle = PALETTE.turkeyBody;
  ellipse(ctx, 0, -32, 26, 22);
  // Wing, flapping a little as it runs.
  ctx.fillStyle = PALETTE.turkeyWing;
  ctx.save();
  ctx.translate(-4, -32);
  ctx.rotate(Math.sin(turkey.runPhase * 0.5) * 0.25 - 0.2);
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Head, beak, wattle and a worried eye.
  ctx.fillStyle = PALETTE.turkeyHead;
  ellipse(ctx, 22, -56, 12, 12);
  ctx.fillStyle = PALETTE.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(32, -58);
  ctx.lineTo(44, -54);
  ctx.lineTo(32, -50);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyWattle;
  ellipse(ctx, 30, -46, 4, 7);
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, 25, -59, 2.4, 2.4);
  ctx.restore();
}

function drawFarmer(ctx, farmer, turkeyX, time) {
  const x = farmerX(farmer, turkeyX);
  const searching = farmer.state === FARMER_SEARCHING;
  const caught = farmer.state === FARMER_CAUGHT;
  const legSwing = searching ? 0 : Math.sin(farmer.runPhase) * 12;
  ctx.save();
  ctx.translate(x + 35, GROUND);

  // Legs and boots.
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-8, -52);
  ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(8, -52);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();

  // Body: shirt and overalls.
  ctx.fillStyle = PALETTE.farmerShirt;
  rr(ctx, -20, -104, 40, 56, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(-16, -78, 32, 28);

  // Arms: pumping while running, up in triumph when he catches the bird,
  // scratching his head while searching.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 6;
  ctx.beginPath();
  if (caught) {
    ctx.moveTo(-18, -96);
    ctx.lineTo(-34, -132);
    ctx.moveTo(18, -96);
    ctx.lineTo(34, -132);
  } else if (searching) {
    ctx.moveTo(18, -96);
    ctx.lineTo(30, -128);
    ctx.moveTo(-18, -96);
    ctx.lineTo(-30, -70);
  } else {
    ctx.moveTo(-18, -96);
    ctx.lineTo(-30, -70 + legSwing * 0.5);
    ctx.moveTo(18, -96);
    ctx.lineTo(30, -70 - legSwing * 0.5);
  }
  ctx.stroke();

  // Head, moustache and straw hat.
  ctx.fillStyle = PALETTE.farmerSkin;
  ellipse(ctx, 0, -118, 14, 14);
  ctx.fillStyle = '#5d3a17';
  ctx.fillRect(-8, -112, 16, 4);
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(0, -128, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-13, -146, 26, 20);
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, 6, -120, 2.2, 2.2);

  // His pitchfork, carried in the right hand.
  if (!caught) {
    ctx.strokeStyle = '#8a6b3d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(34, -60);
    ctx.lineTo(44, -140);
    ctx.stroke();
    ctx.strokeStyle = '#c9c9c9';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(44 + i * 7, -140);
      ctx.lineTo(44 + i * 7, -156);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Shout bubble when he is close.
  if (!searching && !caught && farmer.gap < 110) {
    const bob = Math.sin(time * 5) * 3;
    ctx.fillStyle = '#fff8e0';
    rr(ctx, x - 10, GROUND - 210 + bob, 190, 44, 10);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 30, GROUND - 168 + bob);
    ctx.lineTo(x + 20, GROUND - 152);
    ctx.lineTo(x + 48, GROUND - 168 + bob);
    ctx.closePath();
    ctx.fill();
    text(ctx, 'COME BACK HERE!', x + 85, GROUND - 187 + bob, 17, '#a33c2a', 'center');
  }
  if (searching) {
    text(ctx, '?', x + 35, GROUND - 178, 34, '#fff8e0', 'center', 'bold 34px Georgia, serif');
    text(ctx, 'Where did that bird go?', x + 35, GROUND - 210, 15, '#fff8e0', 'center');
  }
}

// ---- HUD and screens ---------------------------------------------------

function drawHud(ctx, game) {
  const { score, lives } = game;
  // Distance lives on the world, not the game object (game.distance is
  // undefined); reading it from game used to render "undefined m" / NaN.
  const distance = Math.floor(game.world.distance);
  const stage = STAGES[game.world.stageIndex];
  ctx.fillStyle = PALETTE.hudPanel;
  rr(ctx, 16, 14, 300, 84, 10);
  ctx.fill();
  text(ctx, 'SCORE', 32, 34, 13, PALETTE.hudAccent, 'left');
  text(ctx, String(score), 32, 62, 30, PALETTE.hudText, 'left');
  text(ctx, `${distance} m`, 200, 34, 15, PALETTE.hudText, 'left');
  text(ctx, `BEST ${game.best}`, 200, 62, 15, PALETTE.hudText, 'left');

  // Stage and distance to the woods.
  ctx.fillStyle = PALETTE.hudPanel;
  rr(ctx, W / 2 - 150, 14, 300, 40, 10);
  ctx.fill();
  text(ctx, stage.name, W / 2, 34, 16, PALETTE.hudText, 'center');
  const remaining = Math.max(0, CONFIG.escapeDistance - distance);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = '12px Verdana, Geneva, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${remaining} m to the woods`, W / 2, 46);

  // Lives as hearts.
  ctx.fillStyle = PALETTE.hudPanel;
  rr(ctx, W - 216, 14, 200, 40, 10);
  ctx.fill();
  for (let i = 0; i < CONFIG.startLives; i += 1) {
    const hx = W - 190 + i * 42;
    ctx.fillStyle = i < lives ? '#e8452c' : 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, 42);
    ctx.bezierCurveTo(hx - 12, 28, hx - 22, 38, hx, 52);
    ctx.bezierCurveTo(hx + 22, 38, hx + 12, 28, hx, 42);
    ctx.fill();
  }

  // The farmer gap: how close dinner is to catching the turkey.
  const gapRatio = game.farmer.gap / CONFIG.farmerGapMax;
  ctx.fillStyle = PALETTE.hudPanel;
  rr(ctx, 16, 108, 300, 44, 10);
  ctx.fill();
  text(ctx, 'FARMER', 32, 130, 13, gapRatio < 0.35 ? '#ff6b5e' : PALETTE.hudAccent, 'left');
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  rr(ctx, 110, 120, 186, 16, 8);
  ctx.fill();
  ctx.fillStyle = gapRatio < 0.35 ? '#e8452c' : gapRatio < 0.6 ? '#ffb347' : '#7fae4c';
  rr(ctx, 110, 120, Math.max(10, 186 * gapRatio), 16, 8);
  ctx.fill();

  if (game.muted) text(ctx, 'MUTED (M)', W - 24, H - 20, 13, PALETTE.hudText, 'right');
}

function drawBanner(ctx, game) {
  if (!game.banner) return;
  const alpha = Math.min(1, game.banner.timer * 2);
  ctx.save();
  ctx.globalAlpha = alpha;
  text(ctx, game.banner.text, W / 2, 190, 44, '#fff8e0', 'center', 'bold 44px Georgia, serif');
  if (game.banner.sub) text(ctx, game.banner.sub, W / 2, 228, 18, '#ffe9b0', 'center');
  ctx.restore();
}

function panel(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(30, 16, 6, 0.78)';
  rr(ctx, W / 2 - 330, 130, 660, 440, 18);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  rr(ctx, W / 2 - 330, 130, 660, 440, 18);
  ctx.stroke();
  text(ctx, title, W / 2, 190, 52, accent, 'center', 'bold 52px Georgia, serif');
  let y = 258;
  for (const line of lines) {
    text(ctx, line, W / 2, y, 20, '#ffe9b0', 'center');
    y += 36;
  }
}

function drawTitle(ctx, game) {
  ctx.fillStyle = 'rgba(60, 30, 5, 0.45)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, "GOBBLE'S", W / 2, 150, 64, '#ffd23e', 'center', 'bold 64px Georgia, serif');
  text(ctx, 'GREAT ESCAPE', W / 2, 218, 64, '#fff8e0', 'center', 'bold 64px Georgia, serif');
  text(ctx, 'A turkey\'s last run before Thanksgiving dinner', W / 2, 272, 20, '#ffe9b0', 'center', 'italic 20px Georgia, serif');
  text(ctx, 'The farmer is coming. The oven is hot. The woods are 2,400 m away.', W / 2, 304, 17, '#ffe9b0', 'center');

  ctx.fillStyle = 'rgba(40, 24, 8, 0.72)';
  rr(ctx, W / 2 - 300, 350, 600, 190, 14);
  ctx.fill();
  const controls = [
    'SPACE / ↑ / W  or CLICK — jump',
    '↓ / S — slide (slide into a haystack to hide!)',
    '→ / D — sprint    ← / A — slow down',
    'P — pause    R — restart    M — sound',
  ];
  let y = 386;
  for (const line of controls) {
    text(ctx, line, W / 2, y, 17, '#ffe9b0', 'center');
    y += 34;
  }
  const pulse = 0.65 + Math.sin(game.time * 4) * 0.35;
  ctx.save();
  ctx.globalAlpha = pulse;
  text(ctx, 'Press ENTER or click to run!', W / 2, 590, 26, '#ffd23e', 'center', 'bold 26px Georgia, serif');
  ctx.restore();
  if (game.best > 0) text(ctx, `Best score: ${game.best}`, W / 2, 640, 17, '#ffe9b0', 'center');
}

function drawEnd(ctx, game, escaped) {
  ctx.fillStyle = escaped ? 'rgba(20, 50, 20, 0.55)' : 'rgba(60, 10, 5, 0.6)';
  ctx.fillRect(0, 0, W, H);
  const lines = escaped
    ? [
        'You made it to the woods — no Thanksgiving dinner this year!',
        `Score: ${game.score}      Distance: ${Math.floor(game.world.distance)} m`,
        `Corn eaten: ${game.cornEaten}      Lives left: ${game.lives}`,
        `Best score: ${game.best}`,
        '',
        'Press R or ENTER to run again — or ESC for the title',
      ]
    : [
        game.caughtReason === 'out of lives'
          ? 'Three stumbles too many — the farmer has his bird.'
          : 'The farmer caught up. Dinner is served…',
        `Score: ${game.score}      Distance: ${Math.floor(game.world.distance)} m`,
        `You were ${Math.max(0, CONFIG.escapeDistance - Math.floor(game.world.distance))} m from the woods`,
        `Best score: ${game.best}`,
        '',
        'Press R or ENTER to run again — or ESC for the title',
      ];
  panel(ctx, escaped ? 'ESCAPED!' : 'CAUGHT!', lines, escaped ? '#7fae4c' : '#e8452c');
}

// ---- the frame ---------------------------------------------------------

export function renderGame(ctx, game, time) {
  drawSky(ctx, game);
  drawScenery(ctx, game);
  drawGround(ctx, game);

  for (const hay of game.world.haystacks) drawHaystack(ctx, hay.x, hay.used);
  for (const c of game.world.corn) drawCorn(ctx, c);
  for (const ob of game.world.obstacles) drawObstacle(ctx, ob);
  for (const knife of game.world.knives) drawKnife(ctx, knife);

  drawFarmer(ctx, game.farmer, game.turkey.x, time);
  drawTurkey(ctx, game.turkey, time);

  // A red edge when the farmer is nearly on the turkey.
  if (game.screen === SCREENS.PLAYING && game.farmer.gap < 80 && game.farmer.state !== FARMER_SEARCHING) {
    const pulse = 0.25 + Math.sin(time * 8) * 0.12;
    ctx.strokeStyle = `rgba(232, 69, 44, ${pulse})`;
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, W - 14, H - 14);
  }

  if (game.screen !== SCREENS.TITLE) drawHud(ctx, game);
  drawBanner(ctx, game);

  if (game.screen === SCREENS.TITLE) drawTitle(ctx, game);
  if (game.screen === SCREENS.PAUSED) {
    ctx.fillStyle = 'rgba(30, 16, 6, 0.6)';
    ctx.fillRect(0, 0, W, H);
    panel(ctx, 'PAUSED', ['P or ENTER — keep running', 'R — start over', 'ESC — title screen'], '#ffd23e');
  }
  if (game.screen === SCREENS.CAUGHT) drawEnd(ctx, game, false);
  if (game.screen === SCREENS.ESCAPED) drawEnd(ctx, game, true);
}
