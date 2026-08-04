import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  writeBatch,
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import {
  Product,
  SeriesItem,
  ThemeItem,
  BundleItem,
  AssetItem,
  PromptItem,
  DownloadableFileItem,
  ProductType,
} from '../types';
import {
  INITIAL_PRODUCTS,
  INITIAL_SERIES,
  INITIAL_THEMES,
  INITIAL_BUNDLES,
  INITIAL_ASSETS,
  INITIAL_PROMPTS,
  INITIAL_DOWNLOADABLE_FILES,
} from '../data/initialData';

import {
  DetailedAITool,
  COMPREHENSIVE_FREE_AI_DIRECTORY,
} from '../data/aiDirectoryData';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const message = error instanceof Error ? error.message : String(error);
  const errInfo: FirestoreErrorInfo = {
    error: message,
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };

  const isResourceLimitOrOffline =
    message.includes('resource-exhausted') ||
    message.includes('Quota exceeded') ||
    message.includes('quota exceeded') ||
    message.includes('unavailable') ||
    message.includes('offline');

  if (isResourceLimitOrOffline) {
    console.warn(`Firestore [${operationType}] on [${path}] paused due to limit/offline:`, message);
    return;
  }

  console.warn('Firestore Operation Notice: ', JSON.stringify(errInfo));
}

// Helper to remove `undefined` values and transform nested arrays before writing to Firestore
export function sanitizeForFirestore<T>(data: T): T {
  if (data === undefined) return null as any;
  if (data === null || typeof data !== 'object') return data;
  if (Array.isArray(data)) {
    return data.map((item) => {
      if (Array.isArray(item)) {
        // Firestore does not support nested arrays (Array<Array<T>>)
        // Wrap nested array as an object { cells: [...] }
        return { cells: sanitizeForFirestore(item) };
      }
      return sanitizeForFirestore(item);
    }) as any;
  }
  const cleaned: Record<string, any> = {};
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      cleaned[key] = sanitizeForFirestore(value);
    }
  }
  return cleaned as T;
}

// Helper to restore nested arrays when reading from Firestore
export function restoreFromFirestore<T>(data: T): T {
  if (data === null || data === undefined || typeof data !== 'object') return data;
  if (Array.isArray(data)) {
    return data.map((item) => {
      if (item && typeof item === 'object' && 'cells' in item && Array.isArray((item as any).cells)) {
        return restoreFromFirestore((item as any).cells);
      }
      return restoreFromFirestore(item);
    }) as any;
  }
  const restored: Record<string, any> = {};
  for (const [key, value] of Object.entries(data)) {
    restored[key] = restoreFromFirestore(value);
  }
  return restored as T;
}

// Collections Names
export const COLLECTIONS = {
  SERIES: 'Series',
  THEMES: 'Themes',
  PRODUCT_TYPES: 'ProductTypes',
  BUNDLES: 'Bundles',
  PRODUCTS: 'Products',
  ASSETS: 'Assets',
  PROMPTS: 'Prompts',
  FAVORITES: 'Favorites',
  ARCHIVE: 'Archive',
  SETTINGS: 'Settings',
  DIGITAL_RESOURCES: 'DigitalResources',
  DOWNLOADABLE_FILES: 'DownloadableFiles',
  PIGGERY_BATCHES: 'piggery_batches',
  PIGGERY_SALES: 'piggery_sales',
  PIGGERY_EXPENSES: 'piggery_expenses',
  SALES_EXPENSES_TXS: 'sales_expenses_transactions',
};

