import { expect, test } from '@playwright/test';
import { createBookingViaUi, seedOnboardingComplete } from './helpers';

// The brief's offline test: go offline, create a booking, come back
// online, assert it synced. Uses only the in-UI offline toggle — the same
// control a human reviewer is given.

test('a booking created offline queues, then syncs on reconnect', async ({ page }) => {
  await seedOnboardingComplete(page);
  await page.goto('/tabs/discover');
  await expect(page.locator('[data-testid^="book-btn-"]').first()).toBeVisible({
    timeout: 20_000,
  });

  // Flip the simulated-offline switch.
  await page.getByTestId('offline-toggle').click();
  await expect(page.getByTestId('net-state')).toContainText('Offline');

  // Booking still works offline — it queues instead of failing.
  await createBookingViaUi(page);
  await expect(page.getByTestId('detail-status')).toHaveText('Waiting to sync');
  await expect(page.getByTestId('queued-note')).toBeVisible();
  await expect(page.getByTestId('sync-state')).toContainText('1 queued');

  // Reconnect. The queue flushes automatically.
  await page.getByTestId('offline-toggle').click();
  await expect(page.getByTestId('net-state')).toContainText('Online');
  await expect(page.getByTestId('sync-state')).toContainText('Synced', { timeout: 15_000 });

  // The same open detail page moves through the real lifecycle: the synced
  // request is then confirmed by the (simulated) professional.
  await expect(page.getByTestId('detail-status')).toHaveText('Requested', { timeout: 15_000 });
  await expect(page.getByTestId('detail-status')).toHaveText('Confirmed', { timeout: 15_000 });
});

test('discovery falls back to cached data when offline', async ({ page }) => {
  await seedOnboardingComplete(page);
  await page.goto('/tabs/discover');
  await expect(page.locator('[data-testid^="book-btn-"]').first()).toBeVisible({
    timeout: 20_000,
  });

  await page.getByTestId('offline-toggle').click();
  await page.reload();

  // Still shows professionals (from IndexedDB cache) plus a stale banner.
  await expect(page.getByTestId('stale-banner')).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('[data-testid^="book-btn-"]').first()).toBeVisible();
});
