// One short content hash per image set in public/img ("weddesy-640.avif" and the
// rest of its sizes share the hash of "weddesy"). vite.config.js injects the map,
// so an image that changes gets a new URL at the next build and no browser keeps
// showing the old one. Nobody has to edit a ?v= number.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';

const DIR = new URL('../public/img/', import.meta.url);

export function imgVersions() {
  const hashes = {};
  for (const file of readdirSync(DIR).sort()) {
    const set = /^(.+?)(?:-thumb)?-\d+\.\w+$/.exec(file)?.[1];
    if (set) (hashes[set] ??= createHash('sha256')).update(readFileSync(new URL(file, DIR)));
  }
  return Object.fromEntries(Object.entries(hashes).map(([k, h]) => [k, h.digest('hex').slice(0, 6)]));
}