// Initial Product Types list
export const INITIAL_PRODUCT_TYPES: { id: string; name: ProductType; description: string; icon: string }[] = [
  { id: 'pt-storybook', name: 'Story Book', description: 'Full narrative picture books with illustrations', icon: '📖' },
  { id: 'pt-coloring', name: 'Coloring Book', description: 'Line art coloring pages for kids and toddlers', icon: '🎨' },
  { id: 'pt-learning', name: 'Learning Book', description: 'Tracing, numbers, and educational workbooks', icon: '📚' },
  { id: 'pt-activity', name: 'Activity Book', description: 'Mazes, dot-to-dot, word search, and puzzles', icon: '🧩' },
  { id: 'pt-worksheets', name: 'Worksheets', description: 'Printable educational activity sheets', icon: '✏️' },
  { id: 'pt-flashcards', name: 'Flashcards', description: 'Printable flashcard decks for early learning', icon: '🃏' },
  { id: 'pt-bundle', name: 'Bundle Product', description: 'Multi-book publish bundles and collections', icon: '📦' },
];

// --- SEED INITIAL DATA IF FIRESTORE IS EMPTY ---
export async function seedFirestoreIfEmpty(): Promise<void> {
  try {
    const productsSnap = await getDocs(collection(db, COLLECTIONS.PRODUCTS));
    if (productsSnap.empty) {
      console.log('Seeding initial Products to Firestore...');
      const batch = writeBatch(db);
      INITIAL_PRODUCTS.forEach((p) => {
        const ref = doc(db, COLLECTIONS.PRODUCTS, p.id);
        batch.set(ref, sanitizeForFirestore(p));
      });
      await batch.commit();
    }

    const seriesSnap = await getDocs(collection(db, COLLECTIONS.SERIES));
    if (seriesSnap.empty) {
      console.log('Seeding initial Series to Firestore...');
      const batch = writeBatch(db);
      INITIAL_SERIES.forEach((s) => {
        const ref = doc(db, COLLECTIONS.SERIES, s.id);
        batch.set(ref, sanitizeForFirestore(s));
      });
      await batch.commit();
    }

    const themesSnap = await getDocs(collection(db, COLLECTIONS.THEMES));
    if (themesSnap.empty) {
      console.log('Seeding initial Themes to Firestore...');
      const batch = writeBatch(db);
      INITIAL_THEMES.forEach((t) => {
        const ref = doc(db, COLLECTIONS.THEMES, t.id);
        batch.set(ref, sanitizeForFirestore(t));
      });
      await batch.commit();
    }

    const productTypesSnap = await getDocs(collection(db, COLLECTIONS.PRODUCT_TYPES));
    if (productTypesSnap.empty) {
      console.log('Seeding initial ProductTypes to Firestore...');
      const batch = writeBatch(db);
      INITIAL_PRODUCT_TYPES.forEach((pt) => {
        const ref = doc(db, COLLECTIONS.PRODUCT_TYPES, pt.id);
        batch.set(ref, sanitizeForFirestore(pt));
      });
      await batch.commit();
    }

    const bundlesSnap = await getDocs(collection(db, COLLECTIONS.BUNDLES));
    if (bundlesSnap.empty) {
      console.log('Seeding initial Bundles to Firestore...');
      const batch = writeBatch(db);
      INITIAL_BUNDLES.forEach((b) => {
        const ref = doc(db, COLLECTIONS.BUNDLES, b.id);
        batch.set(ref, sanitizeForFirestore(b));
      });
      await batch.commit();
    }

    const assetsSnap = await getDocs(collection(db, COLLECTIONS.ASSETS));
    if (assetsSnap.empty) {
      console.log('Seeding initial Assets to Firestore...');
      const batch = writeBatch(db);
      INITIAL_ASSETS.forEach((a) => {
        const ref = doc(db, COLLECTIONS.ASSETS, a.id);
        batch.set(ref, sanitizeForFirestore(a));
      });
      await batch.commit();
    }

    const promptsSnap = await getDocs(collection(db, COLLECTIONS.PROMPTS));
    if (promptsSnap.empty) {
      console.log('Seeding initial Prompts to Firestore...');
      const batch = writeBatch(db);
      INITIAL_PROMPTS.forEach((pr) => {
        const ref = doc(db, COLLECTIONS.PROMPTS, pr.id);
        batch.set(ref, sanitizeForFirestore(pr));
      });
      await batch.commit();
    }

    const dlSnap = await getDocs(collection(db, COLLECTIONS.DOWNLOADABLE_FILES));
    if (dlSnap.empty) {
      console.log('Seeding initial DownloadableFiles to Firestore...');
      const batch = writeBatch(db);
      INITIAL_DOWNLOADABLE_FILES.forEach((df) => {
        const ref = doc(db, COLLECTIONS.DOWNLOADABLE_FILES, df.id);
        batch.set(ref, sanitizeForFirestore(df));
      });
      await batch.commit();
    }

    const digitalResourcesSnap = await getDocs(collection(db, COLLECTIONS.DIGITAL_RESOURCES));
    const existingResourceIds = new Set(digitalResourcesSnap.docs.map((doc) => doc.id));
    const missingResources = COMPREHENSIVE_FREE_AI_DIRECTORY.filter((r) => !existingResourceIds.has(r.id));

    if (missingResources.length > 0) {
      console.log(`Seeding ${missingResources.length} missing DigitalResources to Firestore...`);
      const batch = writeBatch(db);
      missingResources.forEach((resource) => {
        const ref = doc(db, COLLECTIONS.DIGITAL_RESOURCES, resource.id);
        batch.set(ref, sanitizeForFirestore(resource));
      });
      await batch.commit();
    }
  } catch (err) {
    console.error('Error seeding Firestore initial data:', err);
    try {
      handleFirestoreError(err, OperationType.WRITE, 'initial_seed');
    } catch {
      // logged in handleFirestoreError
    }
  }
}

