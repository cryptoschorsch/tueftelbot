import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { ohneOnlineSpeicher } from './hilfen';

/** Kartennamen wie in src/content/texte.de.ts (KARTEN_NAMEN). */
const KARTEN: Record<string, string> = {
  hoch: 'Hoch',
  runter: 'Runter',
  links: 'Links',
  rechts: 'Rechts',
  huepf_hoch: 'Hüpf hoch',
  huepf_runter: 'Hüpf runter',
  huepf_links: 'Hüpf links',
  huepf_rechts: 'Hüpf rechts',
  giessen: 'Gießen',
  aufheben: 'Aufheben',
  ablegen: 'Ablegen',
};

/** Teilnamen wie in src/content/teile. */
const TEILE: Record<string, string> = {
  raeder: 'Räder',
  ketten: 'Ketten',
  federn: 'Sprungfedern',
  giesskanne: 'Gießkanne',
  greifzange: 'Greifzange',
  fluegel: 'Flügel',
};

interface LevelDatei {
  ausruestung: Record<string, string>;
  teile: string[];
  knobel?: boolean;
  referenzloesung: { ausruestung: Record<string, string>; programm: string[] };
}

const ORDNER = join(process.cwd(), 'src/content/welten/2-gemuesebeet');
const WELT = JSON.parse(readFileSync(join(ORDNER, 'welt.json'), 'utf8')) as { level: string[] };

function datei(id: string): LevelDatei {
  return JSON.parse(readFileSync(join(ORDNER, `${id}.json`), 'utf8')) as LevelDatei;
}

function karten(page: Page) {
  return page.getByRole('region', { name: 'Karten' });
}

function programm(page: Page) {
  return page.getByRole('region', { name: 'Dein Programm' });
}

async function lege(page: Page, befehle: readonly string[]) {
  for (const b of befehle) {
    await karten(page).getByRole('button', { name: KARTEN[b], exact: true }).click();
  }
}

/** Ein Spielstand, in dem diese Level geschafft sind. */
async function geschafft(page: Page, ids: readonly string[], name?: string) {
  await page.addInitScript(
    ([ids, name]) => {
      const level: Record<string, { sterne: number; besteKarten: number }> = {};
      for (const id of ids as string[]) level[id] = { sterne: 1, besteKarten: 9 };
      const roboter = { farbe: 'minze', geaendert: 0, ...(name ? { name } : {}) };
      // Nur beim ersten Laden, damit ein Neuladen den Fortschritt behält.
      if (localStorage.getItem('tueftelbot.spielstand')) return;
      localStorage.setItem('tueftelbot.spielstand', JSON.stringify({ version: 2, level, roboter }));
    },
    [ids, name] as const,
  );
}

const WELT_1 = ['1-1', '1-2', '1-3', '1-4', '1-5'];

async function zurAuswahl(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Los geht’s' }).click();
  await expect(page.getByRole('heading', { name: 'Gemüsebeet' })).toBeVisible();
}

async function oeffneLevel(page: Page, nummer: number) {
  await page.getByRole('button', { name: new RegExp(`^(Knobel-)?Level ${nummer}:`) }).click();
  await expect(programm(page)).toBeVisible();
}

/** Baut in der Werkstatt die Teile der Referenzlösung an. Wählt vorher einen Namen, falls nötig. */
async function baue(page: Page, ausruestung: Record<string, string>) {
  await page.getByRole('button', { name: 'Werkstatt' }).click();
  const werkstatt = page.getByRole('dialog');
  await expect(werkstatt).toBeVisible();
  if (await werkstatt.getByRole('group', { name: 'Wie soll ich heißen?' }).isVisible()) {
    await werkstatt.getByRole('button', { name: 'Pixel' }).click();
  }
  for (const id of Object.values(ausruestung)) {
    const knopf = werkstatt.getByRole('button', { name: TEILE[id], exact: true });
    if (await knopf.isVisible()) await knopf.click();
  }
  await werkstatt.getByRole('button', { name: 'Fertig' }).click();
  await expect(werkstatt).toHaveCount(0);
}

test.use({ reducedMotion: 'reduce' });

test.beforeEach(async ({ page }) => {
  await ohneOnlineSpeicher(page);
});

