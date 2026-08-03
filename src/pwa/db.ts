import { openDB, DBSchema, IDBPDatabase } from 'idb';

export interface OfflineQueueItem {
  id: string;
  type: 'CREATE_BOOK' | 'UPDATE_BOOK' | 'CREATE_PROMPT' | 'CREATE_ASSET' | 'SAVE_SETTINGS';
  payload: any;
  createdAt: number;
  status: 'pending' | 'syncing' | 'synced' | 'failed';
}

interface PublishingHubDBSchema extends DBSchema {
  books: {
    key: string;
    value: {
      id: string;
      title: string;
      category: string;
      seriesId?: string;
      productType?: string;
      updatedAt: number;
      data: any;
    };
    indexes: { 'by-category': string; 'by-updatedAt': number };
  };
  assets: {
    key: string;
    value: {
      id: string;
      title: string;
      assetType: string;
      seriesId?: string;
      updatedAt: number;
      data: any;
    };
    indexes: { 'by-type': string };
  };
  prompts: {
    key: string;
    value: {
      id: string;
      title: string;
      category: string;
      promptText: string;
      updatedAt: number;
      data: any;
    };
    indexes: { 'by-category': string };
  };
  offlineQueue: {
    key: string;
    value: OfflineQueueItem;
    indexes: { 'by-status': string; 'by-createdAt': number };
  };
}

const DB_NAME = 'publishing-hub-idb';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<PublishingHubDBSchema>> | null = null;

export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<PublishingHubDBSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Books Store
        if (!db.objectStoreNames.contains('books')) {
          const booksStore = db.createObjectStore('books', { keyPath: 'id' });
          booksStore.createIndex('by-category', 'category');
          booksStore.createIndex('by-updatedAt', 'updatedAt');
        }

        // Assets Store
        if (!db.objectStoreNames.contains('assets')) {
          const assetsStore = db.createObjectStore('assets', { keyPath: 'id' });
          assetsStore.createIndex('by-type', 'assetType');
        }

        // Prompts Store
        if (!db.objectStoreNames.contains('prompts')) {
          const promptsStore = db.createObjectStore('prompts', { keyPath: 'id' });
          promptsStore.createIndex('by-category', 'category');
        }

        // Offline Edits / Drafts Queue Store
        if (!db.objectStoreNames.contains('offlineQueue')) {
          const queueStore = db.createObjectStore('offlineQueue', { keyPath: 'id' });
          queueStore.createIndex('by-status', 'status');
          queueStore.createIndex('by-createdAt', 'createdAt');
        }
      },
    });
  }
  return dbPromise;
}

// ------------------------------------------------------------------
// Helper Methods for Books
// ------------------------------------------------------------------
export async function saveBookToIDB(book: { id: string; title: string; category: string; data: any; seriesId?: string }) {
  const db = await getDB();
  await db.put('books', {
    id: book.id,
    title: book.title,
    category: book.category,
    seriesId: book.seriesId,
    updatedAt: Date.now(),
    data: book.data,
  });
}

export async function getAllBooksFromIDB() {
  const db = await getDB();
  return db.getAll('books');
}

export async function saveMultipleBooksToIDB(books: any[]) {
  const db = await getDB();
  const tx = db.transaction('books', 'readwrite');
  for (const b of books) {
    tx.store.put({
      id: b.id || `book-${Math.random().toString(36).substr(2, 9)}`,
      title: b.title || 'Untitled Book',
      category: b.category || 'General',
      updatedAt: Date.now(),
      data: b,
    });
  }
  await tx.done;
}

// ------------------------------------------------------------------
// Helper Methods for Prompts
// ------------------------------------------------------------------
export async function savePromptToIDB(prompt: { id: string; title: string; category: string; promptText: string; data: any }) {
  const db = await getDB();
  await db.put('prompts', {
    id: prompt.id,
    title: prompt.title,
    category: prompt.category,
    promptText: prompt.promptText,
    updatedAt: Date.now(),
    data: prompt.data,
  });
}

export async function getAllPromptsFromIDB() {
  const db = await getDB();
  return db.getAll('prompts');
}

// ------------------------------------------------------------------
// Helper Methods for Offline Queue Sync
// ------------------------------------------------------------------
export async function enqueueOfflineAction(actionType: OfflineQueueItem['type'], payload: any): Promise<OfflineQueueItem> {
  const db = await getDB();
  const item: OfflineQueueItem = {
    id: `queue-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    type: actionType,
    payload,
    createdAt: Date.now(),
    status: 'pending',
  };
  await db.put('offlineQueue', item);

  // If action is creating a book, also immediately mirror in books store for seamless offline UI!
  if (actionType === 'CREATE_BOOK' || actionType === 'UPDATE_BOOK') {
    await saveBookToIDB({
      id: payload.id || item.id,
      title: payload.title || 'Offline Draft Book',
      category: payload.category || 'Drafts',
      data: payload,
    });
  }

  return item;
}

export async function getPendingOfflineQueue(): Promise<OfflineQueueItem[]> {
  const db = await getDB();
  const all = await db.getAll('offlineQueue');
  return all.filter((i) => i.status === 'pending');
}

export async function processOfflineQueue(
  onSyncItem?: (item: OfflineQueueItem) => Promise<boolean>
): Promise<{ processed: number; failed: number }> {
  const pending = await getPendingOfflineQueue();
  if (pending.length === 0) return { processed: 0, failed: 0 };

  const db = await getDB();
  let processed = 0;
  let failed = 0;

  for (const item of pending) {
    try {
      item.status = 'syncing';
      await db.put('offlineQueue', item);

      let success = true;
      if (onSyncItem) {
        success = await onSyncItem(item);
      }

      if (success) {
        item.status = 'synced';
        await db.put('offlineQueue', item);
        processed++;
      } else {
        item.status = 'failed';
        await db.put('offlineQueue', item);
        failed++;
      }
    } catch (err) {
      console.error('[PWA IDB] Error processing offline queue item:', err);
      item.status = 'failed';
      await db.put('offlineQueue', item);
      failed++;
    }
  }

  return { processed, failed };
}

export async function clearSyncedOfflineQueue() {
  const db = await getDB();
  const all = await db.getAll('offlineQueue');
  const tx = db.transaction('offlineQueue', 'readwrite');
  for (const item of all) {
    if (item.status === 'synced') {
      tx.store.delete(item.id);
    }
  }
  await tx.done;
}
