import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { idbEnsureSeeded, idbGetAll, idbPut, STORES } from './db';
import { DemoEvent } from './models';
import { buildSeedEvents } from './seed';

/**
 * Event management module (the professional-side feature set: tiers, sales,
 * attendees, passes). Entirely local demo data.
 */
@Injectable({ providedIn: 'root' })
export class EventsService {
  readonly events$ = new BehaviorSubject<DemoEvent[]>([]);
  private loadPromise: Promise<void> | null = null;

  load(): Promise<void> {
    this.loadPromise ??= (async () => {
      await idbEnsureSeeded('seeded-events', STORES.events, buildSeedEvents);
      this.emit(await idbGetAll<DemoEvent>(STORES.events));
    })();
    return this.loadPromise;
  }

  byId(id: string): DemoEvent | undefined {
    return this.events$.value.find((e) => e.id === id);
  }

  async create(event: Omit<DemoEvent, 'id' | 'attendees'>): Promise<DemoEvent> {
    await this.load();
    const saved: DemoEvent = { ...event, id: `evt-${crypto.randomUUID()}`, attendees: [] };
    await idbPut(STORES.events, saved);
    this.emit([...this.events$.value, saved]);
    return saved;
  }

  private emit(list: DemoEvent[]): void {
    this.events$.next([...list].sort((a, b) => a.date.localeCompare(b.date)));
  }
}
