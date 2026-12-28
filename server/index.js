// Placeholder backend for later (Node.js). Not used by the static site.
require('http').createServer((req, res) => {
  res.writeHead(501, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not implemented yet' }));
}).listen(process.env.PORT || 3000);
