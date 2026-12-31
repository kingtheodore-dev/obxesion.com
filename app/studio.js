// Hidden editor: open with #studio. The server checks the passcode.
(() => {
const view = document.body.appendChild(document.createElement('main'));
view.id = 'studio'; view.hidden = true;
const FILES = ['site', 'demos', 'offerings', 'projects'];
let code = '', name = 'site', data;
const call = (url, body) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-passcode': code }, body: JSON.stringify(body) });
function login(msg = '') {
  view.innerHTML = `<h2>Studio</h2><form><label>Passcode<input type="password" required></label><button>Open Studio</button><p>${msg}</p></form>`;
  view.querySelector('form').onsubmit = async e => {
    e.preventDefault(); code = view.querySelector('input').value;
    const r = await call('api/login', {}).catch(() => null);
    if (r?.ok) return load(name);
    code = ''; login(r?.status === 401 ? 'Wrong passcode.' : r?.status === 429 ? 'Too many tries. Wait an hour.' : 'Studio needs the Node server with STUDIO_PASSCODE set.');
  };
}
async function load(n) { name = n; data = await getData(n); draw(); }
const field = (i, k, v) => `<label>${k}<textarea data-i="${i}" data-k="${k}" rows="${String(v).length > 60 ? 5 : 1}">${esc(Array.isArray(v) ? v.join(', ') : v)}</textarea></label>`;
function draw() {
  const list = Array.isArray(data) ? data : [data];
  view.innerHTML = `<h2>Studio</h2><nav>${FILES.map(f => `<button data-f="${f}" aria-pressed="${f === name}">${f}</button>`).join('')}</nav>
  ${list.map((o, i) => `<fieldset>${Object.entries(o).filter(([k]) => k !== 'id').map(([k, v]) => field(i, k, v)).join('')}${Array.isArray(data) ? `<button data-up="${i}">Move up</button><button data-del="${i}">Remove</button>` : ''}</fieldset>`).join('')}
  ${Array.isArray(data) ? '<button id="add">Add item</button>' : ''}<button id="save">Save</button><button id="down">Download backup</button><button id="exit">Close</button><p role="status"></p>`;
}
view.oninput = e => { const { i, k } = e.target.dataset; if (!k) return; const o = Array.isArray(data) ? data[i] : data; o[k] = Array.isArray(o[k]) ? e.target.value.split(',').map(s => s.trim()).filter(Boolean) : e.target.value; };
view.onclick = async e => {
  const t = e.target, say = m => (view.querySelector('[role=status]').textContent = m);
  if (t.dataset.f) return load(t.dataset.f);
  if (t.dataset.up > 0) { const i = +t.dataset.up; [data[i - 1], data[i]] = [data[i], data[i - 1]]; draw(); }
  if (t.dataset.del && t.textContent === 'Remove') return (t.textContent = 'Tap again to remove');
  if (t.dataset.del) { data.splice(+t.dataset.del, 1); draw(); }
  if (t.id === 'add') { data.push({ id: `${name}-${Date.now()}`, title: 'New item', description: '', imageUrl: '', liveUrl: '', category: '', tags: [] }); draw(); }
  if (t.id === 'save') { const r = await call(`api/content/${name}`, data).catch(() => null); say(r?.ok ? 'Saved.' : 'Not saved. Check the server and try again.'); if (r?.ok) loadPage(); }
  if (t.id === 'down') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })); a.download = name + '.json'; a.click(); }
  if (t.id === 'exit') { code = ''; location.hash = ''; }
};
function route() {
  const on = location.hash === '#studio';
  view.hidden = !on; root.classList.toggle('studio', on);
  if (on) { root.classList.add('armed'); root.classList.remove('locked'); scrollTo(0, 0); code ? load(name) : login(); }
}
addEventListener('hashchange', route); route();
})();
