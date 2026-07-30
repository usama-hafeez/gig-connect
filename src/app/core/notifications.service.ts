import { Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';
import { idbEnsureSeeded, idbGetAll, idbPut, STORES } from './db';
import { AppNotification } from './models';
import { RealtimeService } from './realtime.service';
import { buildSeedNotifications } from './seed';

/**
 * In-app notification centre. Seeded feed plus live entries pushed by the
 * mock realtime layer (e.g. when the fake professional confirms a booking).
 * Real push notifications need a push server, which this demo does not have.
 */
@Injectable({ providedIn: 'root' })
export class NotificationsService {
  readonly notifications$ = new BehaviorSubject<AppNotification[]>([]);
  readonly unreadCount$ = this.notifications$.pipe(
    map((list) => list.filter((n) => !n.read).length),
  );

  private loadPromise: Promise<void> | null = null;

  constructor(realtime: RealtimeService) {
    realtime.messages$.subscribe((msg) => {
      if (msg.type === 'booking-changed' && msg.booking.status === 'confirmed') {
        void this.push({
          kind: 'booking',
          title: 'Booking confirmed',
          body: `${msg.booking.professionalName} confirmed ${msg.booking.date} at ${msg.booking.slot}.`,
        });
      }
    });
  }

  load(): Promise<void> {
    this.loadPromise ??= (async () => {
      await idbEnsureSeeded('seeded-notifications', STORES.notifications, buildSeedNotifications);
      this.emit(await idbGetAll<AppNotification>(STORES.notifications));
    })();
    return this.loadPromise;
  }

  async push(input: Pick<AppNotification, 'kind' | 'title' | 'body'>): Promise<void> {
    await this.load();
    const notification: AppNotification = {
      ...input,
      id: `ntf-${crypto.randomUUID()}`,
      at: new Date().toISOString(),
      read: false,
    };
    await idbPut(STORES.notifications, notification);
    this.emit([...this.notifications$.value, notification]);
  }

  async markRead(id: string): Promise<void> {
    const found = this.notifications$.value.find((n) => n.id === id);
    if (!found || found.read) return;
    const updated = { ...found, read: true };
    await idbPut(STORES.notifications, updated);
    this.emit(this.notifications$.value.map((n) => (n.id === id ? updated : n)));
  }

  async markAllRead(): Promise<void> {
    const updated = this.notifications$.value.map((n) => ({ ...n, read: true }));
    await Promise.all(updated.map((n) => idbPut(STORES.notifications, n)));
    this.emit(updated);
  }

  private emit(list: AppNotification[]): void {
    this.notifications$.next([...list].sort((a, b) => b.at.localeCompare(a.at)));
  }
}
