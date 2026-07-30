// Minimal promise wrapper around IndexedDB. The `server_*` stores play the
// role of the backend database; `cache_*` stores are the client-side copy
// used when offline; `sync_queue` holds actions taken offline.
const DB_NAME = 'gigconnect-demo';
const DB_VERSION = 2;

export const STORES = {
  serverProfessionals: 'server_professionals',
  serverBookings: 'server_bookings',
  cacheProfessionals: 'cache_professionals',
  cacheBookings: 'cache_bookings',
  syncQueue: 'sync_queue',
  meta: 'meta',
  // v2 — local-first module stores (no sync queue; they work offline by nature)
  conversations: 'conversations',
  messages: 'messages',
  notifications: 'notifications',
  transactions: 'transactions',
  cards: 'cards',
  addresses: 'addresses',
  favourites: 'favourites',
  events: 'events',
  profile: 'profile',
} as const;

let dbPromise: Promise<IDBDatabase> | null = null;

export function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        for (const name of Object.values(STORES)) {
          if (!db.objectStoreNames.contains(name)) {
            db.createObjectStore(name, { keyPath: name === STORES.meta ? 'key' : 'id' });
          }
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function idbGetAll<T>(store: string): Promise<T[]> {
  const db = await openDb();
  return request(db.transaction(store).objectStore(store).getAll());
}

export async function idbGet<T>(store: string, key: string): Promise<T | undefined> {
  const db = await openDb();
  return request(db.transaction(store).objectStore(store).get(key));
}

export async function idbPut(store: string, value: unknown): Promise<void> {
  const db = await openDb();
  await request(db.transaction(store, 'readwrite').objectStore(store).put(value));
}

export async function idbPutAll(store: string, values: unknown[]): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(store, 'readwrite');
  const os = tx.objectStore(store);
  values.forEach((v) => os.put(v));
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function idbDelete(store: string, key: string): Promise<void> {
  const db = await openDb();
  await request(db.transaction(store, 'readwrite').objectStore(store).delete(key));
}

/** Seed a store once, guarded by a flag in the meta store. */
export async function idbEnsureSeeded(
  metaKey: string,
  store: string,
  build: () => unknown[],
): Promise<void> {
  const done = await idbGet<{ key: string }>(STORES.meta, metaKey);
  if (done) return;
  await idbPutAll(store, build());
  await idbPut(STORES.meta, { key: metaKey });
}