// --- PRODUCTS ---
export function subscribeProducts(callback: (products: Product[]) => void): () => void {
  const colRef = collection(db, COLLECTIONS.PRODUCTS);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: Product[] = [];
      snapshot.forEach((doc) => {
        list.push(doc.data() as Product);
      });
      callback(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, COLLECTIONS.PRODUCTS);
    }
  );
}

export async function saveProductToFirestore(product: Product): Promise<void> {
  try {
    const ref = doc(db, COLLECTIONS.PRODUCTS, product.id);
    await setDoc(ref, sanitizeForFirestore(product), { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${COLLECTIONS.PRODUCTS}/${product.id}`);
  }
}

export async function deleteProductFromFirestore(id: string): Promise<void> {
  try {
    const ref = doc(db, COLLECTIONS.PRODUCTS, id);
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTIONS.PRODUCTS}/${id}`);
  }
}

// --- SERIES ---
export function subscribeSeries(callback: (series: SeriesItem[]) => void): () => void {
  const colRef = collection(db, COLLECTIONS.SERIES);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: SeriesItem[] = [];
      snapshot.forEach((doc) => {
        list.push(doc.data() as SeriesItem);
      });
      callback(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, COLLECTIONS.SERIES);
    }
  );
}

export async function saveSeriesToFirestore(series: SeriesItem): Promise<void> {
  try {
    const ref = doc(db, COLLECTIONS.SERIES, series.id);
    await setDoc(ref, sanitizeForFirestore(series), { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${COLLECTIONS.SERIES}/${series.id}`);
  }
}

export async function deleteSeriesFromFirestore(id: string): Promise<void> {
  try {
    const ref = doc(db, COLLECTIONS.SERIES, id);
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTIONS.SERIES}/${id}`);
  }
}

// --- THEMES ---
export function subscribeThemes(callback: (themes: ThemeItem[]) => void): () => void {
  const colRef = collection(db, COLLECTIONS.THEMES);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: ThemeItem[] = [];
      snapshot.forEach((doc) => {
        list.push(doc.data() as ThemeItem);
      });
      callback(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, COLLECTIONS.THEMES);
    }
  );
}

