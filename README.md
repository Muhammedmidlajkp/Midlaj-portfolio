# Muhammed Midlaj: portfolio

Personal portfolio of Muhammed Midlaj, a MERN stack developer building websites and web apps for clients in India and the UAE.

Live: https://midlaj-portfolio-psi.vercel.app/

## Stack

- React 19 and Vite 8, plain CSS (no CSS framework). GSAP and Lenis for scroll motion, loaded after the page is idle.
- Every page is rendered to HTML at build (`scripts/prerender.mjs`). The home page hydrates in the browser; the project pages at `/work/<id>` ship no JavaScript.
- Fonts self-hosted (Instrument Serif, Geist, DM Mono; latin subsets).
- Deployed on Vercel from `main`. Headers and caching live in `vercel.json`.

## Run it

```bash
npm install
npm run dev        # development server
npm run build      # client build, server build, prerender, page checks
npm run serve      # serve dist like Vercel does (headers, clean URLs, 404)
npm run lint
npm test           # browser tests: npx playwright install chromium webkit (once)
npm run budgets    # Lighthouse and size budgets; close other heavy programs first
npm run links      # do the outside links still answer?
```

Needs Node 22 or newer. `npm run dev` shows the home page only; to see a project page, build and serve.

## Where things are

| Path | What |
|---|---|
| `src/data/site.js` | name, role, email, WhatsApp, socials, clock time zone |
| `src/data/projectsData.js` | projects (title, description, tags, image, link, `featured`) |
| `src/data/caseStudies.js` | words and screenshots of the project pages |
| `src/data/skillsData.js` | the capabilities ledger |
| `src/components/Sections/` | Hero, Projects, About, Contact |
| `src/components/Pages/`, `src/project.css` | the project page |
| `src/motion/` | smooth scroll, reveals, parallax |
| `tests/` | browser tests |
| `src/components/Layout/` | header and menu, footer, custom cursor |
| `src/index.css` | design tokens (colour, type, spacing, motion) and base styles |
| `public/` | fonts, project images, icons, manifest, 404 page |
| `scripts/` | build and image tooling (below) |
| `research/` | design research, audits and reports behind the redesign |

## Scripts

- `scripts/prerender.mjs`: runs after the build. Renders every page, generates metadata and JSON-LD from `src/data`, writes `sitemap.xml` and `robots.txt`, and fails the build if the inline script's hash is missing from the Content-Security-Policy in `vercel.json`.
- `scripts/check-html.mjs`: last build step. Fails the build on a missing or repeated title, description, canonical or H1, invalid JSON-LD, or a broken internal link.
- `scripts/content-dates.json`: when each page's words last changed, used for the sitemap. The build updates it; commit it with your change.
- `scripts/img-versions.mjs`: gives each image URL a content hash, so a changed image shows up at once.
- `scripts/add-image.mjs`: every size of one new screenshot.
- `scripts/make-og.mjs` (`npm run og`): the share images.
- `scripts/make-variants.mjs`: creates the AVIF, 480px and thumbnail image variants from the largest WebP of each project (`node scripts/make-variants.mjs`).
- `scripts/make-icons.mjs`: creates every icon (favicon, apple-touch icon, manifest icons) from `public/favicon.svg`.
- `scripts/img.mjs`: the original image pipeline for new screenshots (see the comment at the top of the file).

## Configuration

- `VITE_SITE_URL` (in `.env`): the public address. It drives the canonical link, Open Graph URLs, JSON-LD, sitemap and robots. When a custom domain is connected, set this variable in Vercel (or change `.env`) and redeploy.
- `VITE_ENABLE_INSIGHTS=1`: turns on Vercel Web Analytics and Speed Insights. Enable both in the Vercel dashboard first; until then leave it unset (their scripts would return 404).

## Adding a project

1. Take a 1280x800 screenshot, then `node scripts/add-image.mjs shot.png my-project`.
2. Add an entry to `src/data/projectsData.js` with the widths it prints. Leave out `link` if there is no live site.
3. For a page of its own, set `page: true`, add the words to `src/data/caseStudies.js`, and run `npm run og`.
4. `npm run build && npm test`, then commit, including `scripts/content-dates.json`.

## Undoing a bad release

Fastest: in Vercel open Deployments, pick the last good one, choose Instant Rollback. The site is back in seconds. New pushes do not go live after a rollback until you promote a deployment again, so then fix the code:

```bash
git revert <bad commit>
```

Push the revert, check the preview, and promote it. Never force-push `main`.

## Standards for changes

- Lighthouse 95 or higher in every category, on mobile and desktop.
- WCAG 2.2 AA: keyboard operable, visible focus, reduced motion respected.
- Only real content. Items waiting for Midlaj are marked `TODO-MIDLAJ` in the code (`grep -rn TODO-MIDLAJ src`).
