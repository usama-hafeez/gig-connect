import { MessageState } from './models';

// Framework-free chat mechanics so the state machine is unit-testable:
// outbound messages walk sending → sent → delivered → read, and the fake
// professional picks a deterministic reply based on what was said.

export const OUTBOUND_SEQUENCE: MessageState[] = ['sending', 'sent', 'delivered', 'read'];

export function nextState(state: MessageState): MessageState {
  const i = OUTBOUND_SEQUENCE.indexOf(state);
  return OUTBOUND_SEQUENCE[Math.min(i + 1, OUTBOUND_SEQUENCE.length - 1)];
}

const REPLIES = [
  'Sounds good — I will get back to you with times.',
  'Thanks for the details, that all makes sense.',
  'I can do that. Want me to hold the slot?',
  'Got it. Anything else I should know before the visit?',
  'Perfect, thanks for confirming.',
];

const QUESTION_REPLIES = [
  'Good question — yes, that is included.',
  'Usually within the hour, depending on the job.',
  'Yes, no problem at all.',
];

/** Deterministic: the same message text always earns the same reply. */
export function replyFor(text: string): string {
  const pool = text.trim().endsWith('?') ? QUESTION_REPLIES : REPLIES;
  let hash = 0;
  for (const ch of text) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return pool[Math.abs(hash) % pool.length];
}
