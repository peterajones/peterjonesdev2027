import { test, expect } from '@playwright/test';
import { routes } from './visual/routes';

// Landmarks and headings on every route (docs/accessibility-audit-2026-12.md
// #9, #10): one <main>, reached by a "Skip to content" link that is the first
// thing Tab reaches; exactly one <h1>; heading levels that never skip.
// Headings in closed panels count too: they're in the outline once opened.
// Desktop project only: the outline doesn't depend on width.

test.beforeEach(async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'structure checks: run once, in the desktop project');
  await page.route(/maps\.googleapis\.com|maps\.gstatic\.com|openweathermap|exchangerate/, (r) => r.abort());
});

for (const route of routes) {
  test(`${route.path}: one main, a skip link to it, one h1, no skipped levels`, async ({ page }) => {
    await page.goto(route.path);
    // React islands render their headings once hydrated.
    await page.waitForFunction(() => !document.querySelector('astro-island[ssr]'), null, { timeout: 15_000 });

    const main = page.locator('main');
    await expect(main).toHaveCount(1);
    await expect(main).toHaveAttribute('id', 'main');

    const skip = page.getByRole('link', { name: 'Skip to content' });
    await page.keyboard.press('Tab');
    await expect(skip).toBeFocused();
    const box = (await skip.boundingBox())!;
    expect(box.width, 'skip link visible when focused').toBeGreaterThan(40);
    expect(box.y, 'skip link on screen when focused').toBeGreaterThanOrEqual(0);
    await page.keyboard.press('Enter');
    await expect(main).toBeFocused();

    const outline = await page.evaluate(() =>
      [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')]
        .filter((h) => !h.closest('pre'))
        .map((h) => ({ level: Number(h.tagName[1]), text: (h.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40) })),
    );
    const show = outline.map((h) => `h${h.level} "${h.text}"`).join(', ');
    expect(outline.filter((h) => h.level === 1), `one h1: ${show}`).toHaveLength(1);
    expect(outline[0].level, `first heading is the h1: ${show}`).toBe(1);
    for (let i = 1; i < outline.length; i++) {
      expect(outline[i].level, `no skipped level at h${outline[i].level} "${outline[i].text}": ${show}`).toBeLessThanOrEqual(
        outline[i - 1].level + 1,
      );
    }
  });
}
