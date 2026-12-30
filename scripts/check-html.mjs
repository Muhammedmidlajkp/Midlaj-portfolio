// Last step of the build: reads every page in dist and fails the build when one
// is not fit for search engines or visitors. No browser and no network needed.
import { access, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

const files = (await readdir('dist', { recursive: true })).filter((f) => f.endsWith('.html')).map((f) => f.split(path.sep).join('/'));
const routeOf = (f) => (f === 'index.html' ? '/' : `/${f.replace(/\.html$/, '')}`);
const pages = await Promise.all(files.map(async (f) => ({ route: routeOf(f), html: await readFile(`dist/${f}`, 'utf8') })));
const byRoute = new Map(pages.map((p) => [p.route, p]));
const problems = [];
const seen = { title: new Map(), description: new Map(), canonical: new Map() };
const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&amp;/g, '&');
const sitemap = await readFile('dist/sitemap.xml', 'utf8');
const listed = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);

for (const { route, html } of pages) {
  const bad = (why) => problems.push(`${route}: ${why}`);
  const grab = (re) => decode(html.match(re)?.[1]?.trim() ?? '');
  const indexable = !/<meta name="robots" content="noindex/.test(html);

  if (/<!--(head|app|jsonld)-->|%VITE_|undefined|TODO-MIDLAJ/.test(html)) bad('has an unfilled placeholder, "undefined" or a TODO');
  const h1s = html.match(/<h1[\s>]/g)?.length ?? 0;
  if (h1s !== 1) bad(`has ${h1s} h1 elements, needs exactly 1`);
  if (!grab(/<title>([^<]*)<\/title>/)) bad('has no title');

  if (indexable) {
    const meta = {
      title: grab(/<title>([^<]*)<\/title>/),
      description: grab(/<meta name="description" content="([^"]*)"/),
      canonical: grab(/<link rel="canonical" href="([^"]*)"/),
    };
    for (const [key, value] of Object.entries(meta)) {
      if (!value) bad(`has no ${key}`);
      else if (seen[key].has(value)) bad(`has the same ${key} as ${seen[key].get(value)}`);
      seen[key].set(value, route);
    }
    if (meta.title.length > 65) bad(`title is ${meta.title.length} characters, keep it to 65`);
    if (meta.description.length < 70 || meta.description.length > 165) bad(`description is ${meta.description.length} characters, keep it between 70 and 165`);
    if (meta.canonical && new URL(meta.canonical).pathname !== route) bad(`canonical points to ${meta.canonical}`);
    if (!listed.includes(meta.canonical)) bad('is not in sitemap.xml');
    for (const p of ['og:title', 'og:description', 'og:url', 'og:image']) if (!html.includes(`property="${p}"`)) bad(`has no ${p}`);
    const og = grab(/property="og:image" content="([^"]*)"/);
    if (og) await access(`dist${new URL(og).pathname}`).catch(() => bad(`share image ${og} does not exist`));

    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    if (!blocks.length) bad('has no JSON-LD');
    for (const [, text] of blocks) {
      try {
        const ids = JSON.parse(text)['@graph'].map((n) => n['@id']);
        if (new Set(ids).size !== ids.length) bad('repeats an @id in its JSON-LD');
      } catch (e) {
        bad(`has invalid JSON-LD: ${e.message}`);
      }
    }
  }

  for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) if (!/\salt="/.test(tag)) bad(`image without alt: ${tag.slice(0, 80)}`);

  // every internal link, anchor and file must exist
  const refs = [
    ...[...html.matchAll(/\s(?:href|src)="([^"]*)"/g)].map((m) => m[1]),
    ...[...html.matchAll(/\ssrcset="([^"]*)"/gi)].flatMap((m) => m[1].split(',').map((s) => s.trim().split(' ')[0])),
  ].map(decode);
  for (const ref of new Set(refs)) {
    if (!/^[/#]/.test(ref)) continue;
    const url = new URL(ref, `https://x${route}`);
    const target = byRoute.get(url.pathname);
    if (!target) await access(`dist${decodeURIComponent(url.pathname)}`).catch(() => bad(`links to ${ref}, which does not exist`));
    else if (url.hash && !target.html.includes(`id="${url.hash.slice(1)}"`)) bad(`links to ${ref}, but nothing there has that id`);
  }
}
if (listed.length !== new Set(listed).size) problems.push('sitemap.xml lists a page twice');

if (problems.length) {
  console.error(`check-html: ${problems.length} problem(s)\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log(`check-html: ${pages.length} pages OK`);
