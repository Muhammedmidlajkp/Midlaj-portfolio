# Forensic audit v2 (Phase 1, read-only)

- **Date:** 30 December 2026
- **Audited:** commit `c1a8640`, and https://midlaj-portfolio-psi.vercel.app/
- **Live equals repo:** the live HTML is byte-identical to a clean local build.
- **Changes made:** none to application code. This file is the only thing added.

**CONFIRMED** means I measured or reproduced it. **SUSPECTED** means the evidence is incomplete.

## 1. Verdict

The November work on prerendering, headers, metadata and accessibility holds up. Two things pull the site down now:

1. **The Lenis and GSAP layer added in commit `7411455` broke working behaviour.** Links to `/#about` or `/#contact` leave visitors at the top of the page, menu links stop 96px short, the skip link no longer skips, and content flashes off and on. With the motion chunk blocked, the links and the skip link work correctly.
2. **Project facts no longer match the live projects.** Tayoki sells a different product, Weddesy is now called Wedeazy, and two sites tagged "React, Vite" show no sign of either.

**Release position today: NO-GO** for promoting the site, until the High items are fixed. It is safe to leave online.

## 2. Scorecard

Scores are my judgement out of 10. The old scores come from `research/forensic/REPORT.md`, except where marked.

| Category | Old | New | Target | Reason |
|---|---|---|---|---|
| Technical SEO | 6.0 | 7.5 | 9.5 | Real HTML, real 404 and valid JSON-LD now; still one URL and thin identity data |
| Search visibility | not scored | 2 | 7 | Site absent from every search I ran; others with the same name rank |
| Performance | 9.0 | 8.5 | 9.5 | LCP about 0.9 s; motion chunk over budget; TBT needs a clean re-test |
| Accessibility | 8.0 | 8.0 | 10 | axe clean and focus ring fixed, but the skip link regressed |
| Responsive and browsers | not scored | 9.5 | 10 | No overflow in 21 engine and width combinations |
| Security | 6.5 (with code) | 9.0 | 10 | Full headers and CSP; one dev-only advisory |
| Code quality | 6.5 (with security) | 7.5 | 9.5 | Clean lint and cleanup; motion conflicts; no tests |
| Motion and scroll | 6.0 | 4.5 | 9 | Four regressions, all from the scripted layer |
| Content integrity | 7.0 | 5.5 | 10 | Stale or unsupported project facts |
| Conversion and UX | 6.5 | 6.5 | 9 | Clear within 5 seconds; little proof behind the work |
| Production readiness | 6.0 | 7.0 | 10 | 404, error boundary, manifest done; no CI, tests or monitoring |

## 3. Measurements

### Build
| Check | Result |
|---|---|
| `npm ci`, `npm run lint`, `npm run build` | All pass (Node 26.12.1) |
| `npm audit` | 1 critical: `cross-spawn` 7.0.6, reached only through `eslint` |
| `npm audit --omit=dev` | 0 vulnerabilities |
| Main JS | 69.00 KB gzip (cap 70): within budget |
| Motion chunk | 50.64 KB gzip (cap 45): **over** |
| CSS | 6.62 KB gzip |

### Lighthouse
| Run | Perf | A11y | Best practices | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| Live mobile 1 / 2 / 3 | 93 / 96 / 99 | 100 | 100 | 100 | 0.9 / 0.9 / 1.0 s | 320 / 240 / 150 ms | 0 |
| **Live mobile median** | **96** | 100 | 100 | 100 | **0.9 s** | **240 ms** | 0 |
| Live desktop 1 / 2 | 100 / 100 | 100 | 100 | 100 | 0.3 / 0.2 s | 0 ms | 0 |
| Local mobile 1 / 2 / 3 | 74 / 100 / 100 | 100 | 100 | 100 | 0.8 s | 1,610 / 10 / 0 ms | 0 |

**Treat the TBT and mobile Performance figures as provisional.** Another session was using this computer. I repeated the three mobile runs and got 81, 89 and 91, but machine load was 18 to 24 on 8 cores, so I discarded that repeat. The first set may be affected too. LCP and CLS were stable throughout. Lab tools cannot measure INP; that needs real-user data.

