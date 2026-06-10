const DB_NAME = 'pdforge';
const STORE_NAME = 'recent-files';
const DB_VERSION = 1;
const MAX_RECENT = 20;

export interface RecentFile {
  id: string;
  name: string;
  size: number;
  type: string;
  toolUsed: string;
  timestamp: number;
  preview?: string;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('timestamp', 'timestamp');
      }
    };
  });
}

export async function addRecentFile(file: Omit<RecentFile, 'id' | 'timestamp'>): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);

    const entry: RecentFile = {
      ...file,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };

    store.put(entry);

    const countReq = store.count();
    countReq.onsuccess = () => {
      if (countReq.result > MAX_RECENT) {
        const index = store.index('timestamp');
        const cursor = index.openCursor();
        let toDelete = countReq.result - MAX_RECENT;
        cursor.onsuccess = () => {
          if (cursor.result && toDelete > 0) {
            cursor.result.delete();
            toDelete--;
            cursor.result.continue();
          }
        };
      }
    };

    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore IndexedDB failures
  }
}

export async function getRecentFiles(limit: number = MAX_RECENT): Promise<RecentFile[]> {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const index = store.index('timestamp');

    return new Promise((resolve, reject) => {
      const results: RecentFile[] = [];
      const request = index.openCursor(null, 'prev');

      request.onsuccess = () => {
        const cursor = request.result;
        if (cursor && results.length < limit) {
          results.push(cursor.value);
          cursor.continue();
        } else {
          resolve(results);
        }
      };

      request.onerror = () => reject(request.error);
    });
  } catch {
    return [];
  }
}

export async function clearRecentFiles(): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).clear();
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Silence failures
  }
}
