(() => {
  const html = document.documentElement, pg = document.getElementById('page'), nav = document.querySelector('.nav');
  const handle = document.getElementById('pull');
  nav.append(handle); // the handle is now part of the nav, so they always move together
  handle.addEventListener('click', e => e.stopPropagation());

  const add = (id, inner = '') => { const el = document.body.appendChild(document.createElement('div')); el.id = id; el.innerHTML = inner; el.hidden = true; return el; };
  const bubble = add('say'), dial = add('dial');
  const summon = (x, y) => {
    if (state !== 'awake') { Object.assign(pos, dockPoint()); state = 'awake'; knox.hidden = false; Voice.beep(300, 450, 700); }
    home.x = x; home.y = y; drawer = false;
  };

  /* Knox's ring: quick choices */
  const flip = id => () => document.getElementById(id).click();
  items.splice(0, items.length,
    ['Themes', '🎨', openDial],
    ['Invert', '🌓', () => { const v = html.classList.toggle('inv'); store('inv', +v); }],
    ['Voice', '🗣️', () => { Voice.off = !Voice.off; store('voff', +Voice.off); Voice.off ? Voice.hush() : Voice.say('Voice on.'); }],
    ['Sound', '🔊', flip('sound')], ['Loop', '🔁', flip('loop')],
    ['Account', '👤', () => { show('Account'); panel.classList.add('silver'); }],
    ['Tour', '✨', () => { toggle(false); intro(); }], ['Sleep', '🌙', sleep]);
  ring.replaceChildren(...items.map(([label, icon, fn]) => {
    const b = button('', fn); b.innerHTML = `<span>${icon}</span>${label}`;
    b.onpointerdown = () => (holding = true); b.hidden = true; return b;
  }));

  /* Theme dial: stays put, six at a time, swipe to spin, no blur */
  let first = 0, from = null;
  const chips = THEMES.map(([name, a, b], i) => {
    const c = dial.appendChild(document.createElement('button'));
    c.dataset.i = i; c.innerHTML = `<i style="background:linear-gradient(135deg,${a},${b})"></i>${name}`; return c;
  });
  function layDial() {
    const R = Math.min(128, innerWidth / 2 - 46);
    chips.forEach((c, i) => {
      const d = (i - first + chips.length) % chips.length, ang = (d * 60 - 90) * Math.PI / 180;
      c.hidden = d > 5; c.classList.toggle('on', i === theme);
      c.style.translate = `${pos.x + Math.cos(ang) * R}px ${pos.y + Math.sin(ang) * R * 1.15}px`;
    });
  }
  function openDial() {
    toggle(false); done(); panel.hidden = true;
    summon(innerWidth / 2, innerHeight / 2); Object.assign(pos, { x: innerWidth / 2, y: innerHeight / 2 });
    dial.hidden = false; layDial();
  }
  dial.onpointerdown = e => { from = { x: e.clientX, y: e.clientY }; };
  dial.onpointerup = e => {
    if (!from) return;
    const d = e.clientX - from.x + e.clientY - from.y, chip = e.target.closest('button');
    if (Math.hypot(e.clientX - from.x, e.clientY - from.y) > 30) first = (first + (d < 0 ? 1 : -1) * 2 + chips.length) % chips.length;
    else if (chip) { setTheme(+chip.dataset.i); Voice.beep(520, 780); }
    else { dial.hidden = true; if (Math.hypot(e.clientX - pos.x, e.clientY - pos.y) < 70) toggle(true); }
    from = null; if (!dial.hidden) layDial();
  };

  (function tick() { requestAnimationFrame(tick); if (!dial.hidden) layDial(); })();
})();