### Other checks
- **axe** (WCAG 2.0 to 2.2 A and AA, plus best practice): 0 violations at 1440, 390, 320 and with the menu open. Contrast re-run with motion off: 91 elements pass, lowest ratio 6.87.
- **Keyboard:** 24 stops on desktop and 21 on mobile, all with a visible 2px ring and none hidden under the header. The menu traps focus and Escape returns it.
- **Reduced motion:** no running animations, no hidden content.
- **Zoom:** no horizontal scroll at 200% or 400% (320px), including with WCAG text spacing.
- **Browsers:** Chromium 161, Firefox 162, WebKit 27.2 at 320, 375, 390, 768, 1024, 1440, 1920. No overflow, broken images, stuck-hidden content or targets under 24px. No console errors. Firefox logs one advisory about scroll-linked positioning.
- **Scrolling at 4x CPU slowdown:** median frame 16.7 ms, p95 33.3 ms, max 66.8 ms (same load caveat).

## 4. New findings

Effort: S under half a day, M about a day, L two days or more.

### High

**V2-01. Deep links do not reach their section. CONFIRMED. Effort S**
- Evidence: opening `/#contact` leaves the section 7,260px away on Chromium desktop, 7,899px on Chromium mobile and 7,382px on WebKit desktop. `/#about` and `/#project-weddesy` fail too. Firefox lands correctly at 96px.
- Control: with the motion chunk blocked, or with reduced motion, it lands at 96px.
- Cause: the native smooth scroll starts (`src/index.css:141`) and is cut off when Lenis starts (`src/motion/index.js:19-29`).
- Impact: any shared link to a section or project opens at the top of the page.
- Fix: remove the CSS smooth scroll and have the motion layer honour the current hash when it starts.

**V2-02. The skip link does not skip. CONFIRMED. Effort S**
- Evidence: Tab, Enter, Tab lands on the logo. With motion blocked it lands on "Start a project".
- Cause: the click handler calls `preventDefault()` and scrolls, but never moves focus (`src/motion/index.js:36-46`). Desktop header links have the same fault: after choosing About, the next Tab goes to the header's Contact link.
- Impact: fails the purpose of WCAG 2.4.1. axe cannot detect this.
- Fix: move focus to the target after scrolling, as the mobile menu already does.

**V2-03. Visible content disappears and fades back in. CONFIRMED. Effort S**
- Evidence: after a mid-page reload, project text and images were visible at 672 ms, at opacity 0 at 795 ms, then faded in again. With the chunk delayed by 3 s, content went from 1 to 0 and took about 0.75 s to return.
- Cause: `gsap.from()` hides elements already on screen (`src/motion/index.js:53-73`).
- Fix: skip anything already in or above the viewport when motion starts.

**V2-04. Tayoki's description and screenshot are out of date. CONFIRMED. Effort S, needs you**
- Evidence: the site says "kids' denim fashion storefront" (`src/data/projectsData.js:19`). The live page is headed "Engineered Knit. Seoul Soul." and sells adult knitted T-shirts; the word "kids" does not appear in its text. The screenshot shows the old children's version.
- Impact: a client who clicks through sees something that contradicts the portfolio.

**V2-05. Technology tags do not match two live sites. CONFIRMED mismatch, cause needs you. Effort S**
- Evidence: TrustCore and Team N Makeovers are tagged "React, Vite" (`projectsData.js:56, 74`). TrustCore's live page loads one plain script (`assets/js/trustcore.js`) and its `Trustcore-` repo is HTML, JavaScript and CSS. Team N loads the Tailwind CDN, and the only related public repo, `Team-n-makeovers-gallery`, contains one HTML file. Neither page has a React root or module script.
- Impact: a technical reviewer can disprove this in a minute.

**V2-06. One URL for ten projects. CONFIRMED. Effort L**
- Evidence: the sitemap has one entry, and `/work/weddesy` returns 404.
- Impact: no project or service can rank by itself.
- Fix: Phase 3 routes, only for projects with enough real content.

