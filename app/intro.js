(() => {
  const cv = document.getElementById('intro'), c = cv.getContext('2d');
  const TAU = Math.PI * 2, HOLD = 9.6, END = 11.8;
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = k => k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
  let W, H, R, t = 0, prev = null, cycle = 0, looping = false, introFinished = false;

  const dots = Array.from({ length: 850 }, (_, i) => ({
    ch: i & 1, a: rand(0, TAU), r: rand(1.12, 2.4), v: rand(0.3, 1.1),
    sx: rand(-0.6, 0.6), sy: rand(-0.6, 0.6), line: i % 2 ? 1 : -1, u: rand(-1, 1)
  }));
  function resize() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight; R = Math.min(W / 6, H / 6);
    cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
  }

  // Binary black hole. m = 0 is the hole, m = 1 is every digit pulled into an X.
  function hole(build, m, time) {
    const cx = W / 2, cy = H / 2;
    const place = (d, front) => {
      const a = d.a + time * d.v, s = Math.sin(a), halo = d.line < 0 && d.u < 0;
      if ((!halo && s > 0) !== front) return;
      const r = halo ? 1.05 + (d.r - 1) * 0.3 : d.r;
      let x = Math.cos(a) * r * R, y = s * r * R * (halo ? 1 : 0.18);
      const rot = -0.75, ox = x;
      x = x * Math.cos(rot) - y * Math.sin(rot); y = ox * Math.sin(rot) + y * Math.cos(rot);
      const k = ease(build);
      x = x * k + d.sx * W * (1 - k); y = y * k + d.sy * H * (1 - k);
      x += (d.u * R * 1.1 - x) * m; y += (d.u * R * 1.3 * d.line - y) * m;
      c.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(time * 2 + d.a));
      c.fillText(d.ch ? '1' : '0', cx + x, cy + y);
    };
    c.font = '9px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
    dots.forEach(d => place(d, false));
    c.globalAlpha = clamp(build * 2 - 1) * (1 - m);
    c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fillStyle = '#000'; c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 3; c.shadowColor = '#fff'; c.shadowBlur = 24; c.stroke(); c.shadowBlur = 0;
    c.fillStyle = '#fff';
    dots.forEach(d => place(d, true));
    c.globalAlpha = 1;
  }

  // The knotted black hole that stands in for the first O
  function knot(x, y, r, spin) {
    c.save(); c.translate(x, y); c.strokeStyle = c.fillStyle = '#fff';
    c.lineWidth = r * 0.16; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
    c.lineWidth = r * 0.09; c.beginPath(); c.arc(0, 0, r * 0.68, 0, TAU); c.stroke();
    c.rotate(-0.72);
    [[1.55, 0.3], [1.38, 0.17]].forEach(([a, b]) => { c.beginPath(); c.ellipse(0, 0, r * a, r * b, 0, 0, TAU); c.stroke(); });
    for (let i = 0; i < 9; i++) {
      const a = spin + i * 0.7;
      c.beginPath(); c.arc(Math.cos(a) * r * 1.4, Math.sin(a) * r * 0.85, r * 0.04, 0, TAU); c.fill();
    }
    c.restore();
  }

  // Returns each letter's position for one of the two typefaces
  function layout(text, family) {
    c.font = `600 100px ${family}`;
    const size = Math.min(100 * W * 0.86 / c.measureText(text).width, 62);
    c.font = `600 ${size}px ${family}`;
    let x = W / 2 - c.measureText(text).width / 2;
    return { size, font: c.font, items: [...text].map(ch => { const w = c.measureText(ch).width, o = { ch, x: x + w / 2, w }; x += w; return o; }) };
  }
  function word(l, spread, suck, time) {
    c.font = l.font; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const O = l.items[0], X = l.items.find(i => i.ch.toLowerCase() === 'x'), y = H / 2;
    l.items.forEach((it, i) => {
      if (i === 0 && l.knot) return;
      let x = X.x + (it.x - X.x) * spread + (W / 2 - X.x) * (1 - spread), yy = y, s = 1;
      const q = ease(clamp(suck * 1.6 - i * 0.06));
      const dx = (x - O.x) * (1 - q), a = q * 5;
      x = O.x + dx * Math.cos(a); yy = y + dx * Math.sin(a) * 0.5; s = 1 - q;
      c.save(); c.globalAlpha = it === X ? 1 : clamp(spread * 2); c.translate(x, yy); c.scale(s, s); c.rotate(a); c.fillText(it.ch, 0, 0); c.restore();
    });
    if (l.knot) {
      const grow = suck < 0.75 ? 1 + suck : 1.75 * (1 - (suck - 0.75) * 4);
      knot(O.x, y, l.size * 0.38 * Math.max(0, grow), time * (2 + suck * 12));
    }
  }

  function glitch(k) {
    const d = cv.width / W;
    for (let i = 0; i < 9; i++) {
      const y = rand(H * 0.38, H * 0.62), h = rand(3, 16), off = rand(-30, 30) * k;
      c.drawImage(cv, 0, y * d, cv.width, h * d, off, y, W, h);
      c.fillStyle = i % 2 ? '#0ff5' : '#f0f5'; c.fillRect(rand(0, W), y, rand(20, 90), 2);
    }
  }

  const spring = k => k >= 1 ? 1 : 1 - Math.exp(-6 * k) * Math.cos(9 * k);
  let bits = [];
  const burst = () => {
    bits = Array.from({ length: 160 }, () => {
      const u = rand(-2, 2) * R, side = Math.random() < 0.5 ? -1 : 1, v = rand(60, 420);
      return { x: W / 2 + u, y: H / 2 + u, vx: side * v * 0.7 + rand(-40, 40), vy: -side * v * 0.7 + rand(-40, 40), life: rand(0.5, 1.6), hue: rand(190, 320) };
    });
  };
  function physics(dt) {
    bits = bits.filter(p => (p.life -= dt) > 0);
    for (const p of bits) {
      const dx = W / 2 - p.x, dy = H / 2 - p.y, pull = 260 / Math.max(40, Math.hypot(dx, dy));
      p.vx = (p.vx + dx * pull * dt) * 0.97; p.vy = (p.vy + dy * pull * dt) * 0.97;
      p.x += p.vx * dt; p.y += p.vy * dt;
      c.strokeStyle = `hsla(${p.hue},100%,75%,${Math.min(1, p.life)})`; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04); c.stroke();
    }
  }
  const half = document.createElement('canvas');
  function slice(off) {                       // both halves slide apart along the "\" cut
    half.width = cv.width; half.height = cv.height; half.getContext('2d').drawImage(cv, 0, 0);
    c.clearRect(0, 0, W, H);
    [1, -1].forEach(s => {
      c.save(); c.beginPath(); c.moveTo(W / 2 - H, H / 2 - H); c.lineTo(W / 2 + H, H / 2 + H); c.lineTo(W / 2 + s * H * 2, H / 2 - s * H * 2); c.clip();
      c.drawImage(half, -s * off, -s * off, W, H); c.restore();
    });
  }

  const cues = [[0, 'gather'], [3.4, 'slash'], [4.8, 'reveal'], [7.1, 'glitch'], [9.7, 'whoop']];
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = prev === null ? 0 : Math.min((now - prev) / 1000, 0.05); prev = now;
    const before = t;
    t += dt * 1.35;
    if (introFinished && !looping) t = HOLD;
    if (t >= END) {
      if (!introFinished) { introFinished = true; dispatchEvent(new Event('introfinish')); }
      if (looping) { t -= END; cycle++; }
      else t = HOLD;
    }
    if (cycle === 0 && Sfx.ac.state === 'running') cues.forEach(([at, name]) => { if ((before < at || (at === 0 && before === 0)) && t > at) Sfx[name](); });

    const time = now / 1000;
    // motion blur: fade the last frame instead of wiping it
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = 'rgba(0,0,0,.42)'; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'source-over';
    FXstate.hole = clamp(t / 2.5) * (1 - clamp((t - 3.8) / 0.8));
    FXstate.slash = t > 3.4 ? clamp(1 - (t - 3.4) / 1.4) : 0;
    if (before < 3.45 && t >= 3.45) burst();
    if (t < 4.6) {
      const split = t > 3.55 && t < 3.9;
      hole(clamp(t / 2.5), ease(clamp((t - 3.8) / 0.8)), time);
      if (split) slice(Math.sin((t - 3.55) / 0.35 * Math.PI) * 18);
      if (t > 3.4) {                         // the slash
        const k = ease(clamp((t - 3.4) / 0.2)), L = R * 2.6;
        c.strokeStyle = '#fff'; c.lineWidth = 6 * (1 - clamp((t - 4.2) / 0.4)) + 0.1; c.shadowColor = '#fff'; c.shadowBlur = 20;
        c.beginPath(); c.moveTo(W / 2 - L * 0.7, H / 2 - L * 0.7); c.lineTo(W / 2 + L * (1.4 * k - 0.7), H / 2 + L * (1.4 * k - 0.7)); c.stroke(); c.shadowBlur = 0;
      }
    } else if (t < 7.45) {
      word(layout('OBXESION', 'Michroma, sans-serif'), spring(clamp((t - 4.8) / 1.3)), 0, time);
      if (t > 7.1) glitch(1);
    } else {
      const l = layout('Øb_xesión', 'Jost, sans-serif'); l.knot = true;
      word(l, 1, clamp((t - 9.7) / 1.9), time);
      if (t < 7.9) glitch(1);
    }
    physics(dt);
  }

  document.getElementById('loop').onclick = e => {
    looping = !looping;
    e.currentTarget.setAttribute('aria-checked', looping);
    if (looping && t === HOLD) t += 0.002;
  };
  const sound = document.getElementById('sound');
  sound.onclick = () => {
    const on = sound.getAttribute('aria-checked') !== 'true';
    sound.setAttribute('aria-checked', on); Sfx.mute(!on); Sfx.ac.resume();
  };
  // Phones block audio until a touch: the first tap replays the intro with sound.
  if (Sfx.ac.state !== 'running') addEventListener('pointerup', e => {
    Sfx.ac.resume().then(() => {
      if (!e.target.closest('button') && cycle === 0) t = 0;
    });
  }, { once: true });

  addEventListener('resize', resize);
  resize();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) t = HOLD;
  requestAnimationFrame(frame);
})();

setTimeout(() => dispatchEvent(new Event('introfinish')), 12000);
