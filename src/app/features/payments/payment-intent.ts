// Mock PaymentIntent confirmation flow. Framework-free and dependency-
// injected so the whole state table is unit-testable with fake timers.
// The real Stripe server-side flow is out of scope for a static demo;
// this mirrors its observable states: processing → requires_action →
// succeeded | failed.

export type PaymentScenario = 'success' | 'declined' | '3ds';

export type IntentStatus = 'processing' | 'requires_action' | 'succeeded' | 'failed';

export type PaymentErrorCode = 'card_declined' | 'authentication_failed' | 'network_error';

export interface PaymentError {
  code: PaymentErrorCode;
  message: string;
  hint: string;
  retryable: boolean;
}

export const PAYMENT_ERRORS: Record<PaymentErrorCode, PaymentError> = {
  card_declined: {
    code: 'card_declined',
    message: 'Your bank declined this card. No money was taken.',
    hint: 'Try another card, or contact your bank if this keeps happening.',
    retryable: true,
  },
  authentication_failed: {
    code: 'authentication_failed',
    message: 'Your bank could not confirm it was you. No money was taken.',
    hint: 'You can try again and approve the verification when your bank asks.',
    retryable: true,
  },
  network_error: {
    code: 'network_error',
    message: 'The connection dropped while confirming your payment. Your card was not charged.',
    hint: 'Check your connection and retry — the same payment will be picked up safely.',
    retryable: true,
  },
};

/** Same test numbers Stripe uses, so the demo feels familiar. */
export const TEST_CARDS: Record<string, PaymentScenario> = {
  '4242424242424242': 'success',
  '4000000000000002': 'declined',
  '4000002500003155': '3ds',
};

export function scenarioForCard(cardNumber: string): PaymentScenario {
  return TEST_CARDS[cardNumber.replace(/\s/g, '')] ?? 'success';
}

export function last4(cardNumber: string): string {
  return cardNumber.replace(/\s/g, '').slice(-4);
}

export interface ConfirmDeps {
  isOnline: () => boolean;
  /** Present the 3DS challenge; resolves true if the user passes it. */
  challenge: () => Promise<boolean>;
  wait: (ms: number) => Promise<void>;
  onStatus?: (status: IntentStatus) => void;
}

export interface ConfirmResult {
  intentId: string;
  status: 'succeeded' | 'failed';
  error?: PaymentError;
  statuses: IntentStatus[];
}

let intentCounter = 0;

/**
 * Confirm a mock PaymentIntent. Connectivity is re-checked after each
 * async gap, which is what makes "network drop mid-confirm" reachable.
 */
export async function confirmPayment(cardNumber: string, deps: ConfirmDeps): Promise<ConfirmResult> {
  const intentId = `pi_mock_${++intentCounter}`;
  const statuses: IntentStatus[] = [];
  const emit = (status: IntentStatus) => {
    statuses.push(status);
    deps.onStatus?.(status);
  };
  const fail = (code: PaymentErrorCode): ConfirmResult => {
    emit('failed');
    return { intentId, status: 'failed', error: PAYMENT_ERRORS[code], statuses };
  };

  emit('processing');
  await deps.wait(700);
  if (!deps.isOnline()) return fail('network_error');

  const scenario = scenarioForCard(cardNumber);
  if (scenario === 'declined') return fail('card_declined');

  if (scenario === '3ds') {
    emit('requires_action');
    const passed = await deps.challenge();
    if (!deps.isOnline()) return fail('network_error');
    if (!passed) return fail('authentication_failed');
    emit('processing');
    await deps.wait(400);
    if (!deps.isOnline()) return fail('network_error');
  }

  emit('succeeded');
  return { intentId, status: 'succeeded', statuses };
}