**V2-07. The site does not appear in search. CONFIRMED in my tool, SUSPECTED for Google. Effort M, needs you**
- Evidence: see section 6. Confirm in Search Console, which I cannot access.

### Medium

**V2-08. Menu links stop at 192px instead of 96px. CONFIRMED. Effort S.** Every header and menu link does this on desktop and mobile. Lenis already subtracts `scroll-padding-top` (`lenis.mjs:789-790`), and `headerOffset: -96` (`src/motion/tokens.js:16`) subtracts it again.

**V2-09. Parallax exposes and crops screenshots. CONFIRMED. Effort S.** `scale: 1.1` (`src/index.css:400`) is meant to hide the drift, but GSAP writes an inline `scale: none`. Up to 16px of empty frame shows on Weddesy, and the same amount is cropped from the opposite edge.

**V2-10. CSS transitions fight GSAP. CONFIRMED. Effort S.** `.feature-image` has a 0.9 s transform transition (`Projects.css:49`), so each parallax update lags. After one jump the image was still moving 650 ms later. The magnetic button has the same conflict (`index.css:256`), and its inline transform overrides the hover lift; by the same rule it also overrides the press effect.

**V2-11. Motion chunk is over its cap. CONFIRMED. Effort M.** GSAP plus ScrollTrigger alone measure 48.9 KB, so the 45 KB cap cannot be met with both. GSAP core (30.1 KB) plus Lenis (6.0 KB) would fit if IntersectionObserver replaced ScrollTrigger. In the Lighthouse runs the chunk used 411 to 477 ms of throttled CPU time.

**V2-12. Weddesy's name differs from the live product. CONFIRMED. Effort S, needs you.** The live site and its page title say "Wedeazy". The portfolio, screenshot and share image say "Weddesy".

**V2-13. Traveezy is featured with no working site. CONFIRMED. Effort S, needs you.** `traveezy.online` shows "Your domain is expired". The address on its GitHub repo, `traveezy-virid.vercel.app`, returns `DEPLOYMENT_NOT_FOUND`. The screenshot is only a login form containing `john.doe@example.com`.

**V2-14. Nizan Tech links to a login wall. CONFIRMED. Effort S, needs you.** Visitors see only a sign-in form, and there is no screenshot on the portfolio.

**V2-15. The numbers contradict each other. CONFIRMED. Effort S, needs you.** "10+ Happy clients" sits beside "3 Live client sites" (`About.jsx:52-57`), while only two projects are tagged as client work.

**V2-16. "Contributing to open source" has no visible support. SUSPECTED. Effort S, needs you.** GitHub search finds 0 public pull requests from this account to other people's repositories (`About.jsx:91`).

**V2-17. Headings describe nothing searchable. CONFIRMED. Effort S.** The H1 has no name or profession. "Crafting code with purpose." and "Let's build together." could be on any site. The hero paragraph does state both clearly.

**V2-18. Thin structured data. CONFIRMED. Effort S.** Person has no image or location. All ten project IDs (`/#weddesy`) point to anchors that do not exist; the real ones are `project-weddesy`. The JSON parses and its internal references are consistent. I did not run Google's Rich Results Test.

**V2-19. Dates change on every build. CONFIRMED. Effort S.** `dateModified` and the sitemap `lastmod` both use today's date (`scripts/prerender.mjs:22`), which teaches search engines to ignore them.

**V2-20. No tests or CI. CONFIRMED. Effort M.** There is no `.github` folder and no test script. V2-01, 02, 03 and 08 all shipped because nothing checks them.

**V2-21. The image script would restore the old portrait. CONFIRMED by reading, not run. Effort S.** `scripts/img.mjs:21` builds the portrait from `scripts/originals/profile.png`, which is still the old photo with the visible Gemini mark. That file is also public in the repo.

**V2-22. Replaced images can look stale for a week. CONFIRMED. Effort M.** `/img/*` is cached for 7 days under fixed names. The portrait uses a manual `?v=2`; project images have nothing.

### Low

