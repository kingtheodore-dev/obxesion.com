// Serves the site. Uploads, messages and Studio login come in a later stage.
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' };
const hits = new Map();
// AI chat: set AI_KEY (and ALLOWED_ORIGIN if the pages are on another domain) on the host, never in the code.
async function chat(req, res) {
  const send = (code, body) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)); };
  if (process.env.ALLOWED_ORIGIN) res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return send(204, {});
  if (req.method !== 'POST' || !process.env.AI_KEY) return send(503, { error: 'AI not set up' });
  const hour = Math.floor(Date.now() / 36e5);
  if (hits.hour !== hour) { hits.clear(); hits.hour = hour; }
  const total = (hits.get('all') || 0) + 1; hits.set('all', total);
  if (total > 200) return send(429, { error: 'Hourly limit reached' });
  try {
    let raw = '';
    for await (const part of req) { raw += part; if (raw.length > 6000) return send(413, { error: 'Too long' }); }
    const { agent, message } = JSON.parse(raw);
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': process.env.AI_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: process.env.AI_MODEL || 'claude-haiku-5-5', max_tokens: 1000,
        system: `You are ${agent === 'knull' ? 'Knull, composed and confident' : 'Knox, curious and friendly'}, the guide on the Øb_xesión creative studio site. The studio offers clothing brand, food ordering, portfolio and story websites, and concept art. Answer briefly. Never invent prices or promises.`,
        messages: [{ role: 'user', content: String(message).slice(0, 1200) }] })
    });
    const data = await r.json(), reply = (data.content || []).map(c => c.text || '').join('').trim();
    send(reply ? 200 : 502, reply ? { reply } : { error: 'No reply' });
  } catch { send(502, { error: 'AI request failed' }); }
}
http.createServer((req, res) => {
  if (req.url === '/api/chat') return chat(req, res);
  let url;
  try { url = decodeURIComponent(req.url.split('?')[0]); } catch { url = '/bad'; }
  if (url.endsWith('/')) url += 'index.html';
  const file = path.join(ROOT, url), rel = path.relative(ROOT, file).split(path.sep).join('/');
  const ok = !rel.startsWith('..') && !rel.startsWith('app/server') && !rel.split('/').some(p => p.startsWith('.')) && TYPES[path.extname(file)];
  fs.readFile(ok ? file : '', (err, data) => {
    res.writeHead(err ? 404 : 200, { 'Content-Type': err ? 'text/plain' : ok });
    res.end(err ? 'Not found' : data);
  });
}).listen(process.env.PORT || 3000);
