import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { idbGetAll, idbPutAll, STORES } from './db';
import { MockApiService } from './mock-api.service';
import { OfflineError, Professional } from './models';

/**
 * Network-first read model: ask the (mock) API, refresh the local cache on
 * success, fall back to the cache when offline.
 */
@Injectable({ providedIn: 'root' })
export class ProfessionalsService {
  readonly professionals$ = new BehaviorSubject<Professional[] | null>(null);
  readonly stale$ = new BehaviorSubject<boolean>(false);

  constructor(private readonly api: MockApiService) {}

  async load(): Promise<void> {
    try {
      const fresh = await this.api.listProfessionals();
      await idbPutAll(STORES.cacheProfessionals, fresh);
      this.stale$.next(false);
      this.professionals$.next(fresh);
    } catch (err) {
      if (!(err instanceof OfflineError)) throw err;
      const cached = await idbGetAll<Professional>(STORES.cacheProfessionals);
      this.stale$.next(true);
      this.professionals$.next(cached);
    }
  }

  async byId(id: string): Promise<Professional | undefined> {
    if (!this.professionals$.value) await this.load();
    return this.professionals$.value?.find((p) => p.id === id);
  }
}
