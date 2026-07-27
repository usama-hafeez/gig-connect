// Publishable test key for Stripe Elements. Publishable keys are safe to
// commit (they can only tokenize, never charge); a SECRET key must never
// appear anywhere in this repo.
//
// Left empty by default: without a key the payment page falls back to a
// plain card-number input so the demo still works end to end. Put a
// pk_test_... key from a free Stripe account here to get the real Element.
export const STRIPE_PUBLISHABLE_KEY = '';
