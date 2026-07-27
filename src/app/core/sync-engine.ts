import { Booking, BookingInput, OfflineError } from './models';

// Framework-free sync engine so the queue semantics are unit-testable
// without IndexedDB or Angular. The service wires in real implementations.

export type QueuedOp =
  | {
      id: string;
      kind: 'create-booking';
      localId: string;
      payload: BookingInput;
      queuedAt: string;
    }
  | {
      id: string;
      kind: 'update-booking';
      bookingId: string;
      patch: Partial<Booking>;
      queuedAt: string;
    };

export interface QueueStore {
  all(): Promise<QueuedOp[]>;
  put(op: QueuedOp): Promise<void>;
  remove(id: string): Promise<void>;
}

export interface SyncApi {
  createBooking(input: BookingInput, id?: string): Promise<Booking>;
  updateBooking(id: string, patch: Partial<Booking>): Promise<Booking>;
}

export interface SyncEvents {
  onCreated(localId: string, booking: Booking): void;
  onUpdated(booking: Booking): void;
  onQueueChange(length: number): void;
}

export class SyncEngine {
  private flushing = false;

  constructor(
    private readonly store: QueueStore,
    private readonly api: SyncApi,
    private readonly events: SyncEvents,
  ) {}

  async enqueue(op: QueuedOp): Promise<void> {
    await this.store.put(op);
    this.events.onQueueChange((await this.store.all()).length);
  }

  async queueLength(): Promise<number> {
    return (await this.store.all()).length;
  }

  /**
   * Replays queued ops in the order they were taken. Stops (keeping the
   * rest queued) if the connection drops again mid-flush. Returns the
   * number of ops synced.
   */
  async flush(): Promise<number> {
    if (this.flushing) return 0;
    this.flushing = true;
    let synced = 0;
    try {
      const ops = (await this.store.all()).sort((a, b) => a.queuedAt.localeCompare(b.queuedAt));
      for (const op of ops) {
        try {
          if (op.kind === 'create-booking') {
            // Reuse the locally generated id so anything already showing
            // this booking (an open detail page) survives the sync.
            const booking = await this.api.createBooking(op.payload, op.localId);
            this.events.onCreated(op.localId, booking);
          } else {
            const booking = await this.api.updateBooking(op.bookingId, op.patch);
            this.events.onUpdated(booking);
          }
        } catch (err) {
          if (err instanceof OfflineError) break; // try again on next reconnect
          // Anything else is a permanent failure for this op; drop it so
          // one poison op cannot block the queue forever.
        }
        await this.store.remove(op.id);
        synced++;
      }
    } finally {
      this.events.onQueueChange((await this.store.all()).length);
      this.flushing = false;
    }
    return synced;
  }
}
