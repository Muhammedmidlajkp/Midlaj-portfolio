// Asks every outside link on the site whether it still answers. Run by hand
// before a launch (npm run links); it is not part of CI, because other people's
// sites going down should not block a deploy.
import { readFile, readdir } from 'node:fs/promises';

const files = (await readdir('dist', { recursive: true })).filter((f) => f.endsWith('.html'));
const links = new Map();
for (const f of files)
  for (const [, url] of (await readFile(`dist/${f}`, 'utf8')).matchAll(/<a\b[^>]*\shref="(https?:[^"]+)"/g))
    links.set(url.replace(/&amp;/g, '&'), f);

const BLOCKS_BOTS = /linkedin\.com|instagram\.com/; // answer robots with errors even when the page is fine
const results = await Promise.all(
  [...links].map(async ([url, from]) => {
    const status = await fetch(url, { signal: AbortSignal.timeout(20_000), headers: { 'User-Agent': 'Mozilla/5.0' } })
      .then((r) => r.status, (e) => e.cause?.code || e.name);
    return { url, from, status, ok: status === 200, manual: BLOCKS_BOTS.test(url) };
  })
);
for (const r of results) console.log(`${r.ok ? 'ok   ' : r.manual ? 'CHECK' : 'DEAD '} ${r.status} ${r.url}`);
if (results.some((r) => !r.ok && !r.manual)) process.exit(1);