export async function saveThemeToFirestore(theme: ThemeItem): Promise<void> {
  try {
    const ref = doc(db, COLLECTIONS.THEMES, theme.id);
    await setDoc(ref, sanitizeForFirestore(theme), { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${COLLECTIONS.THEMES}/${theme.id}`);
  }
}

export async function deleteThemeFromFirestore(id: string): Promise<void> {
  try {
    const ref = doc(db, COLLECTIONS.THEMES, id);
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTIONS.THEMES}/${id}`);
  }
}

// --- PRODUCT TYPES ---
export function subscribeProductTypes(callback: (types: { id: string; name: string; description: string; icon: string }[]) => void): () => void {
  const colRef = collection(db, COLLECTIONS.PRODUCT_TYPES);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: any[] = [];
      snapshot.forEach((doc) => {
        list.push(doc.data());
      });
      callback(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, COLLECTIONS.PRODUCT_TYPES);
    }
  );
}

export async function saveProductTypeToFirestore(typeObj: { id: string; name: string; description: string; icon: string }): Promise<void> {
  try {
    const ref = doc(db, COLLECTIONS.PRODUCT_TYPES, typeObj.id);
    await setDoc(ref, sanitizeForFirestore(typeObj), { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${COLLECTIONS.PRODUCT_TYPES}/${typeObj.id}`);
  }
}

// --- BUNDLES ---
export function subscribeBundles(callback: (bundles: BundleItem[]) => void): () => void {
  const colRef = collection(db, COLLECTIONS.BUNDLES);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: BundleItem[] = [];
      snapshot.forEach((doc) => {
        list.push(doc.data() as BundleItem);
      });
      callback(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, COLLECTIONS.BUNDLES);
    }
  );
}

export async function saveBundleToFirestore(bundle: BundleItem): Promise<void> {
  try {
    const ref = doc(db, COLLECTIONS.BUNDLES, bundle.id);
    await setDoc(ref, sanitizeForFirestore(bundle), { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${COLLECTIONS.BUNDLES}/${bundle.id}`);
  }
}

export async function deleteBundleFromFirestore(id: string): Promise<void> {
  try {
    const ref = doc(db, COLLECTIONS.BUNDLES, id);
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTIONS.BUNDLES}/${id}`);
  }
}

// --- ASSETS ---
export function subscribeAssets(callback: (assets: AssetItem[]) => void): () => void {
  const colRef = collection(db, COLLECTIONS.ASSETS);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: AssetItem[] = [];
      snapshot.forEach((doc) => {
        list.push(doc.data() as AssetItem);
      });
      callback(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, COLLECTIONS.ASSETS);
    }
  );
}

export async function saveAssetToFirestore(asset: AssetItem): Promise<void> {
  try {
    const ref = doc(db, COLLECTIONS.ASSETS, asset.id);
    await setDoc(ref, sanitizeForFirestore(asset), { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${COLLECTIONS.ASSETS}/${asset.id}`);
  }
}

export async function deleteAssetFromFirestore(id: string): Promise<void> {
  try {
    const ref = doc(db, COLLECTIONS.ASSETS, id);
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTIONS.ASSETS}/${id}`);
  }
}

// --- PROMPTS ---
export function subscribePrompts(callback: (prompts: PromptItem[]) => void): () => void {
  const colRef = collection(db, COLLECTIONS.PROMPTS);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: PromptItem[] = [];
      snapshot.forEach((doc) => {
        list.push(doc.data() as PromptItem);
      });
      callback(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, COLLECTIONS.PROMPTS);
    }
  );
}

export async function savePromptToFirestore(prompt: PromptItem): Promise<void> {
  try {
    const ref = doc(db, COLLECTIONS.PROMPTS, prompt.id);
    await setDoc(ref, sanitizeForFirestore(prompt), { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${COLLECTIONS.PROMPTS}/${prompt.id}`);
  }
}

