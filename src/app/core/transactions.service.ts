import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { idbEnsureSeeded, idbGetAll, idbPut, STORES } from './db';
import { TransactionRecord } from './models';
import { buildSeedTransactions } from './seed';

/** Payment history: seeded rows plus every demo payment made in-app. */
@Injectable({ providedIn: 'root' })
export class TransactionsService {
  readonly transactions$ = new BehaviorSubject<TransactionRecord[]>([]);
  private loadPromise: Promise<void> | null = null;

  load(): Promise<void> {
    this.loadPromise ??= (async () => {
      await idbEnsureSeeded('seeded-transactions', STORES.transactions, buildSeedTransactions);
      this.emit(await idbGetAll<TransactionRecord>(STORES.transactions));
    })();
    return this.loadPromise;
  }

  async record(input: Omit<TransactionRecord, 'id' | 'at' | 'status'>): Promise<void> {
    await this.load();
    const row: TransactionRecord = {
      ...input,
      id: `txn-${crypto.randomUUID()}`,
      at: new Date().toISOString(),
      status: 'paid',
    };
    await idbPut(STORES.transactions, row);
    this.emit([...this.transactions$.value, row]);
  }

  byId(id: string): TransactionRecord | undefined {
    return this.transactions$.value.find((t) => t.id === id);
  }

  private emit(list: TransactionRecord[]): void {
    this.transactions$.next([...list].sort((a, b) => b.at.localeCompare(a.at)));
  }
}
