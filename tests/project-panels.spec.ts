import { test, expect, type Page } from '@playwright/test';

// Every project page has a "Read more..." description panel and a "Show me
// the code" panel. Both used to collapse visually only, so their links,
// buttons and code blocks stayed in the tab order while hidden
// (docs/accessibility-audit-2026-12.md #3). Keyboard and markup checks, so
// they run once, in the desktop project. Google Maps and the widgets' APIs
// are blocked: only the panels are under test.

const projects = [
  'checkbox-styling',
  'currency-converter',
  'js-clock',
  'pagination',
  'pizza-pie',
  'random-password-generator',
  'rollup-counter',
  'weather-app',
];

// Tab through the whole page and return every element that took focus
// while inside a collapsed panel.
async function hiddenStops(page: Page) {
  await page.locator('body').focus();
  const hits: string[] = [];
  let first: string | null = null;
  for (let i = 0; i < 150; i++) {
    await page.keyboard.press('Tab');
    const stop = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const panel = el.closest('.code-description-closed, .code.is-closed');
      const r = el.getBoundingClientRect();
      return {
        key: `${el.tagName}|${el.textContent?.slice(0, 30)}|${Math.round(r.x)},${Math.round(r.y + scrollY)}`,
        hidden: panel ? `${el.tagName.toLowerCase()} "${el.textContent?.trim().slice(0, 30)}"` : null,
      };
    });
    if (!stop) continue;
    if (stop.key === first) break; // wrapped round
    first ??= stop.key;
    if (stop.hidden) hits.push(stop.hidden);
  }
  return hits;
}

for (const project of projects) {
  test.describe(`/projects/${project} panels`, () => {
    test.beforeEach(async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== 'desktop', 'keyboard checks: run once, in the desktop project');
      await page.route(/maps\.googleapis\.com|maps\.gstatic\.com|openweathermap|exchangerate|jsonplaceholder/, (r) => r.abort());
      await page.goto(`/projects/${project}`);
      await page.waitForLoadState('networkidle');
    });

    test('collapsed panels are out of the tab order', async ({ page }) => {
      expect(await hiddenStops(page)).toEqual([]);
    });

    test('the toggles say whether their panel is open', async ({ page }) => {
      const readMore = page.getByRole('button', { name: 'Read more...' });
      await expect(readMore).toHaveAttribute('aria-expanded', 'false');
      const panelId = await readMore.getAttribute('aria-controls');
      expect(panelId).toBeTruthy();

      await readMore.click();
      const hide = page.getByRole('button', { name: 'Hide description' });
      await expect(hide).toHaveAttribute('aria-expanded', 'true');
      await expect(page.locator(`[id="${panelId}"]`)).not.toHaveAttribute('inert');

      const showCode = page.locator('.code-description-open').getByRole('button', { name: 'Show me the code' });
      await expect(showCode).toHaveAttribute('aria-expanded', 'false');
      const codeId = await showCode.getAttribute('aria-controls');
      await showCode.click();
      await expect(page.getByRole('button', { name: 'Hide the code' }).first()).toHaveAttribute('aria-expanded', 'true');
      await expect(page.locator(`[id="${codeId}"]`)).not.toHaveAttribute('inert');
    });

    test('opened panels are back in the tab order', async ({ page }) => {
      await page.getByRole('button', { name: 'Read more...' }).click();
      // Every link in the open description can take focus.
      const links = page.locator('.code-description-open a');
      for (const link of await links.all()) {
        await link.focus();
        await expect(link).toBeFocused();
      }
      await page.locator('.code-description-open').getByRole('button', { name: 'Show me the code' }).click();
      const bottomToggle = page.locator('.code.is-open .btn-toggle-code-bottom');
      await bottomToggle.focus();
      await expect(bottomToggle).toBeFocused();
    });
  });
}

// The open code panel's blocks scroll sideways, so keyboard users must be
// able to focus them to scroll (audit #8). Each is a named region with a
// visible focus ring.
for (const project of projects) {
  test(`/projects/${project}: open code blocks take focus and scroll by keyboard`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'keyboard checks: run once, in the desktop project');
    await page.route(/maps\.googleapis\.com|maps\.gstatic\.com|openweathermap|exchangerate|jsonplaceholder/, (r) => r.abort());
    await page.goto(`/projects/${project}`);
    await page.getByRole('button', { name: 'Read more...' }).click();
    await page.locator('.code-description-open').getByRole('button', { name: 'Show me the code' }).click();

    const blocks = page.locator('.code.is-open pre');
    const count = await blocks.count();
    expect(count).toBeGreaterThan(0);
    let scrolled = 0;
    for (let i = 0; i < count; i++) {
      const block = blocks.nth(i);
      await expect(block).toHaveAttribute('tabindex', '0');
      await expect(block).toHaveAccessibleName(/\S/);
      // The ring must actually be painted (a scroll container clips an
      // outset outline), so the focused block must look different.
      await block.scrollIntoViewIfNeeded();
      const before = await block.screenshot();
      await page.keyboard.press('Shift');
      await block.focus();
      await expect(block).toBeFocused();
      await expect(block).toHaveCSS('outline-style', 'solid');
      expect(Buffer.compare(before, await block.screenshot()), `block ${i}: no visible focus ring`).not.toBe(0);
      // Where a block is wider than its box, the arrow keys scroll it.
      if (await block.evaluate((el) => el.scrollWidth > el.clientWidth)) {
        for (let k = 0; k < 10; k++) await page.keyboard.press('ArrowRight');
        await expect.poll(() => block.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
        scrolled++;
      }
    }
    testInfo.annotations.push({ type: 'scrolled', description: `${scrolled} of ${count} blocks overflow and scrolled` });
  });
}
