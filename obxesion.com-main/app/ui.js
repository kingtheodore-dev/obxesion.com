// Pull-out nav, focus veil, demo carousel and the games page.
const add = (tag, id, html = '') => { const el = document.createElement(tag); el.id = id; el.innerHTML = html; return document.body.appendChild(el); };
const veil = add('div', 'veil'), pull = add('button', 'pull');
pull.setAttribute('aria-label', 'Menu');
let drawer = false;
pull.onclick = () => { drawer = !drawer; Voice.unlock(); Voice.beep(drawer ? 700 : 400); };
document.querySelector('.nav').addEventListener('click', () => (drawer = false));
let sx = 0, sy = 0;
addEventListener('touchstart', e => ({ clientX: sx, clientY: sy } = e.touches[0]), { passive: true });
addEventListener('touchend', e => {
  const x = e.changedTouches[0].clientX, dx = x - sx, dy = e.changedTouches[0].clientY - sy;
  if (!root.classList.contains('armed') || Math.abs(dx) < 40 || Math.abs(dy) > Math.abs(dx)) return;
  if (dx < 0 && sx > innerWidth - 40) drawer = true;
  if (dx > 0 && drawer) drawer = false;
}, { passive: true });
veil.onclick = () => {
  if (!panel.hidden) panel.hidden = true;
  else if (open) toggle(false);
  else drawer = false;
};
(function sync() {
  requestAnimationFrame(sync);
  const busy = !panel.hidden || open || drawer;
  root.classList.toggle('held', busy);
  root.classList.toggle('drawer', drawer);
})();

// three demos on a turning stage; swipe to turn it yourself
const stage3d = document.getElementById('spin'), wheel = stage3d.firstElementChild;
let turn = 0, from = 0;
const rotate = d => (wheel.style.rotate = `y ${(turn += d) * -120}deg`);
let timer = setInterval(rotate, 3500, 1);
stage3d.addEventListener('pointerdown', e => (from = e.clientX));
stage3d.addEventListener('pointerup', e => {
  const dx = e.clientX - from;
  if (Math.abs(dx) < 30) return;
  clearInterval(timer); rotate(dx < 0 ? 1 : -1); Voice.beep(520); timer = setInterval(rotate, 3500, 1);
});

// games page: one playable game and two free slots
const arcade = add('main', 'arcade', `<h1>Games</h1><p><b id="score">0</b> / <span id="best">0</span> · <span id="timer">20</span>s</p><canvas id="play" width="320" height="380"></canvas><button class="pill" id="start">Play</button><div class="slot">Coming soon</div><div class="slot">Coming soon</div>`);
const pc = document.getElementById('play'), p = pc.getContext('2d');
let orb, score = 0, left = 0, lastGameTick = 0, best = +store('best') || 0;
document.getElementById('best').textContent = best;
const spawn = () => (orb = { x: 40 + Math.random() * 240, y: 40 + Math.random() * 300, vx: Math.random() * 4 - 2, vy: Math.random() * 4 - 2, r: Math.max(12, 28 - score) });
document.getElementById('start').onclick = () => { score = 0; left = 20; lastGameTick = performance.now(); document.getElementById('score').textContent = 0; document.getElementById('timer').textContent = left; spawn(); };
pc.onpointerdown = e => {
  const b = pc.getBoundingClientRect(), k = 320 / b.width;
  if (!left || Math.hypot((e.clientX - b.x) * k - orb.x, (e.clientY - b.y) * k - orb.y) > orb.r + 12) return;
  document.getElementById('score').textContent = ++score; Voice.beep(500 + score * 30);
  if (score > best) { document.getElementById('best').textContent = best = score; store('best', best); }
  spawn();
};
(function game() {
  requestAnimationFrame(game);
  if (!root.classList.contains('games')) return;
  p.fillStyle = '#05060c55'; p.fillRect(0, 0, 320, 380);
  if (!left || root.classList.contains('held')) return;
  const now = performance.now(); if (now - lastGameTick >= 1000) { const elapsed = Math.floor((now - lastGameTick) / 1000); left = Math.max(0, left - elapsed); lastGameTick += elapsed * 1000; document.getElementById('timer').textContent = left; }
  orb.x += orb.vx; orb.y += orb.vy;
  if (orb.x < orb.r || orb.x > 320 - orb.r) orb.vx *= -1;
  if (orb.y < orb.r || orb.y > 380 - orb.r) orb.vy *= -1;
  p.shadowBlur = 24; p.shadowColor = p.strokeStyle = THEMES[theme][1]; p.lineWidth = 4; p.fillStyle = '#000';
  p.beginPath(); p.arc(orb.x, orb.y, orb.r, 0, 7); p.fill(); p.stroke(); p.shadowBlur = 0;
  p.fillStyle = '#fff'; p.fillRect(0, 0, 320 * left / 20, 3);
})();

function route() {
  const games = location.hash === '#games';
  root.classList.toggle('games', games);
  if (games) { root.classList.add('armed'); root.classList.remove('locked'); scrollTo(0, 0); done(); }
}
addEventListener('hashchange', route);
addEventListener('popstate', route);
route();


// Fallback for browsers without CSS scroll-driven view timelines. Re-observe when Studio replaces page content.
(() => {
  if (CSS.supports('animation-timeline: view()')) return;
  const observed = new WeakSet();
  const apply = () => {
    const cards = document.querySelectorAll('#page .service-card');
    if ('IntersectionObserver' in window) {
      window.__obxServiceObserver ||= new IntersectionObserver(entries => {
        entries.forEach(entry => entry.target.classList.toggle('in-focus', entry.isIntersecting && entry.intersectionRatio > 0.42));
      }, { threshold:[0,.2,.42,.65,.85,1], rootMargin:'-8% 0px -8% 0px' });
      cards.forEach(card => { if (!observed.has(card)) { observed.add(card); window.__obxServiceObserver.observe(card); } });
    } else {
      const update = () => cards.forEach(card => {
        const rect=card.getBoundingClientRect(), visible=Math.max(0,Math.min(rect.bottom,innerHeight)-Math.max(rect.top,0));
        card.classList.toggle('in-focus', visible > rect.height*.42);
      });
      addEventListener('scroll',update,{passive:true}); addEventListener('resize',update); update();
    }
  };
  apply();
  const page=document.getElementById('page');
  if(page && 'MutationObserver' in window) new MutationObserver(apply).observe(page,{childList:true,subtree:true});
})();
