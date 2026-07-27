import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { ConnectivityService } from './connectivity.service';
import { idbDelete, idbGetAll, idbPut, STORES } from './db';
import { MockApiService } from './mock-api.service';
import { Booking } from './models';
import { QueuedOp, SyncEngine } from './sync-engine';

@Injectable({ providedIn: 'root' })
export class SyncQueueService {
  readonly queueLength$ = new BehaviorSubject<number>(0);
  readonly syncing$ = new BehaviorSubject<boolean>(false);
  /** Emits when an offline-created booking has reached the "server". */
  readonly created$ = new Subject<{ localId: string; booking: Booking }>();
  readonly updated$ = new Subject<Booking>();

  private readonly engine: SyncEngine;

  constructor(
    api: MockApiService,
    private readonly connectivity: ConnectivityService,
  ) {
    this.engine = new SyncEngine(
      {
        all: () => idbGetAll<QueuedOp>(STORES.syncQueue),
        put: (op) => idbPut(STORES.syncQueue, op),
        remove: (id) => idbDelete(STORES.syncQueue, id),
      },
      api,
      {
        onCreated: (localId, booking) => this.created$.next({ localId, booking }),
        onUpdated: (booking) => this.updated$.next(booking),
        onQueueChange: (length) => this.queueLength$.next(length),
      },
    );

    this.engine.queueLength().then((n) => this.queueLength$.next(n));
    this.connectivity.online$.subscribe((online) => {
      if (online) void this.flush();
    });
  }

  async enqueue(op: QueuedOp): Promise<void> {
    await this.engine.enqueue(op);
  }

  async flush(): Promise<void> {
    if (this.queueLength$.value === 0 && (await this.engine.queueLength()) === 0) return;
    this.syncing$.next(true);
    try {
      await this.engine.flush();
    } finally {
      this.syncing$.next(false);
    }
  }
}
