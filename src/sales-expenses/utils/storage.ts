import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { saveSettingToFirestore, COLLECTIONS } from '../../services/firestore';
import { Transaction, BackupSnapshot, BackupFileStructure, CashMonitoringState, LoanRecord, CreditAccount } from '../types';
import { INITIAL_SAMPLE_TRANSACTIONS, INITIAL_CASH_MONITORING_STATE, INITIAL_SAMPLE_LOANS, INITIAL_DEFAULT_CREDIT_ACCOUNTS } from '../constants';

let inMemoryTransactions: Transaction[] = [];
let lastAutoSaveTime: string | null = null;
let inMemoryCashMonitoring: CashMonitoringState = INITIAL_CASH_MONITORING_STATE;
let inMemoryLoans: LoanRecord[] = INITIAL_SAMPLE_LOANS;
let inMemoryCredits: CreditAccount[] = INITIAL_DEFAULT_CREDIT_ACCOUNTS;
let inMemorySnapshots: BackupSnapshot[] = [];

export function loadStoredTransactions(): Transaction[] {
  return inMemoryTransactions;
}

export function saveTransactionsToStorage(transactions: Transaction[], reason = 'Auto-save'): string {
  inMemoryTransactions = transactions;
  const nowISO = new Date().toISOString();
  lastAutoSaveTime = nowISO;
  createAutoSnapshot(transactions, reason);
  return nowISO;
}

export function getLastAutoSaveTime(): string | null {
  return lastAutoSaveTime;
}

export function loadCashMonitoringState(): CashMonitoringState {
  return inMemoryCashMonitoring;
}

export function saveCashMonitoringState(state: CashMonitoringState): void {
  try {
    const toSave = {
      ...state,
      lastUpdated: new Date().toISOString(),
    };
    inMemoryCashMonitoring = toSave;
    saveSettingToFirestore('sales_expenses_cash_monitoring_v1', toSave).catch((err) => {
      console.warn('Firestore backup of Cash Monitoring deferred:', err);
    });
  } catch (err) {
    console.error('Failed to save cash monitoring state', err);
  }
}

export function subscribeCashMonitoringFromFirestore(callback: (state: CashMonitoringState) => void): () => void {
  const docRef = doc(db, COLLECTIONS.SETTINGS, 'sales_expenses_cash_monitoring_v1');
  return onSnapshot(
    docRef,
    (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        if (data && data.value) {
          const val = data.value as CashMonitoringState;
          inMemoryCashMonitoring = val;
          callback(val);
        }
      }
    },
    (error) => {
      console.warn('Real-time listener error for Cash Monitoring:', error);
    }
  );
}

export function loadStoredLoans(): LoanRecord[] {
  return inMemoryLoans;
}

export function saveStoredLoans(loans: LoanRecord[]): void {
  inMemoryLoans = loans;
  saveSettingToFirestore('sales_expenses_loans_v1', loans).catch((err) => {
    console.warn('Firestore backup of Loans deferred:', err);
  });
}

export function loadStoredCreditAccounts(): CreditAccount[] {
  return inMemoryCredits;
}

export function saveStoredCreditAccounts(accounts: CreditAccount[]): void {
  inMemoryCredits = accounts;
  saveSettingToFirestore('sales_expenses_credit_accounts_v1', accounts).catch((err) => {
    console.warn('Firestore backup of Credit Accounts deferred:', err);
  });
}

export function subscribeCreditAccountsFromFirestore(callback: (accounts: CreditAccount[]) => void): () => void {
  const docRef = doc(db, COLLECTIONS.SETTINGS, 'sales_expenses_credit_accounts_v1');
  return onSnapshot(
    docRef,
    (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        if (data && data.value && Array.isArray(data.value)) {
          const val = data.value as CreditAccount[];
          inMemoryCredits = val;
          callback(val);
        }
      }
    },
    (error) => {
      console.warn('Real-time listener error for Credit Accounts:', error);
    }
  );
}

export function getAutoSnapshots(): BackupSnapshot[] {
  return inMemorySnapshots;
}

export function deleteAutoSnapshot(snapshotId: string): BackupSnapshot[] {
  inMemorySnapshots = inMemorySnapshots.filter(s => s.id !== snapshotId);
  return inMemorySnapshots;
}

export function keepOnlyLatestSnapshot(): BackupSnapshot[] {
  inMemorySnapshots = inMemorySnapshots.slice(0, 1);
  return inMemorySnapshots;
}

export function clearAllSnapshots(): BackupSnapshot[] {
  inMemorySnapshots = [];
  return [];
}

export function createAutoSnapshot(transactions: Transaction[], reason: string): void {
  const newSnapshot: BackupSnapshot = {
    id: `snap-${Date.now()}`,
    timestamp: new Date().toISOString(),
    version: '1.0',
    itemCount: transactions.length,
    data: transactions,
  };

  inMemorySnapshots = [
    newSnapshot,
    ...inMemorySnapshots.filter(s => s.itemCount !== transactions.length || Math.abs(new Date(s.timestamp).getTime() - Date.now()) > 60000)
  ].slice(0, 8);
}

export function exportRecoveryFile(transactions: Transaction[]): void {
  const fileData: BackupFileStructure = {
    app: 'Sales & Expenses Monitoring',
    version: '1.0',
    exportDate: new Date().toISOString(),
    totalTransactions: transactions.length,
    transactions,
  };

  const jsonStr = JSON.stringify(fileData, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const dateStr = new Date().toISOString().split('T')[0];
  const timeStr = new Date().toTimeString().split(' ')[0].replace(/:/g, '-');
  const filename = `Sales_Expenses_Recovery_${dateStr}_${timeStr}.json`;

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseRecoveryFile(jsonText: string): { success: boolean; data?: Transaction[]; error?: string; metadata?: Partial<BackupFileStructure> } {
  try {
    const parsed = JSON.parse(jsonText);
    let items: Transaction[] = [];

    if (Array.isArray(parsed)) {
      items = parsed;
    } else if (parsed && Array.isArray(parsed.transactions)) {
      items = parsed.transactions;
    } else {
      return { success: false, error: 'Invalid file format: JSON must contain a transactions array.' };
    }

    const isValid = items.every(item =>
      item &&
      typeof item.id === 'string' &&
      typeof item.date === 'string' &&
      typeof item.type === 'string' &&
      typeof item.category === 'string' &&
      typeof item.amount === 'number'
    );

    if (!isValid) {
      return { success: false, error: 'File contains corrupted or improperly formatted transaction items.' };
    }

    return {
      success: true,
      data: items,
      metadata: {
        app: parsed.app || 'Backup File',
        exportDate: parsed.exportDate || new Date().toISOString(),
        totalTransactions: items.length,
      },
    };
  } catch (err) {
    return { success: false, error: 'Failed to parse JSON file. Please make sure it is a valid JSON recovery file.' };
  }
}

export function exportToCSV(transactions: Transaction[], filenamePrefix = 'sales_expenses_export'): void {
  const headers = ['ID', 'Date', 'Type', 'Category', 'Amount', 'Description', 'Time', 'Created At'];
  const rows = transactions.map(t => [
    `"${t.id}"`,
    `"${t.date}"`,
    `"${t.type}"`,
    `"${t.category}"`,
    t.amount,
    `"${(t.description || '').replace(/"/g, '""')}"`,
    `"${t.time || ''}"`,
    `"${t.createdAt || ''}"`
  ]);

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filenamePrefix}_${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount);
}
