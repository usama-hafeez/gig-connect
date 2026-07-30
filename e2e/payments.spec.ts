import { expect, Page, test } from '@playwright/test';
import { createBookingViaUi, seedOnboardingComplete } from './helpers';

// Walks one booking through every payment state the demo claims to cover:
// declined → network drop mid-confirm → 3DS failed → 3DS passed (success).
// Failures never mark the booking paid, so a single booking serves all of
// them; the final success proves the retry path out of each failure.

async function bookAndReachPayment(page: Page): Promise<void> {
  await seedOnboardingComplete(page);
  await page.goto('/tabs/discover');
  await expect(page.locator('[data-testid^="book-btn-"]').first()).toBeVisible({
    timeout: 20_000,
  });
  await createBookingViaUi(page);
  await expect(page.getByTestId('detail-status')).toHaveText('Confirmed', { timeout: 20_000 });
  await page.getByTestId('pay-btn').click(); // detail page → payment page
  await expect(page.getByTestId('confirm-pay-btn')).toBeVisible();
}

test('payment flow covers decline, network drop, 3DS fail and 3DS success with retries', async ({
  page,
}) => {
  await bookAndReachPayment(page);

  // 1. Card declined — plain-English error, no charge, retry offered.
  await page.getByTestId('card-0002').click();
  await page.getByTestId('confirm-pay-btn').click();
  await expect(page.getByTestId('pay-error')).toContainText('declined');
  await expect(page.getByTestId('pay-error')).toContainText('No money was taken');
  await expect(page.getByTestId('retry-btn')).toBeVisible();

  // 2. Network drop mid-confirm: good card, but the connection is gone.
  await page.getByTestId('card-4242').click();
  await page.getByTestId('offline-toggle').click();
  await page.getByTestId('retry-btn').click();
  await expect(page.getByTestId('pay-error')).toContainText('connection dropped');
  await expect(page.getByTestId('pay-error')).toContainText('was not charged');
  await page.getByTestId('offline-toggle').click(); // back online

  // 3. 3DS challenge failed.
  await page.getByTestId('card-3155').click();
  await page.getByTestId('retry-btn').click();
  await expect(page.getByTestId('tds-modal')).toBeVisible();
  await page.getByTestId('tds-fail-btn').click();
  await expect(page.getByTestId('pay-error')).toContainText('could not confirm it was you');

  // 4. 3DS challenge passed — the payment finally succeeds.
  await page.getByTestId('retry-btn').click();
  await expect(page.getByTestId('tds-modal')).toBeVisible();
  await page.getByTestId('tds-approve-btn').click();
  await expect(page.getByTestId('pay-success')).toBeVisible();

  // The booking now shows the paid deposit with the card's last4.
  await page.getByTestId('back-to-booking-btn').click();
  await expect(page.getByTestId('paid-note')).toContainText('3155');
});

test('straight success with the default saved card', async ({ page }) => {
  await bookAndReachPayment(page);
  // Default selection is the always-succeeds card.
  await page.getByTestId('confirm-pay-btn').click();
  await expect(page.getByTestId('pay-success')).toBeVisible();
  await page.getByTestId('back-to-booking-btn').click();
  await expect(page.getByTestId('paid-note')).toContainText('4242');
});
