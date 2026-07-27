import { describe, expect, it } from 'vitest';
import { confirmPayment, ConfirmResult, IntentStatus } from './payment-intent';

// Table-driven test over every payment state the demo claims to cover.

interface Case {
  name: string;
  card: string;
  /** Sequence of online checks; last value repeats. */
  online: boolean[];
  challengePasses?: boolean;
  expectStatus: 'succeeded' | 'failed';
  expectError?: string;
  expectStatuses: IntentStatus[];
}

const CASES: Case[] = [
  {
    name: 'success',
    card: '4242424242424242',
    online: [true],
    expectStatus: 'succeeded',
    expectStatuses: ['processing', 'succeeded'],
  },
  {
    name: 'card declined',
    card: '4000000000000002',
    online: [true],
    expectStatus: 'failed',
    expectError: 'card_declined',
    expectStatuses: ['processing', 'failed'],
  },
  {
    name: '3DS challenge passed',
    card: '4000002500003155',
    online: [true],
    challengePasses: true,
    expectStatus: 'succeeded',
    expectStatuses: ['processing', 'requires_action', 'processing', 'succeeded'],
  },
  {
    name: '3DS challenge failed',
    card: '4000002500003155',
    online: [true],
    challengePasses: false,
    expectStatus: 'failed',
    expectError: 'authentication_failed',
    expectStatuses: ['processing', 'requires_action', 'failed'],
  },
  {
    name: 'network drop mid-confirm',
    card: '4242424242424242',
    online: [false], // gone by the time the confirm round-trip checks
    expectStatus: 'failed',
    expectError: 'network_error',
    expectStatuses: ['processing', 'failed'],
  },
  {
    name: 'network drop during 3DS challenge',
    card: '4000002500003155',
    online: [true, true, false],
    challengePasses: true,
    expectStatus: 'failed',
    expectError: 'network_error',
    expectStatuses: ['processing', 'requires_action', 'processing', 'failed'],
  },
  {
    name: 'unknown card numbers behave like success',
    card: '4111111111111111',
    online: [true],
    expectStatus: 'succeeded',
    expectStatuses: ['processing', 'succeeded'],
  },
];

function run(c: Case): Promise<ConfirmResult> {
  let onlineCalls = 0;
  return confirmPayment(c.card, {
    isOnline: () => c.online[Math.min(onlineCalls++, c.online.length - 1)],
    challenge: () => Promise.resolve(c.challengePasses ?? true),
    wait: () => Promise.resolve(), // no real timers in tests
  });
}

describe('mock PaymentIntent state machine', () => {
  it.each(CASES)('$name', async (c) => {
    const result = await run(c);
    expect(result.status).toBe(c.expectStatus);
    expect(result.statuses).toEqual(c.expectStatuses);
    if (c.expectError) {
      expect(result.error?.code).toBe(c.expectError);
      expect(result.error?.retryable).toBe(true);
      // Plain-English guarantee: every failure explains that no money moved
      // and how to move forward.
      expect(result.error?.message).toMatch(/No money was taken|was not charged/);
      expect(result.error?.hint.length).toBeGreaterThan(10);
    } else {
      expect(result.error).toBeUndefined();
    }
  });

  it('issues a fresh intent id per attempt (retry path)', async () => {
    const first = await run(CASES[0]);
    const second = await run(CASES[0]);
    expect(first.intentId).not.toBe(second.intentId);
  });
});
