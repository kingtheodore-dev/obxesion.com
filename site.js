const C = CONTENT, root = document.documentElement, main = document.getElementById('page');
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch {} };
const HUES = ['#8b6cf0', '#f0705f', '#c9e84a', '#63d6c8', '#f2a93b', '#ef7fb4'];
main.innerHTML = `<h1 class="rv">${C.head}</h1>
<section id="work" data-say="Work. ${C.work.map(w => w.cat).join(', ')}."><h2 class="rv">Work</h2>${C.work.map((w, i) => `<figure class="rv"><span style="filter:hue-rotate(${i * 38}deg)${w.img ? `;background-image:url('${w.img}')` : ''}"></span><figcaption>${w.title}<small>${w.cat}</small></figcaption></figure>`).join('')}</section>
<section id="services" data-say="Services. ${C.services.join('. ')}. ${C.revival}"><h2 class="rv">Services</h2>${C.services.map((s, i) => `<details class="card" name="svc" style="--c:${HUES[i]};--i:${i}"><summary><b>0${i + 1}</b>${s}</summary><p>${s === 'Website Revival' ? C.revival : 'Details coming soon.'}</p></details>`).join('')}</section>
<section id="demos"><h2 class="rv">Demos</h2><div id="spin"><div>${C.demos.map((d, i) => `<a style="--i:${i}" ${d.url ? `href="${d.url}" target="_blank" rel="noopener"` : ''}><span ${d.img ? `style="background-image:url('${d.img}')"` : ''}></span>${d.title}</a>`).join('')}</div></div></section>
<section id="about" data-say="${C.head}"><h2 class="rv">About</h2><p class="rv">Øb_xesión</p></section>
<footer class="silver"><a class="knob" href="${C.instagram}" target="_blank" rel="noopener"><i></i>Instagram</a><a class="knob red" href="${C.persona}" target="_blank" rel="noopener"><i></i>persona.cs</a><button data-page2="Terms of Service">Terms</button><button data-page2="Privacy Policy">Privacy</button></footer>`;
main.querySelectorAll('[data-page2]').forEach(b => b.onclick = () => { show(b.dataset.page2); panel.classList.add('silver'); });

// scroll emergence
const seen = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), { threshold: 0.2 });
main.querySelectorAll('.rv').forEach(el => seen.observe(el));

// Knox offers to read; each section is read as it arrives
let reading = null, current = null;
const speakSection = s => { if (reading && s !== current) { current = s; ask(s.dataset.say, [['Stop', () => { reading = false; done(); }]]); } };
const narr = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting || !root.classList.contains('armed')) return;
  if (reading === null) { reading = false; ask('Shall I read it to you?', [['Read to me', () => { reading = true; speakSection(e.target); }], ['I’ll read', done]]); }
  else speakSection(e.target);
}), { rootMargin: '-45% 0px -45% 0px' });
main.querySelectorAll('[data-say]').forEach(s => narr.observe(s));
function goPage(p) {
  if (p === 'Game') return (location.hash = 'games');
  if (location.hash) history.pushState('', '', location.pathname);
  route(); document.getElementById(p === 'Home' ? 'hero' : 'demos').scrollIntoView({ behavior: 'smooth' });
}

// themes: name, two colours, motion style
const THEMES = [['Network', '#59e6ff', '#9d7bff', 'net'], ['Liquid Chrome', '#dfe5ee', '#7d8797', 'net'], ['Neon Synapse', '#b56bff', '#ff5ee6', 'net'], ['Cryo Core', '#8ff6ff', '#5b9dff', 'fall'], ['Whale Nebula', '#b9a2ff', '#6fd0ff', 'star'], ['Midas Void', '#ffd46b', '#a9741d', 'fall'], ['Witching Hour', '#ff8a3d', '#9b4dff', 'rise'], ['Crescent Lantern', '#6fe0b8', '#f0cd7c', 'star'], ['Boishakhi Bloom', '#ff6b3d', '#ffd23f', 'fall'], ['Strawberry Static', '#ff9ccb', '#ffd9ea', 'star'], ['Riot Signal', '#f7e733', '#ff3d5a', 'net'], ['Xeno Bloom', '#a8ff60', '#3de8cf', 'rise'], ['Abyss Drift', '#3fb6f0', '#5ff0c4', 'rise']];
let theme = +store('theme') || 0;
function setTheme(i) { theme = i; store('theme', i); root.style.setProperty('--a', THEMES[i][1]); root.style.setProperty('--b', THEMES[i][2]); }
setTheme(theme);
root.classList.toggle('inv', store('inv') === '1');

