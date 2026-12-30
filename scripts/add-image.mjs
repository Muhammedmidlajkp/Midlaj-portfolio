// Creates every size of one screenshot in public/img (AVIF, WebP and a JPEG).
//   node scripts/add-image.mjs <screenshot.png> <name> [largest width]
import sharp from 'sharp';

const [, , file, name, max = '1280'] = process.argv;
if (!file || !name) throw new Error('usage: node scripts/add-image.mjs <screenshot.png> <name> [largest width]');
const widths = [480, 640, 960, 1280, 1920].filter((w) => w <= Number(max));
if (!widths.includes(Number(max))) widths.push(Number(max));

for (const w of widths) {
  const img = sharp(file).resize({ width: w });
  const out = `public/img/${name}-${w}`;
  await img.clone().webp({ quality: 80 }).toFile(`${out}.webp`);
  await img.clone().avif({ quality: 55, effort: 5 }).toFile(`${out}.avif`);
  if (w === Math.max(...widths)) {
    const { height } = await img.clone().jpeg({ quality: 80, mozjpeg: true }).toFile(`${out}.jpg`);
    console.log(`${name}: widths [${widths.join(', ')}], width ${w}, height ${height}`);
  }
}
