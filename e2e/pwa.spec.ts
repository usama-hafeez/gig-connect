import { expect, test } from '@playwright/test';

// Runs against the production build (the "pwa" Playwright project):
// verifies the install criteria — a valid manifest with big-enough icons
// and a service worker that really serves the app shell offline.

test('manifest satisfies install criteria', async ({ page }) => {
  await page.goto('/');
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  expect(href).toBeTruthy();
  const response = await page.request.get(href!);
  expect(response.ok()).toBe(true);
  const manifest = await response.json();

  expect(manifest.name).toBeTruthy();
  expect(manifest.start_url).toBeTruthy();
  expect(['standalone', 'fullscreen', 'minimal-ui']).toContain(manifest.display);
  const sizes = (manifest.icons as { sizes: string; type: string }[]).map((i) => i.sizes);
  expect(sizes).toContain('192x192');
  expect(sizes).toContain('512x512');

  // Icons actually resolve.
  for (const icon of manifest.icons as { src: string }[]) {
    const iconResponse = await page.request.get(icon.src);
    expect(iconResponse.ok(), icon.src).toBe(true);
  }
});

test('service worker installs and serves the app shell offline', async ({ page, context }) => {
  await page.goto('/');
  await expect(page.getByTestId('step-label')).toBeVisible({ timeout: 30_000 });

  // Wait for the Angular service worker to activate, then take control.
  await page.waitForFunction(
    async () => {
      const registration = await navigator.serviceWorker?.getRegistration();
      return !!registration?.active;
    },
    undefined,
    { timeout: 60_000 },
  );
  // An active worker takes control on the next navigation; allow a few
  // reloads in case activation is still settling under CI load.
  await expect(async () => {
    await page.reload();
    const controlled = await page.waitForFunction(
      () => !!navigator.serviceWorker?.controller,
      undefined,
      { timeout: 10_000 },
    );
    expect(controlled).toBeTruthy();
  }).toPass({ timeout: 60_000 });

  // Real network gone — not the simulated toggle.
  await context.setOffline(true);
  await page.reload();

  // The shell still renders from the service worker cache. (The in-app
  // online/offline banner is asserted in offline-sync.spec.ts; under
  // Playwright's network emulation navigator.onLine is not reliable here.)
  await expect(page.getByTestId('step-label')).toBeVisible({ timeout: 30_000 });

  await context.setOffline(false);
});
