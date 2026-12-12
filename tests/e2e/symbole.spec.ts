import { expect, test } from '@playwright/test';

// Die Kachel im Amazon-Kinderprofil blieb ohne PNG-Symbole leer.
test.describe('Symbole und Vorschaubild', () => {
  test('alle Symbole werden ausgeliefert', async ({ request }) => {
    const dateien: [string, string][] = [
      ['/favicon.ico', 'image/'],
      ['/apple-touch-icon.png', 'image/png'],
      ['/icons/icon-192.png', 'image/png'],
      ['/icons/icon-512.png', 'image/png'],
      ['/icons/vorschau.png', 'image/png'],
      ['/icons/roboter.svg', 'image/svg+xml'],
    ];
    for (const [pfad, typ] of dateien) {
      const antwort = await request.get(pfad);
      expect(antwort.status(), pfad).toBe(200);
      expect(antwort.headers()['content-type'], pfad).toContain(typ);
    }
    const manifest = (await (await request.get('/manifest.webmanifest')).json()) as {
      icons: { src: string }[];
    };
    for (const { src } of manifest.icons) {
      expect((await request.get(src)).status(), src).toBe(200);
    }
  });

  test('die Seite verweist auf Symbole und Vorschaubild', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
      'href',
      '/apple-touch-icon.png',
    );
    await expect(page.locator('link[rel="manifest"]')).toHaveCount(1);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      /\/icons\/vorschau\.png$/,
    );
    // Das Ladebild verschwindet, sobald das Spiel da ist.
    await expect(page.getByRole('heading', { name: 'Tüftelbot' })).toBeVisible();
    await expect(page.locator('.vorab')).toHaveCount(0);
  });
});
