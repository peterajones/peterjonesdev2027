import { test, expect, type Page, type Locator } from '@playwright/test';

// The keyboard focus ring must reach 3:1 against what surrounds it (WCAG
// 1.4.11). In light mode it was the link-hover amber, 1.93:1 on white
// (docs/accessibility-audit-2026-12.md #4). These read the ring colour the
// browser actually draws and the background behind the control, in the
// light theme, on the main surface and on the dark panels that override
// --color-focus. Desktop project only: colour doesn't depend on width.

function luminance(rgb: number[]) {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a: number[], b: number[]) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// Focus the control as a keyboard user would (so :focus-visible applies) and
// return its ring colour and the first opaque background behind it.
async function ringAndBackground(page: Page, control: Locator) {
  // Some links transition `all`, so the outline fades in from the text
  // colour; read the colour it settles on.
  await page.addStyleTag({ content: '*, *::before { transition: none !important; }' });
  await page.keyboard.press('Shift');
  await control.focus();
  return control.evaluate((el) => {
    const parse = (c: string) => c.match(/[\d.]+/g)!.map(Number);
    const ring = parse(getComputedStyle(el).outlineColor);
    let bg = [255, 255, 255];
    for (let n = el.parentElement; n; n = n.parentElement) {
      const c = parse(getComputedStyle(n).backgroundColor);
      if (c.length === 3 || c[3] > 0.5) { bg = c.slice(0, 3); break; }
    }
    return { ring: ring.slice(0, 3), bg, style: getComputedStyle(el).outlineStyle };
  });
}

test.describe('focus ring contrast, light theme', () => {
  test.use({ colorScheme: 'light' });
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'colour checks: run once, in the desktop project');
  });

  test('on the page background', async ({ page }) => {
    await page.goto('/blog');
    const { ring, bg, style } = await ringAndBackground(page, page.getByRole('link', { name: 'Contact' }));
    expect(style).toBe('solid');
    expect(contrast(ring, bg)).toBeGreaterThanOrEqual(3);
  });

  test('on the currency converter’s dark panel', async ({ page }) => {
    await page.route(/exchangerate/, (r) => r.abort());
    await page.goto('/projects/currency-converter');
    // A currency's × button sits on the panel's dark blue, where the light
    // theme's dark-amber ring would be 1.75:1.
    const { ring, bg } = await ringAndBackground(page, page.getByRole('button', { name: /^Remove / }).first());
    expect(contrast(ring, bg)).toBeGreaterThanOrEqual(3);
  });

  test('on the Latest Updates overlay', async ({ page }) => {
    await page.goto('/blog');
    await page.getByRole('button', { name: 'Latest updates' }).click();
    const close = page.getByRole('dialog').getByRole('button', { name: 'Close' });
    const { ring } = await ringAndBackground(page, close);
    // What the button sits on, measured from a screenshot: the 0.87 black
    // overlay over the page, through the dialog's 0.9 opacity. The light
    // theme's dark-amber ring was 2.96:1 here.
    expect(contrast(ring, [53, 52, 51])).toBeGreaterThanOrEqual(3);
  });
});

// Controls that used to remove their ring (`outline: none`) or couldn't take
// focus at all (the switches' checkboxes were display: none), audit #5.
test.describe('every control shows a focus ring', () => {
  test.use({ colorScheme: 'light' });
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'colour checks: run once, in the desktop project');
  });

  test('checkbox-styling: all six checkboxes are reachable by Tab and show a ring', async ({ page }) => {
    await page.goto('/projects/checkbox-styling');
    await page.addStyleTag({ content: '*, *::before { transition: none !important; }' });
    const boxes = page.getByRole('checkbox');
    await expect(boxes).toHaveCount(6);

    // Tab from the top and collect the checkboxes that take focus.
    const reached = new Set<string>();
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab');
      // Keyed by label text: the conventional checkboxes have no id.
      const id = await page.evaluate(() => {
        const el = document.activeElement as HTMLInputElement | null;
        return el?.type === 'checkbox' ? `${el.closest('form')?.className}: ${el.labels?.[0]?.textContent?.trim()}` : null;
      });
      if (id) {
        reached.add(id);
        // The ring is on the checkbox itself, or, for a switch, on the
        // track drawn next to it.
        const ring = await page.evaluate(() => {
          const el = document.activeElement!;
          const target = getComputedStyle(el).opacity === '0' ? el.nextElementSibling! : el;
          const cs = getComputedStyle(target);
          return { style: cs.outlineStyle, width: parseFloat(cs.outlineWidth), color: cs.outlineColor.match(/[\d.]+/g)!.map(Number).slice(0, 3) };
        });
        expect(ring.style, `ring on ${id}`).toBe('solid');
        expect(ring.width, `ring on ${id}`).toBeGreaterThanOrEqual(2);
        expect(contrast(ring.color, [255, 255, 255]), `ring on ${id}`).toBeGreaterThanOrEqual(3);
      }
    }
    expect(reached.size).toBe(6);
  });

  test('password generator: Generate and Copy show a ring on the purple panel', async ({ page }) => {
    await page.goto('/projects/random-password-generator');
    for (const name of ['Generate password', /copy/i]) {
      const { ring, bg, style } = await ringAndBackground(page, page.getByRole('button', { name }));
      expect(style, String(name)).toBe('solid');
      expect(contrast(ring, bg), String(name)).toBeGreaterThanOrEqual(3);
    }
  });
});

test.describe('password generator settings', () => {
  test.use({ colorScheme: 'light' });
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'colour checks: run once, in the desktop project');
  });

  test('the length slider and checkboxes show a ring that reads on the purple panel', async ({ page }) => {
    await page.goto('/projects/random-password-generator');
    const controls = [page.getByRole('slider'), ...(await page.getByRole('checkbox').all())];
    expect(controls.length).toBeGreaterThan(1);
    for (const control of controls) {
      const { ring, bg, style } = await ringAndBackground(page, control);
      expect(style).toBe('double');
      // The panel is #663399 (rgb 102, 51, 153).
      expect(bg).toEqual([102, 51, 153]);
      expect(contrast(ring, bg)).toBeGreaterThanOrEqual(3);
    }
  });
});
