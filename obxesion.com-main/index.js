// Serves the site. Uploads, messages and Studio login come in a later stage.
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = __dirname;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' };
const hits = new Map();
// Voice and chat API. Keys stay on the host, never in the code.
// Set ALLOWED_ORIGIN if the pages are served from another domain.
async function api(req, res, handler) {
  const send = (code, body) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)); };
  if (process.env.ALLOWED_ORIGIN) res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  if (req.method !== 'POST') return send(405, { error: 'POST only' });
  const hour = Math.floor(Date.now() / 36e5);
  if (hits.hour !== hour) { hits.clear(); hits.hour = hour; }
  const total = (hits.get(req.url) || 0) + 1; hits.set(req.url, total);
  if (total > 200) return send(429, { error: 'Hourly limit reached' });
  try {
    let raw = '';
    req.setEncoding('utf8');
    for await (const part of req) { raw += part; if (raw.length > 6000) return send(413, { error: 'Too long' }); }
    let body;
    try { body = JSON.parse(raw) || {}; } catch { return send(400, { error: 'Bad JSON' }); }
    await handler(body, res, send);
  } catch (error) {
    console.error(req.url, error.message);
    if (!res.headersSent) send(502, { error: 'Request failed' });
  }
}

// No language-model provider is present in this code base. Add one here and reply with send(200, { reply }).
async function chat(body, res, send) {
  send(503, { error: 'AI not set up' });
}

async function tts({ text }, res, send) {
  const { ELEVENLABS_API_KEY: key, ELEVENLABS_VOICE_ID: voice, ELEVENLABS_MODEL_ID: model } = process.env;
  if (!key || !voice) return send(503, { error: 'Voice not set up' });
  const line = String(text || '').slice(0, 1200).trim();
  if (!line) return send(400, { error: 'No text' });
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'xi-api-key': key, Accept: 'audio/mpeg' },
    body: JSON.stringify({ text: line, model_id: model || 'eleven_multilingual_v2' }),
    signal: AbortSignal.timeout(20000),
  });
  if (!r.ok) throw new Error(`ElevenLabs ${r.status}: ${(await r.text()).slice(0, 300)}`);
  const audio = Buffer.from(await r.arrayBuffer());
  res.writeHead(200, { 'Content-Type': r.headers.get('content-type') || 'audio/mpeg' });
  res.end(audio);
}

const ROUTES = { '/api/chat': chat, '/api/tts': tts };
http.createServer((req, res) => {
  if (Object.hasOwn(ROUTES, req.url)) return api(req, res, ROUTES[req.url]);
  let url;
  try { url = decodeURIComponent(req.url.split('?')[0]); } catch { url = '/bad'; }
  if (url.endsWith('/')) url += 'index.html';
  const file = path.join(ROOT, url), rel = path.relative(ROOT, file).split(path.sep).join('/');
  const ok = !rel.startsWith('..') && !url.includes('\0') && rel !== 'index.js' && !rel.startsWith('app/server') && !rel.split('/').some(p => p.startsWith('.')) && TYPES[path.extname(file)];
  fs.readFile(ok ? file : '', (err, data) => {
    res.writeHead(err ? 404 : 200, { 'Content-Type': err ? 'text/plain' : ok });
    res.end(err ? 'Not found' : data);
  });
}).listen(process.env.PORT || 3000);
