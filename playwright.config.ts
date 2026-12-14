import { defineConfig, devices } from '@playwright/test';

const port = 4180;

export default defineConfig({
  testDir: 'tests/browser',
  timeout: 90_000, // the first run downloads Python
  fullyParallel: true,
  workers: 3,
  use: { baseURL: `http://localhost:${port}` },
  webServer: {
    command: `npm run build && npm run preview -- --port ${port} --strictPort`,
    port,
    timeout: 120_000,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'iphone', use: { ...devices['iPhone 13 Mini'] } },
  ],
});
