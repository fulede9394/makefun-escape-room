// The Keeper's Last Light — puzzle state and the chain of three locks.
// Lock one: a brass key under the rug opens the desk drawer (matches, a note).
// Lock two: the painting hides a wall safe; its keypad code is the hour the
// clock stopped (7:42) followed by the bells in the logbook (three) — 7423.
// Lock three: the safe holds an iron key and a crank; fit the crank, raise
// the storm bolt, then turn the iron key in the door.

const SAFE_CODE = '7423';
const TIME_LIMIT_SECONDS = 600;

const ITEM_NAMES = {
  brassKey: 'Brass key',
  matches: 'Matches',
  ironKey: 'Iron key',
  crank: 'Crank handle',
};

function freshState() {
  return {
    phase: 'title', // title | playing | escaped | drowned
    secondsLeft: TIME_LIMIT_SECONDS,
    inventory: [],
    selected: null,
    rugLifted: false,
    drawerOpen: false,
    lampLit: false,
    paintingMoved: false,
    safeOpen: false,
    crankFitted: false,
    boltRaised: false,
    overlay: null, // null | 'note' | 'logbook' | 'keypad'
    keypadEntry: '',
    keypadShake: 0,
    message: '',
    messageAt: 0,
    lastProgressAt: 0,
    hintsUsed: 0,
    startedAt: 0,
    finishedIn: null,
  };
}

// How far along the chain the player is; drives hints and the stall timer.
function progressStep(s) {
  if (s.boltRaised) return 8;
  if (s.crankFitted) return 7;
  if (s.safeOpen) return 6;
  if (s.paintingMoved) return 5;
  if (s.lampLit) return 4;
  if (s.drawerOpen) return 3;
  if (s.inventory.includes('brassKey')) return 2;
  if (s.rugLifted) return 1;
  return 0;
}

const HINTS = [
  'The rug by the desk is rucked up at one corner, as if something was slid beneath it.',
  'A small brass key. The only small lock in the room is the desk drawer.',
  'Matches, and the keeper\'s note. Read the note, then look for something to light.',
  'The oil lamp on the desk wants a match. Light it and the room will show you more.',
  'Lamplight catches the painting\'s edge — it hangs crooked, and paintings in old rooms hide things.',
  'A keypad safe. The keeper trusted numbers he could not forget: an hour, and a count of bells.',
  'Iron key and crank. The crank belongs on the winch beside the door; the bolt must rise before the key will turn.',
  'Turn the crank to raise the storm bolt.',
  'Bolt raised. Now the iron key, in the door.',
];

function say(s, text, now) {
  s.message = text;
  s.messageAt = now;
}

function markProgress(s, now) {
  s.lastProgressAt = now;
}

function takeItem(s, item) {
  if (!s.inventory.includes(item)) s.inventory.push(item);
}

function dropItem(s, item) {
  s.inventory = s.inventory.filter((i) => i !== item);
  if (s.selected === item) s.selected = null;
}

