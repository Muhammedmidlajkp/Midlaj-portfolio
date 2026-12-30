// Size and Lighthouse budgets for the build in dist. Lighthouse runs three
// times per page and form factor and the median counts, one run at a time so
// the runs do not slow each other down.
//   npm run budgets                          all pages below
//   npm run budgets -- / mobile              one page, one form factor
//   BASE_URL=https://... npm run budgets     a deployed preview
import { spawn } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { launch } from 'chrome-launcher';
import lighthouse, { desktopConfig } from 'lighthouse';

const PAGES = ['/', '/work/roots-business'];
const SIZES = [[/^index-.*\.js$/, 70], [/^motion-.*\.js$/, 45], [/^index-.*\.css$/, 10]]; // KB, gzip
const MIN = { performance: 95, accessibility: 95, 'best-practices': 95, seo: 95 };
const [onlyPage, onlyForm] = process.argv.slice(2);
const failures = [];
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

for (const file of await readdir('dist/assets')) {
  const limit = SIZES.find(([re]) => re.test(file))?.[1];
  if (!limit) continue;
  const kb = gzipSync(await readFile(`dist/assets/${file}`), { level: 9 }).length / 1000;
  console.log(`${file}: ${kb.toFixed(1)} KB gzip (limit ${limit})`);
  if (kb > limit) failures.push(`${file} is ${kb.toFixed(1)} KB, limit ${limit}`);
}

const base = process.env.BASE_URL || 'http://localhost:4399';
const server = process.env.BASE_URL ? null : spawn('node', ['scripts/serve.mjs', '4399']);
if (server) {
  await new Promise((resolve, reject) => {
    server.stdout.once('data', resolve);
    server.once('exit', () => reject(new Error('budgets: could not start the server; is port 4399 already in use?')));
  });
}

try {
  for (const page of onlyPage ? [onlyPage] : PAGES) {
    for (const form of onlyForm ? [onlyForm] : ['mobile', 'desktop']) {
      const runs = [];
      for (let i = 0; i < 3; i++) {
        const chrome = await launch({ chromeFlags: ['--headless=new', '--no-sandbox'] });
        const { lhr } = await lighthouse(base + page, { port: chrome.port, logLevel: 'silent' }, form === 'desktop' ? desktopConfig : undefined);
        await chrome.kill();
        runs.push({
          ...Object.fromEntries(Object.keys(MIN).map((k) => [k, Math.round(lhr.categories[k].score * 100)])),
          lcp: lhr.audits['largest-contentful-paint'].numericValue,
          tbt: lhr.audits['total-blocking-time'].numericValue,
          cls: lhr.audits['cumulative-layout-shift'].numericValue,
        });
      }
      const m = Object.fromEntries(Object.keys(runs[0]).map((k) => [k, median(runs.map((r) => r[k]))]));
      const label = `${page} ${form}`;
      console.log(
        `${label}: ${Object.keys(MIN).map((k) => m[k]).join('/')} (performance runs ${runs.map((r) => r.performance).join(', ')}), ` +
          `LCP ${(m.lcp / 1000).toFixed(2)} s, TBT ${Math.round(m.tbt)} ms, CLS ${m.cls.toFixed(3)}`
      );
      for (const [k, min] of Object.entries(MIN)) if (m[k] < min) failures.push(`${label}: ${k} ${m[k]}, needs ${min}`);
      if (m.lcp > 2500) failures.push(`${label}: LCP ${Math.round(m.lcp)} ms, limit 2500`);
      if (m.cls > 0.1) failures.push(`${label}: CLS ${m.cls.toFixed(3)}, limit 0.1`);
    }
  }
} finally {
  server?.kill();
}

if (failures.length) {
  console.error(`budgets: ${failures.length} over\n  ${failures.join('\n  ')}`);
  process.exit(1);
}
console.log('budgets: all within limits');
