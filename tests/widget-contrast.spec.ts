import { test, expect, type Page, type Locator } from '@playwright/test';

// Text contrast in the currency converter and weather widgets
// (docs/accessibility-audit-2026-12.md #7). Colours are read from the page:
// each element's text colour against its backgrounds composited the way the
// browser paints them (the light weather background is translucent).
// Desktop project only: colour doesn't depend on width.

function luminance([r, g, b]: number[]) {
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
const contrast = (a: number[], b: number[]) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

async function colours(el: Locator) {
  return el.evaluate((node) => {
    const parse = (c: string) => {
      const n = c.match(/[\d.]+/g)!.map(Number);
      return { rgb: n.slice(0, 3), a: n.length > 3 ? n[3] : 1 };
    };
    const layers: { rgb: number[]; a: number }[] = [];
    for (let n: Element | null = node; n; n = n.parentElement) {
      const bg = parse(getComputedStyle(n).backgroundColor);
      if (bg.a > 0) layers.unshift(bg);
      if (bg.a === 1) break;
    }
    // Composite from the bottom layer up, over the white canvas.
    let base = [255, 255, 255];
    for (const { rgb, a } of layers) base = base.map((v, i) => rgb[i] * a + v * (1 - a));
    const fg = parse(getComputedStyle(node).color);
    const text = fg.rgb.map((v, i) => v * fg.a + base[i] * (1 - fg.a));
    const cs = getComputedStyle(node);
    const large = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.66 && Number(cs.fontWeight) >= 700);
    return { text, bg: base, large, opacity: Number(cs.opacity) };
  });
}

async function expectReadable(el: Locator, label: string) {
  const c = await colours(el);
  const ratio = contrast(c.text, c.bg);
  expect(c.opacity, `${label}: faded with opacity`).toBe(1);
  expect(ratio, `${label}: ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(c.large ? 3 : 4.5);
}

async function weatherPage(page: Page, ok: boolean) {
  await page.route(/maps\.googleapis\.com|maps\.gstatic\.com|openweathermap\.org\/(img|themes)/, (r) => r.abort());
  await page.route(/api\.openweathermap\.org/, (r) => {
    if (!ok) return r.fulfill({ status: 404, json: {} });
    if (r.request().url().includes('/forecast'))
      return r.fulfill({
        json: { list: [1, 2, 3].map((d) => ({ dt: 1767000000 + d * 86400, dt_txt: `2026-12-2${d} 12:00:00`, weather: [{ icon: '01d' }], main: { temp: 270 } })) },
      });
    return r.fulfill({
      json: { name: 'Toronto', sys: { country: 'CA' }, weather: [{ icon: '01d', description: 'clear sky' }], main: { temp: 270, humidity: 50 }, wind: { speed: 2 } },
    });
  });
  await page.goto('/projects/weather-app');
  await page.getByRole('combobox', { name: 'City' }).fill('Toronto');
  await page.keyboard.press('Enter');
}

for (const theme of ['light', 'dark'] as const) {
  test.describe(`widget text contrast, ${theme} theme`, () => {
    test.use({ colorScheme: theme });
    test.beforeEach(async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== 'desktop', 'colour checks: run once, in the desktop project');
      await page.addInitScript(() => {
        document.addEventListener('DOMContentLoaded', () => {
          const s = document.createElement('style');
          s.textContent = '*, *::before { transition: none !important; }';
          document.head.append(s);
        });
      });
    });

    test('currency converter: the add-currency button, at rest and hovered', async ({ page }) => {
      await page.route(/exchangerate/, (r) => r.abort());
      await page.goto('/projects/currency-converter');
      const add = page.locator('[class*=currencyAddBtn]');
      await expectReadable(add, 'add button');
      await add.hover();
      await expectReadable(add, 'add button, hovered');
    });

    test('weather: every piece of text in the results', async ({ page }) => {
      await weatherPage(page, true);
      await expect(page.locator('.weatherOutput h2')).toBeVisible();
      const widget = page.locator('[class*=weatherContainer]');
      const texts = widget.locator('h1, h2, h4, p, span, a, [class*=day], [class*=temps]').filter({ hasText: /\S/ });
      const count = await texts.count();
      expect(count).toBeGreaterThan(10);
      for (let i = 0; i < count; i++) {
        const el = texts.nth(i);
        await expectReadable(el, `"${(await el.innerText()).trim().slice(0, 30)}"`);
      }
    });

    test('weather: the error message', async ({ page }) => {
      await weatherPage(page, false);
      // (The same sentence is in the code panel's source, so target the message.)
      const msg = page.locator('.weatherOutput p[class*=errorMsg]');
      await expect(msg).toBeVisible();
      await expectReadable(msg, 'error message');
    });
  });
}
