import { Annotation } from './types';

const DB_NAME = 'pdforge-annotations';
const DB_VERSION = 1;

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('annotations')) {
        const store = db.createObjectStore('annotations', { keyPath: 'id' });
        store.createIndex('documentId', 'documentId', { unique: false });
        store.createIndex('pageIndex', 'pageIndex', { unique: false });
      }
    };
  });
}

export async function saveAnnotations(documentId: string, annotations: Annotation[]): Promise<void> {
  const db = await openDB();
  const tx = db.transaction('annotations', 'readwrite');
  const store = tx.objectStore('annotations');

  // Clear existing annotations for this document
  const index = store.index('documentId');
  const req = index.openCursor(IDBKeyRange.only(documentId));
  await new Promise<void>((resolve, reject) => {
    req.onsuccess = () => {
      const cursor = req.result;
      if (cursor) {
        cursor.delete();
        cursor.continue();
      } else {
        resolve();
      }
    };
    req.onerror = () => reject(req.error);
  });

  // Save new annotations
  for (const ann of annotations) {
    store.put({ ...ann, documentId });
  }

  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadAnnotations(documentId: string): Promise<Annotation[]> {
  const db = await openDB();
  const tx = db.transaction('annotations', 'readonly');
  const store = tx.objectStore('annotations');
  const index = store.index('documentId');

  return new Promise((resolve, reject) => {
    const req = index.getAll(IDBKeyRange.only(documentId));
    req.onsuccess = () => {
      const results = req.result.map(({ documentId: _, ...rest }: any) => rest as Annotation);
      resolve(results);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function deleteAllAnnotations(documentId: string): Promise<void> {
  const db = await openDB();
  const tx = db.transaction('annotations', 'readwrite');
  const store = tx.objectStore('annotations');
  const index = store.index('documentId');
  const req = index.openCursor(IDBKeyRange.only(documentId));

  await new Promise<void>((resolve, reject) => {
    req.onsuccess = () => {
      const cursor = req.result;
      if (cursor) {
        cursor.delete();
        cursor.continue();
      } else {
        resolve();
      }
    };
    req.onerror = () => reject(req.error);
  });
}
import { Annotation } from './types';

const DB_NAME = 'pdforge-annotations';
const DB_VERSION = 1;

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('annotations')) {
        const store = db.createObjectStore('annotations', { keyPath: 'id' });
        store.createIndex('documentId', 'documentId', { unique: false });
        store.createIndex('pageIndex', 'pageIndex', { unique: false });
      }
    };
  });
}

export async function saveAnnotations(documentId: string, annotations: Annotation[]): Promise<void> {
  const db = await openDB();
  const tx = db.transaction('annotations', 'readwrite');
  const store = tx.objectStore('annotations');

  // Clear existing annotations for this document
  const index = store.index('documentId');
  const req = index.openCursor(IDBKeyRange.only(documentId));
  await new Promise<void>((resolve, reject) => {
    req.onsuccess = () => {
      const cursor = req.result;
      if (cursor) {
        cursor.delete();
        cursor.continue();
      } else {
        resolve();
      }
    };
    req.onerror = () => reject(req.error);
  });

  // Save new annotations
  for (const ann of annotations) {
    store.put({ ...ann, documentId });
  }

  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadAnnotations(documentId: string): Promise<Annotation[]> {
  const db = await openDB();
  const tx = db.transaction('annotations', 'readonly');
  const store = tx.objectStore('annotations');
  const index = store.index('documentId');

  return new Promise((resolve, reject) => {
    const req = index.getAll(IDBKeyRange.only(documentId));
    req.onsuccess = () => {
      const results = req.result.map(({ documentId: _, ...rest }) => rest as Annotation);
      resolve(results);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function deleteAllAnnotations(documentId: string): Promise<void> {
  const db = await openDB();
  const tx = db.transaction('annotations', 'readwrite');
  const store = tx.objectStore('annotations');
  const index = store.index('documentId');
  const req = index.openCursor(IDBKeyRange.only(documentId));

  await new Promise<void>((resolve, reject) => {
    req.onsuccess = () => {
      const cursor = req.result;
      if (cursor) {
        cursor.delete();
        cursor.continue();
      } else {
        resolve();
      }
    };
    req.onerror = () => reject(req.error);
  });
}
