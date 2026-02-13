import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  timeout: 60000,
  expect: { timeout: 10000 },
  fullyParallel: false,
  retries: 0,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'test-results' }]],
  use: {
    baseURL: 'http://localhost:5000',
    screenshot: 'off',
    trace: 'off',
    headless: true,
    viewport: { width: 1280, height: 900 },
  },
});
