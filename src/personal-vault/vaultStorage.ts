import { PersonalVaultState } from './types';
import { INITIAL_VAULT_DATA } from './initialVaultData';
import { saveSettingToFirestore, getCollectionDocs, COLLECTIONS } from '../services/firestore';

let memoryVaultState: PersonalVaultState | null = null;

export function loadVaultDataFromLocal(): PersonalVaultState {
  if (memoryVaultState) {
    return memoryVaultState;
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
    // Asynchronously backup to Firestore settings document
    saveSettingToFirestore('personal_vault_state', payload).catch((err) => {
      console.warn('Firestore backup of Personal Vault deferred:', err);
    });
  } catch (err) {
    console.error('Failed to save personal vault data:', err);
  }
}

export async function syncVaultDataFromFirestore(): Promise<PersonalVaultState | null> {
  try {
    const settings = await getCollectionDocs(COLLECTIONS.SETTINGS);
    const vaultDoc = settings.find((s) => s.id === 'personal_vault_state' || s.key === 'personal_vault_state');
    if (vaultDoc && vaultDoc.value) {
      const val = vaultDoc.value;
      const remoteLastUpdated = val._lastUpdated || 0;

      const synced: PersonalVaultState = {
        _lastUpdated: remoteLastUpdated,
        emailAccounts: Array.isArray(val.emailAccounts) ? val.emailAccounts : INITIAL_VAULT_DATA.emailAccounts,
        bankAccounts: Array.isArray(val.bankAccounts) ? val.bankAccounts : INITIAL_VAULT_DATA.bankAccounts,
        creditAccounts: Array.isArray(val.creditAccounts) ? val.creditAccounts : INITIAL_VAULT_DATA.creditAccounts,
        subscriptions: Array.isArray(val.subscriptions) ? val.subscriptions : INITIAL_VAULT_DATA.subscriptions,
        billingItems: Array.isArray(val.billingItems) ? val.billingItems : INITIAL_VAULT_DATA.billingItems,
        simCards: Array.isArray(val.simCards) ? val.simCards : INITIAL_VAULT_DATA.simCards,
        familyMembers: Array.isArray(val.familyMembers) ? val.familyMembers : INITIAL_VAULT_DATA.familyMembers,
        idDocuments: Array.isArray(val.idDocuments) ? val.idDocuments : INITIAL_VAULT_DATA.idDocuments,
        downloadedFiles: Array.isArray(val.downloadedFiles) ? val.downloadedFiles : (INITIAL_VAULT_DATA.downloadedFiles || []),
        customPresets: val.customPresets || INITIAL_VAULT_DATA.customPresets,
      };
      memoryVaultState = synced;
      return synced;
    }
  } catch (err) {
    console.warn('Error fetching personal vault state from Firestore:', err);
  }
  return null;
}