| ID | Finding | Evidence | Fix | Effort |
|---|---|---|---|---|
| V2-23 | Footer reads "©2026Muhammed Midlaj" with no spaces | CONFIRMED: `Footer.css:39-43` makes the paragraph a flex row, which drops spaces | Wrap the text in one element | S |
| V2-24 | WhatsApp button covers text | CONFIRMED: 3 of 31 sampled positions at 1440px | Add clearance or hide it over text | S |
| V2-25 | Descriptions in "More projects" are cut at 3 lines on phones | CONFIRMED: all 3 at 390px (`Projects.css:167`) | Remove the clamp on mobile | S |
| V2-26 | Reduced-motion visitors still download the motion chunk | CONFIRMED: 1 request | Check the preference before importing | S |
| V2-27 | `cross-spawn` advisory | CONFIRMED: development only, Windows only | `npm audit fix`, then review the lockfile | S |
| V2-28 | Outdated comments and checklist | CONFIRMED: `site.js:2`, `img.mjs:3`; the checklist still asks for a new portrait | Update | S |
| V2-29 | Two untracked items in the project folder | CONFIRMED: `black profile.png` (2 MB) and `research/loaders/` (from another session) | You decide; I left both alone | S |
| V2-30 | 14 MB of source images in git | CONFIRMED: `scripts/originals`, and `.git` is 18 MB | Move out going forward; do not rewrite history | S |
| V2-31 | Project images slightly oversized on phones | CONFIRMED: Lighthouse estimates 32 KB savings | Tune `sizes` | S |

## 5. Your known leads, checked

| Lead | Result |
|---|---|
| One URL, one sitemap entry | True (V2-06) |
| H1 and H2s say nothing searchable | True (V2-17) |
| Others share the name in search | True (section 6) |
| JSON-LD IDs do not match anchors | True (V2-18) |
| Person has no image, email or location | True. Email was removed on purpose to limit scraping; I suggest leaving it out |
| Dates change every build | True (V2-19) |
| `site.js` comment is wrong | True (V2-28) |
| Client numbers conflict | True (V2-15). TrustCore and Team N are real businesses, but whether they were clients is for you to say |
| Traveezy unavailable | True, and its second address is dead too (V2-13) |
| Nizan Tech and voice agent lack screenshots | True. The LinkedIn post does load |
| Generic copy; no case studies, services, CV or testimonials | True |
| Checklist portrait item is outdated | True for the site. The old file remains in `scripts/originals` (V2-21) |
| Critical npm advisory | True, but it does not reach production |
| No tests or CI; version 0.0.0 | True |
| JS size against caps | Main is within its cap; motion is over |
| Double animation | Mostly false: the native reveals switch off correctly once GSAP starts. The real conflicts are V2-09 and V2-10 |
| Wrong anchor landing | True (V2-01, V2-08) |
| Flash when motion loads late | True, and it also happens at normal speed (V2-03) |
| Untracked photo and large originals | True |
| `/img` caching | True (V2-22) |
| Analytics off by default | True. The page makes no analytics requests |

## 6. Search intent

Checked with a US-based web search tool, not Google from India or the UAE. No search volumes are given because I have no source for them.

