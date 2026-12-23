import { defineConfig } from '@playwright/test';

/** İki tarayıcıyla eşitleme, Firebase emülatörüne karşı: npm run emu (emülatör derlemesi → dist-emu). */
export default defineConfig({
  testDir: 'e2e-emu',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never', outputFolder: 'playwright-report-emu' }]] : 'list',
  use: {
    actionTimeout: 10_000,
    baseURL: 'http://localhost:4175',
    locale: 'tr-TR',
    timezoneId: 'Europe/Istanbul',
    contextOptions: { reducedMotion: 'reduce' },
    launchOptions: process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
    trace: process.env.CI ? 'retain-on-failure' : 'off',
  },
  webServer: {
    command: 'npx vite preview --port 4175 --strictPort --outDir dist-emu',
    url: 'http://localhost:4175',
    reuseExistingServer: !process.env.CI,
  },
});
