// Serves the site and saves Studio edits. Set STUDIO_PASSCODE on the host.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const PUBLIC = /^(index\.html|(app|data|studio|images)\/[\w.-]+(\/index\.html)?)$/;
const hash = s => crypto.createHash('sha256').update(String(s)).digest();
let fails = 0, hour = 0;
http.createServer(async (req, res) => {
  const send = (code, body = '', type = 'text/plain') => { res.writeHead(code, { 'Content-Type': type }); res.end(body); };
  let url;
  try { url = decodeURIComponent(req.url.split('?')[0]).slice(1); } catch { return send(400); }
  if (req.method === 'POST') {
    const now = Math.floor(Date.now() / 36e5);
    if (now !== hour) { hour = now; fails = 0; }
    if (fails >= 10) return send(429);
    const pass = process.env.STUDIO_PASSCODE;
    if (!pass) return send(503);
    if (!crypto.timingSafeEqual(hash(req.headers['x-passcode']), hash(pass))) { fails++; return send(401); }
    if (url === 'api/login') return send(200);
    const m = url.match(/^api\/content\/(site|demos|offerings|projects)$/);
    if (!m) return send(404);
    try {
      let raw = '';
      req.setEncoding('utf8');
      for await (const part of req) { raw += part; if (raw.length > 200000) return send(413); }
      const data = JSON.parse(raw);
      if (!data || typeof data !== 'object' || Array.isArray(data) !== (m[1] !== 'site')) return send(400);
      fs.writeFileSync(path.join(__dirname, 'data', m[1] + '.json'), JSON.stringify(data, null, 2));
      return send(200);
    } catch { return send(400); }
  }
  if (!url || url.endsWith('/')) url += 'index.html';
  const type = PUBLIC.test(url) && !url.includes('..') && TYPES[path.extname(url)];
  if (!type) return send(404, 'Not found');
  fs.readFile(path.join(__dirname, url), (err, file) => err ? send(404, 'Not found') : send(200, file, type));
}).listen(process.env.PORT || 3000);
