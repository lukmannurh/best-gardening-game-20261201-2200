// Sunglow Garden — pointer and keyboard input. One job: turn raw events
// into game-space coordinates and tool keys, nothing else.

export function createInput(canvas) {
  const input = {
    x: -100,
    y: -100,
    down: false,
    clicked: null, // { x, y } consumed by the game each frame
    keys: new Set(),
  };

  function toGame(e) {
    const rect = canvas.getBoundingClientRect();
    const sx = canvas.width / rect.width;
    const sy = canvas.height / rect.height;
    return { x: (e.clientX - rect.left) * sx, y: (e.clientY - rect.top) * sy };
  }

  canvas.addEventListener('pointermove', (e) => {
    const p = toGame(e);
    input.x = p.x;
    input.y = p.y;
  });
  canvas.addEventListener('pointerdown', (e) => {
    const p = toGame(e);
    input.x = p.x;
    input.y = p.y;
    input.down = true;
    input.clicked = p;
    e.preventDefault();
  });
  canvas.addEventListener('pointerup', () => {
    input.down = false;
  });
  canvas.addEventListener('pointerleave', () => {
    input.x = -100;
    input.y = -100;
    input.down = false;
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    input.keys.add(e.key.toLowerCase());
  });
  window.addEventListener('keyup', (e) => {
    input.keys.delete(e.key.toLowerCase());
  });

  return input;
}

/** Take and clear the pending click, if any. */
export function takeClick(input) {
  const c = input.clicked;
  input.clicked = null;
  return c;
}

/** Take and clear a pending key press, if any. */
export function takeKey(input, key) {
  const k = key.toLowerCase();
  if (input.keys.has(k)) {
    input.keys.delete(k);
    return true;
  }
  return false;
}
