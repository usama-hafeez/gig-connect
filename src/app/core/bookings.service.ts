import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ConnectivityService } from './connectivity.service';
import { idbDelete, idbGetAll, idbPut, STORES } from './db';
import { MockApiService } from './mock-api.service';
import { Booking, BookingInput, OfflineError, PaymentRecord, Review } from './models';
import { RealtimeService } from './realtime.service';
import { SyncQueueService } from './sync-queue.service';

@Injectable({ providedIn: 'root' })
export class BookingsService {
  readonly bookings$ = new BehaviorSubject<Booking[]>([]);

  constructor(
    private readonly api: MockApiService,
    private readonly connectivity: ConnectivityService,
    private readonly syncQueue: SyncQueueService,
    realtime: RealtimeService,
  ) {
    realtime.messages$.subscribe((msg) => {
      if (msg.type === 'booking-changed') void this.upsert(msg.booking);
    });
    this.syncQueue.created$.subscribe(({ localId, booking }) => {
      void this.replaceLocal(localId, booking);
    });
    this.syncQueue.updated$.subscribe((booking) => void this.upsert(booking));
  }

  async load(): Promise<void> {
    const cached = await idbGetAll<Booking>(STORES.cacheBookings);
    try {
      const server = await this.api.listBookings();
      // Keep offline-created bookings that have not synced yet.
      const pending = cached.filter((b) => b.pendingSync);
      const merged = [...server, ...pending];
      await Promise.all(merged.map((b) => idbPut(STORES.cacheBookings, b)));
      this.emit(merged);
    } catch (err) {
      if (!(err instanceof OfflineError)) throw err;
      this.emit(cached);
    }
  }

  /**
   * Create a booking. Online it goes straight to the (mock) API; offline it
   * is stored locally with status "queued" and replayed on reconnect.
   */
  async create(input: BookingInput): Promise<Booking> {
    try {
      const booking = await this.api.createBooking(input);
      await this.upsert(booking);
      return booking;
    } catch (err) {
      if (!(err instanceof OfflineError)) throw err;
      const now = new Date().toISOString();
      const local: Booking = {
        ...input,
        id: `local-${crypto.randomUUID()}`,
        status: 'queued',
        pendingSync: true,
        createdAt: now,
        updatedAt: now,
      };
      await this.upsert(local);
      await this.syncQueue.enqueue({
        id: `op-${crypto.randomUUID()}`,
        kind: 'create-booking',
        localId: local.id,
        payload: input,
        queuedAt: now,
      });
      return local;
    }
  }

  async complete(id: string): Promise<void> {
    await this.patch(id, { status: 'completed' });
  }

  async cancel(id: string, reason: string): Promise<void> {
    const existing = this.byId(id);
    const notes = existing ? `${existing.notes} [Cancelled: ${reason}]`.trim() : '';
    await this.patch(id, { status: 'cancelled', notes });
  }

  async reschedule(id: string, date: string, slot: string): Promise<void> {
    await this.patch(id, { date, slot });
  }

  async review(id: string, review: Review): Promise<void> {
    await this.patch(id, { status: 'reviewed', review });
  }

  async attachPayment(id: string, payment: PaymentRecord): Promise<void> {
    await this.patch(id, { payment });
  }

  byId(id: string): Booking | undefined {
    return this.bookings$.value.find((b) => b.id === id);
  }

  private async patch(id: string, patch: Partial<Booking>): Promise<void> {
    try {
      const updated = await this.api.updateBooking(id, patch);
      await this.upsert(updated);
    } catch (err) {
      if (!(err instanceof OfflineError)) throw err;
      const existing = this.byId(id);
      if (!existing) return;
      const local: Booking = {
        ...existing,
        ...patch,
        pendingSync: true,
        updatedAt: new Date().toISOString(),
      };
      await this.upsert(local);
      await this.syncQueue.enqueue({
        id: `op-${crypto.randomUUID()}`,
        kind: 'update-booking',
        bookingId: id,
        patch,
        queuedAt: local.updatedAt,
      });
    }
  }

  private async replaceLocal(localId: string, booking: Booking): Promise<void> {
    await idbDelete(STORES.cacheBookings, localId);
    const rest = this.bookings$.value.filter((b) => b.id !== localId && b.id !== booking.id);
    await idbPut(STORES.cacheBookings, booking);
    this.emit([...rest, booking]);
  }

  private async upsert(booking: Booking): Promise<void> {
    await idbPut(STORES.cacheBookings, booking);
    const rest = this.bookings$.value.filter((b) => b.id !== booking.id);
    this.emit([...rest, booking]);
  }

  private emit(bookings: Booking[]): void {
    this.bookings$.next(
      [...bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    );
  }
}
