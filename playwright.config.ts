import { defineConfig, devices } from '@playwright/test';

// Drei Bildschirme, auf denen das Spiel gut aussehen muss.
// Wichtigster: Fire HD 10 im Querformat. Silk meldet 1280 × 800 CSS-Pixel;
// Statusleiste, Browserleiste und Android-Navigationsleiste lassen etwa 672 Pixel Höhe übrig.
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'fire-hd-10',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 672 },
        deviceScaleFactor: 1.5,
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: 'tablet-1024',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1024, height: 768 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: 'laptop-1440',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
