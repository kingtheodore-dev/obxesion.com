/* Homepage, settings drawer, account and vinyl player */
(() => {
const pg = document.getElementById('page'), S = OBXStudio.store, root = document.documentElement;
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const live = a => (a || []).filter(x => !x.archived);
const img = u => u ? `style="background-image:url('${esc(u)}')"` : '';
const clamp01 = v => Math.max(0, Math.min(1, v));

const OFFER = [['Clothing brand website', 'A shop window for your label: collections, lookbook and product pages.'], ['Food ordering website', 'Your menu online, with a simple way for people to order.'], ['Custom portfolio', 'A personal site shaped around your work.'], ['Story and tribute pages', 'For a person, a movement, a life or any story you want to tell.'], ['Concept art', 'Original artwork and website concept art.']];
if (S.data.services[0]?.title === CONTENT.services[0]) { S.data.services = OFFER.map(([title, description], i) => ({ id: 'offer-' + i, title, description, image: '', archived: false })); S.save('New services'); }

let demos, spin, offer, saturn, ringCards;
function build() {
  if (pg.querySelector('[data-home]')) return;
  const d = S.data, ds = live(d.demos);
  pg.innerHTML = `<h1 data-home>${esc(d.site.head)}</h1>
  <section id="demos"><h2>Demos</h2><div class="stage3d"><div class="turn">${ds.map((x, i) => `<a style="--r:${i * 360 / ds.length}deg" ${/^https?:/.test(x.url) ? `href="${esc(x.url)}" target="_blank" rel="noopener"` : ''}><span ${img(x.image)}></span>${esc(x.title)}</a>`).join('')}</div></div></section>
  <section id="services" class="offer"><div class="pin"><h2>What I offer</h2><div class="back"></div>${live(d.services).map((x, i) => `<article style="--i:${i}"><i ${img(x.image)}></i><div><b>${esc(x.title)}</b><p>${esc(x.description)}</p></div></article>`).join('')}<div class="flap">What I offer</div></div></section>
  <section id="work"><h2>Work</h2><div class="saturn"><div class="band rear"></div><div class="band fore"></div><div class="planet"><i></i><i></i></div>${live(d.projects).map(x => `<figure><span ${img(x.image)}></span><figcaption>${esc(x.title)}</figcaption></figure>`).join('')}</div></section>
  <section id="about"><h2>About</h2><p class="big">${esc(d.site.about)}</p><div><h3>What I make</h3><p>Websites, interactive pieces, concept art and music.</p></div><div><h3>How I work</h3><p>We talk about your idea, I shape it, then we refine it together.</p></div><div><h3>Reach me</h3><p><a href="${esc(d.site.persona)}" target="_blank" rel="noopener">Find my socials on Persona CS</a></p></div></section>
  <footer><button data-l>Privacy &amp; Terms</button><small>© 2026 Øb_xesión</small></footer>`;
  pg.querySelector('[data-l]').onclick = () => show('Privacy Policy');
  demos = pg.querySelector('#demos'); spin = demos.querySelector('.turn'); offer = pg.querySelector('.offer'); saturn = pg.querySelector('.saturn'); ringCards = [...saturn.querySelectorAll('figure')];
  let from = null;
  spin.parentNode.onpointerdown = e => (from = e.clientX);
  spin.parentNode.onpointermove = e => { if (from !== null) { angle += (e.clientX - from) * 0.6; from = e.clientX; } };
  spin.parentNode.onpointerup = spin.parentNode.onpointercancel = () => (from = null);
}
let inRing = false, angle = 0, last = 0, px = innerWidth / 2, py = 0;
addEventListener('pointerdown', e => { px = e.clientX; py = e.clientY; });
addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; });
new MutationObserver(build).observe(pg, { childList: true }); build();

