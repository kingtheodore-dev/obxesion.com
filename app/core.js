const root = document.documentElement, $ = s => document.querySelector(s);
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch {} };
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// name, colour A, colour B, background, motion
const THEMES = [['Network', '#59e6ff', '#9d7bff', '#06070d', 'net'], ['Liquid Chrome', '#dfe5ee', '#7d8797', '#111317', 'net'], ['Midas Gold', '#ffd46b', '#a9741d', '#120e04', 'fall'], ['Ember', '#ff6b3d', '#e0243f', '#1a0705', 'rise'], ['Xeno Green', '#a8ff60', '#1fbf8f', '#06140a', 'rise'], ['Strawberry', '#ff8fc4', '#ffd9ea', '#1d0a14', 'star']];
let theme = +store('theme') || 0;
function paint() {
  const [, a, b, bg] = THEMES[theme], inv = root.classList.contains('inv');
  root.dataset.theme = String(theme);
  Object.entries({ '--a': a, '--b': b, '--bgc': inv ? `color-mix(in srgb, ${a} 16%, #f4f5f8)` : bg, '--fg': inv ? '#141622' : '#f2f1fa' }).forEach(([k, v]) => root.style.setProperty(k, v));
}
function setTheme(i) { theme = THEMES[i] ? i : 0; store('theme', theme); paint(); }
function invert(v = !root.classList.contains('inv')) { root.classList.toggle('inv', v); store('inv', +v); paint(); }
setTheme(theme); invert(store('inv') === '1');

// To move to your backend, change API (e.g. 'https://your-app.onrender.com/api/content')
const API = 'data';
const getData = async name => { const r = await fetch(`${API}/${name}.json`, { cache: 'no-store' }); if (!r.ok) throw new Error(`${name}: ${r.status}`); return r.json(); };

addEventListener('introfinish', () => { root.classList.add('armed', 'entered'); root.classList.remove('locked'); setTimeout(() => dispatchEvent(new Event('resize')), 950); }, { once: true });
