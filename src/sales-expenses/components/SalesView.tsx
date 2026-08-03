import React, { useState, useMemo } from 'react';
import { TrendingUp, PlusCircle, ArrowDownLeft, Calendar, FileSpreadsheet, Download } from 'lucide-react';
import { Transaction } from '../types';
import { DEFAULT_SALES_CATEGORIES } from '../constants';
import { TransactionAccordion } from './TransactionAccordion';
import { formatCurrency, exportToCSV } from '../utils/storage';

interface SalesViewProps {
  transactions: Transaction[];
  onOpenAddModal: (category?: string) => void;
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (txId: string) => void;
}

export const SalesView: React.FC<SalesViewProps> = ({
  transactions,
  onOpenAddModal,
  onEditTransaction,
  onDeleteTransaction,
}) => {
  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  });

  const salesTransactions = useMemo(() => {
    return transactions.filter(t => t.type === 'sales');
  }, [transactions]);

  const filteredSales = useMemo(() => {
    if (!selectedMonth) return salesTransactions;
    return salesTransactions.filter(t => t.date.startsWith(selectedMonth));
  }, [salesTransactions, selectedMonth]);

  const totalSalesForMonth = useMemo(() => {
    return filteredSales.reduce((sum, t) => sum + t.amount, 0);
  }, [filteredSales]);

  const categoryGroups = useMemo(() => {
    return DEFAULT_SALES_CATEGORIES.map(cat => {
      const catTxs = filteredSales.filter(t => t.category === cat.name);
      const catTotal = catTxs.reduce((sum, t) => sum + t.amount, 0);
      return {
        category: cat.name,
        total: catTotal,
        count: catTxs.length,
        transactions: catTxs,
      };
    });
  }, [filteredSales]);

  const handleExportCSV = () => {
    exportToCSV(filteredSales, `sales_export_${selectedMonth}`);
  };

  return (
    <div className="space-y-6">

      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-emerald-200/80 dark:border-emerald-900/40 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              Sales & Cash In Inflows
              <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-semibold">
                Inflow Records
              </span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Log daily sales revenue, GCash cash-in payments, Smart load, and store income.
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
            onClick={() => onOpenAddModal('Cash In')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-500/20 transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ Log Sales</span>
          </button>
        </div>
      </div>

      {/* Month Picker & Summary Total */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Calendar className="w-4 h-4 text-emerald-500" />
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">Select Month:</span>
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>

        <div className="text-left sm:text-right">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Total Sales ({selectedMonth})
          </span>
          <span className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">
            {formatCurrency(totalSalesForMonth)}
          </span>
        </div>
      </div>

      {/* Accordion Categories */}
      <TransactionAccordion
        groups={categoryGroups}
        type="sales"
        onEditTransaction={onEditTransaction}
        onDeleteTransaction={onDeleteTransaction}
        onQuickAddForCategory={(cat) => onOpenAddModal(cat)}
      />

    </div>
  );
};
