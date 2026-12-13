import type { Page } from '@playwright/test';

/**
 * Tut so, als gäbe es keinen Online-Speicher. Dann geht „Los geht’s“ ohne Bildercode
 * direkt zur Level-Auswahl, und der Fortschritt bleibt nur im Browser.
 */
export async function ohneOnlineSpeicher(page: Page): Promise<void> {
  await page.route('**/api/spielstand**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '{"bereit":false}' }),
  );
}

/** Löst die Rechenaufgabe vor dem Elternbereich. */
export async function durchsElterntor(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Eltern' }).click();
  const frage = await page.locator('.frage').textContent();
  const [a, b] = (frage ?? '').match(/\d+/g)!.map(Number);
  await page.getByLabel('Ergebnis').fill(String(a! * b!));
  await page.getByRole('button', { name: 'Weiter' }).click();
}