export async function deletePromptFromFirestore(id: string): Promise<void> {
  try {
    const ref = doc(db, COLLECTIONS.PROMPTS, id);
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTIONS.PROMPTS}/${id}`);
  }
}

// --- DOWNLOADABLE FILES ---
export function subscribeDownloadableFiles(callback: (files: DownloadableFileItem[]) => void): () => void {
  const colRef = collection(db, COLLECTIONS.DOWNLOADABLE_FILES);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: DownloadableFileItem[] = [];
      snapshot.forEach((doc) => {
        list.push(restoreFromFirestore(doc.data()) as DownloadableFileItem);
      });
      callback(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, COLLECTIONS.DOWNLOADABLE_FILES);
    }
  );
}

export async function saveDownloadableFileToFirestore(item: DownloadableFileItem): Promise<void> {
  try {
    const ref = doc(db, COLLECTIONS.DOWNLOADABLE_FILES, item.id);
    await setDoc(ref, sanitizeForFirestore(item), { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${COLLECTIONS.DOWNLOADABLE_FILES}/${item.id}`);
  }
}

export async function deleteDownloadableFileFromFirestore(id: string): Promise<void> {
  try {
    const ref = doc(db, COLLECTIONS.DOWNLOADABLE_FILES, id);
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTIONS.DOWNLOADABLE_FILES}/${id}`);
  }
}

// --- FAVORITES ---
export function subscribeFavorites(callback: (favs: { id: string; itemType: string; itemId: string; createdAt: string }[]) => void): () => void {
  const colRef = collection(db, COLLECTIONS.FAVORITES);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: any[] = [];
      snapshot.forEach((doc) => {
        list.push(doc.data());
      });
      callback(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, COLLECTIONS.FAVORITES);
    }
  );
}

export async function addFavoriteToFirestore(id: string, itemType: string, itemId: string): Promise<void> {
  try {
    const ref = doc(db, COLLECTIONS.FAVORITES, id);
    await setDoc(ref, sanitizeForFirestore({ id, itemType, itemId, createdAt: new Date().toISOString() }), { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${COLLECTIONS.FAVORITES}/${id}`);
  }
}

export async function removeFavoriteFromFirestore(id: string): Promise<void> {
  try {
    const ref = doc(db, COLLECTIONS.FAVORITES, id);
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTIONS.FAVORITES}/${id}`);
  }
}

// --- ARCHIVE ---
export function subscribeArchive(callback: (arch: { id: string; itemType: string; itemId: string; archivedAt: string }[]) => void): () => void {
  const colRef = collection(db, COLLECTIONS.ARCHIVE);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: any[] = [];
      snapshot.forEach((doc) => {
        list.push(doc.data());
      });
      callback(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, COLLECTIONS.ARCHIVE);
    }
  );
}

export async function addArchiveToFirestore(id: string, itemType: string, itemId: string): Promise<void> {
  try {
    const ref = doc(db, COLLECTIONS.ARCHIVE, id);
    await setDoc(ref, sanitizeForFirestore({ id, itemType, itemId, archivedAt: new Date().toISOString() }), { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${COLLECTIONS.ARCHIVE}/${id}`);
  }
}

export async function removeArchiveFromFirestore(id: string): Promise<void> {
  try {
    const ref = doc(db, COLLECTIONS.ARCHIVE, id);
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTIONS.ARCHIVE}/${id}`);
  }
}

// --- SETTINGS ---
export function subscribeSettings(callback: (settings: Record<string, any>) => void): () => void {
  const colRef = collection(db, COLLECTIONS.SETTINGS);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const dict: Record<string, any> = {};
      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data.key) {
          dict[data.key] = restoreFromFirestore(data.value);
        }
      });
      callback(dict);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, COLLECTIONS.SETTINGS);
    }
  );
}

export async function saveSettingToFirestore(key: string, value: any): Promise<void> {
  try {
    const ref = doc(db, COLLECTIONS.SETTINGS, key);
    await setDoc(ref, sanitizeForFirestore({ id: key, key, value, updatedAt: new Date().toISOString() }), { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${COLLECTIONS.SETTINGS}/${key}`);
  }
}

