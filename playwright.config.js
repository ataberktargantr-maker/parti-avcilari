import { defineConfig } from '@playwright/test';

/** Telefon boyutunda (360 px) uçtan uca testler: npm run e2e (test derlemesi → dist-test). */
export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  fullyParallel: true,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4174',
    locale: 'tr-TR',
    timezoneId: 'Europe/Istanbul',
    viewport: { width: 360, height: 740 },
    isMobile: true,
    hasTouch: true,
    contextOptions: { reducedMotion: 'reduce' },
    launchOptions: process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npx vite preview --port 4174 --strictPort --outDir dist-test',
    url: 'http://localhost:4174',
    reuseExistingServer: !process.env.CI,
  },
});
