# Final verification, 2026-12-30

Branch `seo-production-upgrade`. Nothing has been pushed, merged or deployed. "Before" is the live site (commit c1a8640), from [REPORT.md](REPORT.md).

## Before and after

| Check | Before | After | Evidence |
|---|---|---|---|
| Shared section links (`/#contact`) | land at the top in Chromium; `/#contact` also in WebKit | land on the section, stay there | `tests/motion.spec.js` V2-01 |
| Menu links | 96px short, focus stays behind | right place, focus moves | V2-08 |
| Skip link | focus returned to the logo | focus moves to the content | V2-02 |
| Content on screen when motion starts | vanished, faded back | never hidden | V2-03 |
| Same 12 tests on both versions, desktop | 1 of 12 pass | 12 of 12 pass | run against live, then the branch |
| Pages in the sitemap | 1 | 7 | `scripts/check-html.mjs` |
| Lighthouse home, mobile, alternating runs | performance 95, TBT 238 ms | 99, TBT 123 ms | median of 3 each |
| Lighthouse home, mobile | 96/100/100/100 | 98/100/100/100, LCP 0.92 s, CLS 0 | `npm run budgets` |
| Lighthouse home, desktop | 100 in all | 99/100/100/100, LCP 0.60 s | same |
| Lighthouse project page, mobile | no such page | 95/100/100/100, LCP 1.44 s | same |
| Lighthouse project page, desktop | no such page | 100 in all, LCP 0.40 s | same |
| axe violations | 0 on 1 page | 0 on 7 pages, 3 engines | `tests/site.spec.js` |
| Main JS, gzip | 69.0 KB | 69.3 KB (limit 70) | build output |
| Motion JS, gzip | 50.6 KB | 33.7 KB (limit 45) | build output |
| Motion JS with reduced motion | downloaded | not downloaded | V2-26 |
| npm audit | 1 critical (development only) | 0 | `npm audit` |
| Clean clone: install, lint, build | pass | pass, identical output | fresh clone |

Lighthouse ran on a busy computer (load 23 to 33 on 8 cores), so single runs swung between 79 and 100. The alternating comparison is the fairest number here. CI gives a quieter one.

## Verdict

**GO** for a Vercel preview. **NO-GO** for merging to production until Midlaj confirms permission to name each client and checks the project facts in [QUESTIONS-FOR-MIDLAJ.md](../QUESTIONS-FOR-MIDLAJ.md).

## Remaining risks

- Clean URLs, 404 status and the security policy were tested on a local server that copies `vercel.json`, not on Vercel itself. Check them on the preview.
- `.github/workflows/ci.yml` has not run yet; it first runs on a pull request.
- Not tested: real phones, Search Console, Google's Rich Results Test, the LinkedIn profile (it blocks robots).
- Ranking is not promised. The site was not found for its owner's name, and others share the name. Links from GitHub, LinkedIn and Instagram matter most now.
- Project pages say what was built and what it is for. They leave out role, year and results until those are confirmed.
