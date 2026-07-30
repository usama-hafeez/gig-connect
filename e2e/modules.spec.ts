import { expect, test } from '@playwright/test';
import { nativeInput, seedOnboardingComplete } from './helpers';

// Smoke coverage for the newer modules: messaging (send → delivery ticks →
// simulated reply) and events (detail → demo pass).

test('sending a chat message shows delivery ticks and earns a simulated reply', async ({
  page,
}) => {
  await seedOnboardingComplete(page);
  await page.goto('/tabs/inbox');

  // Seeded conversations render.
  await expect(page.getByTestId('conv-conv-01')).toBeVisible({ timeout: 20_000 });
  await page.getByTestId('conv-conv-01').click();
  await expect(page.getByTestId('chat-bubble').first()).toBeVisible({ timeout: 15_000 });
  const before = await page.getByTestId('chat-bubble').count();
  expect(before).toBeGreaterThan(0);

  await nativeInput(page, 'chat-input').fill('Are you free on Saturday?');
  await page.getByTestId('chat-send-btn').click();

  // The outbound message appears and walks to the delivered tick.
  await expect(page.getByTestId('chat-bubble')).toHaveCount(before + 1);
  await expect(page.getByTestId('tick-delivered').last()).toBeVisible({ timeout: 10_000 });

  // The professional "types", then replies.
  await expect(page.getByTestId('typing-indicator')).toBeVisible({ timeout: 10_000 });
  await expect(page.getByTestId('chat-bubble')).toHaveCount(before + 2, { timeout: 10_000 });
  await expect(page.getByTestId('typing-indicator')).toBeHidden();
});

test('an event shows tiers and opens its clearly-fake demo pass', async ({ page }) => {
  await seedOnboardingComplete(page);
  await page.goto('/tabs/events');

  await expect(page.getByTestId('event-evt-01')).toBeVisible({ timeout: 20_000 });
  await page.getByTestId('event-evt-01').click();

  await expect(page.getByTestId('event-meta')).toBeVisible();
  await expect(page.getByTestId('tier-Standard')).toBeVisible();

  await page.getByTestId('view-pass-btn').click();
  await expect(page.getByTestId('event-pass')).toBeVisible();
  await expect(page.getByTestId('pass-disclaimer')).toContainText('not a scannable QR');
});
