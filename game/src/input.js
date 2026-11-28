// Gobble's Great Escape: keyboard and mouse. Arrows / WASD move the
// turkey, Space jumps, a click jumps too, and clicking a button on a menu
// screen presses it. The game reads `keys` (held) and `pressed` (tapped
// this frame) so a jump fires once per tap, not once per held frame.

export function createInput(canvas) {
  const input = {
    keys: new Set(),
    pressed: new Set(),
    mouse: { x: 0, y: 0, clicked: false, down: false },
  };

  const KEYMAP = {
    ArrowUp: 'jump',
    KeyW: 'jump',
    Space: 'jump',
    ArrowDown: 'slide',
    KeyS: 'slide',
    ArrowLeft: 'slow',
    KeyA: 'slow',
    ArrowRight: 'sprint',
    KeyD: 'sprint',
    KeyP: 'pause',
    KeyR: 'restart',
    KeyM: 'mute',
    Enter: 'confirm',
    Escape: 'title',
  };

  function actionFor(code) {
    return KEYMAP[code] || null;
  }

  window.addEventListener('keydown', (e) => {
    const action = actionFor(e.code);
    if (!action) return;
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    if (!e.repeat) {
      input.keys.add(action);
      input.pressed.add(action);
    }
  });
  window.addEventListener('keyup', (e) => {
    const action = actionFor(e.code);
    if (action) input.keys.delete(action);
  });
  window.addEventListener('blur', () => {
    input.keys.clear();
  });

  function canvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 1280,
      y: ((e.clientY - rect.top) / rect.height) * 720,
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    const p = canvasPos(e);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
    input.mouse.down = true;
    input.mouse.clicked = true;
    input.pressed.add('jump');
    input.keys.add('jump');
  });
  window.addEventListener('pointerup', () => {
    input.mouse.down = false;
    input.keys.delete('jump');
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = canvasPos(e);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
  });

  // Called at the end of every frame: a tap lives for exactly one frame.
  input.endFrame = function endFrame() {
    input.pressed.clear();
    input.mouse.clicked = false;
  };

  return input;
}