// One click on a named part of the room. Returns a sound cue name or null.
function clickHotspot(s, id, now) {
  const sel = s.selected;
  switch (id) {
    case 'rug': {
      if (!s.rugLifted) {
        s.rugLifted = true;
        takeItem(s, 'brassKey');
        markProgress(s, now);
        say(s, 'Under the rug: a small brass key, still warm from the floorboards. Taken.', now);
        return 'pickup';
      }
      say(s, 'Just floorboards and old salt now.', now);
      return 'click';
    }
    case 'drawer': {
      if (s.drawerOpen) {
        s.overlay = 'note';
        say(s, 'The keeper\'s note, in a careful hand.', now);
        return 'click';
      }
      if (sel === 'brassKey') {
        s.drawerOpen = true;
        dropItem(s, 'brassKey');
        takeItem(s, 'matches');
        markProgress(s, now);
        say(s, 'The brass key turns. Inside: a box of matches and a folded note. Matches taken — click the drawer again to read.', now);
        return 'unlockKey';
      }
      say(s, 'Locked. A small brass keyhole, polished bright by use.', now);
      return 'locked';
    }
    case 'lamp': {
      if (s.lampLit) {
        say(s, 'The lamp burns steady. In its light the painting\'s shadow falls wrong.', now);
        return 'click';
      }
      if (sel === 'matches') {
        s.lampLit = true;
        markProgress(s, now);
        say(s, 'The wick catches. Lamplight spills across the desk — and the painting now hangs crooked in it.', now);
        return 'matchStrike';
      }
      say(s, 'An oil lamp, full and trimmed, but unlit. The room\'s grey dusk hides its corners.', now);
      return 'click';
    }
    case 'painting': {
      if (!s.lampLit) {
        say(s, 'A painting of this very light in calmer weather. Too dim to make out more.', now);
        return 'click';
      }
      if (!s.paintingMoved) {
        s.paintingMoved = true;
        markProgress(s, now);
        say(s, 'The painting swings aside on a hinge. Behind it: a steel wall safe with a keypad.', now);
        return 'drawer';
      }
      say(s, 'The painting hangs open like a door. The keeper painted his own hiding place.', now);
      return 'click';
    }
    case 'safe': {
      if (s.safeOpen) {
        say(s, 'The safe stands open and empty. Everything it guarded is in your hands.', now);
        return 'click';
      }
      s.overlay = 'keypad';
      s.keypadEntry = '';
      say(s, 'Four digits. The keeper would choose numbers the sea could not wash out of him.', now);
      return 'click';
    }
    case 'clock': {
      say(s, 'The wall clock stopped at 7:42 — the hour the light died. Its hands have not moved since.', now);
      return 'click';
    }
    case 'logbook': {
      s.overlay = 'logbook';
      say(s, 'The keeper\'s log, last entries in a shaking hand.', now);
      return 'click';
    }
    case 'window': {
      say(s, 'Storm water climbs the glass. The tide is coming for the lower door — ten minutes, perhaps.', now);
      return 'thunder';
    }
    case 'winch': {
      if (s.boltRaised) {
        say(s, 'The storm bolt is up. Only the iron key stands between you and the night air.', now);
        return 'click';
      }
      if (!s.crankFitted) {
        if (sel === 'crank') {
          s.crankFitted = true;
          dropItem(s, 'crank');
          markProgress(s, now);
          say(s, 'The crank seats onto the winch shaft with a clunk. Click the winch to turn it.', now);
          return 'unlockKey';
        }
        say(s, 'A winch for the storm bolt, but its crank handle is missing. The bolt will not lift by hand.', now);
        return 'locked';
      }
      s.boltRaised = true;
      markProgress(s, now);
      say(s, 'You lean on the crank. Chain by chain, the great storm bolt grinds up out of its sockets.', now);
      return 'crankTurn';
    }
    case 'door': {
      if (!s.boltRaised) {
        say(s, sel === 'ironKey'
          ? 'The iron key fits, but the storm bolt holds the door like a second spine. Raise the bolt first.'
          : 'Iron-bound and bolted against the storm. A keyhole, and above it the great sliding bolt.', now);
        return 'locked';
      }
      if (sel === 'ironKey') {
        s.phase = 'escaped';
        s.finishedIn = TIME_LIMIT_SECONDS - s.secondsLeft;
        say(s, 'The iron key turns. Cold, clean air — and the lamp behind you, still burning.', now);
        return 'doorOpen';
      }
      say(s, 'The bolt is up. The door wants its iron key, turned by hand.', now);
      return 'locked';
    }
    case 'shelf': {
      say(s, 'Lamp oil, spare wicks, a tin of tea gone to rust. Nothing that opens anything.', now);
      return 'click';
    }
    case 'coat': {
      say(s, 'The keeper\'s oilskin coat. In the pocket, a stub of candle and three fishhooks. He left in a hurry.', now);
      return 'click';
    }
    default:
      return null;
  }
}

// A keypad digit (or 'C' clear, 'E' enter). Returns a sound cue name.
function pressKeypad(s, key, now) {
  if (key === 'C') { s.keypadEntry = ''; return 'click'; }
  if (key === 'E') {
    if (s.keypadEntry === SAFE_CODE) {
      s.safeOpen = true;
      s.overlay = null;
      takeItem(s, 'ironKey');
      takeItem(s, 'crank');
      markProgress(s, now);
      say(s, '7-4-2-3. The safe sighs open: an iron key and a crank handle, oiled and ready. Both taken.', now);
      return 'safeOpen';
    }
    s.keypadEntry = '';
    s.keypadShake = 1;
    say(s, 'A flat buzz. The safe keeps its secret. An hour, then a count of bells…', now);
    return 'keypadBad';
  }
  if (s.keypadEntry.length < 4) s.keypadEntry += key;
  return 'keypadBeep';
}

// The hint button: it answers only once the room has truly stalled.
function askHint(s, now) {
  const stalledFor = now - s.lastProgressAt;
  if (stalledFor < 40 && s.hintsUsed > 0) {
    say(s, 'You are not stuck yet. Look again — the room answers patience.', now);
    return null;
  }
  if (stalledFor < 25 && s.hintsUsed === 0) {
    say(s, 'Give the room a moment first. Examine things; the keeper left his habits everywhere.', now);
    return null;
  }
  s.hintsUsed += 1;
  s.lastProgressAt = now;
  say(s, 'Hint: ' + HINTS[progressStep(s)], now);
  return 'hint';
}
