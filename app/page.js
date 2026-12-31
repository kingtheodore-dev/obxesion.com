(() => {
const page = $('#page'), clamp = v => Math.max(0, Math.min(1, v));
const bgImg = u => u ? `style="background-image:url('${esc(u)}')"` : '';
const link = u => /^https?:\/\//.test(u) ? `href="${esc(u)}" target="_blank" rel="noopener"` : '';
const paras = t => String(t || '').split(/\n\s*\n/).map(p => `<p>${esc(p)}</p>`).join('');
const copy = t => `<div class="copy rv">${paras(t)}</div>`;
let offer, saturn, turn, angle = 0, last = 0;
function render(s, demos, offers, projects) {
  page.innerHTML = `<h1 class="rv">${esc(s.headline)}</h1>${copy(s.intro)}
  <section id="demos"><h2>Demos</h2><div class="stage3d"><div class="turn">${demos.map((x, i) => `<a style="--r:${i * 360 / demos.length}deg" ${link(x.liveUrl)}><span ${bgImg(x.imageUrl)}></span>${esc(x.title)}</a>`).join('')}</div></div></section>
  ${copy(s.afterDemos)}
  <section id="services" class="offer"><div class="pin"><h2>What I offer</h2><div class="back"></div>${offers.map((x, i) => `<article style="--i:${i}"><i ${bgImg(x.imageUrl)}></i><div><b>${esc(x.title)}</b><p>${esc(x.description)}</p></div></article>`).join('')}<div class="flap">What I offer</div></div></section>
  ${copy(s.beforeWork)}
  <section id="work"><h2>Work</h2><div class="saturn"><div class="band rear"></div><div class="band fore"></div><div class="planet"><i></i><i></i></div>${projects.map(x => `<figure><a ${link(x.liveUrl)}><span ${bgImg(x.imageUrl)}></span><figcaption>${esc(x.title)}</figcaption></a></figure>`).join('')}</div></section>
  ${copy(s.afterWork)}
  <section class="pan-guide" id="pan-guide"><h2>${esc(s.navGuideTitle || 'Meet Pan')}</h2><p>${esc(s.navGuideText || '')}</p><div class="guide-images">${(s.navGuideImages || []).filter(Boolean).map((u,i)=>`<figure><span style="background-image:url('${esc(u)}')"></span><figcaption>Pan navigation ${i+1}</figcaption></figure>`).join('')}</div></section>
  <section id="about"><h2>About</h2><div class="copy">${paras(s.about)}<h3>My story</h3>${paras(s.bio)}<h3>How I work</h3>${paras(s.process)}</div></section>
  <footer><h2>Øb_xesión</h2><p>${esc(s.footer)}</p><nav>${/^https?:/.test(s.contactUrl) ? `<a ${link(s.contactUrl)}>Socials</a>` : ''}<button data-l>Privacy &amp; Terms</button></nav><small>© ${new Date().getFullYear()} Øb_xesión</small></footer>`;
  page.querySelector('[data-l]').onclick = () => show('Privacy & Terms');
  offer = page.querySelector('.offer'); saturn = page.querySelector('.saturn'); turn = page.querySelector('.turn');
  const seen = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), { threshold: 0.1 });
  page.querySelectorAll('.rv').forEach(e => seen.observe(e));
  let from = null, moved = 0;
  const st = turn.parentNode;
  st.onpointerdown = e => { from = e.clientX; moved = 0; };
  st.onpointermove = e => { if (from !== null) { angle += (e.clientX - from) * 0.6; moved += Math.abs(e.clientX - from); from = e.clientX; } };
  st.onpointerup = st.onpointercancel = st.onpointerleave = () => (from = null);
  st.addEventListener('click', e => moved > 8 && e.preventDefault(), true);
}
window.loadPage = () => Promise.all(['site', 'demos', 'offerings', 'projects'].map(getData)).then(d => render(...d))
  .catch(e => { console.error(e); page.innerHTML = '<p>The page content did not load. Refresh to try again.</p>'; });
loadPage();
(function frame(ms = 0) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (ms - last) / 1000); last = ms;
  if (!offer?.isConnected || !offer.offsetHeight) return;
  angle += dt * 18; turn.style.transform = `rotateY(${angle}deg)`;
  const o = offer.getBoundingClientRect(), p = clamp(-o.top / (o.height - innerHeight)), cards = offer.querySelectorAll('article');
  offer.querySelector('.flap').style.transform = `perspective(600px) rotateX(${-35 * clamp(p * 6)}deg)`;
  cards.forEach((c, i) => {
    const q = clamp(p * (cards.length + 1) - i), top = 11 + i * Math.min(14, 68 / cards.length);
    c.style.top = `${82 + (top - 82) * q}svh`; c.style.opacity = q > 0.02 ? 1 : 0;
  });
  const figs = saturn.querySelectorAll('figure'), n = figs.length || 1, rx = Math.min(saturn.clientWidth * 0.4, 260);
  saturn.style.setProperty('--rx', rx + 'px');
  const spin = ms / 4500 - saturn.getBoundingClientRect().top / 260;
  figs.forEach((c, i) => {
    const a = spin + i * Math.PI * 2 / n, x = Math.cos(a) * rx, y = Math.sin(a) * rx * 0.4, t = -0.22;
    c.style.width = Math.max(48, Math.min(110, rx * 4.6 / n)) + 'px';
    c.style.transform = `translate(-50%,-50%) translate(${x * Math.cos(t) - y * Math.sin(t)}px,${x * Math.sin(t) + y * Math.cos(t)}px) scale(${0.85 + Math.sin(a) * 0.15})`;
    c.style.zIndex = Math.sin(a) > 0 ? 5 : 1;
  });
})();
})();
