/// <reference types="vitest/config" />
import type { IncomingMessage } from 'node:http';
import { defineConfig, type Connect, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { beantworte, speicherAblage } from './api/_spielstand.js';

/**
 * Link-Vorschauen brauchen für og:image eine volle Adresse. Vercel nennt beim Bauen die
 * Produktions-Domain; lokal bleibt die Adresse relativ.
 */
function seitenAdresse(): Plugin {
  const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const basis = domain ? `https://${domain}` : '';
  return {
    name: 'seiten-adresse',
    transformIndexHtml: (html) => html.replaceAll('__SEITE__', basis),
  };
}

/**
 * /api/spielstand für `npm run dev` und `vite preview`, mit einem Speicher im Arbeitsspeicher.
 * Auf Vercel übernimmt das api/spielstand.ts mit Upstash.
 */
function spielstandApi(): Plugin {
  const ablage = speicherAblage();
  const verarbeite: Connect.NextHandleFunction = (req, res, weiter) => {
    void (async () => {
      const anfrage = await alsAnfrage(req);
      const ergebnis = await beantworte(anfrage, ablage);
      res.statusCode = ergebnis.status;
      ergebnis.headers.forEach((wert, name) => res.setHeader(name, wert));
      res.end(await ergebnis.text());
    })().catch(weiter);
  };
  return {
    name: 'spielstand-api',
    configureServer: (server) => void server.middlewares.use('/api/spielstand', verarbeite),
    configurePreviewServer: (server) => void server.middlewares.use('/api/spielstand', verarbeite),
  };
}

async function alsAnfrage(req: IncomingMessage & { originalUrl?: string }): Promise<Request> {
  const teile: Buffer[] = [];
  for await (const teil of req) teile.push(teil as Buffer);
  const methode = req.method ?? 'GET';
  return new Request(`http://localhost${req.originalUrl ?? req.url ?? '/'}`, {
    method: methode,
    body: methode === 'GET' || methode === 'HEAD' ? undefined : Buffer.concat(teile),
  });
}

// Zielgerät ist ein Fire HD 10 (Silk bzw. Amazon-Kids-Browser, Chromium-basiert).
// Dessen Engine kann älter sein als ein aktueller Desktop-Chrome, deshalb ein
// vorsichtiges Build-Ziel.
export default defineConfig({
  plugins: [react(), seitenAdresse(), spielstandApi()],
  build: {
    target: ['es2020', 'chrome87', 'safari14', 'firefox78'],
  },
  test: {
    include: ['tests/**/*.test.ts', 'src/**/*.test.ts'],
    exclude: ['tests/e2e/**', 'node_modules/**'],
    environment: 'node',
    passWithNoTests: true,
  },
});
