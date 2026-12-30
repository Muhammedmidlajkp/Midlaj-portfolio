// Runs after `vite build` and `vite build --ssr` (see the "build" script).
//
// 1. Renders the home page into dist/index.html, and one plain HTML page per
//    project with `page: true` into dist/work/<id>.html, so crawlers, link
//    previews and slow connections see real content before any JS runs.
// 2. Generates the JSON-LD from src/data, so structured data cannot drift.
// 3. Writes sitemap.xml and robots.txt. A page's lastmod moves only when its
//    words change (scripts/content-dates.json).
// 4. Fails the build if the inline script's hash is missing from the CSP.
// scripts/check-html.mjs then checks everything that was written.
import { createHash } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadEnv } from 'vite';
import { projects } from '../src/data/projectsData.js';
import { site } from '../src/data/site.js';
import { skillGroups } from '../src/data/skillsData.js';
import { imgVersions } from './img-versions.mjs';

const root = process.cwd();
const env = loadEnv('production', root, 'VITE_');
const SITE_URL = (env.VITE_SITE_URL || 'https://midlaj-portfolio-psi.vercel.app').replace(/\/$/, '');
const dist = (...f) => path.join(root, 'dist', ...f);
const versions = imgVersions();

const { render, renderProject, caseStudies } = await import(
  pathToFileURL(path.join(root, 'dist-ssr', 'entry-server.js')).href
);

const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
// function replacements, so a "$" in the content is never read as a pattern
const fill = (html, marker, value) => {
  if (!html.includes(marker)) throw new Error(`prerender: ${marker} not found`);
  return html.replace(marker, () => value);
};
// "<" is escaped so no string in the data can close the script element early
const jsonLd = (graph) =>
  `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;

// ---- content dates --------------------------------------------------------
// The date a page's words last changed. A local build records it (commit the
// file); on Vercel and CI the file is only read.
const DATES = path.join(root, 'scripts', 'content-dates.json');
const dates = JSON.parse(await readFile(DATES, 'utf8').catch(() => '{}'));
const today = new Date().toISOString().slice(0, 10);
const dateOf = (route, app) => {
  const words = app
    .replace(/<footer[\s\S]*?<\/footer>/, '') // holds the current year
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ');
  const hash = createHash('sha256').update(words).digest('hex').slice(0, 12);
  if (dates[route]?.hash !== hash) dates[route] = { hash, date: today };
  return dates[route].date;
};

// ---- structured data --------------------------------------------------------
const PERSON = { '@id': `${SITE_URL}/#person` };
const pageUrl = (p) => `${SITE_URL}/work/${p.id}`;
const work = (p) => ({
  '@type': 'CreativeWork',
  '@id': p.page ? `${pageUrl(p)}#project` : `${SITE_URL}/#project-${p.id}`,
  name: p.title,
  description: p.desc,
  creator: PERSON,
  ...(p.page ? { url: pageUrl(p) } : p.link ? { url: p.link } : {}),
  ...(p.image
    ? { image: `${SITE_URL}/img/${p.image.name}-${Math.max(...p.image.widths)}.jpg?v=${versions[p.image.name]}` }
    : {}),
});

// ---- home page -------------------------------------------------------------
const home = render();
const homeDate = dateOf('/', home);
let html = await readFile(dist('index.html'), 'utf8');
html = fill(html, '<div id="root"></div>', `<div id="root">${home}</div>`);
html = fill(
  html,
  '<!--jsonld-->',
  jsonLd([
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: site.name,
      inLanguage: 'en',
      publisher: PERSON,
    },
    {
      '@type': 'Person',
      ...PERSON,
      name: site.name,
      jobTitle: site.role,
      description: 'MERN stack developer building websites and web apps for clients in India and the UAE.',
      image: `${SITE_URL}/img/profile-800.jpg?v=${versions.profile}`,
      url: `${SITE_URL}/`,
      sameAs: site.socials.map((s) => s.href),
      knowsAbout: skillGroups.flatMap((g) => g.skills),
    },
    {
      '@type': 'ProfilePage',
      '@id': `${SITE_URL}/#profile`,
      url: `${SITE_URL}/`,
      name: `${site.name} | ${site.role}`,
      dateModified: homeDate,
      isPartOf: { '@id': `${SITE_URL}/#website` },
      mainEntity: PERSON,
    },
    ...projects.map(work),
  ]),
);

const vercel = await readFile(path.join(root, 'vercel.json'), 'utf8');
for (const [, code] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
  const hash = createHash('sha256').update(code).digest('base64');
  if (!vercel.includes(`sha256-${hash}`)) {
    throw new Error(
      `prerender: the inline script in index.html has changed. Put 'sha256-${hash}' in the ` +
        'Content-Security-Policy script-src in vercel.json.',
    );
  }
}
await writeFile(dist('index.html'), html);

// ---- project pages ---------------------------------------------------------
const template = await readFile(dist('project.html'), 'utf8');
await rm(dist('project.html'));
await mkdir(dist('work'), { recursive: true });
const routes = [['/', homeDate]];

for (const p of projects.filter((x) => x.page)) {
  const study = caseStudies[p.id];
  if (!study) throw new Error(`prerender: ${p.id} has page: true but no entry in src/data/caseStudies.js`);
  const app = renderProject(p.id);
  const url = pageUrl(p);
  const date = dateOf(`/work/${p.id}`, app);
  const title = escape(study.pageTitle);
  const description = escape(study.pageDescription);
  const image = `${SITE_URL}/og/${p.id}.jpg`;
  const alt = escape(`${p.title}. ${study.lead} By Muhammed Midlaj.`);

  const head = `<title>${title}</title>
    <meta name="description" content="${description}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="article" />
    <meta property="og:site_name" content="${site.name}" />
    <meta property="og:locale" content="en" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${alt}" />
    <meta name="twitter:card" content="summary_large_image" />
    ${jsonLd([
      {
        '@type': 'WebPage',
        '@id': `${url}#page`,
        url,
        name: study.pageTitle,
        description: study.pageDescription,
        inLanguage: 'en',
        dateModified: date,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        breadcrumb: { '@id': `${url}#breadcrumb` },
        mainEntity: { '@id': `${url}#project` },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: p.title, item: url },
        ],
      },
      { ...work(p), description: study.lead },
      { '@type': 'Person', ...PERSON, name: site.name, jobTitle: site.role, url: `${SITE_URL}/` },
    ])}`;

  await writeFile(dist('work', `${p.id}.html`), fill(fill(template, '<!--head-->', head), '<!--app-->', app));
  routes.push([`/work/${p.id}`, date]);
}

// ---- sitemap, robots, dates ------------------------------------------------
await writeFile(
  dist('sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    routes.map(([r, d]) => `  <url>\n    <loc>${SITE_URL}${r}</loc>\n    <lastmod>${d}</lastmod>\n  </url>\n`).join('') +
    `</urlset>\n`,
);
await writeFile(dist('robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
if (!process.env.CI && !process.env.VERCEL) await writeFile(DATES, `${JSON.stringify(dates, null, 2)}\n`);

console.log(`prerendered ${routes.length} pages for ${SITE_URL}`);
