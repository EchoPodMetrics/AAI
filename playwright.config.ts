import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 60000,
  expect: { timeout: 10000 },
  use: {
    baseURL: process.env.E2E_BASE_URL || 'http://localhost:4173',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // Use raw commands so we don't need package.json scripts
  webServer: [
    { command: 'npx vite build', reuseExistingServer: true, timeout: 180000 },
    { command: 'npx vite preview --port 4173', url: 'http://localhost:4173', reuseExistingServer: true, timeout: 90000 },
  ],
  workers: 1,
});