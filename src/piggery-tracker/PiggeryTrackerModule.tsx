import React, { useState, useEffect } from 'react';
import { Batch, SaleEntry, ExpenseEntry, BatchSettlementSummary } from './types';
import { INITIAL_BATCHES, INITIAL_SALES, INITIAL_EXPENSES } from './data/initialData';
import { calculateBatchSettlement } from './utils/calculations';
import {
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

export const PiggeryTrackerModule: React.FC<PiggeryTrackerModuleProps> = ({ onExitModule }) => {
  // Direct State Initialization (Firestore syncs in real-time)
  const [batches, setBatches] = useState<Batch[]>(INITIAL_BATCHES);
  const [sales, setSales] = useState<SaleEntry[]>(INITIAL_SALES);
  const [expenses, setExpenses] = useState<ExpenseEntry[]>(INITIAL_EXPENSES);
  const [activeBatchId, setActiveBatchId] = useState<string>('batch-01');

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

    // Seed initial data if Firestore collections are empty on first run
    seedPiggeryIfEmpty(INITIAL_BATCHES, INITIAL_SALES, INITIAL_EXPENSES, INITIAL_BATCHES[0]?.id || 'batch-01').catch(
      (e) => console.warn('Piggery seeding deferred:', e)
    );

    return () => {
      unsubs.forEach((unsub) => unsub());
    };
  }, []);

  // Ensure activeBatchId is valid
  useEffect(() => {
    if (batches.length > 0 && !batches.some((b) => b.id === activeBatchId)) {
      setActiveBatchId(batches[0].id);
    }
  }, [batches, activeBatchId]);

  // CRUD Handlers - Batches
  const handleAddBatch = (newBatchData: Omit<Batch, 'id' | 'createdAt'>) => {
    if (!navigator.onLine) {
      alert('You are currently offline. Data entry is disabled when offline to maintain Firestore cloud sync.');
      return;
    }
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
    if (!navigator.onLine) {
      alert('You are currently offline. Changes are disabled when offline.');
      return;
    }
    setBatches((prev) => prev.map((b) => (b.id === updatedBatch.id ? updatedBatch : b)));
    savePiggeryBatch(updatedBatch).catch(console.error);
  };

  const handleDeleteBatch = (id: string) => {
    if (!navigator.onLine) {
      alert('You are currently offline. Deletions are disabled when offline.');
      return;
    }
    setBatches((prev) => prev.filter((b) => b.id !== id));
    setSales((prev) => prev.filter((s) => s.batchId !== id));
    setExpenses((prev) => prev.filter((e) => e.batchId !== id));

    // Delete batch, associated sales and expenses from Firestore
    deletePiggeryBatch(id).catch(console.error);
    sales.filter((s) => s.batchId === id).forEach((s) => deletePiggerySale(s.id).catch(console.error));
    expenses.filter((e) => e.batchId === id).forEach((e) => deletePiggeryExpense(e.id).catch(console.error));
  };

  // CRUD Handlers - Sales
  const handleAddSale = (newSaleData: Omit<SaleEntry, 'id' | 'createdAt'>) => {
    if (!navigator.onLine) {
      alert('You are currently offline. Data entry is disabled when offline to maintain Firestore cloud sync.');
      return;
    }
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
  };

  const handleUpdateSale = (id: string, updatedSaleData: Omit<SaleEntry, 'id' | 'createdAt'>) => {
    if (!navigator.onLine) {
      alert('You are currently offline. Changes are disabled when offline.');
      return;
    }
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
    if (!navigator.onLine) {
      alert('You are currently offline. Deletions are disabled when offline.');
      return;
    }
    setSales((prev) => prev.filter((s) => s.id !== id));
    deletePiggerySale(id).catch(console.error);
  };

  // CRUD Handlers - Expenses
  const handleAddExpense = (newExpenseData: Omit<ExpenseEntry, 'id' | 'createdAt'>) => {
    if (!navigator.onLine) {
      alert('You are currently offline. Data entry is disabled when offline to maintain Firestore cloud sync.');
      return;
    }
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
  };

  const handleUpdateExpense = (id: string, updatedData: Omit<ExpenseEntry, 'id' | 'createdAt'>) => {
    if (!navigator.onLine) {
      alert('You are currently offline. Changes are disabled when offline.');
      return;
    }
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
    if (!navigator.onLine) {
      alert('You are currently offline. Deletions are disabled when offline.');
      return;
    }
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    deletePiggeryExpense(id).catch(console.error);
  };

  // Demo Data Reset
  const handleResetToDefaults = async () => {
    if (!navigator.onLine) {
      alert('You are currently offline. Resetting is disabled when offline.');
      return;
    }
    setBatches(INITIAL_BATCHES);
    setSales(INITIAL_SALES);
    setExpenses(INITIAL_EXPENSES);
    setActiveBatchId(INITIAL_BATCHES[0].id);

    try {
      for (const b of INITIAL_BATCHES) {
        await savePiggeryBatch(b);
      }
      for (const s of INITIAL_SALES) {
        await savePiggerySale(s);
      }
      for (const e of INITIAL_EXPENSES) {
        await savePiggeryExpense(e);
      }
      await savePiggeryActiveBatch(INITIAL_BATCHES[0].id);
    } catch (e) {
      console.error('Error resetting piggery defaults', e);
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
