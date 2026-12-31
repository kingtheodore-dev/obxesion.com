// All sounds are synthesised live, so there are no audio files.
const Sfx = (() => {
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  const out = ac.createGain(), echo = ac.createDelay(), fb = ac.createGain();
  out.connect(ac.destination);
  echo.delayTime.value = 0.19; fb.gain.value = 0.3;
  echo.connect(fb).connect(echo); echo.connect(out);
  const noise = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
  noise.getChannelData(0).forEach((_, i, d) => (d[i] = Math.random() * 2 - 1));

  function env(src, when, dur, vol, wet) {
    const g = ac.createGain(), t = ac.currentTime + when;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + Math.min(dur * 0.3, 0.4));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(g).connect(out);
    if (wet) g.connect(echo);
    src.start(t); src.stop(t + dur);
  }
  function tone(from, to, dur, vol = 0.12, type = 'sine', when = 0, wet = true) {
    const o = ac.createOscillator(), t = ac.currentTime + when;
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + dur);
    env(o, when, dur, vol, wet);
  }
  function wind(from, to, dur, vol = 0.2) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), t = ac.currentTime;
    s.buffer = noise; f.type = 'bandpass'; f.Q.value = 1.5;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(to, t + dur);
    s.connect(f);
    env({ connect: g => f.connect(g), start: a => s.start(a), stop: a => s.stop(a) }, 0, dur, vol, true);
  }
  const stars = (n, span) => { for (let i = 0; i < n; i++) tone(1500 + Math.random() * 3000, 1400, 0.3, 0.03, 'sine', Math.random() * span); };

  return {
    ac,
    mute(m) { out.gain.value = m ? 0 : 1; },
    gather() { tone(35, 75, 3, 0.35); wind(100, 1200, 3); stars(18, 3); },
    slash() { wind(8000, 500, 0.5, 0.6); tone(2400, 80, 0.4, 0.15, 'sawtooth'); tone(90, 30, 0.9, 0.4); },
    reveal() { [220, 330, 440, 659].forEach((f, i) => tone(f, f * 1.01, 1.8, 0.09, 'triangle', i * 0.1)); stars(12, 1); },
    glitch() { for (let i = 0; i < 14; i++) tone(80 + Math.random() * 2000, 80 + Math.random() * 900, 0.04, 0.07, 'square', i * 0.045, false); },
    whoop() { tone(90, 1100, 1, 0.25); tone(1100, 40, 0.9, 0.25, 'sine', 0.95); wind(300, 4000, 1.8, 0.3); },
    chime() { [523, 784, 1047, 1568].forEach((f, i) => tone(f, f, 1.2, 0.07, 'sine', i * 0.13)); stars(20, 1.5); },
    scan() { tone(60, 35, 0.8, 0.4); tone(300, 1800, 1.2, 0.08, 'sawtooth'); [0, 1, 2].forEach(i => tone(880, 1320, 0.12, 0.1, 'square', 1.2 + i * 0.09)); },
    circuit() { for (let i = 0; i < 24; i++) tone(600 + 200 * (i % 7), 500, 0.05, 0.05, 'square', i * 0.07); }
  };
})();
