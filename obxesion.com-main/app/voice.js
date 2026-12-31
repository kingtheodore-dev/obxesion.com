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
  hush() {
    this.seq = (this.seq || 0) + 1;          // cancels any say() still in flight
    this.request?.abort();
    this.current?.pause?.();
    window.speechSynthesis?.cancel();
    this.current = this.request = null;
    this.speaking = false;
  },
  async say(text) {
    if (!text || this.off || this.muted) return;

    this.hush();
    const turn = this.seq, request = (this.request = new AbortController());
    let audioUrl = null;
    this.beep(880, 1320);

    const profile = window.OBX_KNOX_PROFILE || {};
    const endpoint = window.OBX_TTS_URL || '/api/tts';
    const personality = profile.personality;

    const rate =
      personality === 'playful' ? 1.08 :
      personality === 'focused' ? 0.96 :
      personality === 'calm' ? 0.9 : 1.0;

    const pitch =
      personality === 'playful' ? 1.12 :
      personality === 'focused' ? 0.95 :
      personality === 'calm' ? 0.88 : 1.0;

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        signal: request.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          voice: this.voice,
          personality,
          rate,
          pitch,
        }),
      });

      if (!res.ok) throw new Error(`TTS request failed: ${res.status}`);

      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json();
        audioUrl = data.audioUrl || data.url || null;
      } else {
        const blob = await res.blob();
        audioUrl = URL.createObjectURL(blob);
      }

      if (!audioUrl) throw new Error('No audio returned from TTS backend');

      if (turn !== this.seq) return;          // a newer line replaced this one

      const audio = new Audio(audioUrl);
      audio.volume = this.voice;
      this.current = audio;
      this.speaking = true;

      await new Promise((resolve, reject) => {
        audio.onended = audio.onpause = resolve;
        audio.onerror = reject;
        audio.play().catch(reject);
      });

      if (turn === this.seq) { this.current = null; this.speaking = false; }
    } catch {
      // Fallback to browser SpeechSynthesis if backend TTS isn't wired up yet
      if (turn !== this.seq) return;
      if (!window.speechSynthesis) {
        this.speaking = false;
        return;
      }

      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const v = this.pick();
      if (v) u.voice = v;
      u.lang = v?.lang || 'en-GB';
      u.rate = this.rate * rate;
      u.pitch = this.pitch * pitch;
      u.volume = this.voice;

      u.onstart = () => {
        this.speaking = true;
      };
      u.onend = u.onerror = () => {
        if (turn === this.seq) this.speaking = false;
      };

      this.current = u;
      window.speechSynthesis.speak(u);
    } finally {
      if (audioUrl?.startsWith('blob:')) URL.revokeObjectURL(audioUrl);
    }
  }
};
window.speechSynthesis?.getVoices();
