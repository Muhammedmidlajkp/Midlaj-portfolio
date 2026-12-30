// One-off image pipeline. Generates the responsive WebP/JPEG set in
// public/img from the high-res originals in scripts/originals.
//   node scripts/img.mjs
// For one new screenshot, use scripts/add-image.mjs instead.
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const SRC = 'scripts/originals';
const OUT = 'public/img';

const jobs = [
  // project screenshots — 16:9-ish, shown at ≤ ~600px CSS width
  { src: 'rootsbusiness.png', name: 'rootsbusiness', widths: [640, 1280] },
  { src: 'bizbookconsultancy.png', name: 'bizbookconsultancy', widths: [640, 1280] },
  { src: 'traveezy.png', name: 'traveezy', widths: [640, 1024] },
  { src: 'trustcore.png', name: 'trustcore', widths: [640, 1280] },
  { src: 'makeovers.png', name: 'makeovers', widths: [640, 1280] },
  // Not here on purpose: profile.png, tayoki.png and weddesy.png in scripts/originals
  // are older pictures, and rebuilding from them would replace the current ones.
];

await mkdir(OUT, { recursive: true });

for (const job of jobs) {
  for (const w of job.widths) {
    let img = sharp(`${SRC}/${job.src}`);
    img = img.resize({ width: w, withoutEnlargement: true });
    await img.clone().webp({ quality: 78 }).toFile(`${OUT}/${job.name}-${w}.webp`);
    // JPEG fallback only at the largest size
    if (w === Math.max(...job.widths)) {
      await img.clone().jpeg({ quality: 80, mozjpeg: true }).toFile(`${OUT}/${job.name}-${w}.jpg`);
    }
  }
  console.log('✓', job.name);
}
