import { test, expect } from '@playwright/test';

// docs/accessibility-audit-2026-12.md #11 and #12.
// The contact form must tell screen readers what happened: on success focus
// moves to the thank-you message (the form it replaces held focus); errors
// land in a role="alert" region that exists before they do. The theme
// toggle's name says what it will do, so it also tells which theme is on.
// Desktop project only: neither depends on width.

test.beforeEach(async ({}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'behaviour checks: run once, in the desktop project');
});

async function fillAndSend(page: import('@playwright/test').Page) {
  await page.getByLabel('Name').fill('Test');
  await page.getByLabel('Email').fill('test@example.com');
  await page.getByLabel('Message').fill('Hello');
  await page.getByRole('button', { name: 'Send' }).focus();
  await page.keyboard.press('Enter');
}

test.describe('contact form announcements', () => {
  test('success: focus moves to the thank-you message', async ({ page }) => {
    await page.route('**/api/contact', (r) => r.fulfill({ json: { ok: true } }));
    await page.goto('/contact');
    await fillAndSend(page);
    const thanks = page.getByText('Thanks for reaching out');
    await expect(thanks).toBeVisible();
    await expect(thanks).toBeFocused();
  });

  test('error: the message is in an alert region that was already there', async ({ page }) => {
    await page.route('**/api/contact', (r) => r.fulfill({ status: 400, json: { error: 'Please enter a valid email.' } }));
    await page.goto('/contact');
    // Present (and empty) before anything goes wrong, so the change is announced.
    const alert = page.getByRole('alert');
    await expect(alert).toHaveCount(1);
    await expect(alert).toHaveText('');
    await fillAndSend(page);
    await expect(alert).toHaveText('Please enter a valid email.');
  });

  test('error from a failed request uses the same alert region', async ({ page }) => {
    await page.route('**/api/contact', (r) => r.abort());
    await page.goto('/contact');
    await fillAndSend(page);
    await expect(page.getByRole('alert')).toHaveText('Something went wrong. Please try again.');
  });
});

test.describe('theme toggle state', () => {
  const toggle = (page: import('@playwright/test').Page) => page.locator('#theme-toggle');

  test('light: offers dark, then light once clicked, and the tooltip matches', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await expect(toggle(page)).toHaveAccessibleName('Switch to dark theme');
    await expect(toggle(page)).toHaveAttribute('title', 'Switch to dark theme');
    await toggle(page).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(toggle(page)).toHaveAccessibleName('Switch to light theme');
    await expect(toggle(page)).toHaveAttribute('title', 'Switch to light theme');
  });

  test('a stored dark choice is reflected on load', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await toggle(page).click(); // stores dark
    await page.reload();
    await expect(toggle(page)).toHaveAccessibleName('Switch to light theme');
  });

  test('following the OS: the name updates when the OS setting changes', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await expect(toggle(page)).toHaveAccessibleName('Switch to light theme');
    await page.emulateMedia({ colorScheme: 'light' });
    await expect(toggle(page)).toHaveAccessibleName('Switch to dark theme');
  });
});
