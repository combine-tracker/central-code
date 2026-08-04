import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  onSnapshot,
  Unsubscribe,
  writeBatch
} from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { sanitizeForFirestore } from '../../services/firestore';
import { Transaction, LoanRecord } from '../types';
import {
  loadStoredTransactions,
  saveTransactionsToStorage,
  loadStoredLoans,
  saveStoredLoans,
} from '../utils/storage';

const QUEUE_STORAGE_KEY = 'sales_expenses_pending_sync_queue_v1';
const FIRESTORE_TX_COLLECTION = 'sales_expenses_module_transactions';
const FIRESTORE_LOAN_COLLECTION = 'sales_expenses_module_loans';

export interface PendingSyncOp {
  id: string;
  type: 'upsert' | 'delete';
  collectionName: typeof FIRESTORE_TX_COLLECTION | typeof FIRESTORE_LOAN_COLLECTION;
  docId: string;
  data?: any;
  timestamp: string;
}

export type SyncStatus = 'synced' | 'syncing' | 'offline' | 'error';

class SalesExpensesSyncService {
  private isOnlineState: boolean = typeof navigator !== 'undefined' ? navigator.onLine : true;
  private syncStatus: SyncStatus = navigator.onLine ? 'synced' : 'offline';
  private statusListeners: Array<(status: SyncStatus, isOnline: boolean) => void> = [];
  private unsubscribeTxs: Unsubscribe | null = null;
  private unsubscribeLoans: Unsubscribe | null = null;
  private onTransactionsUpdateCb: ((txs: Transaction[]) => void) | null = null;
  private onLoansUpdateCb: ((loans: LoanRecord[]) => void) | null = null;
  private isInitialSyncComplete: boolean = false;

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => this.handleNetworkChange(true));
      window.addEventListener('offline', () => this.handleNetworkChange(false));
    }
  }

  public getStatus(): { status: SyncStatus; isOnline: boolean } {
    return { status: this.syncStatus, isOnline: this.isOnlineState };
  }

  public subscribeStatus(listener: (status: SyncStatus, isOnline: boolean) => void): () => void {
    this.statusListeners.push(listener);
    listener(this.syncStatus, this.isOnlineState);
    return () => {
      this.statusListeners = this.statusListeners.filter(l => l !== listener);
    };
  }

  private setStatus(status: SyncStatus) {
    this.syncStatus = status;
    this.statusListeners.forEach(l => l(this.syncStatus, this.isOnlineState));
  }

  private handleNetworkChange(online: boolean) {
    this.isOnlineState = online;
    if (online) {
      this.setStatus('syncing');
      this.flushPendingQueue().then(() => {
        this.runFullSync().then(() => {
          this.setStatus('synced');
        }).catch(err => {
          console.error('Failed sync after coming online:', err);
          this.setStatus('error');
        });
      });
    } else {
      this.setStatus('offline');
    }
  }

  // --- Queue Storage Helpers ---
  private getQueue(): PendingSyncOp[] {
    try {
      const raw = localStorage.getItem(QUEUE_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  private saveQueue(queue: PendingSyncOp[]) {
    try {
      localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(queue));
    } catch (err) {
      console.error('Failed to save pending sync queue:', err);
    }
  }

  private queueOp(op: Omit<PendingSyncOp, 'id' | 'timestamp'>) {
    const queue = this.getQueue();
    const filtered = queue.filter(q => !(q.collectionName === op.collectionName && q.docId === op.docId));
    const newOp: PendingSyncOp = {
      ...op,
      id: `op-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toISOString(),
    };
    filtered.push(newOp);
    this.saveQueue(filtered);
  }

  public async flushPendingQueue(): Promise<void> {
    if (!this.isOnlineState) return;
    const queue = this.getQueue();
    if (queue.length === 0) return;

    try {
      const batch = writeBatch(db);
      let opsCount = 0;

      for (const op of queue) {
        const docRef = doc(db, op.collectionName, op.docId);
        if (op.type === 'upsert' && op.data) {
          batch.set(docRef, sanitizeForFirestore(op.data), { merge: true });
          opsCount++;
        } else if (op.type === 'delete') {
          batch.delete(docRef);
          opsCount++;
        }
      }

      if (opsCount > 0) {
        await batch.commit();
      }
      this.saveQueue([]);
    } catch (err) {
      console.error('Error flushing sync queue:', err);
    }
  }

  // --- Real-time Local & Firestore Operations ---

  public syncTransactionUpsert(tx: Transaction) {
    const nowISO = new Date().toISOString();
    const rawData = {
      ...tx,
      updatedAt: (tx as any).updatedAt || nowISO,
    };
    const docData = sanitizeForFirestore(rawData);

    if (this.isOnlineState) {
      setDoc(doc(db, FIRESTORE_TX_COLLECTION, tx.id), docData, { merge: true }).catch(err => {
        console.warn('Failed direct firestore upsert for tx, queuing:', err);
        this.queueOp({ type: 'upsert', collectionName: FIRESTORE_TX_COLLECTION, docId: tx.id, data: docData });
      });
    } else {
      this.queueOp({ type: 'upsert', collectionName: FIRESTORE_TX_COLLECTION, docId: tx.id, data: docData });
    }
  }

  public syncTransactionDelete(txId: string) {
    if (this.isOnlineState) {
      deleteDoc(doc(db, FIRESTORE_TX_COLLECTION, txId)).catch(err => {
        console.warn('Failed direct firestore delete for tx, queuing:', err);
        this.queueOp({ type: 'delete', collectionName: FIRESTORE_TX_COLLECTION, docId: txId });
      });
    } else {
      this.queueOp({ type: 'delete', collectionName: FIRESTORE_TX_COLLECTION, docId: txId });
    }
  }

  public syncLoanUpsert(loan: LoanRecord) {
    const nowISO = new Date().toISOString();
    const rawData = {
      ...loan,
      updatedAt: (loan as any).updatedAt || nowISO,
    };
    const docData = sanitizeForFirestore(rawData);

    if (this.isOnlineState) {
      setDoc(doc(db, FIRESTORE_LOAN_COLLECTION, loan.id), docData, { merge: true }).catch(err => {
        console.warn('Failed direct firestore upsert for loan, queuing:', err);
        this.queueOp({ type: 'upsert', collectionName: FIRESTORE_LOAN_COLLECTION, docId: loan.id, data: docData });
      });
    } else {
      this.queueOp({ type: 'upsert', collectionName: FIRESTORE_LOAN_COLLECTION, docId: loan.id, data: docData });
    }
  }

  public syncLoanDelete(loanId: string) {
    if (this.isOnlineState) {
      deleteDoc(doc(db, FIRESTORE_LOAN_COLLECTION, loanId)).catch(err => {
        console.warn('Failed direct firestore delete for loan, queuing:', err);
        this.queueOp({ type: 'delete', collectionName: FIRESTORE_LOAN_COLLECTION, docId: loanId });
      });
    } else {
      this.queueOp({ type: 'delete', collectionName: FIRESTORE_LOAN_COLLECTION, docId: loanId });
    }
  }

  // --- Initial Setup & Synchronization Engine ---

  public async init(
    onTransactionsUpdate: (txs: Transaction[]) => void,
    onLoansUpdate: (loans: LoanRecord[]) => void
  ): Promise<void> {
    this.onTransactionsUpdateCb = onTransactionsUpdate;
    this.onLoansUpdateCb = onLoansUpdate;

    if (!this.isOnlineState) {
      this.setStatus('offline');
      return;
    }

    this.setStatus('syncing');

    try {
      this.setupRealtimeListeners();
      await this.flushPendingQueue();
      await this.runFullSync();
      this.setStatus('synced');
    } catch (err) {
      console.error('Initialization sync failed:', err);
      this.setStatus('error');
    }
  }

  public async runFullSync(): Promise<{ txs: Transaction[]; loans: LoanRecord[] }> {
    if (!this.isOnlineState) {
      return {
        txs: loadStoredTransactions(),
        loans: loadStoredLoans(),
      };
    }

    // 1. Fetch Remote Transactions
    const txSnap = await getDocs(collection(db, FIRESTORE_TX_COLLECTION));
    let remoteTxs: Transaction[] = [];
    txSnap.forEach(d => {
      remoteTxs.push(d.data() as Transaction);
    });

    const localTxs = loadStoredTransactions();

    if (remoteTxs.length === 0 && localTxs.length > 0) {
      // Seed initial local transactions to Firestore if remote is brand new
      const batch = writeBatch(db);
      localTxs.forEach(tx => {
        const docRef = doc(db, FIRESTORE_TX_COLLECTION, tx.id);
        batch.set(docRef, sanitizeForFirestore({ ...tx, updatedAt: (tx as any).updatedAt || new Date().toISOString() }), { merge: true });
      });
      await batch.commit().catch(e => console.warn('Batch seed txs failed:', e));
      remoteTxs = localTxs;
    }

    remoteTxs.sort((a, b) => {
      return new Date(b.date + ' ' + (b.time || '00:00')).getTime() - new Date(a.date + ' ' + (a.time || '00:00')).getTime();
    });

    saveTransactionsToStorage(remoteTxs, 'Cloud Sync');
    if (this.onTransactionsUpdateCb) {
      this.onTransactionsUpdateCb(remoteTxs);
    }

    // 2. Fetch Remote Loans
    const loanSnap = await getDocs(collection(db, FIRESTORE_LOAN_COLLECTION));
    let remoteLoans: LoanRecord[] = [];
    loanSnap.forEach(d => {
      remoteLoans.push(d.data() as LoanRecord);
    });

    const localLoans = loadStoredLoans();

    if (remoteLoans.length === 0 && localLoans.length > 0) {
      // Seed initial local loans to Firestore if remote is brand new
      const batch = writeBatch(db);
      localLoans.forEach(l => {
        const docRef = doc(db, FIRESTORE_LOAN_COLLECTION, l.id);
        batch.set(docRef, sanitizeForFirestore({ ...l, updatedAt: (l as any).updatedAt || new Date().toISOString() }), { merge: true });
      });
      await batch.commit().catch(e => console.warn('Batch seed loans failed:', e));
      remoteLoans = localLoans;
    }

    saveStoredLoans(remoteLoans);
    if (this.onLoansUpdateCb) {
      this.onLoansUpdateCb(remoteLoans);
    }

    this.isInitialSyncComplete = true;
    return { txs: remoteTxs, loans: remoteLoans };
  }

  // --- Real-time Listeners for Multi-device Synchronization ---

  public setupRealtimeListeners() {
    if (!this.isOnlineState) return;

    if (this.unsubscribeTxs) this.unsubscribeTxs();
    if (this.unsubscribeLoans) this.unsubscribeLoans();

    // 1. Transactions Listener - direct Firestore source of truth
    this.unsubscribeTxs = onSnapshot(collection(db, FIRESTORE_TX_COLLECTION), (snapshot) => {
      if (!snapshot.empty) {
        const updatedTxs: Transaction[] = snapshot.docs.map(docSnap => docSnap.data() as Transaction);
        updatedTxs.sort((a, b) => {
          return new Date(b.date + ' ' + (b.time || '00:00')).getTime() - new Date(a.date + ' ' + (a.time || '00:00')).getTime();
        });
        saveTransactionsToStorage(updatedTxs, 'Realtime Cloud Sync');
        if (this.onTransactionsUpdateCb) {
          this.onTransactionsUpdateCb(updatedTxs);
        }
      }
    }, (err) => {
      console.warn('Realtime txs listener error:', err);
    });

    // 2. Loans Listener - direct Firestore source of truth
    this.unsubscribeLoans = onSnapshot(collection(db, FIRESTORE_LOAN_COLLECTION), (snapshot) => {
      if (!snapshot.empty) {
        const updatedLoans: LoanRecord[] = snapshot.docs.map(docSnap => docSnap.data() as LoanRecord);
        saveStoredLoans(updatedLoans);
        if (this.onLoansUpdateCb) {
          this.onLoansUpdateCb(updatedLoans);
        }
      }
    }, (err) => {
      console.warn('Realtime loans listener error:', err);
    });
  }

  public destroy() {
    if (this.unsubscribeTxs) this.unsubscribeTxs();
    if (this.unsubscribeLoans) this.unsubscribeLoans();
  }
}

export const salesExpensesSync = new SalesExpensesSyncService();
