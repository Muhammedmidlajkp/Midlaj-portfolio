import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { projects } from '../src/data/projectsData.js';
import { site } from '../src/data/site.js';
import { phone, ready } from './helpers';

const PROJECT_PAGES = projects.filter((p) => p.page).map((p) => `/work/${p.id}`);
const PAGES = ['/', ...PROJECT_PAGES];

// Stops at every image that is shown at this size, as a reader would, and lists
// the ones that do not load. Images hidden at this size are skipped: the browser
// rightly never fetches them.
const brokenImages = (page) =>
  page.evaluate(async () => {
    const broken = [];
    for (const img of [...document.images].filter((i) => i.getClientRects().length)) {
      img.scrollIntoView({ block: 'center', behavior: 'instant' });
      for (let i = 0; i < 80 && !(img.complete && img.naturalWidth); i++) await new Promise((r) => setTimeout(r, 100));
      if (!img.naturalWidth) broken.push(img.currentSrc || img.src);
    }
    return broken;
  });

for (const path of PAGES) {
  test(`${path} loads clean: no errors, images drawn, no sideways scroll, no axe violations`, async ({ page }) => {
    const errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    // reduced motion, so axe judges the finished page and not a half-faded one
    await page.emulateMedia({ reducedMotion: 'reduce' });

    const response = await page.goto(path);
    expect(response.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    expect(await brokenImages(page)).toEqual([]);

    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes[0].target}`)).toEqual([]);

    await page.setViewportSize({ width: 320, height: 640 });
    // polled: the width is only meaningful once the resize has settled
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    expect(errors).toEqual([]);
  });
}

test('an unknown address is a real 404 with a way home', async ({ page }) => {
  for (const path of ['/nope', '/work/nope']) {
    expect((await page.goto(path)).status()).toBe(404);
    await expect(page.getByRole('link', { name: 'Back to the portfolio' })).toHaveAttribute('href', '/');
  }
});

test('contact links go to the right places', async ({ page }) => {
  await page.goto('/');
  const contact = page.locator('#contact');
  await expect(contact.locator('.contact-email')).toHaveAttribute('href', `mailto:${site.email}`);
  await expect(contact.getByRole('link', { name: /WhatsApp/ })).toHaveAttribute('href', `https://wa.me/${site.whatsapp}`);
  for (const s of site.socials)
    await expect(contact.getByRole('link', { name: new RegExp(s.label) })).toHaveAttribute('href', s.href);
});

test('from the home page to a project, and back to a section', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  await page.getByRole('link', { name: 'How I built Roots Business' }).click();
  await expect(page).toHaveURL(/\/work\/roots-business$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Roots Business');
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Work' }).click();
  await expect(page).toHaveURL(/\/#projects$/);
  await expect(page.getByRole('heading', { name: 'Selected work' })).toBeInViewport();
});

test('the live-site link inside a project card is not covered by the card link', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  const live = page.locator('#project-roots-business').getByRole('link', { name: /View live site/ });
  await live.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  const href = await live.evaluate((a) => {
    const r = a.getBoundingClientRect();
    return document.elementFromPoint(r.left + 20, r.top + r.height / 2).closest('a').href;
  });
  expect(href).toBe('https://www.rootsbusiness.in/');
});

test('the menu traps focus, closes with Escape and gives focus back', async ({ page }, info) => {
  test.skip(!phone(info), 'the menu exists on small screens');
  await page.goto('/');
  await ready(page);
  const open = page.getByRole('button', { name: 'Menu' });
  await open.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
  for (let i = 0; i < 14; i++) {
    await page.keyboard.press('Tab');
    expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(open).toBeFocused();
});

test('every page has its words without JavaScript', async ({ browser, baseURL }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false, baseURL })).newPage();
  for (const path of PAGES) {
    await page.goto(path);
    expect((await page.locator('main').innerText()).length, path).toBeGreaterThan(600);
  }
});

test('project pages ship no JavaScript', async ({ page }) => {
  const scripts = [];
  page.on('request', (r) => r.resourceType() === 'script' && scripts.push(r.url()));
  for (const path of PROJECT_PAGES) await page.goto(path);
  expect(scripts).toEqual([]);
});