const bg = document.getElementById('bg'), g = bg.getContext('2d');
const pts = Array.from({ length: 55 }, () => [Math.random(), Math.random(), Math.random()]);
(function draw(ms = 0) {
  requestAnimationFrame(draw);
  if (bg.width !== innerWidth) { bg.width = innerWidth; bg.height = innerHeight; }
  const [, a, b, mode] = THEMES[theme], t = ms / 1000, W = bg.width, H = bg.height;
  g.clearRect(0, 0, W, H); g.font = '10px monospace';
  const P = pts.map(([x, y, z]) => {
    const dy = mode === 'rise' ? -t * (0.02 + z * 0.04) : mode === 'fall' ? t * (0.02 + z * 0.04) : t * 0.006 * (z - 0.5);
    return [((x + Math.sin(t * 0.2 + z * 9) * 0.03) % 1) * W, (((y + dy) % 1) + 1) % 1 * H, z];
  });
  P.forEach(([x, y, z], i) => {
    g.fillStyle = g.strokeStyle = i % 2 ? a : b;
    g.globalAlpha = mode === 'star' ? Math.abs(Math.sin(t + z * 20)) * 0.8 : 0.55;
    if (mode === 'net') {
      if (i % 3 === 0) g.fillText((t * 2 + z * 9 | 0) % 2 ? '1' : '0', x, y);
      for (const [u, v] of P.slice(i + 1)) if (Math.hypot(x - u, y - v) < 80) { g.globalAlpha = 0.18; g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke(); }
      g.globalAlpha = 0.6;
    }
    g.beginPath(); g.arc(x, y, 1 + z * 1.8, 0, 7); g.fill();
  });
})();

// settings, Knox page, music
const audio = new Audio(C.music); audio.loop = true; audio.volume = 0.35;
const sw = (id, label, on) => `<label class="line">${label}<input type="checkbox" class="sw" id="${id}" ${on ? 'checked' : ''}></label>`;
const on = (id, fn, ev = 'onchange') => (document.getElementById(id)[ev] = fn);
function settings() {
  show('Settings', `<label class="line">Theme Inverter<input type="checkbox" class="sky" id="inv" ${root.classList.contains('inv') ? 'checked' : ''}></label>
  <label>Theme<select id="th">${THEMES.map((t, i) => `<option value="${i}" ${i === theme ? 'selected' : ''}>${t[0]}</option>`).join('')}</select></label>
  <fieldset class="player"><legend>Music</legend><input type="file" accept="audio/*" id="file"><input type="url" id="url" placeholder="Music link"><button id="play">${audio.paused ? '▶' : '❚❚'}</button><input type="range" id="vol" max="1" step=".05" value="${audio.volume}"></fieldset>
  <button class="pill" id="kn">Knox</button> <button class="pill" id="acc">Account</button> <button class="pill" id="pv">Privacy Policy</button>`);
  panel.classList.add('silver');
  on('inv', e => { root.classList.toggle('inv', e.target.checked); store('inv', +e.target.checked); });
  on('th', e => setTheme(+e.target.value));
  const load = src => { audio.src = src; audio.play().catch(() => {}); document.getElementById('play').textContent = '❚❚'; };
  on('file', e => e.target.files[0] && load(URL.createObjectURL(e.target.files[0])));
  on('url', e => load(e.target.value));
  on('play', e => { if (!audio.src) return; audio.paused ? audio.play() : audio.pause(); e.target.textContent = audio.paused ? '❚❚' : '▶'; }, 'onclick');
  on('vol', e => (audio.volume = e.target.value), 'oninput');
  on('kn', knoxPage, 'onclick');
  on('acc', () => { show('Account'); panel.classList.add('silver'); }, 'onclick');
  on('pv', () => { show('Privacy Policy'); panel.classList.add('silver'); }, 'onclick');
}
function knoxPage() {
  const voices = window.speechSynthesis?.getVoices() || [];
  show('Knox', `${sw('von', 'Voice', !Voice.off)}
  <label>Voice type<select id="vs"><option value="">Default</option>${voices.map(v => `<option ${v.name === Voice.chosen ? 'selected' : ''}>${v.name}</option>`).join('')}</select></label>
  <label>Personality<select id="pe"><option value="">Choose</option><option value=".82,1.02">Calm</option><option value="1.15,1.15">Bright</option><option value=".6,.92">Deep</option></select></label>`);
  on('von', e => { Voice.off = !e.target.checked; store('voff', +Voice.off); if (Voice.off) Voice.hush(); });
  on('vs', e => { Voice.chosen = e.target.value; Voice.say('Voice changed.'); });
  on('pe', e => { if (!e.target.value) return; [Voice.pitch, Voice.rate] = e.target.value.split(',').map(Number); Voice.say('Personality changed.'); });
}
Voice.off = store('voff') === '1';
document.getElementById('setNav').onclick = () => { Voice.unlock(); Sfx.ac.resume(); settings(); };
new MutationObserver(() => panel.hidden && panel.classList.remove('silver')).observe(panel, { attributes: true, attributeFilter: ['hidden'] });

// a soft tick on every control
addEventListener('click', e => {
  if (!e.target.closest('button,a,input,select') || Sfx.ac.state !== 'running' || document.getElementById('sound').getAttribute('aria-checked') === 'false') return;
  const o = Sfx.ac.createOscillator(), v = Sfx.ac.createGain(), n = Sfx.ac.currentTime;
  o.frequency.setValueAtTime(1400, n); o.frequency.exponentialRampToValueAtTime(500, n + 0.06);
  v.gain.setValueAtTime(0.06, n); v.gain.exponentialRampToValueAtTime(0.001, n + 0.07);
  o.connect(v).connect(Sfx.ac.destination); o.start(n); o.stop(n + 0.08);
}, true);
