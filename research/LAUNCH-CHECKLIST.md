# Launch checklist (steps only Midlaj can do)

## Before launch
- [ ] Answer [QUESTIONS-FOR-MIDLAJ.md](QUESTIONS-FOR-MIDLAJ.md). Client permission comes first.
- [ ] Open the Vercel preview of the branch and look at every page, then merge.
- [ ] On the preview, check one page's headers: `Content-Security-Policy` is there and the browser console shows no errors.
- [ ] Make the CI checks required for `main` (GitHub, Settings, Branches).
- [ ] Buy or connect a custom domain in Vercel, then set `VITE_SITE_URL` to it in Vercel and redeploy. Canonical links, share images, JSON-LD, sitemap and robots all follow it.
- [ ] Choose analytics (below).

## Right after launch
- [ ] Google Search Console: add the property, verify, submit `/sitemap.xml`, and request indexing for the home page.
- [ ] Bing Webmaster Tools: import the property from Search Console.
- [ ] Run Google's Rich Results Test on the home page and one project page.
- [ ] Link to the site from your GitHub profile, LinkedIn and Instagram. A new site with no links to it is slow to be found.
- [ ] Open the site on a real iPhone and a real Android phone and scroll every page.

## Analytics: pick one
| Option | You learn | Privacy | Work |
|---|---|---|---|
| Vercel Analytics (already in the code, off) | visits, referrers, countries, real speed | no cookies | switch on in Vercel, set `VITE_ENABLE_INSIGHTS=1`, redeploy. Covers the home page only |
| Search Console alone | search terms, clicks, indexing | nothing runs on your site | none beyond the step above |
| Google Analytics | the most detail | cookies; needs a consent banner for EU and UK visitors | new script, CSP change, banner |

Suggested: Search Console plus Vercel Analytics.

## Error monitoring: pick one
| Option | Privacy | Trade-off |
|---|---|---|
| None for now | nothing collected | you hear about errors from visitors; CI catches the common ones |
| Sentry | sends browser details and page address to Sentry | about 25 KB or more of extra JavaScript, over the current 70 KB limit |

Suggested: none. The project pages have no JavaScript to fail, and the home page is fully readable if its script does.
