import { defineConfig, devices } from '@playwright/test';

// The web server builds the site with the test-only blog fixtures (CONTENT_FIXTURES=1) and serves
// it; `pnpm build` itself never includes fixtures.
export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://localhost:4321' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'pnpm build && pnpm preview --port 4321',
    env: { CONTENT_FIXTURES: '1', PUBLIC_ANALYTICS_ID: '' },
    timeout: 180_000,
    url: 'http://localhost:4321',
    reuseExistingServer: !process.env.CI,
  },
});
