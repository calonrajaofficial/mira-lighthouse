// All sound is synthesized with Web Audio: no audio files, no network.
// The context is created on the first user gesture (browsers block sound
// before that) and the ambient wind is a looped, filtered noise buffer.
//
// QA FIX (2026-12-07, vs submitted build): this file previously defined
// `unlock()` TWICE in the returned object — once to create/resume the
// AudioContext, once as the three-note "unlock" sound. In JS the second
// definition silently overwrites the first, so `audio.unlock()` never
// created a context, `ctx` stayed null forever, and EVERY sound in the
// game (clicks, pickups, wind, win fanfare) was dead. Fixed by renaming
// the sound to `unlockSound()`; see main.js soundFor() for the matching
// call-site change. No other logic changed.
export function createAudio() {
  let ctx = null;
  let master = null;
  let windGain = null;
  let muted = false;

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
      startWind();
      return true;
    } catch {
      return false;
    }
  }

  function startWind() {
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      last = last * 0.96 + white * 0.04; // brown-ish, soft
      data[i] = last * 2.2;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    windGain = ctx.createGain();
    windGain.gain.value = 0.05;
    source.connect(filter);
    filter.connect(windGain);
    windGain.connect(master);
    source.start();
    // Slow swell, like gusts against the tower.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.025;
    lfo.connect(lfoGain);
    lfoGain.connect(windGain.gain);
    lfo.start();
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  return {
    /** Call from any user gesture so the browser unlocks sound. */
    unlock() {
      if (ensure() && ctx.state === 'suspended') ctx.resume().catch(() => {});
    },
    isMuted() {
      return muted;
    },
    setMuted(value) {
      muted = value;
      if (master) master.gain.value = value ? 0 : 0.5;
    },
    click() {
      tone(620, 0.07, 'triangle', 0.12, 0, 480);
    },
    hover() {
      tone(880, 0.04, 'sine', 0.04);
    },
    pickup() {
      tone(523, 0.12, 'sine', 0.16);
      tone(784, 0.18, 'sine', 0.16, 0.07);
    },
    wrong() {
      tone(160, 0.22, 'sawtooth', 0.1, 0, 110);
    },
    // QA FIX: was named `unlock()` — a duplicate key that overwrote the
    // gesture-unlock above and killed all audio. Renamed, nothing else changed.
    unlockSound() {
      tone(220, 0.1, 'square', 0.1);
      tone(330, 0.1, 'square', 0.1, 0.09);
      tone(440, 0.16, 'square', 0.1, 0.18);
    },
    light() {
      tone(392, 0.25, 'sine', 0.16);
      tone(523, 0.25, 'sine', 0.16, 0.1);
      tone(659, 0.35, 'sine', 0.16, 0.2);
      tone(784, 0.5, 'sine', 0.14, 0.3);
    },
    win() {
      const notes = [523, 659, 784, 1047, 784, 1047];
      notes.forEach((n, i) => tone(n, 0.4, 'triangle', 0.16, i * 0.14));
    },
    lose() {
      const notes = [392, 330, 262, 196];
      notes.forEach((n, i) => tone(n, 0.45, 'sine', 0.14, i * 0.22));
    },
  };
}
