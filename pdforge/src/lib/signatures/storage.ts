import { SavedSignature, SigningSession } from './types';

const DB_NAME = 'pdforge-signatures';
const DB_VERSION = 1;

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('signatures')) {
        db.createObjectStore('signatures', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('sessions')) {
        db.createObjectStore('sessions', { keyPath: 'id' });
      }
    };
  });
}

export async function saveSignature(sig: SavedSignature): Promise<void> {
  const db = await openDB();
  const tx = db.transaction('signatures', 'readwrite');
  tx.objectStore('signatures').put(sig);
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getSavedSignatures(): Promise<SavedSignature[]> {
  const db = await openDB();
  const tx = db.transaction('signatures', 'readonly');
  const store = tx.objectStore('signatures');
  return new Promise((resolve, reject) => {
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteSignature(id: string): Promise<void> {
  const db = await openDB();
  const tx = db.transaction('signatures', 'readwrite');
  tx.objectStore('signatures').delete(id);
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function saveSession(session: SigningSession): Promise<void> {
  const db = await openDB();
  const tx = db.transaction('sessions', 'readwrite');
  tx.objectStore('sessions').put(session);
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getSessions(): Promise<SigningSession[]> {
  const db = await openDB();
  const tx = db.transaction('sessions', 'readonly');
  const store = tx.objectStore('sessions');
  return new Promise((resolve, reject) => {
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
