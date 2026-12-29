const $ = s => document.querySelector(s);
const knox = $('#knox'), core = $('#core'), ring = $('#ring'), talk = $('#talk'), panel = $('#panel');
const NAV = 68, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let state = 'docked', open = false, spread = 0, spin = -Math.PI / 2, scale = 0.1, last = 0, holding = false;
const pos = { x: 0, y: 0 }, home = { x: 0, y: 0 };

const dockPoint = () => {
  const r = $('#knoxNav').getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};
function target() {
  if (state === 'sleeping') return dockPoint();
  const pad = open ? Math.min(144, (innerWidth - NAV) / 2) : 62;
  return { x: clamp(home.x, pad, innerWidth - NAV - pad), y: clamp(home.y, open ? 160 : 70, innerHeight - (open ? 160 : 70)) };
}

/* ---------- guided conversation ---------- */
function ask(text, choices) {
  panel.hidden = true; talk.hidden = false;
  const line = talk.querySelector('p');
  clearInterval(ask.timer); let n = 0;
  ask.timer = setInterval(() => { line.textContent = text.slice(0, ++n); if (n >= text.length) clearInterval(ask.timer); }, 45);
  talk.querySelector('div').replaceChildren(...choices.map(([label, fn]) => button(label, fn)));
  Voice.say(text);
}
function button(label, fn) {
  const b = document.createElement('button');
  b.textContent = label;
  b.onclick = () => { Voice.beep(520, 780); fn(); };
  return b;
}
const done = () => { talk.hidden = true; Voice.hush(); };
const intro = () => ask('Hi, welcome! I am Knox. Would you like me to show you around?', [['Show me', () => tour(0)], ['Not now', done]]);
const steps = [
  'Pull the handle on the right for the menu. The gear opens Settings, with your account and music.',
  'Tap me to open my menu. Tap me again to close it.',
  'Press, hold and drag me to put me anywhere you like.',
  'When you want some space, choose Sleep and I will return to the bar.'
];
const tour = i => ask(steps[i], i < steps.length - 1 ? [['Next', () => tour(i + 1)], ['Stop', done]] : [['Got it', done]]);

/* ---------- panels ---------- */
function show(title, html = '<p>Placeholder. Coming soon.</p>') {
  done(); toggle(false);
  panel.innerHTML = `<h2>${title}</h2>${html}<div></div>`;
  panel.querySelector('div:last-child').append(button('Close', () => (panel.hidden = true)));
  panel.hidden = false;
  Voice.say(title);
}
const slider = (label, key, min, max) =>
  `<label>${label}<input type="range" data-key="${key}" min="${min}" max="${max}" step="0.05" value="${Voice[key]}"></label>`;
panel.addEventListener('change', e => {
  const k = e.target.dataset.key;
  if (!k) return;
  Voice[k] = +e.target.value;
  if (k === 'fx') Voice.beep(660, 880); else Voice.say('Testing, one two.');
});

/* ---------- rotating menu ---------- */
const items = [
  ['Volume', '🔊', () => show('Volume settings', slider('Knox voice', 'voice', 0, 1) + slider('Sound effects', 'fx', 0, 1))],
  ['Knox', '🧠', () => knoxPage()],
  ['Account', '👤', () => show('Account')],
  ['JSON', '{ }', () => show('JSON', '<pre>{ "status": "ready",\n  "mode": "placeholder" }</pre>')],
  ['Tour', '✨', () => { toggle(false); intro(); }],
  ['Demo', '🧪', () => show('Demo buttons')],
  ['Sleep', '🌙', sleep]
];
items.forEach(([label, icon, fn]) => {
  const b = button('', fn);
  b.innerHTML = `<span>${icon}</span>${label}`;
  b.onpointerdown = () => (holding = true);
  b.hidden = true;
  ring.append(b);
});
addEventListener('pointerup', () => (holding = false));
addEventListener('pointercancel', () => (holding = false));

function toggle(v) {
  if (v === open) return;
  open = v;
  if (v) done(), (panel.hidden = true);
  Voice.beep(...(v ? [400, 600, 900] : [900, 500]));
}
function wake() {
  if (state === 'awake') return toggle(!open);
  Object.assign(pos, dockPoint());
  home.x = (innerWidth - NAV) / 2; home.y = innerHeight * 0.36;
  state = 'awake'; knox.hidden = false;
  Voice.beep(300, 450, 700, 1000);
  intro();
}
function sleep() {
  toggle(false); done(); panel.hidden = true;
  state = 'sleeping';
  Voice.beep(800, 500, 300);
}

