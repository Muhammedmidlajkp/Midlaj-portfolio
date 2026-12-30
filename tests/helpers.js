import { expect } from '@playwright/test';

export const HEADER = 96; // scroll-padding-top in src/index.css

export const ready = (page) => expect(page.locator('html')).toHaveClass(/motion-js/, { timeout: 20_000 });

export const top = (page, id) =>
  page.evaluate((i) => Math.round(document.getElementById(i).getBoundingClientRect().top), id);

// the last section may be too short to reach the header line, so the end of the page also counts
export const expectLanded = (page, id) =>
  expect
    .poll(
      () =>
        page.evaluate(
          ([i, h]) => {
            const t = document.getElementById(i).getBoundingClientRect().top;
            const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
            return Math.abs(t - h) <= 3 || (end && t > h && t < innerHeight) ? 'landed' : `top is ${Math.round(t)}`;
          },
          [id, HEADER]
        ),
      { timeout: 12_000 }
    )
    .toBe('landed');

export const phone = (testInfo) => testInfo.project.name === 'phone';
