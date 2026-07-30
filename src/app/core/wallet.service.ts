import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { idbDelete, idbEnsureSeeded, idbGetAll, idbPut, STORES } from './db';
import { SavedCard } from './models';
import { buildSeedCards } from './seed';

/** Saved (fake) payment methods shown in Account → Wallet and at checkout. */
@Injectable({ providedIn: 'root' })
export class WalletService {
  readonly cards$ = new BehaviorSubject<SavedCard[]>([]);
  private loadPromise: Promise<void> | null = null;

  load(): Promise<void> {
    this.loadPromise ??= (async () => {
      await idbEnsureSeeded('seeded-cards', STORES.cards, buildSeedCards);
      this.emit(await idbGetAll<SavedCard>(STORES.cards));
    })();
    return this.loadPromise;
  }

  async add(card: Omit<SavedCard, 'id' | 'isDefault'>): Promise<void> {
    await this.load();
    const saved: SavedCard = {
      ...card,
      id: `card-${crypto.randomUUID()}`,
      isDefault: this.cards$.value.length === 0,
    };
    await idbPut(STORES.cards, saved);
    this.emit([...this.cards$.value, saved]);
  }

  async remove(id: string): Promise<void> {
    await idbDelete(STORES.cards, id);
    this.emit(this.cards$.value.filter((c) => c.id !== id));
  }

  async setDefault(id: string): Promise<void> {
    const updated = this.cards$.value.map((c) => ({ ...c, isDefault: c.id === id }));
    await Promise.all(updated.map((c) => idbPut(STORES.cards, c)));
    this.emit(updated);
  }

  private emit(cards: SavedCard[]): void {
    this.cards$.next([...cards].sort((a, b) => Number(b.isDefault) - Number(a.isDefault)));
  }
}
