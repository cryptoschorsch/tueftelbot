import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { ohneOnlineSpeicher } from './hilfen';

const VERZEICHNIS = JSON.parse(
  readFileSync(join(process.cwd(), 'src/content/sprachdateien.json'), 'utf8'),
) as { dateien: Record<string, string> };

function datei(text: string): string {
  const name = VERZEICHNIS.dateien[text];
  if (!name) throw new Error(`Keine Sprachdatei für „${text}“`);
  return `/stimme/${name}.mp3`;
}

function browserStimmeGenutzt(page: Page): Promise<number> {
  return page.evaluate(() => (window as unknown as { browserStimme: number }).browserStimme);
}

test.describe('Vorlesen mit Sprachdateien', () => {
  test.beforeEach(async ({ page }) => {
    await ohneOnlineSpeicher(page);
    // Die Browser-Stimme darf nicht einspringen, wenn es eine Sprachdatei gibt.
    await page.addInitScript(() => {
      const w = window as unknown as { browserStimme: number };
      w.browserStimme = 0;
      if ('speechSynthesis' in window) {
        window.speechSynthesis.speak = () => {
          w.browserStimme += 1;
        };
      }
    });
  });

  test('der Auftrag wird beim Levelstart aus einer Datei vorgelesen', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Los geht’s' }).click();
    const antwort = page.waitForResponse((r) => r.url().endsWith(datei('Fahr zur Blume.')));
    await page.getByRole('button', { name: /^Level 1:/ }).click();
    expect((await antwort).status()).toBe(200);
    expect((await antwort).headers()['content-type']).toContain('audio/mpeg');
    // Ließe sich die Datei nicht abspielen, spränge jetzt die Browser-Stimme ein.
    await page.waitForTimeout(500);
    expect(await browserStimmeGenutzt(page)).toBe(0);
  });

  test('der Geräte-Check spielt die Spielstimme ab', async ({ page }) => {
    await page.goto('/#geraete-check');
    await page.getByRole('button', { name: 'Spielstimme testen' }).click();
    await expect(
      page.getByText('abgespielt. Hast du die Stimme gehört?', { exact: true }),
    ).toBeVisible({ timeout: 10_000 });
    expect(await browserStimmeGenutzt(page)).toBe(0);
  });
});