// --- DIGITAL RESOURCES ---
export function subscribeDigitalResources(callback: (resources: DetailedAITool[]) => void): () => void {
  const colRef = collection(db, COLLECTIONS.DIGITAL_RESOURCES);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: DetailedAITool[] = [];
      snapshot.forEach((doc) => {
        list.push(doc.data() as DetailedAITool);
      });
      callback(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, COLLECTIONS.DIGITAL_RESOURCES);
    }
  );
}

export async function saveDigitalResourceToFirestore(resource: DetailedAITool): Promise<void> {
  try {
    const ref = doc(db, COLLECTIONS.DIGITAL_RESOURCES, resource.id);
    await setDoc(ref, sanitizeForFirestore(resource), { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${COLLECTIONS.DIGITAL_RESOURCES}/${resource.id}`);
  }
}

export async function deleteDigitalResourceFromFirestore(id: string): Promise<void> {
  try {
    const ref = doc(db, COLLECTIONS.DIGITAL_RESOURCES, id);
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTIONS.DIGITAL_RESOURCES}/${id}`);
  }
}

export async function resetDigitalResourcesInFirestore(): Promise<void> {
  try {
    const snap = await getDocs(collection(db, COLLECTIONS.DIGITAL_RESOURCES));
    const batch = writeBatch(db);
    snap.forEach((docItem) => {
      batch.delete(docItem.ref);
    });
    await batch.commit();

    const seedBatch = writeBatch(db);
    COMPREHENSIVE_FREE_AI_DIRECTORY.forEach((resource) => {
      const ref = doc(db, COLLECTIONS.DIGITAL_RESOURCES, resource.id);
      seedBatch.set(ref, sanitizeForFirestore(resource));
    });
    await seedBatch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, COLLECTIONS.DIGITAL_RESOURCES);
  }
}

// --- RESET FIRESTORE TO DEFAULTS ---
export async function resetFirestoreToDefaults(): Promise<void> {
  try {
    const collectionsToReset = [
      COLLECTIONS.PRODUCTS,
      COLLECTIONS.SERIES,
      COLLECTIONS.THEMES,
      COLLECTIONS.PRODUCT_TYPES,
      COLLECTIONS.BUNDLES,
      COLLECTIONS.ASSETS,
      COLLECTIONS.PROMPTS,
      COLLECTIONS.FAVORITES,
      COLLECTIONS.ARCHIVE,
      COLLECTIONS.SETTINGS,
      COLLECTIONS.DIGITAL_RESOURCES,
    ];

    for (const colName of collectionsToReset) {
      const snap = await getDocs(collection(db, colName));
      const batch = writeBatch(db);
      snap.forEach((docItem) => {
        batch.delete(docItem.ref);
      });
      await batch.commit();
    }

    await seedFirestoreIfEmpty();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'reset_all');
  }
}

// --- FETCH ALL DOCUMENTS FROM A COLLECTION ---
export async function getCollectionDocs<T = any>(colName: string): Promise<T[]> {
  try {
    const snap = await getDocs(collection(db, colName));
    const list: T[] = [];
    snap.forEach((docItem) => {
      list.push(restoreFromFirestore(docItem.data()) as T);
    });
    return list;
  } catch (error) {
    console.error(`Error fetching collection ${colName}:`, error);
    return [];
  }
}

// ============================================================
// PIGGERY TRACKER FIRESTORE SYNC
// ============================================================

const PIG_BATCHES_COL = 'piggery_batches';
const PIG_SALES_COL = 'piggery_sales';
const PIG_EXPENSES_COL = 'piggery_expenses';

export function subscribePiggeryBatches(callback: (batches: any[]) => void) {
  const q = query(collection(db, PIG_BATCHES_COL), orderBy('startDate', 'desc'));
  return onSnapshot(q, (snap) => {
    const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(data);
  }, (err) => {
    console.warn('Piggery batches sync notice:', err?.message || err);
  });
}

export function subscribePiggerySales(callback: (sales: any[]) => void) {
  const q = query(collection(db, PIG_SALES_COL), orderBy('date', 'desc'));
  return onSnapshot(q, (snap) => {
    const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(data);
  }, (err) => {
    console.warn('Piggery sales sync notice:', err?.message || err);
  });
}

