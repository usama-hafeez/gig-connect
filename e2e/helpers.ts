import { expect, Page } from '@playwright/test';

/** Pre-complete onboarding so tests land straight on the app. */
export function completedOnboarding() {
  return {
    userType: 'client',
    stepIndex: 13,
    data: { userType: 'client', fullName: 'Test Client', email: 'test@example.com' },
    completed: true,
  };
}

export async function seedOnboardingComplete(page: Page): Promise<void> {
  await page.addInitScript(
    (state) => localStorage.setItem('gc.onboarding.v1', state),
    JSON.stringify(completedOnboarding()),
  );
}

/** Ionic inputs wrap a native input/textarea; fill that. */
export function nativeInput(page: Page, testId: string) {
  return page.getByTestId(testId).locator('input, textarea').first();
}

/**
 * Create a booking through the UI, starting from the discovery page.
 * The professional's working days vary per card, so try dates over the
 * next week until one passes the availability validator.
 */
export async function createBookingViaUi(page: Page): Promise<void> {
  await page.locator('[data-testid^="book-btn-"]').first().click();
  await expect(nativeInput(page, 'booking-date')).toBeVisible();
  for (let offset = 1; offset <= 7; offset++) {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    await nativeInput(page, 'booking-date').fill(date.toISOString().slice(0, 10));
    await page.getByTestId('slot-10:00').click();
    await page.getByTestId('to-details-btn').click();
    if (await nativeInput(page, 'booking-address').isVisible({ timeout: 1000 }).catch(() => false)) {
      break;
    }
  }
  await nativeInput(page, 'booking-address').fill('1 Demo Street');
  await page.getByTestId('to-confirm-btn').click();
  await page.getByTestId('submit-booking-btn').click();
  await expect(page.getByTestId('detail-status')).toBeVisible();
}