(function frame(ms = 0) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (ms - last) / 1000); last = ms;
  angle += dt * 18; spin.style.transform = `rotateY(${angle}deg)`;
  const H = innerHeight, o = offer.getBoundingClientRect(), p = clamp01(-o.top / (o.height - H)), cards = offer.querySelectorAll('article');
  offer.querySelector('.flap').style.transform = `perspective(600px) rotateX(${-35 * clamp01(p * 6)}deg)`;
  cards.forEach((c, i) => {
    const q = clamp01(p * (cards.length + 1) - i), top = 11 + i * Math.min(14, 68 / cards.length);
    c.style.top = `${82 + (top - 82) * q}svh`; c.style.opacity = q > 0.02 ? 1 : 0;
  });
  const W = saturn.clientWidth, n = ringCards.length || 1, rx = Math.min(W * 0.4, 260);
  const size = Math.max(40, Math.min(110, rx * 4.6 / n)), tilt = -0.22;
  saturn.style.setProperty('--rx', rx + 'px');
  const turn = ms / 4500 - saturn.getBoundingClientRect().top / 260;
  ringCards.forEach((c, i) => {
    const a = turn + i * Math.PI * 2 / n, x = Math.cos(a) * rx, y = Math.sin(a) * rx * 0.4, front = Math.sin(a) > 0;
    c.style.width = size + 'px';
    c.style.transform = `translate(-50%,-50%) translate(${x * Math.cos(tilt) - y * Math.sin(tilt)}px,${x * Math.sin(tilt) + y * Math.cos(tilt)}px) scale(${0.85 + Math.sin(a) * 0.15})`;
    c.style.zIndex = front ? 5 : 1;
  });
  const b = saturn.querySelector('.planet').getBoundingClientRect(), k = Math.atan2(py - b.y - b.height / 2, px - b.x - b.width / 2);
  saturn.querySelectorAll('.planet i').forEach(e => (e.style.translate = `${Math.cos(k) * 5}px ${Math.sin(k) * 5}px`));
  const seen = b.top < H * 0.8 && b.bottom > H * 0.2; if (seen && !inRing && state === 'awake' && !open && talk.hidden) sleep(); inRing = seen;
})();

/* panels */
const base = show;
show = (t, h) => {
  panel.classList.remove('left', 'full', 'silver');
  if (t === 'Account') h = '<p>Visitor accounts are not set up yet.</p><p class="links"><a data-go="Privacy Policy">Privacy Policy</a> and <a data-go="Terms of Service">Terms of Service</a></p><button data-go="studio">Studio</button>';
  base(t, h);
  if (/privacy|terms/i.test(t)) panel.classList.add('full');
  panel.querySelectorAll('[data-go]').forEach(b => (b.onclick = () => b.dataset.go === 'studio' ? (panel.hidden = true, location.hash = 'studio') : show(b.dataset.go)));
};
settings = () => {
  show('Settings', `<label class="line">Theme inverter<input type="checkbox" class="sky" id="inv" ${root.classList.contains('inv') ? 'checked' : ''}></label>
  <p>Theme</p><div class="swatches">${THEMES.map(([n, a, b], i) => `<button data-t="${i}" aria-label="${n}" title="${n}" style="background:linear-gradient(135deg,${a},${b})!important"></button>`).join('')}</div>
  <button id="s-music">Music</button><button id="s-knox">Knox</button><button id="s-acc">Account</button><button id="s-law">Privacy &amp; Terms</button>`);
  panel.classList.add('left');
  const id = x => document.getElementById(x);
  id('inv').onchange = e => { root.classList.toggle('inv', e.target.checked); store('inv', +e.target.checked); };
  panel.querySelectorAll('[data-t]').forEach(b => (b.onclick = () => setTheme(+b.dataset.t)));
  id('s-music').onclick = music; id('s-knox').onclick = knoxPage; id('s-acc').onclick = () => show('Account'); id('s-law').onclick = () => show('Privacy Policy');
};

