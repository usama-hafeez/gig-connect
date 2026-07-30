import { defineConfig, devices } from '@playwright/test';

// Everything runs against the production build served statically — the
// same artifact that ships to GitHub Pages. Run `npm run build` first.
// Each test gets a fresh browser context, so service-worker state never
// leaks between tests. The --proxy flag gives http-server an SPA fallback.
export default defineConfig({
  testDir: 'e2e',
  timeout: 120_000,
  expect: { timeout: 15_000 },
  retries: process.env['CI'] ? 1 : 0,
  // One worker: the tests share a dev server and exercise service-worker
  // install timing; parallel workers starve those and flake.
  workers: 1,
  reporter: [['list']],
  projects: [
    {
      name: 'app',
      testMatch: /(onboarding-resume|offline-sync|payments|modules)\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:4300' },
    },
    {
      name: 'pwa',
      testMatch: /pwa\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:4300' },
    },
  ],
  webServer: {
    command:
      'npx http-server dist/gigconnect-demo/browser -p 4300 -c-1 --silent --proxy http://localhost:4300?',
    url: 'http://localhost:4300',
    reuseExistingServer: !process.env['CI'],
    timeout: 60_000,
  },
});
