/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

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

// Zielgerät ist ein Fire HD 10 (Silk bzw. Amazon-Kids-Browser, Chromium-basiert).
// Dessen Engine kann älter sein als ein aktueller Desktop-Chrome, deshalb ein
// vorsichtiges Build-Ziel.
export default defineConfig({
  plugins: [react(), seitenAdresse()],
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
