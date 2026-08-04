import React, { useState, useEffect, useRef } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Batch, SaleEntry, ExpenseEntry, BatchSettlementSummary } from './types';
import { INITIAL_BATCHES, INITIAL_SALES, INITIAL_EXPENSES } from './data/initialData';
import { calculateBatchSettlement } from './utils/calculations';
import {
  saveSettingToFirestore,
  getCollectionDocs,
  COLLECTIONS,
  subscribePiggeryBatches,
  subscribePiggerySales,
  subscribePiggeryExpenses,
  subscribePiggeryActiveBatch,
  savePiggeryBatch,
  deletePiggeryBatch,
  savePiggerySale,
  deletePiggerySale,
  savePiggeryExpense,
  deletePiggeryExpense,
  savePiggeryActiveBatch,
  seedPiggeryIfEmpty,
} from '../services/firestore';
import { Header, NavTabType } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { StickySummaryFooter } from './components/StickySummaryFooter';
import { DashboardTab } from './components/DashboardTab';
import { BatchMonitoringTab } from './components/BatchMonitoringTab';
import { PiggeryExpensesTab } from './components/PiggeryExpensesTab';
import { PrintableVoucherTab } from './components/PrintableVoucherTab';
import { SettingsTab } from './components/SettingsTab';
import { NewBatchModal } from './components/NewBatchModal';

interface PiggeryTrackerModuleProps {
  onExitModule?: () => void;
}

const STORAGE_KEYS = {
  BATCHES: 'piggery_tracker_batches_v1',
  SALES: 'piggery_tracker_sales_v1',
  EXPENSES: 'piggery_tracker_expenses_v1',
  ACTIVE_BATCH: 'piggery_tracker_active_batch_v1',
};

// Safe merger function to guarantee no entries are lost when merging local and cloud/storage states
function mergeById<T extends { id: string }>(current: T[], incoming: T[]): T[] {
  const map = new Map<string, T>();
  if (Array.isArray(incoming)) {
    incoming.forEach((item) => {
      if (item && item.id) map.set(item.id, item);
    });
  }
  if (Array.isArray(current)) {
    current.forEach((item) => {
      if (item && item.id) map.set(item.id, item);
    });
  }
  return Array.from(map.values());
}

