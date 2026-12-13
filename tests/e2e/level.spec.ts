import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { ohneOnlineSpeicher } from './hilfen';

/** Kartennamen wie in src/content/texte.de.ts (KARTEN_NAMEN). */
const NAMEN: Record<string, string> = {
  hoch: 'Hoch',
  runter: 'Runter',
  links: 'Links',
  rechts: 'Rechts',
  giessen: 'Gießen',
};

const ORDNER = join(process.cwd(), 'src/content/welten/1-wiesengarten');
const WELT = JSON.parse(readFileSync(join(ORDNER, 'welt.json'), 'utf8')) as { level: string[] };

function referenz(id: string): string[] {
  const datei = JSON.parse(readFileSync(join(ORDNER, `${id}.json`), 'utf8')) as {
    referenzloesung: string[];
  };
  return datei.referenzloesung;
}

function karten(page: Page) {
  return page.getByRole('region', { name: 'Karten' });
}

function programm(page: Page) {
  return page.getByRole('region', { name: 'Dein Programm' });
}

async function lege(page: Page, befehle: readonly string[]) {
  for (const b of befehle) {
    await karten(page).getByRole('button', { name: NAMEN[b], exact: true }).click();
  }
}

/** Zur Level-Auswahl von Welt 1. Ist Welt 1 geschafft, zeigt die Auswahl erst Welt 2. */
async function zurAuswahl(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Los geht’s' }).click();
  const davor = page.getByRole('button', { name: 'Welt davor' });
  await expect(page.locator('.auswahl h1')).toBeVisible();
  if (await davor.isVisible()) await davor.click();
  await expect(page.getByRole('heading', { name: 'Wiesengarten' })).toBeVisible();
}

async function oeffneLevel(page: Page, nummer: number) {
  await page.getByRole('button', { name: new RegExp(`^Level ${nummer}:`) }).click();
  await expect(programm(page)).toBeVisible();
}

/** Alle Level gelten als geschafft, damit jedes offen ist. */
async function allesFreischalten(page: Page) {
  await page.addInitScript(() => {
    const level: Record<string, { sterne: number; besteKarten: number }> = {};
    for (const id of ['1-1', '1-2', '1-3', '1-4', '1-5']) level[id] = { sterne: 1, besteKarten: 9 };
    localStorage.setItem(
      'tueftelbot.spielstand',
      JSON.stringify({ version: 1, level, roboter: { farbe: 'minze' } }),
    );
  });
}

test.use({ reducedMotion: 'reduce' });

// Diese Tests prüfen das Spiel selbst; den Online-Speicher prüft online.spec.ts.
test.beforeEach(async ({ page }) => {
  await ohneOnlineSpeicher(page);
});

test.describe('Welt 1 durchspielen', () => {
  test('alle Level mit der Referenzlösung schaffen @screenshot', async ({ page }, info) => {
    test.setTimeout(60_000);
    await zurAuswahl(page);
    await page.screenshot({ path: `screenshots/${info.project.name}-auswahl-neu.png` });
    await oeffneLevel(page, 1);
    await page.getByRole('button', { name: 'Schnell' }).click();

    for (const [i, id] of WELT.level.entries()) {
      const loesung = referenz(id);
      await lege(page, loesung);
      await expect(programm(page).getByRole('button')).toHaveCount(loesung.length);
      if (i === 0 || i === 4) {
        await page.screenshot({ path: `screenshots/${info.project.name}-level-${id}.png` });
      }
      await page.getByRole('button', { name: 'Los', exact: true }).click();
      const fenster = page.getByRole('dialog');
      await expect(fenster).toContainText('Geschafft!', { timeout: 10_000 });
      if (i === 0) {
        await page.screenshot({ path: `screenshots/${info.project.name}-geschafft.png` });
      }
      if (i < WELT.level.length - 1) {
        await fenster.getByRole('button', { name: 'Weiter' }).click();
      } else {
        // Nach Welt 1 geht es in Welt 2 weiter.
        await expect(fenster.getByRole('button', { name: 'Weiter' })).toBeVisible();
        await page.screenshot({ path: `screenshots/${info.project.name}-geschafft-1-5.png` });
        await fenster.getByRole('button', { name: 'Alle Level', exact: true }).click();
      }
    }

    // Fortschritt bleibt nach dem Neuladen erhalten, und Welt 2 ist offen.
    await page.reload();
    await page.getByRole('button', { name: 'Los geht’s' }).click();
    await expect(page.getByRole('heading', { name: 'Gemüsebeet' })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Level 1:/ })).not.toHaveAccessibleName(
      /noch zu/,
    );
    await page.getByRole('button', { name: 'Welt davor' }).click();
    await expect(page.getByRole('button', { name: /^Level 5:/ })).not.toHaveAccessibleName(
      /noch zu/,
    );
    await page.screenshot({ path: `screenshots/${info.project.name}-auswahl-fertig.png` });
  });

  test('gesperrte Level erklären sich', async ({ page }) => {
    await zurAuswahl(page);
    await page.getByRole('button', { name: 'Level 2: noch zu' }).click();
    await expect(page.getByRole('status')).toContainText('Erst das Level davor schaffen.');
  });
});

