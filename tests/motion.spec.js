import { expect, test } from '@playwright/test';
import { expectLanded, phone, ready } from './helpers';

// Each test guards a bug found in research/forensic-v2/REPORT.md.

for (const id of ['projects', 'about', 'contact', 'project-roots-business']) {
  test(`V2-01: opening /#${id} lands on it, and stays there`, async ({ page }) => {
    await page.goto(`/#${id}`);
    await ready(page);
    await expectLanded(page, id);
    await page.waitForTimeout(800);
    await expectLanded(page, id);
  });
}

for (const [label, id] of [['Work', 'projects'], ['About', 'about'], ['Contact', 'contact']]) {
  test(`V2-08: the ${label} link lands clear of the header and takes focus with it`, async ({ page }, info) => {
    await page.goto('/');
    await ready(page);
    if (phone(info)) {
      await page.getByRole('button', { name: 'Menu' }).click();
      await page.getByRole('dialog').getByRole('link', { name: label }).click();
    } else {
      await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: label }).click();
    }
    await expectLanded(page, id);
    await expect(page.locator(`#${id}`)).toBeFocused();
  });
}

test('V2-02: the skip link moves focus past the header', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  await page.locator('.skip-link').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});

test('V2-03: content already on screen never disappears when motion starts', async ({ page }) => {
  // hold the motion chunk back so the visitor is already reading
  await page.route('**/motion-*.js', async (route) => {
    await new Promise((r) => setTimeout(r, 1200));
    await route.continue();
  });
  await page.goto('/');
  await page.evaluate(() => {
    const el = document.querySelector('#project-weddesy .feature-body');
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
    const seen = [el, document.querySelector('#project-weddesy .feature-media')];
    window.lowest = 1;
    let settled = false;
    const watch = () => {
      const now = Math.min(...seen.map((e) => Number(getComputedStyle(e).opacity)));
      settled ||= now > 0.99;
      if (settled) window.lowest = Math.min(window.lowest, now);
      requestAnimationFrame(watch);
    };
    watch();
  });
  await ready(page);
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => window.lowest)).toBeGreaterThan(0.95);
});

const expectNothingHidden = (page) =>
  expect
    .poll(() =>
      page.evaluate(
        () =>
          [...document.querySelectorAll('main h2, main h3, main p, main dd, .feature-media, .about-photo')].filter((e) => {
            for (let n = e; n && n !== document.body; n = n.parentElement)
              if (Number(getComputedStyle(n).opacity) < 0.99) return true;
            return false;
          }).length
      )
    )
    .toBe(0);

test('reveals finish: nothing stays hidden after reading the whole page', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 500) {
    await page.evaluate((v) => window.scrollTo({ top: v, behavior: 'instant' }), y);
    await page.waitForTimeout(60);
  }
  await expectNothingHidden(page);
});

test('a jump to the end of the page leaves nothing hidden above', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expectNothingHidden(page);
});

test('V2-09: screenshots always cover their frame', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  for (const at of [0.05, 0.5, 0.85]) {
    await page.evaluate((f) => {
      const r = document.querySelector('#project-trustcore .feature-media').getBoundingClientRect();
      window.scrollTo({ top: scrollY + r.top - innerHeight * f, behavior: 'instant' });
    }, at);
    await expect
      .poll(() =>
        page.evaluate(() => {
          const frame = document.querySelector('#project-trustcore .feature-media').getBoundingClientRect();
          const img = document.querySelector('#project-trustcore .feature-media img').getBoundingClientRect();
          return Math.max(img.top - frame.top, frame.bottom - img.bottom);
        })
      )
      .toBeLessThanOrEqual(0.5);
  }
});

test('V2-26: reduced-motion visitors never download the motion code', async ({ browser, baseURL }) => {
  const page = await (await browser.newContext({ reducedMotion: 'reduce', baseURL })).newPage();
  const requests = [];
  page.on('request', (r) => requests.push(r.url()));
  await page.goto('/#about');
  await page.waitForTimeout(1500);
  expect(requests.filter((u) => /motion-/.test(u))).toEqual([]);
  await expectLanded(page, 'about');
});
