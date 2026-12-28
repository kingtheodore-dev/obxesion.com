// Knox's voice: a calm British-leaning synth voice with a soft start-up chirp.
const Voice = {
  voice: 0.95, fx: 0.5, pitch: 0.82, rate: 1.02, speaking: false, muted: false, ctx: null,
  unlock() { this.ctx ||= new (window.AudioContext || window.webkitAudioContext)(); this.ctx.resume(); },
  beep(...notes) {
    if (!this.ctx || !this.fx || this.muted) return;
    notes.forEach((f, i) => {
      const t = this.ctx.currentTime + i * 0.07, o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.frequency.value = f;
      g.gain.setValueAtTime(this.fx * 0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + 0.2);
    });
  },
  pick() {
    const all = speechSynthesis.getVoices();
    const mine = all.find(v => v.name === this.chosen);
    if (mine) return mine;
    const gb = all.filter(v => /en[-_]GB/i.test(v.lang));
    return gb.find(v => /male|daniel|ryan|george|rjs|gbd/i.test(v.name) && !/female/i.test(v.name)) || gb[0] || all.find(v => /^en/i.test(v.lang));
  },
  say(text) {
    if (!window.speechSynthesis || this.muted || this.off) return;
    speechSynthesis.cancel();
    this.beep(880, 1320);
    const u = (this.current = new SpeechSynthesisUtterance(text));
    const v = this.pick();
    const profile = window.OBX_KNOX_PROFILE || {};
    let pitch = this.pitch, rate = this.rate;
    if (profile.personality === 'adaptive') { if (/\?/.test(text)) pitch = Math.min(1.5, pitch + 0.08); if (String(text).length > 110) rate = Math.max(0.7, rate - 0.06); else if (/great|welcome|let.s|explore/i.test(text)) pitch = Math.min(1.5, pitch + 0.04); }
    else if (profile.personality === 'playful') { pitch = Math.min(1.5, pitch + 0.12); rate = Math.min(1.35, rate + 0.08); }
    else if (profile.personality === 'focused') { pitch = Math.max(0.5, pitch - 0.08); rate = Math.max(0.65, rate - 0.06); }
    else if (profile.personality === 'calm') rate = Math.max(0.65, rate - 0.06);
    if (v) u.voice = v;
    Object.assign(u, { lang: v?.lang || 'en-GB', volume: this.voice, pitch, rate });
    u.onstart = () => (this.speaking = true);
    u.onend = u.onerror = () => (this.speaking = false);
    setTimeout(() => this.current === u && speechSynthesis.speak(u), 120);
  },
  hush() { this.current = null; window.speechSynthesis?.cancel(); this.speaking = false; }
};
window.speechSynthesis?.getVoices();
