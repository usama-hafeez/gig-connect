import { describe, expect, it } from 'vitest';
import { Booking, BookingInput, OfflineError } from './models';
import { QueuedOp, QueueStore, SyncEngine } from './sync-engine';

function memoryQueue(): QueueStore & { size: () => number } {
  const ops = new Map<string, QueuedOp>();
  return {
    all: async () => [...ops.values()],
    put: async (op) => void ops.set(op.id, op),
    remove: async (id) => void ops.delete(id),
    size: () => ops.size,
  };
}

const input = (notes: string): BookingInput => ({
  professionalId: 'pro-001',
  professionalName: 'Alex Example',
  category: 'Cleaning',
  date: '2026-08-01',
  slot: '10:00',
  notes,
  address: '1 Demo Street',
});

const createOp = (id: string, notes: string): QueuedOp => ({
  id,
  kind: 'create-booking',
  localId: `local-${id}`,
  payload: input(notes),
  queuedAt: id,
});

function fakeApi(behaviour: { failWith?: () => Error | null } = {}) {
  const created: BookingInput[] = [];
  return {
    created,
    createBooking: async (payload: BookingInput): Promise<Booking> => {
      const err = behaviour.failWith?.();
      if (err) throw err;
      created.push(payload);
      return {
        ...payload,
        id: `bkg-${created.length}`,
        status: 'requested',
        pendingSync: false,
        createdAt: '',
        updatedAt: '',
      };
    },
    updateBooking: async (): Promise<Booking> => {
      throw new Error('not used');
    },
  };
}

function engineWith(store: QueueStore, api: ReturnType<typeof fakeApi>) {
  const events: { created: string[]; queueLengths: number[] } = { created: [], queueLengths: [] };
  const engine = new SyncEngine(store, api, {
    onCreated: (localId) => events.created.push(localId),
    onUpdated: () => undefined,
    onQueueChange: (n) => events.queueLengths.push(n),
  });
  return { engine, events };
}

describe('SyncEngine — offline queue replay', () => {
  it('flushes queued creates in order and empties the queue', async () => {
    const store = memoryQueue();
    const api = fakeApi();
    const { engine, events } = engineWith(store, api);
    await engine.enqueue(createOp('1', 'first'));
    await engine.enqueue(createOp('2', 'second'));

    const synced = await engine.flush();

    expect(synced).toBe(2);
    expect(api.created.map((c) => c.notes)).toEqual(['first', 'second']);
    expect(store.size()).toBe(0);
    expect(events.created).toEqual(['local-1', 'local-2']);
    expect(events.queueLengths.at(-1)).toBe(0);
  });

  it('keeps everything queued if still offline', async () => {
    const store = memoryQueue();
    const api = fakeApi({ failWith: () => new OfflineError() });
    const { engine } = engineWith(store, api);
    await engine.enqueue(createOp('1', 'first'));

    const synced = await engine.flush();

    expect(synced).toBe(0);
    expect(store.size()).toBe(1);
  });

  it('stops mid-flush when the connection drops again, keeping the rest', async () => {
    const store = memoryQueue();
    let calls = 0;
    const api = fakeApi({ failWith: () => (++calls >= 2 ? new OfflineError() : null) });
    const { engine } = engineWith(store, api);
    await engine.enqueue(createOp('1', 'first'));
    await engine.enqueue(createOp('2', 'second'));

    await engine.flush();

    expect(api.created).toHaveLength(1);
    expect(store.size()).toBe(1); // the second op is still queued
  });

  it('drops a permanently failing op instead of blocking the queue', async () => {
    const store = memoryQueue();
    let calls = 0;
    const api = fakeApi({ failWith: () => (++calls === 1 ? new Error('validation') : null) });
    const { engine, events } = engineWith(store, api);
    await engine.enqueue(createOp('1', 'poison'));
    await engine.enqueue(createOp('2', 'good'));

    await engine.flush();

    expect(store.size()).toBe(0);
    expect(api.created.map((c) => c.notes)).toEqual(['good']);
    expect(events.created).toEqual(['local-2']);
  });
});
