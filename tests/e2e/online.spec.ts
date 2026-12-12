import { expect, test, type Page } from '@playwright/test';
import { durchsElterntor } from './hilfen';

/*
 * Der Online-Speicher mit Bildercode. Der Vorschau-Server hält die Stände im Arbeitsspeicher
 * (siehe vite.config.ts). Weil alle Tests denselben Server teilen, nimmt jeder Test
 * zufällige Bilder.
 */

const BILDER = ['Blume', 'Pilz', 'Stern', 'Sonne', 'Herz', 'Mond', 'Möhre', 'Tropfen', 'Apfel'];

function zufallsBilder(): string[] {
  return Array.from({ length: 3 }, () => BILDER[Math.floor(Math.random() * BILDER.length)]!);
}

async function zumBildercode(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Los geht’s' }).click();
  await expect(
    page.getByText('Wer spielt? Tippe deine drei Bilder.', { exact: true }),
  ).toBeVisible();
}

async function tippeBilder(page: Page, bilder: readonly string[]) {
  const raster = page.getByRole('region', { name: 'Bilder', exact: true });
  for (const bild of bilder) await raster.getByRole('button', { name: bild, exact: true }).click();
}

/** Meldet einen neuen Code an. Gibt es ihn zufällig schon, ist das auch recht. */
async function neuAnmelden(page: Page, bilder: readonly string[]) {
  await zumBildercode(page);
  await tippeBilder(page, bilder);
  const neu = page.getByRole('button', { name: 'Neu anfangen' });
  const auswahl = page.getByRole('heading', { name: 'Wiesengarten' });
  await expect(neu.or(auswahl)).toBeVisible();
  if (await neu.isVisible()) await neu.click();
  await expect(auswahl).toBeVisible();
}

test.use({ reducedMotion: 'reduce' });

test.describe('Online-Speicher mit Bildercode', () => {
  test('Fortschritt kommt nach dem Vergessen über die Bilder zurück @screenshot', async ({
    page,
  }, info) => {
    const bilder = zufallsBilder();
    await zumBildercode(page);
    await tippeBilder(page, bilder.slice(0, 2));
    await page.screenshot({ path: `screenshots/${info.project.name}-bildercode.png` });
    await page.getByRole('button', { name: 'Bild weg' }).click();
    await tippeBilder(page, bilder.slice(1));
    const neu = page.getByRole('button', { name: 'Neu anfangen' });
    const auswahl = page.getByRole('heading', { name: 'Wiesengarten' });
    await expect(neu.or(auswahl)).toBeVisible();
    if (await neu.isVisible()) {
      await page.screenshot({ path: `screenshots/${info.project.name}-bildercode-neu.png` });
      await neu.click();
    }
    await expect(auswahl).toBeVisible();

    // Level 1 schaffen und warten, bis es online gesichert ist.
    const gesichert = page.waitForResponse(
      (r) =>
        r.request().method() === 'PUT' &&
        r.url().includes('/api/spielstand') &&
        (r.request().postData() ?? '').includes('"1-1"'),
    );
    await page.getByRole('button', { name: /^Level 1:/ }).click();
    const karten = page.getByRole('region', { name: 'Karten' });
    await karten.getByRole('button', { name: 'Rechts', exact: true }).click();
    await karten.getByRole('button', { name: 'Rechts', exact: true }).click();
    await page.getByRole('button', { name: 'Los', exact: true }).click();
    await expect(page.getByRole('dialog')).toContainText('Geschafft!', { timeout: 10_000 });
    expect((await gesichert).status()).toBe(200);

    // Wie der Fire: Der Browser vergisst alles.
    await page.evaluate(() => localStorage.clear());
    await page.context().clearCookies();

    await zumBildercode(page);
    await tippeBilder(page, bilder);
    await expect(auswahl).toBeVisible();
    await expect(page.getByRole('button', { name: /^Level 2:/ })).not.toHaveAccessibleName(
      /noch zu/,
    );
  });

  test('unbekannte Bilder: nochmal versuchen', async ({ page }) => {
    await zumBildercode(page);
    // Den Code kennt der Speicher sicher nicht.
    await page.route('**/api/spielstand?code=*', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: '{"stand":null}' }),
    );
    await tippeBilder(page, ['Mond', 'Mond', 'Mond']);
    await expect(page.getByText('Diese Bilder kenne ich noch nicht.')).toBeVisible();
    await page.getByRole('button', { name: 'Nochmal' }).click();
    await expect(page.getByRole('region', { name: 'Bilder', exact: true })).toBeVisible();
    await expect(page.locator('.code-platz-voll')).toHaveCount(0);
  });

  test('ohne erreichbaren Speicher kann sie trotzdem spielen', async ({ page }) => {
    await zumBildercode(page);
    await page.route('**/api/spielstand?code=*', (route) => route.fulfill({ status: 502 }));
    await tippeBilder(page, ['Herz', 'Apfel', 'Sonne']);
    await expect(
      page.getByText('Ich finde den Speicher gerade nicht.', { exact: true }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Ohne Speichern spielen' }).click();
    await expect(page.getByRole('heading', { name: 'Wiesengarten' })).toBeVisible();
  });

  test('jeder Knopf beim Bildercode ist groß genug', async ({ page }) => {
    await zumBildercode(page);
    for (const knopf of await page.getByRole('button').all()) {
      const box = await knopf.boundingBox();
      expect(box!.width, (await knopf.getAttribute('aria-label')) ?? '').toBeGreaterThanOrEqual(64);
      expect(box!.height).toBeGreaterThanOrEqual(64);
    }
    const passt = await page.evaluate(
      () => document.documentElement.scrollHeight <= window.innerHeight + 1,
    );
    expect(passt).toBe(true);
  });

  test('der Elternbereich zeigt Bildercode und Fortschritt @screenshot', async ({ page }, info) => {
    const bilder = zufallsBilder();
    await neuAnmelden(page, bilder);
    await page.getByRole('button', { name: 'Zurück', exact: true }).click();
    await durchsElterntor(page);
    await expect(page.getByRole('heading', { name: 'Elternbereich' })).toBeVisible();
    for (const bild of bilder) await expect(page.locator('.eltern-code')).toContainText(bild);
    await expect(page.getByText(/online gesichert um/)).toBeVisible();
    await page.screenshot({ path: `screenshots/${info.project.name}-elternbereich.png` });

    await page.getByRole('button', { name: 'Abmelden' }).click();
    await expect(page.getByText('niemand angemeldet')).toBeVisible();
  });
});