| Query | Who appears | Realistic for you? |
|---|---|---|
| Muhammed Midlaj developer | A [LinkedIn profile](https://in.linkedin.com/in/midlajmj), an [AI developer's portfolio](https://midlaj-muhammed.github.io/Portfolio/), a [Fiverr seller](https://nl.fiverr.com/ft_midlaj), a [Twine profile](https://www.twine.net/user1082871) | **Yes, first target.** Needs a domain, Search Console and links back from your profiles |
| Name plus MERN plus your exact address | The AI developer's portfolio; not your site | Same as above |
| MERN stack developer Kerala freelance | Marketplaces, plus one [personal portfolio](https://amalrajsr.github.io) | **Possible over time**, if you confirm Kerala is accurate |
| MERN stack developer India hire | Agencies and marketplaces such as [Flexiple](https://flexiple.com/hire/mern-stack) | Unlikely |
| MERN stack developer Dubai UAE freelance | [Upwork](https://www.upwork.com/hire/web-application-freelancers/ae/dubai/), job boards | Unlikely directly; UAE case studies are the better route |
| Freelance React developer portfolio | Marketplaces and advice articles | Unlikely |

Case studies can also target the specific work, such as a website for an Abu Dhabi accounting firm. That is an opinion, not a measured result.

## 7. Five-second test on a phone (390px)

- **Who:** pass. Name and profession are on the first screen, in the paragraph below the headline.
- **What and for whom:** pass. "Websites and web apps for clients in India and the UAE."
- **How to contact:** partial. "Start a project" is prominent but only scrolls down. WhatsApp or email takes two taps.
- **Why trust you:** fail. No role, result or testimonial appears anywhere on the page.

## 8. Status of every old finding

### Content integrity (report 1)
| Old finding | Status | Proof |
|---|---|---|
| Dead Traveezy link | STILL OPEN | Link removed, but it is still featured and both addresses are dead |
| Watermarked portrait | FIXED on site | New image has no mark; old source remains (V2-21) |
| Placeholder commit email | FIXED going forward | Last 8 commits use the GitHub noreply address; 50 older ones do not |
| Template README | FIXED | Accurate README |
| `package.json` name and details | FIXED | Version is still 0.0.0 |
| John Doe in images | STILL OPEN | Removed from the share image; still in the Traveezy screenshot |
| Projects without screenshots | STILL OPEN | `image: null` on two projects |
| No role or credit lines | STILL OPEN | None in the data |
| Is Weddesy really Flutter? | FIXED | Live page loads `flutter_bootstrap.js` |
| JSON-LD email format | FIXED | Email removed |
| Mismatched descriptions and brand marks | FIXED | Unified in `index.html`; icons come from one SVG |
| Sitemap without lastmod | REGRESSED | Added, but the date is not truthful (V2-19) |
| Orphaned files in git history | OUTDATED | No action needed |

### Visual design (report 2)
| Old finding | Status | Proof |
|---|---|---|
| Design idea stops after the hero | STILL OPEN | Rows alternate, but the composition repeats |
| Weak, generic About | STILL OPEN | Portrait is better; copy unchanged |
| Hero thumbnails cropped and dim | STILL OPEN | TrustCore still reads "ngineering" at 1440 |
| Generic Contact | STILL OPEN | Copy unchanged |
| Short paper chapter, low contrast text | FIXED in part | Contrast raised; still three rows |
| Footer baseline | FIXED | Shared 44px row, though this caused V2-23 |
| No project counter; no project tints | STILL OPEN | Optional design ideas |
| Dim skills ledger | FIXED | Lowest contrast on the page is 6.87 |
| WhatsApp overlaps content | STILL OPEN | V2-24 |
| Large jump in type scale | STILL OPEN | Optional |

### UX (report 3)
| Old finding | Status | Proof |
|---|---|---|
| Anchors overshoot | REGRESSED | Original cause fixed; new faults V2-01 and V2-08 |
| No depth behind projects | STILL OPEN | External links only |
| Value line is muted | FIXED | Larger text in full colour |
| Contradictory stats | STILL OPEN | V2-15 |
| No trust signals; chatty contact copy | STILL OPEN | Unchanged |
| Two-step contact path on mobile | STILL OPEN | Section 7 |
| "Let's talk" stays lit on Contact | STILL OPEN | No condition in `Navbar.jsx:141` |
| Scroll-spy quirks | STILL OPEN | Minor |
| Back button history | FIXED | `replaceState` in use; history did not grow |
| Menu has no contact emphasis | STILL OPEN | WhatsApp styled like GitHub |
| "Available for work" is vague | STILL OPEN | Needs you |
| Text ghosts under header | STILL OPEN | Header opacity still .86 |
| Weak title | FIXED | Name, profession and region |
| Tiny phone thumbnails | STILL OPEN | Two still show at 390px |

### Motion (report 4)
| Old finding | Status | Proof |
|---|---|---|
| `content-visibility` anchor bug | FIXED | Rule removed |
| Competing portrait animations | OUTDATED | GSAP takes over; duplicate CSS remains before it loads |
| Reveals reverse on scroll | FIXED | `once: true` |
| Hard-coded durations | STILL OPEN | For example `Navbar.css:13, 153`, `Contact.css:36` |
| Count-up re-renders each frame | STILL OPEN | `About.jsx:31`; no jank tied to it |
| Menu lock and Lenis | FIXED | `scroll-lock` event |
| Remove `scroll-behavior: smooth` before Lenis | STILL OPEN | Contributes to V2-01 |
| One reveal engine only | FIXED | Native reveals show `none` after GSAP starts |
| Anchor offset of 96 | REGRESSED | Applied twice (V2-08) |
| No Lenis under reduced motion | FIXED | No `has-lenis` class, though the chunk still downloads |

### Performance (report 5)
| Old finding | Status | Proof |
|---|---|---|
| Empty HTML shell | FIXED | 34 KB of real HTML; LCP 1.8 s down to 0.9 s |
| Oversized hero thumbnails | FIXED | 160 and 320px versions |
| No small or AVIF variants | FIXED | 480px and AVIF present |
| Late DM Mono, unused weight | FIXED | Preloaded; weight 500 removed |
| Icon caching | FIXED | One day |
| `/img` names not versioned | STILL OPEN | V2-22 |
| Brotli versus gzip size; unused react-dom code | OUTDATED | Not actionable |
| Main JS cap | FIXED | 69.00 KB |
| Motion chunk cap | STILL OPEN | 50.64 KB |
| TBT cushion | REGRESSED, SUSPECTED | 30 ms to 240 ms; needs a quiet machine |

### SEO (report 6)
| Old finding | Status | Proof |
|---|---|---|
| No prerendered content | FIXED | 13 headings and all links in raw HTML |
| Not found by name; no custom domain | STILL OPEN | Section 6 |
| Thin JSON-LD | STILL OPEN | More node types, still V2-18 |
| Empty image alt text | FIXED | 8 described, 6 decorative |
| Unnamed links | FIXED | axe clean |
| Share image without a name | FIXED | Viewed: name and role present |
| Mixed descriptions; short title | FIXED | 54-character title once decoded, 159-character description |
| Manifest, `favicon.ico`, colour scheme | FIXED | All return 200 or are present |
| Profession not near the H1 | FIXED | Hero paragraph |

### Accessibility (report 7)
| Old finding | Status | Proof |
|---|---|---|
| First click lands wrong | REGRESSED | V2-08 |
| Invisible focus ring on paper | FIXED | Dark ring measured |
| Hidden WhatsApp button exposed to assistive tech | FIXED | `inert` and `aria-hidden` |
| Targets under 44px | FIXED | All keyboard stops are 44px or more |
| "Opens in a new tab" on menu links | FIXED | Present |
| Low contrast tech text and menu dimming | FIXED | .72 and .6 |
| Menu focus and inert background | FIXED | Focus starts on Close |
| Clock comment | FIXED | Corrected |

### Code and security (report 8)
| Old finding | Status | Proof |
|---|---|---|
| Missing security headers | FIXED | CSP, nosniff, frame, referrer, permissions and opener headers live, on 404s too |
| Vulnerable dev tools | FIXED | 10 down to 1 new one (V2-27) |
| No error boundary | FIXED | `ErrorBoundary.jsx`, shared by both renders |
| `sharp` undeclared | FIXED | In dev dependencies |
| Email in JSON-LD | FIXED | Removed |
| Email and phone readable in page | OUTDATED | Intended for contact |
| Hard-coded colours | STILL OPEN | Minor |
| No TypeScript | OUTDATED | Accepted choice |
| Unused avatar images | FIXED | Files gone; the script would recreate them |

No secrets matched my patterns across all 58 commits. `.env` is tracked, and its only variable is `VITE_SITE_URL`, which is public. External new-tab links all use `rel="noopener noreferrer"`.

### Production readiness (report 9)
| Old finding | Status | Proof |
|---|---|---|
| No 404 page | FIXED | Branded page with a true 404 status |
| Blank without JavaScript | FIXED | All headings render with JavaScript off |
| Dead avatar preload | FIXED | Gone; no warnings |
| Icons and manifest | FIXED | Live |
| No analytics or monitoring | STILL OPEN | Code exists, off by default |
| Safe-area padding | FIXED in code | Not tested on a device |
| README; Node version | FIXED | `engines` set |
| No `.vercelignore` | STILL OPEN | Low value |
| Header misaligned on wide screens | FIXED | `Navbar.css:299-302` |
| Broken-image styling | FIXED in part | Dark frame and alt text; failure state not re-tested |
| Domain written in many places | FIXED | One variable drives them all |

### Earlier audit (`research/audit.md`)
Its remaining open items are already covered above: case studies, services, process, CV, bio and proof. Its advice to avoid GSAP and Lenis is OUTDATED, since both were added later, but the size and complexity concern has proved fair.

## 9. Top 10 by impact

1. V2-01: shared section links open at the top of the page
2. V2-04, V2-05, V2-12: project facts that do not match the live projects
3. V2-07: not found by name; needs a domain and Search Console
4. V2-06: no page per project
5. V2-02: skip link and header focus broken
6. V2-03: content flashes as motion starts
7. V2-15, V2-16: claims that conflict or lack support
8. V2-13, V2-14: two projects that lead to nothing a client can see
9. V2-08, V2-09, V2-10: wrong scroll offset and rough parallax
10. V2-20: no tests or CI, which is how these shipped

## 10. NEEDS MIDLAJ

### Blocks launch
1. **Tayoki:** is it now adult knitwear? Did you build the current version?
2. **TrustCore and Team N Makeovers:** what were they really built with, and were they paid client work?
3. **Weddesy or Wedeazy:** which name is right, and what was your role?
4. **Traveezy:** a working address, or permission to stop featuring it.
5. **Nizan Tech:** a demo or screenshots you may publish, and your relationship to the company.
6. **Numbers:** are "10+ happy clients", "3 live client sites" and "1.5 years" true? If not, what is?
7. **Open source:** can you point to a contribution? If not, the line should go.
8. **Permission** to name each client.

### Can wait
1. Custom domain, then `VITE_SITE_URL` in Vercel.
2. Google Search Console and Bing Webmaster Tools.
3. City or state for the visible text and structured data.
4. Per project: problem, what you built, result, date.
5. Services you offer, reply time, and what "Available for work" means.
6. A short true bio, a CV and real testimonials.
7. Voice agent screenshots or a demo.
8. Analytics choice.
9. Whether to keep `black profile.png`, and whether it is the source for the new portrait.
10. A check on a real iPhone and Android phone.

## 11. Plan

| Phase | Work | Effort | Waits on you? |
|---|---|---|---|
| 2. Critical fixes | V2-01, 02, 03, 08, 09, 10, 18 (IDs only), 23, 26, 27, with a regression check for each motion bug. Factual corrections once you answer | M | Only the facts |
| 3. SEO foundation | URL proposal first, then prerendered project pages, headings, identity data, truthful dates | L | H1 choice, services, location |
| 4. Content | One questionnaire, then drafts for approval | M | Yes |
| 5. Performance and accessibility | Motion budget, image sizes, clean Lighthouse medians | M | No |
| 6. Production | CI, Playwright tests, metadata check, hashed images, V2-21, monitoring options | L | Analytics choice |
| 7. Verification | Repeat everything on a preview build; before and after table | M | Real phones |

In Phase 2 I recommend repairing the motion layer rather than removing it, then deciding on ScrollTrigger in Phase 5.

## 12. What I could not test

- Real phones, notches and iOS Safari. WebKit on a Mac is close, not identical.
- Search Console, Google rankings in India or the UAE, and Google's Rich Results Test.
- Your LinkedIn profile, which blocks automated visits (status 999). Instagram returned 200, but that does not prove which account it is.
- Real-user INP.
- Lighthouse on a quiet machine (section 3).
- Screen readers. I checked structure and focus, not spoken output.
- Whether a client relationship exists for any project.
