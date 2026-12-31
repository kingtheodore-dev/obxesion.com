// Pan: a behavioural menu. Tap opens or closes, double-tap sleeps, hold and drag moves.
const pan = $('#pan'), core = $('#core'), ring = $('#ring'), panel = $('#panel');
let open = false, awake = false, spin = -Math.PI / 2, spread = 0, tapTimer = 0, drag = null;
const pos = { x: 0, y: 0 }, home = { x: 0, y: 0 };
const toggle = v => { open = v; if (v) panel.hidden = true; };
const sleep = () => { open = false; awake = false; };
const dock = () => { const r = $('#panNav').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
function wake() {
  if (awake) return toggle(!open);
  Object.assign(pos, dock()); home.x = (innerWidth - 68) / 2; home.y = innerHeight * 0.4;
  awake = true; pan.hidden = false;
}
function show(title, html = '') {
  toggle(false);
  if (/privacy|terms/i.test(title)) html = '';
  panel.innerHTML = `<h2>${title}</h2>${html}`;
  panel.classList.add('left'); panel.classList.remove('full'); panel.hidden = false;
}
function settings() {
  show('Settings', `<label class="line">Theme inverter<input type="checkbox" class="sky" id="inv" ${root.classList.contains('inv') ? 'checked' : ''}></label>
  <p>Themes</p><div class="swatches">${THEMES.map(([n, a, b], i) => `<button data-t="${i}" aria-pressed="${i === theme}"><i style="background:linear-gradient(135deg,${a},${b})"></i>${n}</button>`).join('')}</div>
  <label class="line">Sound<input type="checkbox" class="sw" id="snd" ${$('#sound').getAttribute('aria-checked') === 'true' ? 'checked' : ''}></label>
  <button id="law">Privacy &amp; Terms</button>`);
  $('#inv').onchange = e => invert(e.target.checked);
  $('#snd').onchange = () => $('#sound').click();
  $('#law').onclick = () => show('Privacy & Terms');
  panel.querySelectorAll('[data-t]').forEach(b => (b.onclick = () => { setTheme(+b.dataset.t); settings(); }));
}
const items = [['Sleep', '🌙', sleep], ['Invert', '🌓', () => invert()], ['Themes', '🎨', () => settings()], ['Settings', '⚙️', () => settings()], ['Quick Actions', '⚡', () => show('Quick Actions', `<div class=\"pan-actions\"><button data-go=\"top\">Back to top</button><button data-go=\"work\">Explore projects</button><button data-go=\"about\">About Øb_xesión</button><button data-go=\"games\">Open games</button></div>` )], ['Guide Me', '✦', () => show('Guide Me', '<p>Pan is your intelligent navigation companion. Open the side dock, choose a destination, or ask Pan to guide you back to the top.</p><p>Use the themes and settings to shape the experience without losing readability.</p>')]].map(([label, icon, fn]) => {
  const b = ring.appendChild(document.createElement('button'));
  b.innerHTML = `<span>${icon}</span>${label}`; b.onclick = e => { e.stopPropagation(); fn(); }; b.hidden = true; return b;
});
core.onpointerdown = e => { core.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, dx: pos.x - e.clientX, dy: pos.y - e.clientY, moved: false }; };
core.onpointermove = e => {
  if (!drag) return;
  drag.moved ||= Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8;
  if (drag.moved) { home.x = pos.x = e.clientX + drag.dx; home.y = pos.y = e.clientY + drag.dy; }
};
const tap = () => {
  if (tapTimer) { clearTimeout(tapTimer); tapTimer = 0; return sleep(); }
  tapTimer = setTimeout(() => { tapTimer = 0; toggle(!open); }, 260);
};
core.onpointerup = () => { if (drag && !drag.moved) tap(); drag = null; };
core.onpointercancel = () => (drag = null);
core.onclick = e => { if (e.detail === 0) toggle(!open); };
core.oncontextmenu = e => e.preventDefault();
$('#panNav').onclick = wake;
let suppressSettingsClick = false;
$('#setNav').onclick = () => { if (suppressSettingsClick) { suppressSettingsClick = false; return; } settings(); };
// Long-press the settings control and drag vertically to reposition the entire dock.
let navHold = null, navMoved = false;
$('#setNav').addEventListener('pointerdown', e => { navMoved = false; navHold = { id:e.pointerId, y:e.clientY, start:($('#setNav').getBoundingClientRect().top + $('#setNav').getBoundingClientRect().height/2) }; $('#setNav').setPointerCapture(e.pointerId); });
$('#setNav').addEventListener('pointermove', e => { if (!navHold || e.pointerId !== navHold.id || Math.abs(e.clientY-navHold.y)<5 && !navMoved) return; navMoved = true; const y = Math.max(105,Math.min(innerHeight-105,navHold.start + e.clientY-navHold.y)); root.style.setProperty('--dock-center-y', y+'px'); store('dockY', Math.round(y)); });
$('#setNav').addEventListener('pointerup', e => { if (navMoved) { suppressSettingsClick = true; setTimeout(() => suppressSettingsClick = false, 120); } navHold = null; });
$('#setNav').addEventListener('pointercancel', () => navHold = null);
panel.addEventListener('click', e => { const b=e.target.closest('[data-go]'); if(!b)return; const go=b.dataset.go; panel.hidden=true; if(go==='top') scrollTo({top:0,behavior:'smooth'}); else if(go==='games') location.hash='games'; else document.getElementById(go==='work'?'work':'about')?.scrollIntoView({behavior:'smooth'}); });
const savedDockY = store('dockY'); if(savedDockY) root.style.setProperty('--dock-center-y', savedDockY+'px');
const prompt = document.createElement('aside'); prompt.id='panTopPrompt'; prompt.innerHTML='<span class=\"pan-face\">✦</span><div><b>Pan</b><p>Would you like to go back up?</p><button data-answer=\"yes\">👆 Yes</button><button data-answer=\"no\">No, thanks</button></div>'; document.body.append(prompt);
prompt.addEventListener('click',e=>{const a=e.target.closest('[data-answer]');if(!a)return;if(a.dataset.answer==='yes')scrollTo({top:0,behavior:'smooth'});prompt.classList.remove('show');});
let promptDismissed=false; addEventListener('scroll',()=>{if(scrollY<500){prompt.classList.remove('show');promptDismissed=false;}else if(!promptDismissed)prompt.classList.add('show');},{passive:true});
prompt.addEventListener('click',e=>{if(e.target.closest('[data-answer=\"no\"]'))promptDismissed=true;});
document.addEventListener('pointerdown', e => { if (!panel.hidden && !e.target.closest('#panel,.nav,#ring,#page footer')) setTimeout(() => (panel.hidden = true), 60); });
document.querySelectorAll('[data-page]').forEach(b => (b.onclick = () => {
  const p = b.dataset.page;
  $('.dock .on')?.classList.remove('on'); b.classList.add('on'); panel.hidden = true;
  if (p === 'Game') return (location.hash = 'games');
  if (location.hash) location.hash = '';
  setTimeout(() => (p === 'Home' ? scrollTo({ top: 0, behavior: 'smooth' }) : $('#work')?.scrollIntoView({ behavior: 'smooth' })), 50);
}));
(function loop(ms = 0) {
  requestAnimationFrame(loop);
  if (pan.hidden) return;
  const d = dock(), m = open ? 150 : 70;
  const goal = awake ? { x: Math.max(m, Math.min(innerWidth - m, home.x)), y: Math.max(m, Math.min(innerHeight - m, home.y)) } : d;
  const k = drag?.moved ? 1 : 0.13;
  pos.x += (goal.x - pos.x) * k; pos.y += (goal.y - pos.y) * k;
  const near = !awake && Math.hypot(d.x - pos.x, d.y - pos.y) < 8;
  if (near) pan.hidden = true;
  pan.style.transform = `translate(${pos.x}px,${pos.y}px) scale(${awake ? 1 : 0.2})`;
  Orb.draw(ms / 1000, !awake);
  spread += ((open ? 1 : 0) - spread) * 0.18;
  if (open) spin += 0.003;
  const R = Math.min(110, innerWidth / 2 - 40);
  items.forEach((b, i) => {
    const a = spin + i * Math.PI * 2 / items.length;
    b.hidden = near || spread < 0.05; b.style.opacity = spread;
    b.style.transform = `translate(${pos.x + Math.cos(a) * R * spread}px,${pos.y + Math.sin(a) * R * 1.2 * spread}px)`;
  });
})();
