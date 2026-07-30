import { describe, expect, it } from 'vitest';
import { nextState, OUTBOUND_SEQUENCE, replyFor } from './chat-sim';

describe('chat delivery state machine', () => {
  it('walks sending → sent → delivered → read', () => {
    expect(nextState('sending')).toBe('sent');
    expect(nextState('sent')).toBe('delivered');
    expect(nextState('delivered')).toBe('read');
  });

  it('is terminal at read', () => {
    expect(nextState('read')).toBe('read');
  });

  it('covers every state exactly once', () => {
    expect(new Set(OUTBOUND_SEQUENCE).size).toBe(OUTBOUND_SEQUENCE.length);
  });
});

describe('reply simulator', () => {
  it('is deterministic — the same message always gets the same reply', () => {
    expect(replyFor('Hello there')).toBe(replyFor('Hello there'));
  });

  it('different messages can get different replies', () => {
    const replies = new Set(
      ['a', 'bb', 'ccc', 'dddd', 'eeeee', 'ffffff'].map((text) => replyFor(text)),
    );
    expect(replies.size).toBeGreaterThan(1);
  });

  it('answers questions from the question pool', () => {
    const reply = replyFor('Do you cover my area?');
    expect([
      'Good question — yes, that is included.',
      'Usually within the hour, depending on the job.',
      'Yes, no problem at all.',
    ]).toContain(reply);
  });
});
