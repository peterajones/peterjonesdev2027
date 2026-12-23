import { test, expect, type Page } from '@playwright/test';

// The Latest Updates modal (navbar bell). Before December 2026 its closed
// links were invisible tab stops on every page, and when open it had no
// focus trap, Escape or close button (docs/accessibility-audit-2026-12.md
// #2). Keyboard and markup checks, so they run once, in the desktop project.

const dialog = (page: Page) => page.getByRole('dialog', { name: 'Latest Updates' });
const bell = (page: Page) => page.getByRole('button', { name: 'Latest updates' });

// Is focus inside the dialog? (Chromium sends Tab past the dialog's last
// control out to the browser UI, which shows up here as <body>; what must
// never happen is focus landing on the page behind.)
const focusOutsideDialog = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    if (!el || el === document.body) return false;
    return !el.closest('dialog');
  });

async function openWithKeyboard(page: Page) {
  await bell(page).focus();
  await page.keyboard.press('Enter');
  await expect(dialog(page)).toBeVisible();
}

test.describe('Latest Updates modal', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'keyboard checks: run once, in the desktop project');
    await page.goto('/blog');
  });

  test('while closed, its links are not in the tab order', async ({ page }) => {
    await expect(dialog(page)).toBeHidden();
    await bell(page).focus();
    await page.keyboard.press('Tab');
    // The next stop is page content, not a hidden update link.
    const next = await page.evaluate(() => {
      const el = document.activeElement!;
      const r = el.getBoundingClientRect();
      return { inModal: !!el.closest('#updates-dialog'), visible: r.width > 0 && r.height > 0 };
    });
    expect(next).toEqual({ inModal: false, visible: true });
  });

  test('the bell says it opens a dialog', async ({ page }) => {
    await expect(bell(page)).toHaveAttribute('aria-haspopup', 'dialog');
  });

  test('opening moves focus into the dialog, and Tab stays there', async ({ page }) => {
    await openWithKeyboard(page);
    await expect(dialog(page).getByRole('button', { name: 'Close' })).toBeFocused();
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press('Tab');
      expect(await focusOutsideDialog(page), `after ${i + 1} Tabs`).toBe(false);
    }
  });

  test('Escape closes it and returns focus to the bell', async ({ page }) => {
    await openWithKeyboard(page);
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toBeHidden();
    await expect(bell(page)).toBeFocused();
  });

  test('the Close button closes it and returns focus to the bell', async ({ page }) => {
    await openWithKeyboard(page);
    await page.keyboard.press('Enter'); // focus starts on Close
    await expect(dialog(page)).toBeHidden();
    await expect(bell(page)).toBeFocused();
  });

  test('clicking the backdrop closes it', async ({ page }) => {
    await bell(page).click();
    await expect(dialog(page)).toBeVisible();
    await page.mouse.click(5, 5); // top-left corner: backdrop, not the panel
    await expect(dialog(page)).toBeHidden();
  });

  test('the page scrolls again after closing', async ({ page }) => {
    await openWithKeyboard(page);
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toBeHidden();
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
  });
});
