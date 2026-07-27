import { Injectable } from '@angular/core';
import { ConnectivityService } from './connectivity.service';
import { idbGet, idbGetAll, idbPut, idbPutAll, STORES } from './db';
import { Booking, BookingInput, OfflineError, Professional } from './models';
import { RealtimeService } from './realtime.service';
import { buildSeedProfessionals } from './seed';

/**
 * Plays the role of the backend API. "Server" state lives in IndexedDB
 * (shared by every tab of this origin), calls carry artificial latency,
 * and every call fails with OfflineError while offline — which is what
 * makes the offline queue in SyncQueueService meaningful.
 */
@Injectable({ providedIn: 'root' })
export class MockApiService {
  constructor(
    private readonly connectivity: ConnectivityService,
    private readonly realtime: RealtimeService,
  ) {}

  async listProfessionals(): Promise<Professional[]> {
    await this.simulateNetwork();
    await this.ensureSeeded();
    return idbGetAll<Professional>(STORES.serverProfessionals);
  }

  async getProfessional(id: string): Promise<Professional | undefined> {
    await this.simulateNetwork();
    await this.ensureSeeded();
    return idbGet<Professional>(STORES.serverProfessionals, id);
  }

  async listBookings(): Promise<Booking[]> {
    await this.simulateNetwork();
    return idbGetAll<Booking>(STORES.serverBookings);
  }

  async createBooking(input: BookingInput, id?: string): Promise<Booking> {
    await this.simulateNetwork();
    const now = new Date().toISOString();
    const booking: Booking = {
      ...input,
      id: id ?? `bkg-${crypto.randomUUID()}`,
      status: 'requested',
      pendingSync: false,
      createdAt: now,
      updatedAt: now,
    };
    await idbPut(STORES.serverBookings, booking);
    this.scheduleProfessionalResponse(booking.id);
    return booking;
  }

  async updateBooking(id: string, patch: Partial<Booking>): Promise<Booking> {
    await this.simulateNetwork();
    const existing = await idbGet<Booking>(STORES.serverBookings, id);
    if (!existing) throw new Error(`booking not found: ${id}`);
    const updated: Booking = { ...existing, ...patch, updatedAt: new Date().toISOString() };
    await idbPut(STORES.serverBookings, updated);
    this.realtime.broadcast({ type: 'booking-changed', booking: updated });
    return updated;
  }

  /** The fake professional accepts every request a few seconds later. */
  private scheduleProfessionalResponse(bookingId: string): void {
    setTimeout(async () => {
      const booking = await idbGet<Booking>(STORES.serverBookings, bookingId);
      if (booking?.status === 'requested') {
        await this.updateBooking(bookingId, { status: 'confirmed' });
      }
    }, 4000);
  }

  private async ensureSeeded(): Promise<void> {
    const seeded = await idbGet<{ key: string }>(STORES.meta, 'seeded');
    if (!seeded) {
      await idbPutAll(STORES.serverProfessionals, buildSeedProfessionals());
      await idbPut(STORES.meta, { key: 'seeded' });
    }
  }

  private simulateNetwork(): Promise<void> {
    if (!this.connectivity.online) return Promise.reject(new OfflineError());
    const delay = 150 + Math.random() * 250;
    return new Promise((resolve) => setTimeout(resolve, delay));
  }
}
