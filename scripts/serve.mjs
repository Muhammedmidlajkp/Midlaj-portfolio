// Serves dist/ the way Vercel does, for tests and local checks: the headers in
// vercel.json (including the Content-Security-Policy), clean URLs, no trailing
// slash, and 404.html with a real 404 status. `vite preview` does none of that.
//   node scripts/serve.mjs [port]
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const port = Number(process.argv[2] || process.env.PORT || 4321);
const root = path.resolve('dist');
const config = JSON.parse(await readFile('vercel.json', 'utf8'));
const rules = config.headers.map((r) => ({ re: new RegExp(`^${r.source}$`), headers: r.headers }));

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};
const isFile = (f) => stat(f).then((s) => s.isFile(), () => false);

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const name = decodeURIComponent(url.pathname);
  const redirect = (to) => res.writeHead(308, { Location: to + url.search }).end();
  if (name !== '/' && name.endsWith('/')) return redirect(name.slice(0, -1));
  if (config.cleanUrls && name.endsWith('.html')) return redirect(name.replace(/(\/index)?\.html$/, '') || '/');

  const base = path.join(root, name);
  const candidates = name === '/' ? [path.join(root, 'index.html')] : [base, `${base}.html`];
  let file = null;
  for (const f of candidates) if (f.startsWith(root) && (await isFile(f))) { file = f; break; }

  const status = file ? 200 : 404;
  file ??= path.join(root, '404.html');
  // the CSP upgrades http to https, which would break a plain-http localhost
  for (const { re, headers } of rules)
    if (re.test(name))
      for (const h of headers) res.setHeader(h.key, h.value.replace('; upgrade-insecure-requests', ''));
  res.writeHead(status, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  res.end(await readFile(file));
}).listen(port, () => console.log(`dist served on http://localhost:${port}`));
