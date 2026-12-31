/* Knox's brain: handles site commands himself, asks the AI (if set up) for everything else */
(() => {
const ai = window.OBXAI, remote = ai.respond.bind(ai);
const go = id => () => { if (location.hash) location.hash = ''; setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 150); };
const invert = () => { const v = document.documentElement.classList.toggle('inv'); store('inv', +v); };
const rules = [
  [/^(hi|hey|hello|yo)\b/, 'Hey! Ask me to show the demos, play music or change the theme.'],
  [/^(help|what can you do)/, 'I can show demos, services, work or about, play or pause music, change or invert the theme, open settings, or go to sleep.'],
  [/\b(pause|stop)( the)? (music|song)/, 'Paused.', () => audio.pause()],
  [/\b(play|open)\b.*\b(music|song|player)/, 'Opening the player.', () => document.querySelector('#s-music') ? document.querySelector('#s-music').click() : (settings(), document.querySelector('#s-music').click())],
  [/\b(invert|light mode|dark mode)\b/, 'Flipped the colors.', invert],
  [/\b(change|next|new)\b.*\btheme/, 'New theme.', () => setTheme((theme + 1) % THEMES.length)],
  [/\bsettings\b/, 'Here are your settings.', () => settings()],
  [/\b(show|go to|see|open)\b.*\bdemo/, 'Here are the demos.', go('demos')],
  [/\b(services?|offer|what do you do)\b/, 'I build clothing brand, food ordering, portfolio and story websites, and create concept art.', go('services')],
  [/\b(show|go to|see|open)\b.*\b(work|projects?)/, 'Here is the work.', go('work')],
  [/\b(about|contact|reach)\b/, 'Here is how to reach us.', go('about')],
  [/\b(sleep|bye|goodbye)\b/, 'See you.', () => sleep()]
];
ai.respond = async (agent, message, context) => {
  const hit = rules.find(([re]) => re.test(message.toLowerCase().trim()));
  if (hit) { hit[2]?.(); return hit[1]; }
  if (ai.configured) return remote(agent, message, context);
  return 'I don’t know that one yet. Type “help” to see what I can do.';
};
const box = document.body.appendChild(document.createElement('div')); box.id = 'chat'; box.hidden = true;
box.innerHTML = '<div class="log" aria-live="polite"><p>What can I do for you?</p></div><form><input maxlength="1200" placeholder="Ask Knox" aria-label="Message Knox"><button>Send</button><button type="button" aria-label="Close chat">✕</button></form>';
const log = box.querySelector('.log'), input = box.querySelector('input');
const say = (text, me) => { const p = log.appendChild(document.createElement('p')); p.textContent = text; p.className = me ? 'me' : ''; log.scrollTop = 1e6; return p; };
box.querySelector('[type=button]').onclick = () => { box.hidden = true; Voice.hush(); };
box.querySelector('form').onsubmit = async e => {
  e.preventDefault(); const text = input.value.trim(); if (!text) return;
  input.value = ''; say(text, true); const wait = say('…');
  try { wait.textContent = await ai.respond('knox', text); Voice.say(wait.textContent); } catch { wait.textContent = 'I could not reach my AI service. Try again soon.'; }
};
items.unshift(['Chat', '💬', () => { toggle(false); done(); box.hidden = false; }]);
const b = button('', items[0][2]); b.innerHTML = '<span>💬</span>Chat'; b.hidden = true; b.onpointerdown = () => (holding = true); ring.prepend(b);
/* fluid motion: Knox leans and stretches as he moves */
const orb = document.getElementById('orb'); let lx = 0, v = 0;
(function lean() { requestAnimationFrame(lean); v += (pos.x - lx - v) * 0.15; lx = pos.x; const k = Math.max(-1, Math.min(1, v / 14)); orb.style.rotate = `${k * 14}deg`; orb.style.scale = `${1 + Math.abs(k) * 0.1} ${1 - Math.abs(k) * 0.08}`; })();
})();
