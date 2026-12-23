import { test, expect, type Page } from '@playwright/test';

// The weather app's city search (docs/accessibility-audit-2026-12.md #6):
// its suggestions were <div onClick> (no keyboard, no listbox roles), the
// input's name was the literal "weather-search-input", and Enter did
// nothing. Keyboard and markup checks, so they run once, in the desktop
// project.
//
// Google's Places API is replaced with a stand-in (the real key only works
// on port 4321, and only the widget is under test), and OpenWeather is
// answered with fixed data, recording each request's URL.

const cities = ['Toronto, ON, Canada', 'Toronto, OH, USA', 'Torbay, NL, Canada'];

async function setUp(page: Page) {
  await page.route(/maps\.googleapis\.com|maps\.gstatic\.com/, (r) => r.abort());
  await page.addInitScript((names) => {
    const places = {
      AutocompleteSuggestion: {
        fetchAutocompleteSuggestions: async ({ input }: { input: string }) => ({
          suggestions: names
            .filter((n) => n.toLowerCase().startsWith(input.toLowerCase().slice(0, 3)))
            .map((n, i) => ({
              placePrediction: {
                placeId: `place-${i}`,
                text: { text: n },
                toPlace: () => ({
                  fetchFields: async () => {},
                  location: { lat: () => 43.65 + i, lng: () => -79.38 },
                }),
              },
            })),
        }),
      },
    };
    (window as any).google = { maps: { places } };
  }, cities);

  const requests: string[] = [];
  await page.route(/api\.openweathermap\.org/, (route) => {
    const url = route.request().url();
    requests.push(url);
    if (url.includes('/forecast')) return route.fulfill({ json: { list: [] } });
    return route.fulfill({
      json: {
        name: 'Toronto',
        sys: { country: 'CA' },
        weather: [{ icon: '01d', description: 'clear sky' }],
        main: { temp: 273.15, humidity: 50 },
        wind: { speed: 1 },
      },
    });
  });
  await page.route(/openweathermap\.org\/img/, (r) => r.abort());

  await page.goto('/projects/weather-app');
  return requests;
}

const input = (page: Page) => page.getByRole('combobox', { name: 'City' });

test.describe('weather app city search', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'keyboard checks: run once, in the desktop project');
  });

  test('the input is a named combobox, collapsed at first', async ({ page }) => {
    await setUp(page);
    await expect(input(page)).toHaveAttribute('aria-expanded', 'false');
  });

  test('arrow keys move through the suggestions and Enter picks one', async ({ page }) => {
    const requests = await setUp(page);
    await input(page).fill('Tor');
    const list = page.getByRole('listbox');
    await expect(list.getByRole('option')).toHaveCount(3);
    await expect(input(page)).toHaveAttribute('aria-expanded', 'true');

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    const second = list.getByRole('option', { name: 'Toronto, OH, USA' });
    await expect(second).toHaveAttribute('aria-selected', 'true');
    await expect(input(page)).toHaveAttribute('aria-activedescendant', (await second.getAttribute('id'))!);
    await page.keyboard.press('ArrowUp');
    await expect(list.getByRole('option', { name: 'Toronto, ON, Canada' })).toHaveAttribute('aria-selected', 'true');

    // Enter on a highlighted suggestion picks it; it doesn't search yet.
    await page.keyboard.press('Enter');
    await expect(input(page)).toHaveValue('Toronto, ON, Canada');
    await expect(list).toBeHidden();
    await expect(input(page)).toBeFocused();
    expect(requests).toEqual([]);

    // A second Enter searches by the picked place's coordinates.
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Toronto, CA' })).toBeVisible();
    expect(requests.some((u) => u.includes('/weather?lat=43.65'))).toBe(true);
  });

  test('Escape closes the suggestions', async ({ page }) => {
    await setUp(page);
    await input(page).fill('Tor');
    await expect(page.getByRole('listbox')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('listbox')).toBeHidden();
    await expect(input(page)).toHaveAttribute('aria-expanded', 'false');
  });

  test('Enter in the input searches by the typed city', async ({ page }) => {
    const requests = await setUp(page);
    await input(page).fill('Ottawa'); // no stand-in suggestions start with "Ott"
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Toronto, CA' })).toBeVisible();
    expect(requests.some((u) => u.includes('/weather?q=Ottawa'))).toBe(true);
  });

  test('clicking a suggestion still picks it', async ({ page }) => {
    await setUp(page);
    await input(page).fill('Tor');
    await page.getByRole('option', { name: 'Torbay, NL, Canada' }).click();
    await expect(input(page)).toHaveValue('Torbay, NL, Canada');
    await expect(page.getByRole('listbox')).toBeHidden();
  });
});
