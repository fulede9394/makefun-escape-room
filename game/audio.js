// The Keeper's Last Light — small synthesized sounds, no audio files.
// Every cue is a few oscillators shaped by hand: wood, brass, glass, storm.

const KeeperAudio = (() => {
  let ctx = null;
  let master = null;
  let stormNodes = null;

  function ensureContext() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    return ctx;
  }

  function tone(freq, dur, type, gain, slideTo, delay) {
    if (!ensureContext()) return;
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.2, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  function noiseBurst(dur, gain, filterFreq, delay) {
    if (!ensureContext()) return;
    const t0 = ctx.currentTime + (delay || 0);
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass'; filt.frequency.value = filterFreq || 1200; filt.Q.value = 0.8;
    const g = ctx.createGain(); g.gain.value = gain || 0.25;
    src.connect(filt); filt.connect(g); g.connect(master);
    src.start(t0);
  }

  // A low storm bed: filtered noise swelling like wind off the sea.
  function startStorm() {
    if (!ensureContext() || stormNodes) return;
    const len = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass'; filt.frequency.value = 420;
    const g = ctx.createGain(); g.gain.value = 0.05;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.025;
    lfo.connect(lfoGain); lfoGain.connect(g.gain);
    src.connect(filt); filt.connect(g); g.connect(master);
    src.start(); lfo.start();
    stormNodes = { src, lfo };
  }

  return {
    unlock() { ensureContext(); },
    storm: startStorm,
    click() { tone(660, 0.07, 'triangle', 0.12); noiseBurst(0.04, 0.08, 2400); },
    pickup() { tone(880, 0.12, 'sine', 0.16); tone(1320, 0.16, 'sine', 0.12, null, 0.07); },
    locked() { tone(180, 0.14, 'square', 0.07); noiseBurst(0.08, 0.14, 700); tone(150, 0.16, 'square', 0.06, null, 0.1); },
    unlockKey() { noiseBurst(0.05, 0.16, 3200); tone(1175, 0.1, 'triangle', 0.14, null, 0.06); tone(784, 0.2, 'triangle', 0.14, null, 0.16); },
    drawer() { noiseBurst(0.35, 0.16, 500); tone(96, 0.3, 'sine', 0.1, 70); },
    matchStrike() { noiseBurst(0.22, 0.22, 3800); tone(240, 0.3, 'sine', 0.05, 420, 0.1); },
    keypadBeep() { tone(1046, 0.09, 'sine', 0.13); },
    keypadBad() { tone(196, 0.28, 'sawtooth', 0.07); tone(185, 0.32, 'sawtooth', 0.07, null, 0.14); },
    safeOpen() { tone(523, 0.14, 'triangle', 0.15); tone(659, 0.14, 'triangle', 0.15, null, 0.12); tone(784, 0.3, 'triangle', 0.16, null, 0.24); noiseBurst(0.4, 0.12, 900, 0.3); },
    crankTurn() { for (let i = 0; i < 5; i++) noiseBurst(0.07, 0.15, 650 + i * 90, i * 0.16); tone(82, 0.9, 'sine', 0.1, 64); },
    doorOpen() { noiseBurst(0.8, 0.2, 380); tone(65, 1.1, 'sine', 0.16, 49); tone(1046, 0.5, 'sine', 0.1, null, 0.5); tone(1568, 0.8, 'sine', 0.1, null, 0.72); },
    thunder() { noiseBurst(1.6, 0.3, 140); tone(48, 1.8, 'sine', 0.2, 36); },
    hint() { tone(1568, 0.22, 'sine', 0.1); tone(2093, 0.3, 'sine', 0.08, null, 0.12); },
    lose() { tone(392, 0.5, 'triangle', 0.14, 370); tone(330, 0.7, 'triangle', 0.14, 311, 0.42); tone(262, 1.2, 'triangle', 0.14, 247, 0.9); },
  };
})();