export const PiggeryTrackerModule: React.FC<PiggeryTrackerModuleProps> = ({ onExitModule }) => {
  const isLoadedFromCloud = useRef(false);

  // State Initialization from Local Storage
  const [batches, setBatches] = useState<Batch[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.BATCHES);
      return saved ? JSON.parse(saved) : INITIAL_BATCHES;
    } catch {
      return INITIAL_BATCHES;
    }
  });

  const [sales, setSales] = useState<SaleEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SALES);
      return saved ? JSON.parse(saved) : INITIAL_SALES;
    } catch {
      return INITIAL_SALES;
    }
  });

  const [expenses, setExpenses] = useState<ExpenseEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.EXPENSES);
      return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
    } catch {
      return INITIAL_EXPENSES;
    }
  });

  const [activeBatchId, setActiveBatchId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ACTIVE_BATCH);
      return saved || 'batch-01';
    } catch {
      return 'batch-01';
    }
  });

  const [activeTab, setActiveTab] = useState<NavTabType>('dashboard');
  const [isNewBatchModalOpen, setIsNewBatchModalOpen] = useState<boolean>(false);

  // Real-time Firestore Collection Synchronization
  useEffect(() => {
    let unsubs: (() => void)[] = [];

    // 1. Subscribe to piggery_batches collection
    unsubs.push(
      subscribePiggeryBatches((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setBatches(data as Batch[]);
        }
      })
    );

    // 2. Subscribe to piggery_sales collection
    unsubs.push(
      subscribePiggerySales((data) => {
        if (Array.isArray(data)) {
          setSales(data as SaleEntry[]);
        }
      })
    );

    // 3. Subscribe to piggery_expenses collection
    unsubs.push(
      subscribePiggeryExpenses((data) => {
        if (Array.isArray(data)) {
          setExpenses(data as ExpenseEntry[]);
        }
      })
    );

    // 4. Subscribe to piggery_settings active_batch
    unsubs.push(
      subscribePiggeryActiveBatch((batchId) => {
        if (batchId) {
          setActiveBatchId(batchId);
        }
      })
    );

    // Legacy doc listener for backwards compatibility
    const docRef = doc(db, COLLECTIONS.SETTINGS, 'piggery_tracker_backup_state');
    const legacyUnsub = onSnapshot(
      docRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          if (data && data.value) {
            const val = data.value;
            if (Array.isArray(val.batches) && val.batches.length > 0) {
              setBatches((prev) => mergeById(prev, val.batches));
            }
            if (Array.isArray(val.sales)) {
              setSales((prev) => mergeById(prev, val.sales));
            }
            if (Array.isArray(val.expenses)) {
              setExpenses((prev) => mergeById(prev, val.expenses));
            }
            if (val.activeBatchId) {
              setActiveBatchId(val.activeBatchId);
            }
          }
        }
        isLoadedFromCloud.current = true;
      },
      (err) => {
        console.warn('Real-time backup listener error for Piggery Tracker:', err);
        isLoadedFromCloud.current = true;
      }
    );
    unsubs.push(legacyUnsub);

    // Seed initial data if Firestore collections are empty
    seedPiggeryIfEmpty(INITIAL_BATCHES, INITIAL_SALES, INITIAL_EXPENSES, INITIAL_BATCHES[0]?.id || 'batch-01').catch(
      (e) => console.warn('Piggery seeding deferred:', e)
    );

    return () => {
      unsubs.forEach((unsub) => unsub());
    };
  }, []);

  // Save to Local Storage and Firestore whenever data changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.BATCHES, JSON.stringify(batches));
      localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales));
      localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
      localStorage.setItem(STORAGE_KEYS.ACTIVE_BATCH, activeBatchId);

      if (isLoadedFromCloud.current) {
        saveSettingToFirestore('piggery_tracker_backup_state', {
          batches,
          sales,
          expenses,
          activeBatchId,
        }).catch((e) => console.error('Error saving piggery state to Firestore', e));
      }
    } catch {
      // ignore storage errors
    }
  }, [batches, sales, expenses, activeBatchId]);

  // Ensure activeBatchId is valid
  useEffect(() => {
    if (batches.length > 0 && !batches.some((b) => b.id === activeBatchId)) {
      setActiveBatchId(batches[0].id);
    }
  }, [batches, activeBatchId]);

  // Sync state from storage on external updates (e.g. file import) without dropping existing state
  const refreshFromStorage = () => {
    try {
      const savedBatches = localStorage.getItem(STORAGE_KEYS.BATCHES);
      if (savedBatches) {
        const parsed = JSON.parse(savedBatches);
        if (Array.isArray(parsed)) setBatches((prev) => mergeById(prev, parsed));
      }

      const savedSales = localStorage.getItem(STORAGE_KEYS.SALES);
      if (savedSales) {
        const parsed = JSON.parse(savedSales);
        if (Array.isArray(parsed)) setSales((prev) => mergeById(prev, parsed));
      }

      const savedExpenses = localStorage.getItem(STORAGE_KEYS.EXPENSES);
      if (savedExpenses) {
        const parsed = JSON.parse(savedExpenses);
        if (Array.isArray(parsed)) setExpenses((prev) => mergeById(prev, parsed));
      }

      const savedActiveBatch = localStorage.getItem(STORAGE_KEYS.ACTIVE_BATCH);
      if (savedActiveBatch) setActiveBatchId(savedActiveBatch);
    } catch (e) {
      console.error('Error refreshing storage in PiggeryTrackerModule', e);
    }
  };

  useEffect(() => {
    const handleStorageUpdate = () => {
      refreshFromStorage();
    };

    window.addEventListener('piggery_data_updated', handleStorageUpdate);
    window.addEventListener('storage', handleStorageUpdate);
    return () => {
      window.removeEventListener('piggery_data_updated', handleStorageUpdate);
      window.removeEventListener('storage', handleStorageUpdate);
    };
  }, []);

  // CRUD Handlers - Batches
  const handleAddBatch = (newBatchData: Omit<Batch, 'id' | 'createdAt'>) => {
    const newBatch: Batch = {
      ...newBatchData,
      id: `batch-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setBatches((prev) => [newBatch, ...prev]);
    setActiveBatchId(newBatch.id);
    savePiggeryBatch(newBatch).catch(console.error);
    savePiggeryActiveBatch(newBatch.id).catch(console.error);
  };

  const handleUpdateBatch = (updatedBatch: Batch) => {
    setBatches((prev) => prev.map((b) => (b.id === updatedBatch.id ? updatedBatch : b)));
    savePiggeryBatch(updatedBatch).catch(console.error);
  };

  const handleDeleteBatch = (id: string) => {
    setBatches((prev) => prev.filter((b) => b.id !== id));
    setSales((prev) => prev.filter((s) => s.batchId !== id));
    setExpenses((prev) => prev.filter((e) => e.batchId !== id));
    deletePiggeryBatch(id).catch(console.error);
  };

  // CRUD Handlers - Sales
  const handleAddSale = (newSaleData: Omit<SaleEntry, 'id' | 'createdAt'>) => {
    const targetBatchId = newSaleData.batchId || activeBatchId || 'batch-01';
    const newSale: SaleEntry = {
      ...newSaleData,
      batchId: targetBatchId,
      id: `sale-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      createdAt: new Date().toISOString(),
    };
    setSales((prev) => [newSale, ...prev]);
    setActiveBatchId(targetBatchId);
    savePiggerySale(newSale).catch(console.error);
    savePiggeryActiveBatch(targetBatchId).catch(console.error);

    try {
      const savedSales = JSON.parse(localStorage.getItem(STORAGE_KEYS.SALES) || '[]');
      const updatedSales = [newSale, ...savedSales.filter((s: any) => s.id !== newSale.id)];
      localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(updatedSales));
      localStorage.setItem(STORAGE_KEYS.ACTIVE_BATCH, targetBatchId);
    } catch (e) {
      console.error('Error saving sale to localStorage synchronously', e);
    }
  };

  const handleUpdateSale = (id: string, updatedSaleData: Omit<SaleEntry, 'id' | 'createdAt'>) => {
    const updatedSale: SaleEntry = {
      ...updatedSaleData,
      id,
      createdAt: sales.find((s) => s.id === id)?.createdAt || new Date().toISOString(),
    };
    setSales((prev) =>
      prev.map((s) => (s.id === id ? updatedSale : s))
    );
    savePiggerySale(updatedSale).catch(console.error);
  };

  const handleDeleteSale = (id: string) => {
    setSales((prev) => prev.filter((s) => s.id !== id));
    deletePiggerySale(id).catch(console.error);
  };

  // CRUD Handlers - Expenses
  const handleAddExpense = (newExpenseData: Omit<ExpenseEntry, 'id' | 'createdAt'>) => {
    const targetBatchId = newExpenseData.batchId || activeBatchId || 'batch-01';
    const newExpense: ExpenseEntry = {
      ...newExpenseData,
      batchId: targetBatchId,
      id: `exp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      createdAt: new Date().toISOString(),
    };
    setExpenses((prev) => [newExpense, ...prev]);
    setActiveBatchId(targetBatchId);
    savePiggeryExpense(newExpense).catch(console.error);
    savePiggeryActiveBatch(targetBatchId).catch(console.error);

    try {
      const savedExpenses = JSON.parse(localStorage.getItem(STORAGE_KEYS.EXPENSES) || '[]');
      const updatedExpenses = [newExpense, ...savedExpenses.filter((e: any) => e.id !== newExpense.id)];
      localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(updatedExpenses));
      localStorage.setItem(STORAGE_KEYS.ACTIVE_BATCH, targetBatchId);
    } catch (e) {
      console.error('Error saving expense to localStorage synchronously', e);
    }
  };

  const handleUpdateExpense = (id: string, updatedData: Omit<ExpenseEntry, 'id' | 'createdAt'>) => {
    const updatedExpense: ExpenseEntry = {
      ...updatedData,
      id,
      createdAt: expenses.find((e) => e.id === id)?.createdAt || new Date().toISOString(),
    };
    setExpenses((prev) =>
      prev.map((e) => (e.id === id ? updatedExpense : e))
    );
    savePiggeryExpense(updatedExpense).catch(console.error);
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    deletePiggeryExpense(id).catch(console.error);
  };

  // Demo Data Reset
  const handleResetToDefaults = () => {
    setBatches(INITIAL_BATCHES);
    setSales(INITIAL_SALES);
    setExpenses(INITIAL_EXPENSES);
    setActiveBatchId(INITIAL_BATCHES[0].id);

    try {
      localStorage.setItem(STORAGE_KEYS.BATCHES, JSON.stringify(INITIAL_BATCHES));
      localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(INITIAL_SALES));
      localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(INITIAL_EXPENSES));
      localStorage.setItem(STORAGE_KEYS.ACTIVE_BATCH, INITIAL_BATCHES[0].id);
      saveSettingToFirestore('piggery_tracker_backup_state', {
        batches: INITIAL_BATCHES,
        sales: INITIAL_SALES,
        expenses: INITIAL_EXPENSES,
        activeBatchId: INITIAL_BATCHES[0].id,
      });
      seedPiggeryIfEmpty(INITIAL_BATCHES, INITIAL_SALES, INITIAL_EXPENSES, INITIAL_BATCHES[0].id);
    } catch {
      // ignore
    }
  };

  // Current Batch Summary
  const activeBatch = batches.find((b) => b.id === activeBatchId) || batches[0];
  const activeSales = sales.filter((s) => s.batchId === activeBatchId);
  const activeExpenses = expenses.filter((e) => e.batchId === activeBatchId);

  const summary: BatchSettlementSummary = calculateBatchSettlement(
    activeBatchId,
    activeSales,
    activeExpenses
  );

  return (
    <div className="min-h-screen bg-[#E8EFE9] dark:bg-[#1A2218] text-[#3A352F] dark:text-[#E5E1D8] pb-24 md:pb-12 flex flex-col font-sans">
      
      {/* Header */}
      <Header
        batches={batches}
        activeBatchId={activeBatchId}
        activeTab={activeTab}
        onSelectBatch={(id) => setActiveBatchId(id)}
        onTabChange={(tab) => setActiveTab(tab)}
        onSelectTab={(tab) => setActiveTab(tab)}
        onOpenNewBatchModal={() => setIsNewBatchModalOpen(true)}
        onOpenPrintModal={() => setActiveTab('voucher')}
        onExitModule={onExitModule}
      />

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-6">
        
        {activeTab === 'dashboard' && (
          <DashboardTab
            batches={batches}
            sales={sales}
            expenses={expenses}
            activeBatchId={activeBatchId}
            onSelectBatch={(id) => setActiveBatchId(id)}
            onNavigateToMonitoring={() => setActiveTab('monitoring')}
            onNavigateToExpenses={() => setActiveTab('expenses')}
            onNavigateToVoucher={() => setActiveTab('voucher')}
            onOpenNewBatchModal={() => setIsNewBatchModalOpen(true)}
          />
        )}

        {activeTab === 'monitoring' && (
          <BatchMonitoringTab
            batches={batches}
            sales={sales}
            expenses={expenses}
            activeBatchId={activeBatchId}
            onAddSale={handleAddSale}
            onUpdateSale={handleUpdateSale}
            onDeleteSale={handleDeleteSale}
          />
        )}

        {activeTab === 'expenses' && (
          <PiggeryExpensesTab
            batches={batches}
            expenses={expenses}
            sales={sales}
            activeBatchId={activeBatchId}
            onAddExpense={handleAddExpense}
            onUpdateExpense={handleUpdateExpense}
            onDeleteExpense={handleDeleteExpense}
          />
        )}

        {activeTab === 'voucher' && (
          <PrintableVoucherTab
            batches={batches}
            sales={sales}
            expenses={expenses}
            activeBatchId={activeBatchId}
            onUpdateBatch={handleUpdateBatch}
            onDeleteBatch={handleDeleteBatch}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsTab
            batches={batches}
            sales={sales}
            expenses={expenses}
            activeBatchId={activeBatchId}
            onSelectBatch={(id) => setActiveBatchId(id)}
            onAddBatch={handleAddBatch}
            onUpdateBatch={handleUpdateBatch}
            onDeleteBatch={handleDeleteBatch}
            onResetToDefaults={handleResetToDefaults}
            onOpenNewBatchModal={() => setIsNewBatchModalOpen(true)}
          />
        )}

      </main>

      {/* Sticky Mobile Summary Footer */}
      <StickySummaryFooter summary={summary} />

      {/* Bottom Mobile Navigation Bar */}
      <MobileBottomNav activeTab={activeTab} onTabChange={(tab) => setActiveTab(tab)} />

      {/* New Batch Modal */}
      {isNewBatchModalOpen && (
        <NewBatchModal
          onAddBatch={handleAddBatch}
          onClose={() => setIsNewBatchModalOpen(false)}
        />
      )}

    </div>
  );
};

export default PiggeryTrackerModule;