test.describe('Welt 2 mit Werkstatt', () => {
  test('alle Level mit der Referenzlösung schaffen', async ({ page }) => {
    test.setTimeout(90_000);
    await geschafft(page, WELT_1);
    await zurAuswahl(page);
    await oeffneLevel(page, 1);
    await page.getByRole('button', { name: 'Schnell' }).click();

    for (const [i, id] of WELT.level.entries()) {
      const { referenzloesung: ref } = datei(id);
      await baue(page, ref.ausruestung);
      await lege(page, ref.programm);
      await expect(programm(page).getByRole('button')).toHaveCount(ref.programm.length);
      await page.getByRole('button', { name: 'Los', exact: true }).click();
      const fenster = page.getByRole('dialog');
      await expect(fenster).toContainText('Geschafft!', { timeout: 15_000 });
      if (i < WELT.level.length - 1) {
        await fenster.getByRole('button', { name: 'Weiter' }).click();
      } else {
        await expect(fenster).toContainText('alle Level geschafft');
      }
    }

    // Der Name bleibt gespeichert.
    const stand = await page.evaluate(() => localStorage.getItem('tueftelbot.spielstand'));
    expect(JSON.parse(stand!).roboter.name).toBe('Pixel');
  });

  test('Werkstatt: Namen aussuchen und Greifzange anbauen @screenshot', async ({ page }, info) => {
    await geschafft(page, WELT_1);
    await zurAuswahl(page);
    await page.screenshot({ path: `screenshots/${info.project.name}-auswahl-welt-2.png` });
    await oeffneLevel(page, 1);

    // Ohne Greifzange fehlen die Karten: Der Werkstatt-Knopf ruft.
    const knopf = page.getByRole('button', { name: 'Werkstatt' });
    await expect(knopf).toHaveClass(/ruft/);
    await expect(karten(page).getByRole('button', { name: 'Aufheben' })).toHaveCount(0);
    await page.screenshot({ path: `screenshots/${info.project.name}-level-2-1.png` });

    await knopf.click();
    const werkstatt = page.getByRole('dialog');
    await expect(werkstatt.getByRole('status')).toContainText('Wie soll ich heißen?');
    await page.screenshot({ path: `screenshots/${info.project.name}-werkstatt-name.png` });
    await werkstatt.getByRole('button', { name: 'Luna' }).click();
    await expect(werkstatt.getByRole('status')).toContainText('Hurra, ich heiße Luna!');
    await expect(werkstatt.getByRole('button', { name: 'Namen ändern' })).toHaveText('Luna');

    await werkstatt.getByRole('button', { name: 'Greifzange', exact: true }).click();
    await expect(werkstatt.getByRole('status')).toContainText('Damit kann ich Sachen tragen!');
    await expect(werkstatt.getByRole('button', { name: 'Greifzange' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await page.screenshot({ path: `screenshots/${info.project.name}-werkstatt-teile.png` });

    for (const k of await werkstatt.getByRole('button').all()) {
      const box = await k.boundingBox();
      const name = (await k.getAttribute('aria-label')) ?? (await k.textContent());
      expect(box!.width, name ?? '').toBeGreaterThanOrEqual(64);
      expect(box!.height, name ?? '').toBeGreaterThanOrEqual(64);
    }

    await werkstatt.getByRole('button', { name: 'Fertig' }).click();
    await expect(knopf).not.toHaveClass(/ruft/);
    await expect(karten(page).getByRole('button', { name: 'Aufheben' })).toBeVisible();
    await expect(karten(page).getByRole('button', { name: 'Gießen' })).toHaveCount(0);
  });

  test('der Roboter sagt, welches Teil fehlt @screenshot', async ({ page }, info) => {
    await geschafft(page, [...WELT_1, '2-1'], 'Pixel');
    await zurAuswahl(page);
    await oeffneLevel(page, 2);
    await lege(page, ['rechts', 'rechts', 'rechts', 'rechts']);
    await page.getByRole('button', { name: 'Los', exact: true }).click();

    const blase = page.getByRole('status');
    await expect(blase).toContainText('Hier bleibe ich im Matsch stecken.');
    await expect(blase).toContainText('Mit Ketten komme ich durch.');
    await expect(page.getByRole('button', { name: 'Werkstatt' })).toHaveClass(/ruft/);
    await page.screenshot({ path: `screenshots/${info.project.name}-level-tipp.png` });

    // Mit Ketten geht es weiter, die Karten bleiben liegen.
    await baue(page, { antrieb: 'ketten' });
    await expect(programm(page).getByRole('button')).toHaveCount(4);
    await page.getByRole('button', { name: 'Los', exact: true }).click();
    await expect(blase).toContainText('Ein Hase hat noch Hunger.');
    await expect(blase).not.toContainText('Mit Ketten');
  });

  test('Sprungfedern bringen Hüpf-Karten @screenshot', async ({ page }, info) => {
    await geschafft(page, [...WELT_1, '2-1', '2-2'], 'Pixel');
    await zurAuswahl(page);
    await oeffneLevel(page, 3);
    await baue(page, { antrieb: 'federn' });
    for (const name of ['Hüpf hoch', 'Hüpf runter', 'Hüpf links', 'Hüpf rechts']) {
      await expect(karten(page).getByRole('button', { name })).toBeVisible();
    }
    await lege(page, datei('2-3').referenzloesung.programm);
    await page.screenshot({ path: `screenshots/${info.project.name}-level-2-3.png` });
    for (const k of await page.getByRole('button').all()) {
      const box = await k.boundingBox();
      const name = (await k.getAttribute('aria-label')) ?? (await k.textContent());
      expect(box!.width, name ?? '').toBeGreaterThanOrEqual(64);
      expect(box!.height, name ?? '').toBeGreaterThanOrEqual(64);
    }
  });

  test('eine lange Leiste passt ohne Scrollen @screenshot', async ({ page }, info) => {
    await geschafft(page, [...WELT_1, '2-1', '2-2', '2-3', '2-4', '2-5'], 'Pixel');
    await zurAuswahl(page);
    await oeffneLevel(page, 6);
    await baue(page, { antrieb: 'ketten', werkzeug: 'greifzange' });
    await lege(page, [...datei('2-6').referenzloesung.programm, 'hoch', 'hoch']);
    await expect(programm(page).getByRole('button')).toHaveCount(12);
    const masse = await page.evaluate(() => ({
      hoch: document.documentElement.scrollHeight - window.innerHeight,
      breit: document.documentElement.scrollWidth - window.innerWidth,
    }));
    expect(masse.hoch).toBeLessThanOrEqual(1);
    expect(masse.breit).toBeLessThanOrEqual(1);
    await page.screenshot({ path: `screenshots/${info.project.name}-level-2-6-voll.png` });
  });

  test('Knobel-Level sind freiwillig @screenshot', async ({ page }, info) => {
    await geschafft(page, [...WELT_1, '2-1', '2-2', '2-3', '2-4', '2-5', '2-6'], 'Pixel');
    await zurAuswahl(page);
    await expect(page.getByRole('button', { name: /^Knobel-Level 7: / })).not.toHaveAccessibleName(
      /noch zu/,
    );
    await expect(page.getByRole('button', { name: 'Knobel-Level 8: noch zu' })).toBeVisible();
    await page.screenshot({ path: `screenshots/${info.project.name}-auswahl-knobel.png` });

    // Im letzten Knobel-Level gibt es an allen drei Steckplätzen etwas zu wählen.
    await page.evaluate(() => {
      const stand = JSON.parse(localStorage.getItem('tueftelbot.spielstand')!);
      stand.level['2-7'] = { sterne: 1, besteKarten: 9 };
      localStorage.setItem('tueftelbot.spielstand', JSON.stringify(stand));
    });
    await page.reload();
    await page.getByRole('button', { name: 'Los geht’s' }).click();
    await oeffneLevel(page, 8);
    await page.getByRole('button', { name: 'Werkstatt' }).click();
    const werkstatt = page.getByRole('dialog');
    await expect(werkstatt.getByRole('region')).toHaveCount(3);
    await werkstatt.getByRole('button', { name: 'Sprungfedern' }).click();
    await werkstatt.getByRole('button', { name: 'Flügel' }).click();
    await page.screenshot({ path: `screenshots/${info.project.name}-werkstatt-alles.png` });
    for (const k of await werkstatt.getByRole('button').all()) {
      const box = await k.boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(64);
      expect(box!.y + box!.height).toBeLessThanOrEqual(page.viewportSize()!.height);
    }
  });
});
