import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  workers: 4,
  timeout: 45_000,
  expect: { timeout: 5_000 },
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:5501', channel: 'chrome', actionTimeout: 7_000, screenshot: 'only-on-failure', trace: 'retain-on-failure' },
  webServer: { command: 'npx vite build && npx vite preview', url: 'http://127.0.0.1:5501', reuseExistingServer: false, timeout: 60_000 },
});
