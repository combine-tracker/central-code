import React, { useState, useEffect, useCallback } from 'react';
import { Transaction, TransactionType, LoanRecord } from './types';
import {
  loadStoredTransactions,
  saveTransactionsToStorage,
  loadStoredLoans,
  saveStoredLoans,
  getLastAutoSaveTime,
} from './utils/storage';
import { salesExpensesSync } from './services/salesExpensesSync';

import { Header, TabType } from './components/Header';
import { VerticalNav } from './components/VerticalNav';
import { SalesView } from './components/SalesView';
import { ExpensesView } from './components/ExpensesView';
import { CashMonitoringView } from './components/CashMonitoringView';
import { LoansView } from './components/LoansView';
import { CreditMonitoringView } from './components/CreditMonitoringView';
import { MonthlySoaView } from './components/MonthlySoaView';
import { DeepSearch } from './components/DeepSearch';
import { AddTransactionModal } from './components/AddTransactionModal';
import { ExitConfirmationModal } from './components/ExitConfirmationModal';

interface SalesExpensesModuleProps {
  onExitModule?: () => void;
}

export const SalesExpensesModule: React.FC<SalesExpensesModuleProps> = ({ onExitModule }) => {
  const [transactions, setTransactions] = useState<Transaction[]>(() => loadStoredTransactions());
  const [loans, setLoans] = useState<LoanRecord[]>(() => loadStoredLoans());
  const [activeTab, setActiveTab] = useState<TabType>('cash-monitoring');

  const [lastAutoSave, setLastAutoSave] = useState<string | null>(() => getLastAutoSaveTime());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [modalInitialType, setModalInitialType] = useState<TransactionType>('sales');
  const [modalInitialCategory, setModalInitialCategory] = useState<string>('Cash In');
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 3000);
  }, []);

  // Initialize Firebase Cloud Synchronization Engine
  useEffect(() => {
    salesExpensesSync.init(
      (remoteTxs) => setTransactions(remoteTxs),
      (remoteLoans) => setLoans(remoteLoans)
    );

    return () => {
      salesExpensesSync.destroy();
    };
  }, []);

  // Handler: Save Transaction (Create or Edit)
  const handleSaveTransaction = (txData: Omit<Transaction, 'id' | 'createdAt'>, existingId?: string) => {
    const nowISO = new Date().toISOString();

    if (existingId) {
      const updatedTx: Transaction = {
        ...txData,
        id: existingId,
        createdAt: transactions.find((t) => t.id === existingId)?.createdAt || nowISO,
        updatedAt: nowISO,
      };

      const updatedList = transactions.map((t) => (t.id === existingId ? updatedTx : t));
      setTransactions(updatedList);
      const saveTime = saveTransactionsToStorage(updatedList, `Updated item ${existingId}`);
      setLastAutoSave(saveTime);
      salesExpensesSync.syncTransactionUpsert(updatedTx);
      showToast(`Updated transaction entry.`);
    } else {
      const newTx: Transaction = {
        ...txData,
        id: `tx-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        createdAt: nowISO,
        updatedAt: nowISO,
      };

      const updatedList = [newTx, ...transactions];
      setTransactions(updatedList);
      const saveTime = saveTransactionsToStorage(updatedList, `Added new entry ${newTx.category}`);
      setLastAutoSave(saveTime);
      salesExpensesSync.syncTransactionUpsert(newTx);
      showToast(`Saved new ${newTx.type === 'sales' ? 'Sales' : 'Expense'} entry (${newTx.category})`);
    }

    setIsAddModalOpen(false);
    setEditingTransaction(null);
  };

  // Handler: Delete Transaction
  const handleDeleteTransaction = (txId: string) => {
    if (window.confirm('Are you sure you want to delete this transaction entry?')) {
      const updatedList = transactions.filter((t) => t.id !== txId);
      setTransactions(updatedList);
      const saveTime = saveTransactionsToStorage(updatedList, `Deleted item ${txId}`);
      setLastAutoSave(saveTime);
      salesExpensesSync.syncTransactionDelete(txId);
      showToast('Deleted transaction record.');
    }
  };

  // Handler: Open Modal with Pre-filled Defaults
  const handleOpenAddModal = (type: TransactionType = 'sales', category = 'Cash In') => {
    setEditingTransaction(null);
    setModalInitialType(type);
    setModalInitialCategory(category);
    setIsAddModalOpen(true);
  };

  const handleEditClick = (tx: Transaction) => {
    setEditingTransaction(tx);
    setIsAddModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans antialiased selection:bg-indigo-500 selection:text-white">
      
      {/* Top App Header with Auto-save & Cloud Sync status */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        lastAutoSave={lastAutoSave}
        totalRecordsCount={transactions.length}
        onQuickAddClick={() => handleOpenAddModal('sales', 'Cash In')}
        onExitApp={() => setIsExitModalOpen(true)}
      />

      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-bold px-4 py-2.5 rounded-xl shadow-2xl border border-slate-700 dark:border-slate-200 animate-bounce">
          {toastMessage}
        </div>
      )}

      {/* Main Container Layout (Vertical Nav + Content Pane) */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Vertical Navigation Menu (3 Columns on Large Screens) */}
          <aside className="lg:col-span-3">
            <VerticalNav activeTab={activeTab} setActiveTab={setActiveTab} />
          </aside>

          {/* Right Content Tab Active View Pane (9 Columns) */}
          <section className="lg:col-span-9 space-y-6">
            
            {activeTab === 'cash-monitoring' && (
              <CashMonitoringView
                transactions={transactions}
                loans={loans}
                onNavigateToLoans={() => setActiveTab('loans')}
                onShowToast={showToast}
              />
            )}

            {activeTab === 'sales' && (
              <SalesView
                transactions={transactions}
                onOpenAddModal={(cat) => handleOpenAddModal('sales', cat || 'Cash In')}
                onEditTransaction={handleEditClick}
                onDeleteTransaction={handleDeleteTransaction}
              />
            )}

            {activeTab === 'expenses' && (
              <ExpensesView
                transactions={transactions}
                onOpenAddModal={(cat) => handleOpenAddModal('expense', cat || 'Food')}
                onEditTransaction={handleEditClick}
                onDeleteTransaction={handleDeleteTransaction}
              />
            )}

            {activeTab === 'loans' && (
              <LoansView
                loans={loans}
                onUpdateLoans={(updatedLoans) => setLoans(updatedLoans)}
                onShowToast={showToast}
              />
            )}

            {activeTab === 'credits' && (
              <CreditMonitoringView onShowToast={showToast} />
            )}

            {activeTab === 'soa' && (
              <MonthlySoaView transactions={transactions} loans={loans} />
            )}

            {activeTab === 'search' && (
              <DeepSearch
                transactions={transactions}
                onEditTransaction={handleEditClick}
                onDeleteTransaction={handleDeleteTransaction}
              />
            )}

          </section>

        </div>
      </main>

      {/* Add / Edit Transaction Modal */}
      <AddTransactionModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleSaveTransaction}
        initialType={modalInitialType}
        initialCategory={modalInitialCategory}
        editingTransaction={editingTransaction}
      />

      {/* Unified Exit Confirmation Modal */}
      <ExitConfirmationModal
        isOpen={isExitModalOpen}
        onClose={() => setIsExitModalOpen(false)}
        onConfirmExit={() => {
          setIsExitModalOpen(false);
          if (onExitModule) {
            onExitModule();
          }
        }}
      />

    </div>
  );
};
