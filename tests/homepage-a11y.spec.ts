import { test, expect } from '@playwright/test';

// Accessibility checks for the December 2026 homepage: the project card
// screenshots, the text logo and the Say hello section. Markup-level checks
// (names, alt text, link targets), so they run once, in the desktop project.
test.describe('homepage accessibility', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'markup checks: run once, in the desktop project');
    await page.goto('/');
  });

  test('project card screenshots have meaningful alt text', async ({ page }) => {
    const shots = page.locator('.cards img');
    await expect(shots).toHaveCount(3);
    for (const img of await shots.all()) {
      const alt = (await img.getAttribute('alt')) ?? '';
      // Says what the picture shows: not empty, not a file name.
      expect(alt.trim().length, `alt on ${await img.getAttribute('src')}`).toBeGreaterThan(15);
      expect(alt).not.toMatch(/\.(png|jpe?g|webp)$/i);
    }
  });

  test('each project card has a heading and a named link', async ({ page }) => {
    const cards = page.locator('.cards .card');
    await expect(cards).toHaveCount(3);
    for (const card of await cards.all()) {
      await expect(card.getByRole('heading', { level: 3 })).toHaveCount(1);
      const link = card.getByRole('link');
      await expect(link).toHaveCount(1);
      await expect(link).toHaveAccessibleName(/\w{3,}/);
      // The arrow is decoration: it must not be read out as part of the name.
      await expect(link).not.toHaveAccessibleName(/→/);
      // Links that open a new tab do not hand the opener to the other site.
      if ((await link.getAttribute('target')) === '_blank') {
        await expect(link).toHaveAttribute('rel', /noopener/);
      }
    }
  });

  // DMS stopped taking beta signups in December 2026: the card's screenshot
  // now shows the landing page's Get in touch section, and the card links to
  // the site rather than offering a beta invite.
  test('the Dead Man\'s Switch card describes the current site, not the beta', async ({ page }) => {
    const card = page.locator('.cards .card').filter({
      has: page.getByRole('heading', { level: 3, name: "Dead Man's Switch" }),
    });
    await expect(card).toHaveCount(1);
    await expect(card.getByRole('img')).toHaveAccessibleName(
      "Dead Man's Switch home page with its Get in touch section",
    );
    const link = card.getByRole('link');
    await expect(link).toHaveAccessibleName('Visit the website');
    await expect(link).toHaveAttribute('href', 'https://deadmansswitch.cloud');
    await expect(card).not.toContainText(/beta|invite/i);
  });

  test('the text logo is a link home with an accessible name', async ({ page }) => {
    const logo = page.locator('nav .logo-text');
    await expect(logo).toHaveAttribute('href', '/');
    await expect(logo).toHaveAccessibleName(/Peter Jones/);
  });

  test('headings run in order: one h1, then the section h2s', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    for (const name of ["What I've been building", 'Early experiments', 'Say hello']) {
      await expect(page.getByRole('heading', { level: 2, name })).toHaveCount(1);
    }
  });

  test('Say hello leads to the contact page', async ({ page }) => {
    const link = page.getByRole('link', { name: 'Send me a message' });
    await expect(link).toHaveAttribute('href', '/contact');
  });
});
