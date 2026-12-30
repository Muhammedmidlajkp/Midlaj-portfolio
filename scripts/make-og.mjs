// Draws the 1200x630 share images: public/og-image.jpg for the home page and
// public/og/<id>.jpg for each project page. Run after changing a project's
// title, lead or main screenshot, then commit the images:
//   node scripts/make-og.mjs
import { mkdir, readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { caseStudies } from '../src/data/caseStudies.js';
import { projects } from '../src/data/projectsData.js';

const data = async (f, type) => `data:${type};base64,${(await readFile(f)).toString('base64')}`;
const font = (f) => data(`public/fonts/${f}`, 'font/woff2');
const shot = (name, w) => data(`public/img/${name}-${w}.jpg`, 'image/jpeg');
const css = `
@font-face{font-family:D;src:url(${await font('instrument-serif-latin-400-normal.woff2')})}
@font-face{font-family:S;font-weight:100 900;src:url(${await font('geist-latin-wght-normal.woff2')})}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#0a0a09;color:#f4f4ef;font:400 27px/1.35 S;position:relative;overflow:hidden;border-bottom:6px solid #c8f250}
h1{font:400 92px/.96 D;letter-spacing:-.02em}img{position:absolute;border-radius:12px;box-shadow:0 0 0 1px #ffffff29}`;
const by = '<p style="position:absolute;left:72px;bottom:60px;color:#c9c9c4">Muhammed Midlaj, MERN stack developer</p>';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
const draw = async (body, out) => {
  await page.setContent(`<style>${css}</style>${body}`);
  await page.evaluate(() => document.fonts.ready);
  await sharp(await page.screenshot()).jpeg({ quality: 84, mozjpeg: true }).toFile(out);
  console.log(out);
};

const [a, b, c] = await Promise.all(['weddesy', 'rootsbusiness', 'trustcore'].map((n) => shot(n, 1280)));
await draw(
  `<div style="padding:72px;width:660px"><h1 style="font-size:124px">Muhammed Midlaj</h1><p style="font-size:36px;margin-top:32px">MERN Stack Developer</p><p style="margin-top:10px;color:#a9a9a4">Websites and web apps for clients in India and the UAE.</p></div>
  <img src="${a}" style="left:800px;top:64px;width:340px"><img src="${b}" style="left:660px;top:214px;width:340px"><img src="${c}" style="left:800px;top:364px;width:340px;height:212px;object-fit:cover;object-position:top left">`,
  'public/og-image.jpg'
);

await mkdir('public/og', { recursive: true });
for (const p of projects.filter((x) => x.page)) {
  const { lead } = caseStudies[p.id];
  const picture = p.image ? `<img src="${await shot(p.image.name, Math.max(...p.image.widths))}" style="left:620px;top:72px;width:760px">` : '';
  await draw(
    `<div style="padding:72px 0 0 72px;width:${picture ? 580 : 1000}px"><h1 style="font-size:${p.title.length > 20 ? 70 : 92}px">${p.title}</h1><p style="margin-top:28px;color:#c9c9c4;max-width:${picture ? 480 : 760}px">${lead}</p></div>${picture}${by}`,
    `public/og/${p.id}.jpg`
  );
}
await browser.close();
