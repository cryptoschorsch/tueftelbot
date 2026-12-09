/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Zielgerät ist ein Fire HD 10 (Silk bzw. Amazon-Kids-Browser, Chromium-basiert).
// Dessen Engine kann älter sein als ein aktueller Desktop-Chrome, deshalb ein
// vorsichtiges Build-Ziel.
export default defineConfig({
  plugins: [react()],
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