export function subscribePiggeryExpenses(callback: (expenses: any[]) => void) {
  const q = query(collection(db, PIG_EXPENSES_COL), orderBy('date', 'desc'));
  return onSnapshot(q, (snap) => {
    const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(data);
  }, (err) => {
    console.warn('Piggery expenses sync notice:', err?.message || err);
  });
}

export function subscribePiggeryActiveBatch(callback: (batchId: string | null) => void) {
  return onSnapshot(doc(db, 'piggery_settings', 'active_batch'), (snap) => {
    if (snap.exists()) {
      callback(snap.data().batchId || null);
    } else {
      callback(null);
    }
  }, (err) => {
    console.warn('Piggery active batch sync notice:', err?.message || err);
  });
}

export async function savePiggeryBatch(batch: any) {
  try {
    await setDoc(doc(db, PIG_BATCHES_COL, batch.id), sanitizeForFirestore(batch), { merge: true });
  } catch (err) {
    console.warn('savePiggeryBatch deferred:', err);
  }
}

export async function deletePiggeryBatch(id: string) {
  try {
    await deleteDoc(doc(db, PIG_BATCHES_COL, id));
  } catch (err) {
    console.warn('deletePiggeryBatch deferred:', err);
  }
}

export async function savePiggerySale(sale: any) {
  try {
    await setDoc(doc(db, PIG_SALES_COL, sale.id), sanitizeForFirestore(sale), { merge: true });
  } catch (err) {
    console.warn('savePiggerySale deferred:', err);
  }
}

export async function deletePiggerySale(id: string) {
  try {
    await deleteDoc(doc(db, PIG_SALES_COL, id));
  } catch (err) {
    console.warn('deletePiggerySale deferred:', err);
  }
}

export async function savePiggeryExpense(expense: any) {
  try {
    await setDoc(doc(db, PIG_EXPENSES_COL, expense.id), sanitizeForFirestore(expense), { merge: true });
  } catch (err) {
    console.warn('savePiggeryExpense deferred:', err);
  }
}

export async function deletePiggeryExpense(id: string) {
  try {
    await deleteDoc(doc(db, PIG_EXPENSES_COL, id));
  } catch (err) {
    console.warn('deletePiggeryExpense deferred:', err);
  }
}

export async function savePiggeryActiveBatch(batchId: string | null) {
  try {
    await setDoc(doc(db, 'piggery_settings', 'active_batch'), sanitizeForFirestore({ batchId }), { merge: true });
  } catch (err) {
    console.warn('savePiggeryActiveBatch deferred:', err);
  }
}

export async function seedPiggeryIfEmpty(batches: any[], sales: any[], expenses: any[], activeBatchId: string | null) {
  try {
    const seedDocRef = doc(db, 'piggery_settings', 'seed_initialized');
    const seedSnap = await getDoc(seedDocRef);
    if (seedSnap.exists()) return; // Already initialized once. Respect deletions.

    const batchSnap = await getDocs(collection(db, PIG_BATCHES_COL));
    if (!batchSnap.empty) {
      await setDoc(seedDocRef, { seededAt: new Date().toISOString() });
      return;
    }

    for (const b of batches) {
      await setDoc(doc(db, PIG_BATCHES_COL, b.id), sanitizeForFirestore(b));
    }
    for (const s of sales) {
      await setDoc(doc(db, PIG_SALES_COL, s.id), sanitizeForFirestore(s));
    }
    for (const e of expenses) {
      await setDoc(doc(db, PIG_EXPENSES_COL, e.id), sanitizeForFirestore(e));
    }
    if (activeBatchId) {
      await savePiggeryActiveBatch(activeBatchId);
    }
    await setDoc(seedDocRef, { seededAt: new Date().toISOString() });
  } catch (err) {
    console.warn('Piggery seeding check error:', err);
  }
}


