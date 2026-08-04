import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { PersonalVaultState } from './types';
import { INITIAL_VAULT_DATA } from './initialVaultData';
import { saveSettingToFirestore, getCollectionDocs, COLLECTIONS } from '../services/firestore';

const LOCAL_STORAGE_KEY = 'personal_vault_state_v1';
let memoryVaultState: PersonalVaultState | null = null;

export function loadVaultDataFromLocal(): PersonalVaultState {
  if (memoryVaultState) {
    return memoryVaultState;
  }
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      memoryVaultState = parsed;
      return parsed;
    }
  } catch (err) {
    console.warn('Error reading personal vault from localStorage', err);
  }
  return INITIAL_VAULT_DATA;
}

export function saveVaultDataToLocal(data: PersonalVaultState): void {
  try {
    const payload: PersonalVaultState = {
      ...data,
      _lastUpdated: Date.now(),
    };
    memoryVaultState = payload;
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      console.warn('Failed to save to localStorage', e);
    }
    // Asynchronously backup to Firestore settings document
    saveSettingToFirestore('personal_vault_state', payload).catch((err) => {
      console.warn('Firestore backup of Personal Vault deferred:', err);
    });
  } catch (err) {
    console.error('Failed to save personal vault data:', err);
  }
}

export function parseVaultSnapshot(val: any): PersonalVaultState {
  const remoteLastUpdated = val?._lastUpdated || 0;
  return {
    _lastUpdated: remoteLastUpdated,
    emailAccounts: Array.isArray(val?.emailAccounts) ? val.emailAccounts : INITIAL_VAULT_DATA.emailAccounts,
    bankAccounts: Array.isArray(val?.bankAccounts) ? val.bankAccounts : INITIAL_VAULT_DATA.bankAccounts,
    creditAccounts: Array.isArray(val?.creditAccounts) ? val.creditAccounts : INITIAL_VAULT_DATA.creditAccounts,
    subscriptions: Array.isArray(val?.subscriptions) ? val.subscriptions : INITIAL_VAULT_DATA.subscriptions,
    billingItems: Array.isArray(val?.billingItems) ? val.billingItems : INITIAL_VAULT_DATA.billingItems,
    simCards: Array.isArray(val?.simCards) ? val.simCards : INITIAL_VAULT_DATA.simCards,
    familyMembers: Array.isArray(val?.familyMembers) ? val.familyMembers : INITIAL_VAULT_DATA.familyMembers,
    idDocuments: Array.isArray(val?.idDocuments) ? val.idDocuments : INITIAL_VAULT_DATA.idDocuments,
    downloadedFiles: Array.isArray(val?.downloadedFiles) ? val.downloadedFiles : (INITIAL_VAULT_DATA.downloadedFiles || []),
    customPresets: val?.customPresets || INITIAL_VAULT_DATA.customPresets,
  };
}

export async function syncVaultDataFromFirestore(): Promise<PersonalVaultState | null> {
  try {
    const settings = await getCollectionDocs(COLLECTIONS.SETTINGS);
    const vaultDoc = settings.find((s) => s.id === 'personal_vault_state' || s.key === 'personal_vault_state');
    if (vaultDoc && vaultDoc.value) {
      const synced = parseVaultSnapshot(vaultDoc.value);
      memoryVaultState = synced;
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(synced));
      } catch {}
      return synced;
    }
  } catch (err) {
    console.warn('Error fetching personal vault state from Firestore:', err);
  }
  return null;
}

export function subscribeVaultDataFromFirestore(callback: (state: PersonalVaultState) => void): () => void {
  const docRef = doc(db, COLLECTIONS.SETTINGS, 'personal_vault_state');
  return onSnapshot(
    docRef,
    (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        if (data && data.value) {
          const synced = parseVaultSnapshot(data.value);
          const currentUpdated = memoryVaultState?._lastUpdated || 0;
          // Only update state if remote timestamp is newer or memory state is empty
          if (!memoryVaultState || synced._lastUpdated >= currentUpdated) {
            memoryVaultState = synced;
            try {
              localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(synced));
            } catch {}
            callback(synced);
          }
        }
      }
    },
    (error) => {
      console.warn('Real-time listener error for Personal Vault:', error);
    }
  );
}

