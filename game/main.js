// The Keeper's Last Light — the loop, the mouse, and the tide.
// Click the room to examine it; hold an inventory item and click its lock.
// Keyboard: 0-9 and Enter work the keypad, H asks for a hint, R restarts,
// Esc steps back from an overlay.

const canvas = document.getElementById('room');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

let state = freshState();
let mouse = { x: 0, y: 0 };
let hoverSpot = null;
let hoverButton = null;
let lastFrame = performance.now();
let clockSeconds = 0; // seconds since this attempt began, for stall hints

const BUTTONS = [
  { id: 'hint', x: 1052, y: 8, w: 96, h: 30 },
  { id: 'restart', x: 1158, y: 8, w: 100, h: 30 },
];

function announce() {
  if (statusLine && state.message) statusLine.textContent = state.message;
}

function playCue(cue) {
  if (cue && KeeperAudio[cue]) KeeperAudio[cue]();
}

function beginAttempt() {
  state = freshState();
  state.phase = 'playing';
  state.startedAt = clockSeconds;
  state.lastProgressAt = clockSeconds;
  say(state, 'The door is bolted, the lamp is dead, and the tide is rising. Examine the room.', clockSeconds);
  announce();
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

function inventorySlotAt(x, y) {
  const slotX = 470, slotW = 118;
  if (y < HUD_TOP + 12 || y > HUD_TOP + 84) return -1;
  for (let i = 0; i < 4; i++) {
    const sx = slotX + i * (slotW + 14);
    if (x >= sx && x <= sx + slotW) return i;
  }
  return -1;
}

function handleClick(x, y) {
  KeeperAudio.unlock();
  if (state.phase === 'title') {
    beginAttempt();
    KeeperAudio.storm();
    playCue('click');
    return;
  }
  if (state.phase === 'escaped' || state.phase === 'drowned') {
    beginAttempt();
    playCue('click');
    return;
  }
  // Overlays take the click first.
  if (state.overlay === 'note' || state.overlay === 'logbook') {
    state.overlay = null;
    playCue('click');
    return;
  }
  if (state.overlay === 'keypad') {
    for (let i = 0; i < KEYPAD_KEYS.length; i++) {
      const r = keypadKeyRect(i);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        playCue(pressKeypad(state, KEYPAD_KEYS[i], clockSeconds));
        announce();
        return;
      }
    }
    state.overlay = null;
    playCue('click');
    return;
  }
  // Top-bar buttons
  for (const b of BUTTONS) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      if (b.id === 'hint') playCue(askHint(state, clockSeconds));
      else { beginAttempt(); playCue('click'); }
      announce();
      return;
    }
  }
  // Inventory: hold or put down an item
  const slot = inventorySlotAt(x, y);
  if (slot >= 0) {
    const item = state.inventory[slot];
    if (item) {
      state.selected = state.selected === item ? null : item;
      say(state, state.selected ? 'Holding the ' + ITEM_NAMES[item].toLowerCase() + '.' : 'Put down.', clockSeconds);
      playCue('click');
      announce();
    }
    return;
  }
  // The room itself
  const spot = hotspotAt(x, y, state);
  if (spot) {
    playCue(clickHotspot(state, spot.id, clockSeconds));
    announce();
  }
}

canvas.addEventListener('pointermove', (event) => {
  mouse = canvasPoint(event);
  hoverSpot = state.phase === 'playing' && !state.overlay ? hotspotAt(mouse.x, mouse.y, state) : null;
  hoverButton = null;
  for (const b of BUTTONS) {
    if (mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h) hoverButton = b.id;
  }
  canvas.style.cursor = hoverSpot || hoverButton ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  const p = canvasPoint(event);
  handleClick(p.x, p.y);
});

window.addEventListener('keydown', (event) => {
  if (state.phase !== 'playing') {
    if (event.key === 'Enter' || event.key === ' ') handleClick(W / 2, H / 2);
    return;
  }
  if (state.overlay === 'keypad') {
    if (/^[0-9]$/.test(event.key)) playCue(pressKeypad(state, event.key, clockSeconds));
    else if (event.key === 'Enter') playCue(pressKeypad(state, 'E', clockSeconds));
    else if (event.key === 'Backspace') playCue(pressKeypad(state, 'C', clockSeconds));
    else if (event.key === 'Escape') state.overlay = null;
    announce();
    return;
  }
  if (event.key === 'Escape') state.overlay = null;
  else if (event.key === 'h' || event.key === 'H') { playCue(askHint(state, clockSeconds)); announce(); }
  else if (event.key === 'r' || event.key === 'R') beginAttempt();
  else if (/^[1-4]$/.test(event.key)) {
    const item = state.inventory[Number(event.key) - 1];
    if (item) state.selected = state.selected === item ? null : item;
  }
});

function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastFrame) / 1000);
  lastFrame = nowMs;
  if (state.phase === 'playing' && !window.__keeperFrozen) {
    clockSeconds += dt;
    state.secondsLeft -= dt;
    if (state.keypadShake > 0) state.keypadShake = Math.max(0, state.keypadShake - dt * 2.4);
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      state.phase = 'drowned';
      say(state, 'The tide is over the floorboards. The room goes dark.', clockSeconds);
      playCue('lose');
      announce();
    }
  }
  drawScene(ctx, state, nowMs / 1000, hoverSpot, mouse.x, mouse.y);
  requestAnimationFrame(frame);
}

// Screenshot states (?shot=cover|keypad|note|win): real game states, posed
// mid-story so the cover shows locks, clue, keypad and inventory at once.
function poseForScreenshot(name) {
  beginAttempt();
  window.__keeperFrozen = true;
  const s = state;
  s.secondsLeft = 437;
  if (name === 'cover') {
    s.rugLifted = true; s.drawerOpen = true; s.lampLit = true;
    s.paintingMoved = true; s.safeOpen = true;
    s.inventory = ['matches', 'ironKey', 'crank'];
    s.selected = 'crank';
    say(s, 'The safe sighs open: an iron key and a crank handle. The winch is waiting.', clockSeconds);
  } else if (name === 'keypad') {
    s.rugLifted = true; s.drawerOpen = true; s.lampLit = true;
    s.paintingMoved = true;
    s.inventory = ['matches'];
    s.overlay = 'keypad';
    s.keypadEntry = '74';
    say(s, 'Four digits. An hour, then a count of bells…', clockSeconds);
  } else if (name === 'note') {
    s.rugLifted = true; s.drawerOpen = true; s.lampLit = true;
    s.inventory = ['matches'];
    s.overlay = 'note';
    say(s, 'The keeper\'s note, in a careful hand.', clockSeconds);
  } else if (name === 'win') {
    s.rugLifted = true; s.drawerOpen = true; s.lampLit = true;
    s.paintingMoved = true; s.safeOpen = true;
    s.crankFitted = true; s.boltRaised = true;
    s.inventory = ['matches'];
    s.phase = 'escaped';
    s.finishedIn = 163;
    s.secondsLeft = TIME_LIMIT_SECONDS - 163;
  }
  announce();
}

const shotName = new URLSearchParams(location.search).get('shot');
if (shotName) poseForScreenshot(shotName);

// A small handle for automated playtests: state plus the same click path
// a player's mouse takes.
window.__keeper = {
  get state() { return state; },
  click: handleClick,
  hotspot: (id) => HOTSPOTS.find((h) => h.id === id),
  keypad: (key) => pressKeypad(state, key, clockSeconds),
};

requestAnimationFrame(frame);
