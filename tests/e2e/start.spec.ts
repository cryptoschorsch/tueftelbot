import { expect, test } from '@playwright/test';

test.describe('Startseite', () => {
  test('zeigt Titel und einen großen Los-Knopf @screenshot', async ({ page }, info) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Tüftelbot' })).toBeVisible();
    const los = page.getByRole('button', { name: 'Los geht’s' });
    await expect(los).toBeVisible();
    await page.screenshot({ path: `screenshots/${info.project.name}-start.png` });

    await los.click();
    await expect(page.getByText('Hallo! Gleich geht es los.')).toBeVisible();
    await page.screenshot({ path: `screenshots/${info.project.name}-start-begruesst.png` });
  });

  test('jeder Knopf ist mindestens 64 × 64 Pixel groß', async ({ page }) => {
    await page.goto('/');
    for (const knopf of await page.getByRole('button').all()) {
      const box = await knopf.boundingBox();
      expect(box, (await knopf.textContent()) ?? '').not.toBeNull();
      expect(box!.width).toBeGreaterThanOrEqual(64);
      expect(box!.height).toBeGreaterThanOrEqual(64);
    }
  });

  test('die ganze Startseite passt ohne Scrollen auf den Bildschirm', async ({ page }) => {
    await page.goto('/');
    const passt = await page.evaluate(
      () => document.documentElement.scrollHeight <= window.innerHeight + 1,
    );
    expect(passt).toBe(true);
  });
});

test.describe('Elternbereich', () => {
  test('Rechenaufgabe schützt den Geräte-Check @screenshot', async ({ page }, info) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Eltern' }).click();
    const frage = await page.locator('.frage').textContent();
    const [a, b] = (frage ?? '').match(/\d+/g)!.map(Number);

    await page.getByLabel('Ergebnis').fill('1');
    await page.getByRole('button', { name: 'Weiter' }).click();
    await expect(page.getByRole('alert')).toContainText('stimmt nicht');

    const neueFrage = await page.locator('.frage').textContent();
    const [c, d] = (neueFrage ?? '').match(/\d+/g)!.map(Number);
    await page.getByLabel('Ergebnis').fill(String(c! * d!));
    await page.getByRole('button', { name: 'Weiter' }).click();
    await expect(page.getByRole('heading', { name: 'Geräte-Check' })).toBeVisible();
    await page.screenshot({ path: `screenshots/${info.project.name}-geraete-check.png` });
    expect(a! * b!).toBeGreaterThan(0);
  });

  test('Geräte-Check ist direkt über die Adresse erreichbar', async ({ page }) => {
    await page.goto('/#geraete-check');
    await expect(page.getByRole('heading', { name: 'Geräte-Check' })).toBeVisible();
    await expect(page.getByLabel('Bericht')).toContainText('Fenster:');
  });
});
