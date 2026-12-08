import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/browser',
  outputDir: process.env.PORTFOLIO_TEST_OUTPUT ?? './test-results/browser',
  timeout: 90000,
  workers: 1,
  use: {
    baseURL: process.env.PORTFOLIO_TEST_URL ?? 'http://127.0.0.1:5180',
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 1,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium-mobile', use: { browserName: 'chromium' } },
    { name: 'webkit-mobile', use: { browserName: 'webkit' } },
    // Playwright Firefox does not support isMobile/Android GeckoView. This
    // project checks Gecko at mobile widths with touch, not a physical phone.
    { name: 'firefox-narrow-touch', use: { browserName: 'firefox', isMobile: false, hasTouch: true } },
  ],
  webServer: process.env.PORTFOLIO_TEST_URL ? undefined : {
    command: 'node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5180 --strictPort',
    url: 'http://127.0.0.1:5180',
    reuseExistingServer: !process.env.CI,
  },
});
