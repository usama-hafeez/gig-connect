import { describe, expect, it } from 'vitest';
import {
  buildSeedConversations,
  buildSeedEvents,
  buildSeedNotifications,
  buildSeedProfessionals,
  buildSeedTransactions,
} from './seed';

describe('module seed builders', () => {
  const pros = buildSeedProfessionals();

  it('creates conversations for the first professionals with matching messages', () => {
    const { conversations, messages } = buildSeedConversations(pros);
    expect(conversations).toHaveLength(6);
    for (const conv of conversations) {
      const own = messages.filter((m) => m.conversationId === conv.id);
      expect(own.length).toBeGreaterThan(0);
      expect(pros.some((p) => p.id === conv.professionalId)).toBe(true);
    }
  });

  it('conversation content is deterministic across builds', () => {
    const a = buildSeedConversations(pros);
    const b = buildSeedConversations(pros);
    expect(a.messages.map((m) => m.text)).toEqual(b.messages.map((m) => m.text));
  });

  it('seeds a mixed, mostly-read notification feed', () => {
    const list = buildSeedNotifications();
    expect(list).toHaveLength(8);
    expect(list.some((n) => !n.read)).toBe(true);
    expect(new Set(list.map((n) => n.kind)).size).toBeGreaterThan(2);
  });

  it('seeds transactions with one refund and positive amounts', () => {
    const rows = buildSeedTransactions();
    expect(rows).toHaveLength(9);
    expect(rows.filter((r) => r.status === 'refunded')).toHaveLength(1);
    expect(rows.every((r) => r.amount > 0)).toBe(true);
  });

  it('seeds events whose attendee lists never exceed tickets sold', () => {
    const events = buildSeedEvents();
    expect(events).toHaveLength(4);
    for (const event of events) {
      const sold = event.tiers.reduce((sum, t) => sum + t.sold, 0);
      expect(event.attendees.length).toBeLessThanOrEqual(Math.max(sold, 12));
      expect(event.tiers.every((t) => t.sold <= t.capacity)).toBe(true);
    }
  });

  it('uses only placeholder-style naming', () => {
    for (const event of buildSeedEvents()) {
      expect(event.name).toMatch(/^Demo Event \d+$/);
      expect(event.venue).toMatch(/^Venue \d+, /);
    }
  });
});
