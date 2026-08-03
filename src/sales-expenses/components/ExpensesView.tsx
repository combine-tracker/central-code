import React, { useState, useMemo } from 'react';
import { TrendingDown, PlusCircle, Calendar, Download } from 'lucide-react';
import { Transaction } from '../types';
import { DEFAULT_EXPENSE_CATEGORIES } from '../constants';
import { TransactionAccordion } from './TransactionAccordion';
import { formatCurrency, exportToCSV } from '../utils/storage';

interface ExpensesViewProps {
  transactions: Transaction[];
  onOpenAddModal: (category?: string) => void;
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (txId: string) => void;
}

export const ExpensesView: React.FC<ExpensesViewProps> = ({
  transactions,
  onOpenAddModal,
  onEditTransaction,
  onDeleteTransaction,
}) => {
  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  });

  const expenseTransactions = useMemo(() => {
    return transactions.filter(t => t.type === 'expense');
  }, [transactions]);

  const filteredExpenses = useMemo(() => {
    if (!selectedMonth) return expenseTransactions;
    return expenseTransactions.filter(t => t.date.startsWith(selectedMonth));
  }, [expenseTransactions, selectedMonth]);

  const totalExpenseForMonth = useMemo(() => {
    return filteredExpenses.reduce((sum, t) => sum + t.amount, 0);
  }, [filteredExpenses]);

  const categoryGroups = useMemo(() => {
    return DEFAULT_EXPENSE_CATEGORIES.map(cat => {
      const catTxs = filteredExpenses.filter(t => t.category === cat.name);
      const catTotal = catTxs.reduce((sum, t) => sum + t.amount, 0);
      return {
        category: cat.name,
        total: catTotal,
        count: catTxs.length,
        transactions: catTxs,
      };
    });
  }, [filteredExpenses]);

  const handleExportCSV = () => {
    exportToCSV(filteredExpenses, `expenses_export_${selectedMonth}`);
  };

  return (
    <div className="space-y-6">

      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-rose-200/80 dark:border-rose-900/40 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400 shrink-0">
            <TrendingDown className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              Expenses & Cash Out Outflows
              <span className="text-xs px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 font-semibold">
                Outflow Records
              </span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Log store supplies, meals, utility bills, inventory purchases, and miscellaneous cash out.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenAddModal('Food')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-rose-500/20 transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ Log Expense</span>
          </button>
        </div>
      </div>

      {/* Month Picker & Summary Total */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Calendar className="w-4 h-4 text-rose-500" />
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">Select Month:</span>
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-xs focus:ring-2 focus:ring-rose-500 focus:outline-none"
          />
        </div>

        <div className="text-left sm:text-right">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Total Expenses ({selectedMonth})
          </span>
          <span className="text-2xl sm:text-3xl font-black text-rose-600 dark:text-rose-400">
            {formatCurrency(totalExpenseForMonth)}
          </span>
        </div>
      </div>

      {/* Accordion Categories */}
      <TransactionAccordion
        groups={categoryGroups}
        type="expense"
        onEditTransaction={onEditTransaction}
        onDeleteTransaction={onDeleteTransaction}
        onQuickAddForCategory={(cat) => onOpenAddModal(cat)}
      />

    </div>
  );
};
