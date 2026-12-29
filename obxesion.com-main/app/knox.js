// Knox: a pseudo-3D black hole with eyes, drawn on a canvas.
const Knox = (() => {
  const cv = document.getElementById('orb'), c = cv.getContext('2d');
  const dpr = Math.min(devicePixelRatio || 1, 2), TAU = Math.PI * 2;
  cv.width = cv.height = 300 * dpr;
  const dots = Array.from({ length: 420 }, () => ({
    a: Math.random() * TAU, r: 64 + Math.random() ** 2 * 60, y: (Math.random() - 0.5) * 8
  }));
  const bits = ['x = 2t / (4 + e²)', 'Σ n²', '{ "status": "ready" }', '01101', 'θ → 0.73', 'CAM: stable'];
  const look = { x: 0, y: 0, tx: 0, ty: 0, next: 0, blink: 0 };

  function disk(t, front) {
    for (const d of dots) {
      const a = d.a + t * 40 / d.r, z = Math.sin(a) * d.r;
      if ((z > 0) !== front) continue;
      const x = Math.cos(a) * d.r, y = z * 0.75 + d.y, k = 1 + z / 400;
      c.fillStyle = `hsla(${255 + x * 0.65},95%,70%,${front ? 0.9 : 0.5})`;
      c.fillRect(x * k, y * k + x * 0.12, 1.8 * k, 1.8 * k);
    }
  }
  function hud(t) {
    c.strokeStyle = '#cfd4ff55'; c.lineWidth = 1;
    [[82, 1, [40, 8]], [96, -0.6, [3, 5]], [112, 0.35, [70, 30, 4, 12]], [130, -0.2, [1, 9]]].forEach(([r, s, dash]) => {
      c.setLineDash(dash); c.beginPath(); c.arc(0, 0, r, t * s, t * s + 5.2); c.stroke();
    });
    c.setLineDash([]);
    c.font = '9px monospace';
    bits.forEach((text, i) => {                       // little windows that pop in and out
      const life = (t * 0.25 + i * 0.37) % 1, a = i * TAU / bits.length - 1.2;
      c.globalAlpha = Math.max(0, Math.sin(life * Math.PI * 2));
      const w = c.measureText(text).width + 10, x = Math.cos(a) * 105 - w / 2, y = Math.sin(a) * 122;
      c.strokeRect(x, y - 10, w, 16);
      c.fillStyle = '#dfe3ff'; c.fillText(text, x + 5, y + 1);
      c.globalAlpha = 1;
    });
  }
  function eyes(t, asleep) {
    if (t > look.next) {
      look.tx = Math.random() * 14 - 7; look.ty = Math.random() * 10 - 5;
      look.next = t + 1 + Math.random() * 2.5; look.blink = t + 0.18;
    }
    look.x += (look.tx - look.x) * 0.12; look.y += (look.ty - look.y) * 0.12;
    const open = asleep || t < look.blink ? 0.1 : 1;
    const h = 30 * open * (Voice.speaking ? 0.8 + 0.2 * Math.sin(t * 16) : 1);
    [[-20, '#ff9ae8'], [20, '#8fe8ff']].forEach(([x, col]) => {
      c.save(); c.translate(x + look.x, look.y - 2); c.shadowColor = c.fillStyle = col; c.shadowBlur = 14;
      c.beginPath(); c.roundRect(-9, -h / 2, 18, h, Math.min(8, h / 2)); c.fill();
      if (open === 1) { c.shadowBlur = 0; c.fillStyle = '#10081c'; c.fillRect(-2 + look.x / 3, -h / 4, 6, 8); }
      c.restore();
    });
  }
  return {
    draw(t, asleep) {
      c.setTransform(dpr, 0, 0, dpr, 150 * dpr, 150 * dpr);
      c.clearRect(-150, -150, 300, 300);
      hud(t); disk(t, false);
      const g = c.createLinearGradient(-58, 0, 58, 0);
      g.addColorStop(0, '#ff5fa8'); g.addColorStop(0.5, '#a866ff'); g.addColorStop(1, '#3fb8ff');
      c.beginPath(); c.arc(0, 0, 56, 0, TAU);
      c.fillStyle = '#000'; c.shadowColor = '#a866ff'; c.shadowBlur = 30 + 8 * Math.sin(t * 2); c.fill();
      c.strokeStyle = g; c.lineWidth = 6; c.stroke(); c.shadowBlur = 0;
      disk(t, true); eyes(t, asleep);
    }
  };
})();
