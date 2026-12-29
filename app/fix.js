(() => {
  const html = document.documentElement, pg = document.getElementById('page');
  // every theme now tints the whole page, in normal and inverted mode
  const BG = ['#06070d', '#111317', '#14071f', '#04121f', '#0c0a22', '#120e04', '#140a12', '#041411', '#1a0b05', '#1d0a14', '#171503', '#07140a', '#020f1c'];
  const paint = () => {
    const inv = html.classList.contains('inv'), c = BG[theme] || BG[0];
    const want = inv ? `color-mix(in srgb, ${THEMES[theme][1]} 16%, #f4f5f8)` : c;
    if (html.style.getPropertyValue('--bgc') === want) return;
    html.style.setProperty('--bgc', want); html.style.setProperty('--fg', inv ? '#141622' : '#f2f1fa');
  };
  const base = setTheme;
  setTheme = i => { base(i); paint(); };
  new MutationObserver(paint).observe(html, { attributes: true, attributeFilter: ['class'] });
  paint();

  // settings and other panels close by tapping outside, so no Close button
  new MutationObserver(() => panel.querySelectorAll('button').forEach(b => b.textContent === 'Close' && b.remove())).observe(panel, { childList: true, subtree: true });
  document.addEventListener('pointerdown', e => { if (!panel.hidden && !e.target.closest('#panel,.nav')) setTimeout(() => (panel.hidden = true), 60); });

  // a dragged dock can still slide closed
  ['pointerup', 'pointercancel'].forEach(n => document.getElementById('setNav').addEventListener(n, () => (document.querySelector('.nav').style.translate = '')));

  // after the first cycle: shorter hero, and a spark leaves the black hole for the nav
  addEventListener('siteenter', () => {
    const r = document.getElementById('hero').getBoundingClientRect();
    html.classList.add('entered');
    setTimeout(() => dispatchEvent(new Event('resize')), 950);
    const dot = document.body.appendChild(document.createElement('div')); dot.id = 'emerge';
    const x = r.width / 2 - 27, y = r.height * 0.27 - 27;
    dot.style.left = x + 'px'; dot.style.top = y + 'px';
    dot.animate([{ scale: 0, offset: 0 }, { scale: 1.3, offset: 0.3 }, { translate: `${innerWidth - 20 - x - 27}px ${innerHeight / 2 - y - 27}px`, scale: 0.25 }], { duration: 1300, easing: 'cubic-bezier(.6,0,.2,1)' }).onfinish = () => dot.remove();
  });
})();
