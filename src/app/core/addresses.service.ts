import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { idbDelete, idbEnsureSeeded, idbGetAll, idbPut, STORES } from './db';
import { SavedAddress } from './models';
import { buildSeedAddresses } from './seed';

@Injectable({ providedIn: 'root' })
export class AddressesService {
  readonly addresses$ = new BehaviorSubject<SavedAddress[]>([]);
  private loadPromise: Promise<void> | null = null;

  load(): Promise<void> {
    this.loadPromise ??= (async () => {
      await idbEnsureSeeded('seeded-addresses', STORES.addresses, buildSeedAddresses);
      this.emit(await idbGetAll<SavedAddress>(STORES.addresses));
    })();
    return this.loadPromise;
  }

  byId(id: string): SavedAddress | undefined {
    return this.addresses$.value.find((a) => a.id === id);
  }

  async save(address: Omit<SavedAddress, 'id'> & { id?: string }): Promise<void> {
    await this.load();
    const saved: SavedAddress = { ...address, id: address.id ?? `addr-${crypto.randomUUID()}` };
    await idbPut(STORES.addresses, saved);
    const rest = this.addresses$.value.filter((a) => a.id !== saved.id);
    this.emit([...rest, saved]);
  }

  async remove(id: string): Promise<void> {
    await idbDelete(STORES.addresses, id);
    this.emit(this.addresses$.value.filter((a) => a.id !== id));
  }

  async setDefault(id: string): Promise<void> {
    const updated = this.addresses$.value.map((a) => ({ ...a, isDefault: a.id === id }));
    await Promise.all(updated.map((a) => idbPut(STORES.addresses, a)));
    this.emit(updated);
  }

  private emit(list: SavedAddress[]): void {
    this.addresses$.next(
      [...list].sort((a, b) => Number(b.isDefault) - Number(a.isDefault) || a.label.localeCompare(b.label)),
    );
  }
}
