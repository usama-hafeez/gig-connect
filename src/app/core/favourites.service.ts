import { Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';
import { idbDelete, idbGetAll, idbPut, STORES } from './db';

/** Saved professionals. Stored as bare ids; profiles come from the pro list. */
@Injectable({ providedIn: 'root' })
export class FavouritesService {
  readonly ids$ = new BehaviorSubject<ReadonlySet<string>>(new Set());
  private loadPromise: Promise<void> | null = null;

  load(): Promise<void> {
    this.loadPromise ??= (async () => {
      const rows = await idbGetAll<{ id: string }>(STORES.favourites);
      this.ids$.next(new Set(rows.map((r) => r.id)));
    })();
    return this.loadPromise;
  }

  isFavourite$(id: string) {
    return this.ids$.pipe(map((ids) => ids.has(id)));
  }

  async toggle(id: string): Promise<void> {
    await this.load();
    const ids = new Set(this.ids$.value);
    if (ids.has(id)) {
      ids.delete(id);
      await idbDelete(STORES.favourites, id);
    } else {
      ids.add(id);
      await idbPut(STORES.favourites, { id });
    }
    this.ids$.next(ids);
  }
}
