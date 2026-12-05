// Local server: node serve.js  →  http://localhost:5173
// Serves the static site and runs netlify/functions/*.mjs at /.netlify/functions/<name>, like Netlify does.
// Provider keys can go in a .env file next to this one (see .env.example). .env is git-ignored.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const root = __dirname;
const port = +process.env.PORT || 5173;

try {
  for (const line of fs.readFileSync(path.join(root, '.env'), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
} catch (e) { /* no .env: keyed providers stay off */ }

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png' };

async function runFunction(name, req, res) {
  const file = path.join(root, 'netlify', 'functions', name + '.mjs');
  if (!/^[a-z0-9-]+$/.test(name) || !fs.existsSync(file)) { res.writeHead(404); return res.end('No such function'); }
  try {
    const mod = await import(pathToFileURL(file).href);
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const body = ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks);
    const headers = Object.fromEntries(Object.entries(req.headers).filter(([, v]) => typeof v === 'string'));
    const request = new Request(`http://localhost:${port}${req.url}`, { method: req.method, headers, body });
    const out = await mod.default(request, {});
    res.writeHead(out.status, Object.fromEntries(out.headers));
    res.end(Buffer.from(await out.arrayBuffer()));
  } catch (e) {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: e.message }));
  }
}

http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  const fn = url.match(/^\/\.netlify\/functions\/([^/]+)$/);
  if (fn) return runFunction(fn[1], req, res);
  const file = path.normalize(path.join(root, url === '/' ? 'index.html' : url));
  // Never serve secrets or local data (.env, .data/ where local report storage lives, .git).
  if (!file.startsWith(root) || /(^|[\\/])\.(env|data|git)/.test(path.relative(root, file))) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  });
}).listen(port, () => console.log(`Tyler’s Travel running at http://localhost:${port}`));
