import { test, expect } from '@playwright/test';

// The pagination demo's page numbers were <li onClick>: never focusable, so
// keyboard users were stuck on page 1 (docs/accessibility-audit-2026-12.md
// #1). Markup and keyboard checks, so they run once, in the desktop project.
//
// The user list is stubbed (six users, two per page, so three pages) to keep
// the test independent of jsonplaceholder; Google Maps is blocked, as in the
// visual suite, since it isn't what's under test.
const users = Array.from({ length: 6 }, (_, i) => ({
  id: i + 1,
  name: `Test User ${i + 1}`,
  username: `user${i + 1}`,
  email: `user${i + 1}@example.com`,
  phone: '555-0100',
  website: `user${i + 1}.example.com`,
  address: { street: 'Main St', suite: 'Apt 1', city: 'Toronto', zipcode: 'M5V', geo: { lat: '43.65', lng: '-79.38' } },
  company: { name: 'Example Co', catchPhrase: 'Testing', bs: 'tests' },
}));

test.describe('pagination page numbers', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'markup checks: run once, in the desktop project');
    await page.route('https://jsonplaceholder.typicode.com/users', (route) => route.fulfill({ json: users }));
    await page.route(/maps\.googleapis\.com|maps\.gstatic\.com/, (route) => route.abort());
    await page.goto('/projects/pagination');
  });

  test('sit in a labelled nav, one named button per page', async ({ page }) => {
    const nav = page.getByRole('navigation', { name: 'Pages' });
    const buttons = nav.getByRole('button');
    await expect(buttons).toHaveCount(3);
    await expect(buttons).toHaveText(['1', '2', '3']);
    await expect(nav.getByRole('button', { name: 'Page 2' })).toBeVisible();
  });

  test('mark the current page, and only that one', async ({ page }) => {
    const nav = page.getByRole('navigation', { name: 'Pages' });
    await expect(nav.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
    await expect(nav.locator('[aria-current]')).toHaveCount(1);
  });

  test('can be reached with Tab and used with Enter and Space', async ({ page }) => {
    const nav = page.getByRole('navigation', { name: 'Pages' });
    await expect(page.getByText('Test User 1', { exact: true })).toBeVisible();

    // Tab from the top of the page until page 2's button has focus.
    const page2 = nav.getByRole('button', { name: 'Page 2' });
    for (let i = 0; i < 40 && !(await page2.evaluate((el) => el === document.activeElement)); i++) {
      await page.keyboard.press('Tab');
    }
    await expect(page2).toBeFocused();
    // The ring is drawn on the whole page box (the <li>), not the bare digit.
    await expect(page2.locator('xpath=..')).toHaveCSS('outline-style', 'solid');

    await page.keyboard.press('Enter');
    await expect(page2).toHaveAttribute('aria-current', 'page');
    await expect(page.getByText('Test User 3', { exact: true })).toBeVisible();
    await expect(page.getByText('Test User 1', { exact: true })).toHaveCount(0);

    await page.keyboard.press('Tab');
    const page3 = nav.getByRole('button', { name: 'Page 3' });
    await expect(page3).toBeFocused();
    await page.keyboard.press('Space');
    await expect(page3).toHaveAttribute('aria-current', 'page');
    await expect(page.getByText('Test User 5', { exact: true })).toBeVisible();
  });
});
