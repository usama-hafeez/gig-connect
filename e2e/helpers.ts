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
  for (let offset = 1; offset <= 8; offset++) {
    // If a previous iteration already reached the details stage (its
    // visibility check can lag under CI load), stop immediately — the
    // date input no longer exists there.
    if (await nativeInput(page, 'booking-address').isVisible().catch(() => false)) break;
    const date = new Date();
    date.setDate(date.getDate() + offset);
    await nativeInput(page, 'booking-date').fill(date.toISOString().slice(0, 10));
    await page.getByTestId('slot-10:00').click();
    await page.getByTestId('to-details-btn').click();
    try {
      await nativeInput(page, 'booking-address').waitFor({ state: 'visible', timeout: 8000 });
      break; // date accepted
    } catch {
      // availability validator rejected this weekday; try the next date
    }
  }
  await expect(nativeInput(page, 'booking-address')).toBeVisible();
  await nativeInput(page, 'booking-address').fill('1 Demo Street');
  await page.getByTestId('to-confirm-btn').click();
  await page.getByTestId('submit-booking-btn').click();
  await expect(page.getByTestId('detail-status')).toBeVisible();
}
