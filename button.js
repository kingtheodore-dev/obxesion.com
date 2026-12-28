(() => {
  const cv = document.getElementById('fx'), c = cv.getContext('2d'), btn = document.getElementById('glass');
  let born = null, hit = 0;
  btn.firstElementChild.innerHTML = '<circle cx="30" cy="30" r="14"/><path d="M14 46 46 14"/>';
  addEventListener('introdone', () => { born = performance.now(); btn.disabled = false; btn.classList.add('ready'); if (Sfx.ac.state === 'running') Sfx.chime(); }, { once: true });
  btn.onclick = () => {
    btn.disabled = true; Sfx.ac.resume(); Voice.unlock(); Sfx.scan(); btn.classList.add('lit'); hit = performance.now();
    setTimeout(() => {
      const a = btn.getBoundingClientRect(), z = document.getElementById('knoxNav').getBoundingClientRect();
      btn.animate([{ translate: '-50% -50%' }, { translate: `calc(-50% + ${z.x - a.x}px) calc(-50% + ${z.y - a.y}px)`, scale: 0.8, opacity: 0.2 }], { duration: 800, easing: 'cubic-bezier(.6,-.3,.2,1)', fill: 'forwards' }).onfinish = () => {
        document.documentElement.classList.add('armed'); document.documentElement.classList.remove('locked');
      };
    }, 1100);
  };
  (function frame(now = 0) {
    requestAnimationFrame(frame);
    if (born === null || document.documentElement.classList.contains('armed')) return;
    const W = cv.clientWidth, H = cv.clientHeight;
    if (cv.width !== W) { cv.width = W; cv.height = H; }
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'lighter';
    const t = (now - born) / 1000, boost = hit ? 3 : 1;
    for (let i = 0; i < 70; i++) {                       // orbiting flares
      const a = t * (0.6 + i % 5 * 0.25) * boost + i * 2.4, r = 36 + (i % 7) * 3 + (1 - Math.min(1, t)) * W;
      c.fillStyle = `hsl(${185 + i * 2.4},100%,72%)`;
      c.beginPath(); c.arc(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r * (0.55 + 0.4 * Math.sin(i)), i % 9 ? 0.9 : 2, 0, 7); c.fill();
    }
    for (let i = 0; i < 6; i++) {                        // flowing light ribbons
      const s = i % 2 ? 1 : -1, w = Math.sin(t * 1.4 * boost + i) * 30;
      const gr = c.createLinearGradient(W / 2, 0, W / 2 + s * W / 2, 0);
      gr.addColorStop(0, `hsla(${190 + i * 25},100%,70%,${hit ? 0.7 : 0.25})`); gr.addColorStop(1, 'transparent');
      c.strokeStyle = gr; c.lineWidth = 1.2; c.beginPath(); c.moveTo(W / 2 + s * 30, H / 2);
      c.bezierCurveTo(W / 2 + s * W * 0.18, H / 2 + w, W / 2 + s * W * 0.3, H / 2 - w * 1.4, W / 2 + s * W / 2, H / 2 + w); c.stroke();
    }
  })();
})();
