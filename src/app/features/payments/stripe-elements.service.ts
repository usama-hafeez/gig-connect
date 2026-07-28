import { Injectable } from '@angular/core';
import type { Stripe, StripeCardElement } from '@stripe/stripe-js';
import { STRIPE_PUBLISHABLE_KEY } from './stripe-key';

/**
 * Real Stripe Elements for card input, gated on a publishable test key.
 * Tokenization is the only Stripe API used — it needs no server and no
 * secret key. The PaymentIntent flow itself stays mocked (payment-intent.ts).
 */
@Injectable({ providedIn: 'root' })
export class StripeElementsService {
  private stripe: Stripe | null = null;
  private card: StripeCardElement | null = null;

  get enabled(): boolean {
    return STRIPE_PUBLISHABLE_KEY.startsWith('pk_');
  }

  async mountCard(host: HTMLElement): Promise<boolean> {
    if (!this.enabled) return false;
    try {
      const { loadStripe } = await import('@stripe/stripe-js');
      this.stripe = await loadStripe(STRIPE_PUBLISHABLE_KEY);
      if (!this.stripe) return false;
      const elements = this.stripe.elements();
      this.card = elements.create('card', {
        style: {
          base: {
            fontSize: '16px',
            color: '#e2e8f0',
            fontFamily: 'system-ui, sans-serif',
            '::placeholder': { color: '#64748b' },
          },
          invalid: { color: '#fca5a5' },
        },
      });
      this.card.mount(host);
      return true;
    } catch {
      return false; // offline or blocked: page falls back to the plain input
    }
  }

  /** Tokenize the card to learn its last4 — the only data the mock needs. */
  async tokenize(): Promise<{ last4: string } | { error: string }> {
    if (!this.stripe || !this.card) return { error: 'Card element not ready.' };
    const result = await this.stripe.createToken(this.card);
    if (result.error) return { error: result.error.message ?? 'Card details look invalid.' };
    return { last4: result.token.card?.last4 ?? '0000' };
  }

  unmount(): void {
    this.card?.unmount();
    this.card = null;
  }
}