/* music */
const db = () => new Promise((ok, no) => { const r = indexedDB.open('obx-music', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = no; });
const file = async (key, val) => { const t = (await db()).transaction('f', 'readwrite').objectStore('f'), r = val ? t.put(val, key) : t.get(key); return new Promise(ok => (r.onsuccess = () => ok(r.result))); };
const box = document.body.appendChild(document.createElement('div')); box.id = 'music'; box.hidden = true;
box.innerHTML = '<div class="card"><button data-m="x" aria-label="Close">✕</button><div class="deck"><div class="disc"></div><div class="arm"></div></div><p class="now">No songs yet. Add them in Studio.</p><a class="by" target="_blank" rel="noopener"></a><div class="keys"><button data-m="prev" aria-label="Previous">⏮</button><button data-m="play" aria-label="Play or pause">▶</button><button data-m="next" aria-label="Next">⏭</button><button data-m="loop" aria-pressed="false">Loop</button></div><input type="range" max="100" value="0" aria-label="Position"><div class="sp"></div></div>';
const $m = s => box.querySelector(s), seek = $m('input');
let at = 0, repeat = false, loaded = false; audio.loop = false; audio.volume = 0.6;
async function load(i, play) {
  const list = S.data.tracks || []; if (!list.length) return;
  at = (i + list.length) % list.length; loaded = true; const t = list[at];
  $m('.now').textContent = t.name; $m('.by').textContent = t.credit ? 'Creator' : ''; $m('.by').href = /^https?:/.test(t.credit) ? t.credit : '#';
  audio.pause(); $m('.sp').innerHTML = '';
  const sp = String(t.url).match(/open\.spotify\.com\/(?:intl-\w+\/)?(track|album|playlist)\/(\w+)/);
  if (sp) { $m('.sp').innerHTML = `<iframe src="https://open.spotify.com/embed/${sp[1]}/${sp[2]}" height="152" allow="autoplay; encrypted-media" title="Spotify player"></iframe>`; return; }
  const blob = t.key && await file(t.key);
  if (t.key && !blob && !t.url) { $m('.now').textContent = t.name + ' is not available on this device yet.'; return; }
  audio.src = blob ? URL.createObjectURL(blob) : t.url;
  if (play) audio.play().catch(() => {});
}
box.onclick = e => {
  const m = e.target.dataset.m;
  if (m === 'x' || e.target === box) box.hidden = true;
  if (m === 'prev' || m === 'next') load(at + (m === 'next' ? 1 : -1), true);
  if (m === 'play') !loaded ? load(0, true) : audio.paused ? audio.play().catch(() => {}) : audio.pause();
  if (m === 'loop') e.target.setAttribute('aria-pressed', (repeat = !repeat));
};
audio.onplay = audio.onpause = () => { box.classList.toggle('playing', !audio.paused); $m('[data-m=play]').textContent = audio.paused ? '▶' : '❚❚'; };
audio.onended = () => repeat ? audio.play() : load(at + 1, true);
audio.ontimeupdate = () => (seek.value = audio.currentTime / audio.duration * 100 || 0);
seek.oninput = () => { if (audio.duration) audio.currentTime = seek.value / 100 * audio.duration; };
function music() { panel.hidden = true; box.hidden = false; if (!loaded) load(0); }

/* music manager inside Studio */
const view = document.getElementById('portal-view');
function admin() {
  if (!view.querySelector('.studio-layout') || view.querySelector('#tracks')) return;
  const el = view.appendChild(document.createElement('section')); el.id = 'tracks'; el.className = 'studio-gate';
  el.innerHTML = `<h2>Music</h2><label>Song name<input id="t-name"></label><label>Creator link<input id="t-credit" type="url"></label><label>Song link or Spotify link<input id="t-url" type="url"></label><label>Or upload a file<input id="t-file" type="file" accept="audio/*"></label><button class="portal-action" id="t-add">Add song</button>${(S.data.tracks || []).map((t, i) => `<p>${esc(t.name)} <button class="danger-action" data-del="${i}">Remove</button></p>`).join('')}`;
  const v = x => el.querySelector('#t-' + x).value.trim();
  el.querySelector('#t-add').onclick = async () => {
    const f = el.querySelector('#t-file').files[0], name = v('name') || f?.name;
    if (!name || !(f || v('url'))) return alert('Add a name and a file or link.');
    const key = f ? 'song-' + Date.now() : ''; if (f) await file(key, f);
    (S.data.tracks ||= []).push({ name, credit: v('credit'), url: v('url'), key }); S.save('Added a song'); el.remove(); admin();
  };
  el.querySelectorAll('[data-del]').forEach(b => (b.onclick = () => { S.data.tracks.splice(+b.dataset.del, 1); S.save('Removed a song'); loaded = false; el.remove(); admin(); }));
}
new MutationObserver(admin).observe(view, { childList: true }); admin();

/* Knox's ring: only what's useful */
const keep = items.filter(([l]) => ['Themes', 'Invert', 'Voice', 'Tour', 'Sleep'].includes(l));
keep.splice(3, 0, ['Music', '🎵', () => { toggle(false); music(); }], ['Settings', '⚙️', () => settings()], ['Account', '👤', () => show('Account')]);
items.splice(0, items.length, ...keep);
ring.replaceChildren(...items.map(([l, icon, fn]) => { const b = button('', fn); b.innerHTML = `<span>${icon}</span>${l}`; b.onpointerdown = () => (holding = true); b.hidden = true; return b; }));
})();