/* ---------- tap vs. drag ---------- */
let drag = null;
core.onpointerdown = e => {
  core.setPointerCapture(e.pointerId);
  drag = { x: e.clientX, y: e.clientY, dx: pos.x - e.clientX, dy: pos.y - e.clientY, moved: false };
};
core.onpointermove = e => {
  if (!drag) return;
  drag.moved ||= Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8;
  if (!drag.moved) return;
  home.x = e.clientX + drag.dx; home.y = e.clientY + drag.dy;
  Object.assign(pos, target());
};
core.onpointerup = () => {
  if (drag && !drag.moved) toggle(!open);
  else if (drag) Object.assign(home, target());
  drag = null;
};
core.onpointercancel = () => (drag = null);
core.onclick = e => { if (e.detail === 0) toggle(!open); };   // keyboard
core.oncontextmenu = e => e.preventDefault();

/* ---------- navigation ---------- */
$('#knoxNav').onclick = () => { Voice.unlock(); wake(); };
let dockDrag = null, suppressSettingsClick = false;
const navDock = document.querySelector('.nav');
const setButton = $('#setNav');
setButton.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  dockDrag = { id:e.pointerId, startY:e.clientY, top:navDock.getBoundingClientRect().top, moved:false };
  setButton.setPointerCapture?.(e.pointerId);
});
setButton.addEventListener('pointermove', e => {
  if (!dockDrag || dockDrag.id !== e.pointerId) return;
  const dy = e.clientY - dockDrag.startY;
  if (Math.abs(dy) > 5) dockDrag.moved = true;
  if (!dockDrag.moved) return;
  const h = navDock.getBoundingClientRect().height;
  const top = Math.max(12, Math.min(innerHeight - h - 12, dockDrag.top + dy));
  navDock.style.top = `${top + h / 2}px`;
  navDock.style.setProperty('--dock-center-y', `${top + h / 2}px`);
  document.documentElement.style.setProperty('--dock-center-y', `${top + h / 2}px`);
  navDock.style.translate = '0 -50%';
  navDock.style.right = '0';
});
const finishDockDrag = e => {
  if (!dockDrag || dockDrag.id !== e.pointerId) return;
  suppressSettingsClick = dockDrag.moved;
  dockDrag = null;
};
setButton.addEventListener('pointerup', finishDockDrag);
setButton.addEventListener('click', e => { if (suppressSettingsClick) { e.preventDefault(); e.stopImmediatePropagation(); suppressSettingsClick = false; } }, true);
setButton.addEventListener('pointercancel', () => { dockDrag = null; });
setButton.onclick = () => {
  if (suppressSettingsClick) { suppressSettingsClick = false; return; }
  Voice.unlock(); show('Settings', '<div><button class="row" data-s="Account settings">Account settings</button><button class="row" data-s="Privacy policy">Privacy policy</button></div>');
};
panel.addEventListener('click', e => e.target.dataset.s && show(e.target.dataset.s));
document.querySelectorAll('[data-page]').forEach(b => b.onclick = () => {
  Voice.unlock(); Voice.beep(600);
  $('.dock .on').classList.remove('on'); b.classList.add('on');
  goPage(b.dataset.page);
  panel.hidden = true;
});

/* ---------- animation loop ---------- */
function frame(ms) {
  requestAnimationFrame(frame);
  const t = ms / 1000, dt = Math.min(t - last, 0.05); last = t;
  if (state === 'docked') return;
  const goal = target(), k = drag?.moved ? 1 : 1 - Math.exp(-8 * dt);
  pos.x += (goal.x - pos.x) * k; pos.y += (goal.y - pos.y) * k;
  scale += ((state === 'sleeping' ? 0.1 : 1) - scale) * (1 - Math.exp(-7 * dt));
  if (state === 'sleeping' && scale < 0.14) { state = 'docked'; knox.hidden = true; }
  const bob = drag ? 0 : Math.sin(t * 1.6) * 5;
  knox.style.transform = `translate(${pos.x}px,${pos.y + bob}px) scale(${scale})`;
  Knox.draw(t, state === 'sleeping');

  spread += ((open ? 1 : 0) - spread) * (1 - Math.exp(-10 * dt));
  if (open && !holding && !matchMedia('(prefers-reduced-motion: reduce)').matches) spin += dt * 0.18;
  const R = Math.min(110, (innerWidth - NAV) / 2 - 34);
  [...ring.children].forEach((b, i) => {
    const a = spin + i * Math.PI * 2 / items.length;
    b.hidden = spread < 0.05;
    b.style.opacity = spread;
    b.style.transform = `translate(${pos.x + Math.cos(a) * R * spread}px,${pos.y + Math.sin(a) * R * 1.2 * spread}px)`;
  });
}
requestAnimationFrame(frame);