test.describe('Level-Bildschirm', () => {
  test('ein Hindernis stoppt den Roboter mit Hinweis @screenshot', async ({ page }, info) => {
    await zurAuswahl(page);
    await oeffneLevel(page, 1);
    await lege(page, ['rechts', 'rechts', 'rechts']);
    await page.getByRole('button', { name: 'Los', exact: true }).click();

    await expect(page.getByRole('status')).toContainText('Vorsicht, nicht auf die Blume!');
    const dritte = programm(page).getByRole('button').nth(2);
    await expect(dritte).toHaveClass(/karte-fehler/);
    await page.screenshot({ path: `screenshots/${info.project.name}-level-fehler.png` });

    await page.getByRole('button', { name: 'Neustart' }).click();
    await expect(page.getByRole('status')).toHaveCount(0);
    await expect(dritte).not.toHaveClass(/karte-fehler/);
  });

  test('Schritt für Schritt bis zum Ziel', async ({ page }) => {
    await zurAuswahl(page);
    await oeffneLevel(page, 1);
    await lege(page, ['rechts', 'rechts']);
    const schritt = page.getByRole('button', { name: 'Schritt' });

    await schritt.click();
    await expect(programm(page).getByRole('button').nth(0)).toHaveClass(/karte-aktiv/);
    await expect(schritt).toBeEnabled();
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await schritt.click();
    await expect(page.getByRole('dialog')).toContainText('Geschafft!');
  });

  test('am Programmende fehlt noch das Ziel', async ({ page }) => {
    await zurAuswahl(page);
    await oeffneLevel(page, 1);
    await lege(page, ['rechts']);
    await page.getByRole('button', { name: 'Los', exact: true }).click();
    await expect(page.getByRole('status')).toContainText('Ich bin noch nicht bei der Blume.');
  });

  test('leere und volle Leiste', async ({ page }) => {
    await zurAuswahl(page);
    await oeffneLevel(page, 1);
    await page.getByRole('button', { name: 'Los', exact: true }).click();
    await expect(page.getByRole('status')).toContainText('Leg zuerst Karten');

    await lege(page, ['rechts', 'rechts', 'rechts', 'rechts', 'rechts', 'rechts']);
    await expect(programm(page).getByRole('button')).toHaveCount(5);
    await expect(page.getByRole('status')).toContainText('Die Leiste ist voll.');

    await programm(page).getByRole('button').first().click();
    await expect(programm(page).getByRole('button')).toHaveCount(4);
  });

  test('jeder Knopf ist mindestens 64 × 64 Pixel groß', async ({ page }) => {
    await allesFreischalten(page);
    await zurAuswahl(page);
    const seiten = [page.locator('.auswahl')];
    for (const seite of seiten) {
      for (const knopf of await seite.getByRole('button').all()) {
        const box = await knopf.boundingBox();
        expect(box!.width, (await knopf.getAttribute('aria-label')) ?? '').toBeGreaterThanOrEqual(
          64,
        );
        expect(box!.height).toBeGreaterThanOrEqual(64);
      }
    }
    await oeffneLevel(page, 5);
    await lege(page, referenz('1-5'));
    for (const knopf of await page.getByRole('button').all()) {
      const box = await knopf.boundingBox();
      const name = (await knopf.getAttribute('aria-label')) ?? (await knopf.textContent());
      expect(box!.width, name ?? '').toBeGreaterThanOrEqual(64);
      expect(box!.height, name ?? '').toBeGreaterThanOrEqual(64);
    }
  });

  test('der Level-Bildschirm passt ohne Scrollen @screenshot', async ({ page }, info) => {
    await allesFreischalten(page);
    await zurAuswahl(page);
    await oeffneLevel(page, 5);
    await lege(page, referenz('1-5'));
    const masse = await page.evaluate(() => ({
      hoch: document.documentElement.scrollHeight - window.innerHeight,
      breit: document.documentElement.scrollWidth - window.innerWidth,
    }));
    expect(masse.hoch).toBeLessThanOrEqual(1);
    expect(masse.breit).toBeLessThanOrEqual(1);
    await page.screenshot({ path: `screenshots/${info.project.name}-level-1-5-voll.png` });
  });
});
