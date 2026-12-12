/**
 * Erzeugt App-Symbole und Vorschaubild als PNG aus den SVG-Komponenten des Spiels.
 *
 *   npm run icons
 *
 * Braucht den Playwright-Chromium (npx playwright install chromium). Die Bilder in public/
 * werden committet, damit Vercel beim Bauen keinen Browser braucht.
 *
 * - public/favicon.ico            Roboterkopf, 16/32/48 px, durchsichtig
 * - public/apple-touch-icon.png   App-Symbol 180 px (viele Dienste suchen genau diese Datei)
 * - public/icons/icon-192.png     App-Symbol für das Web-App-Manifest
 * - public/icons/icon-512.png     dito, groß
 * - public/icons/vorschau.png     Vorschaubild 1200 × 630 für Link-Vorschauen (og:image)
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { createElement, type FunctionComponent } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { mitVite } from './vite-laden.ts';

const WURZEL = path.resolve(import.meta.dirname, '..');
const OEFFENTLICH = path.join(WURZEL, 'public');
const SCHRIFTEN = path.join(WURZEL, 'node_modules', '@fontsource', 'andika', 'files');

async function schriftEinbetten(): Promise<string> {
  const regeln = await Promise.all(
    [400, 700].map(async (gewicht) => {
      const datei = path.join(SCHRIFTEN, `andika-latin-${gewicht}-normal.woff2`);
      const daten = (await readFile(datei)).toString('base64');
      return `@font-face{font-family:Andika;font-weight:${gewicht};src:url(data:font/woff2;base64,${daten}) format('woff2')}`;
    }),
  );
  return regeln.join('\n');
}

/** Baut eine ICO-Datei, die PNG-Bilder enthält (geht seit Windows Vista und in allen Browsern). */
function ico(bilder: readonly { groesse: number; png: Buffer }[]): Buffer {
  const kopf = Buffer.alloc(6);
  kopf.writeUInt16LE(0, 0);
  kopf.writeUInt16LE(1, 2);
  kopf.writeUInt16LE(bilder.length, 4);
  let versatz = 6 + 16 * bilder.length;
  const eintraege = bilder.map(({ groesse, png }) => {
    const eintrag = Buffer.alloc(16);
    eintrag.writeUInt8(groesse >= 256 ? 0 : groesse, 0);
    eintrag.writeUInt8(groesse >= 256 ? 0 : groesse, 1);
    eintrag.writeUInt16LE(1, 4);
    eintrag.writeUInt16LE(32, 6);
    eintrag.writeUInt32LE(png.length, 8);
    eintrag.writeUInt32LE(versatz, 12);
    versatz += png.length;
    return eintrag;
  });
  return Buffer.concat([kopf, ...eintraege, ...bilder.map((b) => b.png)]);
}

async function main(): Promise<void> {
  const { symbol, vorschau } = await mitVite(async (lade) => {
    const modul = await lade('/src/render/szenen/AppBild.tsx');
    const svg = (name: string) =>
      renderToStaticMarkup(createElement(modul[name] as FunctionComponent));
    return { symbol: svg('AppSymbol'), vorschau: svg('Vorschaubild') };
  });
  const kopf = await readFile(path.join(OEFFENTLICH, 'icons', 'roboter.svg'), 'utf8');
  const schrift = await schriftEinbetten();

  const browser = await chromium.launch();
  try {
    const seite = await browser.newPage({ deviceScaleFactor: 1 });
    const png = async (svg: string, breite: number, hoehe = breite): Promise<Buffer> => {
      await seite.setViewportSize({ width: breite, height: hoehe });
      await seite.setContent(
        `<!doctype html><html><head><style>${schrift}
        html,body{margin:0;background:transparent}
        svg{display:block;width:${breite}px;height:${hoehe}px}</style></head>
        <body>${svg}</body></html>`,
      );
      await seite.evaluate(() => document.fonts.ready);
      return seite.screenshot({ omitBackground: true, type: 'png' });
    };

    // Nacheinander, denn alle Bilder entstehen auf derselben Seite.
    const favicon: { groesse: number; png: Buffer }[] = [];
    for (const groesse of [16, 32, 48]) favicon.push({ groesse, png: await png(kopf, groesse) });
    const ziele: [string, Buffer][] = [
      ['apple-touch-icon.png', await png(symbol, 180)],
      ['icons/icon-192.png', await png(symbol, 192)],
      ['icons/icon-512.png', await png(symbol, 512)],
      ['icons/vorschau.png', await png(vorschau, 1200, 630)],
      ['favicon.ico', ico(favicon)],
    ];
    for (const [name, daten] of ziele) {
      await writeFile(path.join(OEFFENTLICH, name), daten);
      console.log(`  ${name} (${Math.round(daten.length / 1024)} KB)`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((fehler: unknown) => {
  console.error(fehler instanceof Error ? fehler.message : fehler);
  process.exitCode = 1;
});
