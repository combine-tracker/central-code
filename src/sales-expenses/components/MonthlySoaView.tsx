import React, { useState, useMemo } from 'react';
import { FileText, Download, Calendar, Printer, TrendingUp, TrendingDown, Scale, CheckCircle2 } from 'lucide-react';
import { Transaction, LoanRecord } from '../types';
import { formatCurrency, exportToCSV } from '../utils/storage';

interface MonthlySoaViewProps {
  transactions: Transaction[];
  loans: LoanRecord[];
}

export const MonthlySoaView: React.FC<MonthlySoaViewProps> = ({
  transactions,
  loans,
}) => {
  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  });

  const monthLabel = useMemo(() => {
    if (!selectedMonth) return '';
    const [year, month] = selectedMonth.split('-');
    const dateObj = new Date(parseInt(year), parseInt(month) - 1, 1);
    return dateObj.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  }, [selectedMonth]);

  const monthTransactions = useMemo(() => {
    return transactions.filter(t => t.date.startsWith(selectedMonth));
  }, [transactions, selectedMonth]);

  const salesTxs = useMemo(() => monthTransactions.filter(t => t.type === 'sales'), [monthTransactions]);
  const expenseTxs = useMemo(() => monthTransactions.filter(t => t.type === 'expense'), [monthTransactions]);

  const totalSales = useMemo(() => salesTxs.reduce((sum, t) => sum + t.amount, 0), [salesTxs]);
  const totalExpenses = useMemo(() => expenseTxs.reduce((sum, t) => sum + t.amount, 0), [expenseTxs]);
  const netIncome = totalSales - totalExpenses;

  const handlePrintSOA = () => {
    window.print();
  };

  const handleExportCSV = () => {
    exportToCSV(monthTransactions, `SOA_Statement_${selectedMonth}`);
  };

  return (
    <div className="space-y-6">

      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-indigo-200/80 dark:border-indigo-900/40 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 shrink-0">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              Monthly Statement of Account (SOA)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Printable end-of-month summary statement for accounting and business records.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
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
            onClick={handlePrintSOA}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-indigo-500/20 transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print SOA</span>
          </button>
        </div>
      </div>

      {/* Month Selection Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Calendar className="w-4 h-4 text-indigo-500" />
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">SOA Month Period:</span>
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
        </div>

        <div className="text-left sm:text-right">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Statement Period</span>
          <span className="text-lg font-black text-slate-900 dark:text-white">{monthLabel}</span>
        </div>
      </div>

      {/* Printable SOA Document Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6 print:border-none print:shadow-none print:p-0">
        
        {/* Document Header */}
        <div className="border-b border-slate-200 dark:border-slate-800 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              STATEMENT OF ACCOUNT
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Sales and Expenses Monitoring Hub
            </p>
          </div>

          <div className="text-left sm:text-right space-y-1">
            <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Period: <span className="text-indigo-600 dark:text-indigo-400">{monthLabel}</span>
            </div>
            <div className="text-[11px] text-slate-400">
              Generated Date: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
            </div>
          </div>
        </div>

        {/* Financial Executive Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 space-y-1">
            <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider block">Total Sales Revenue</span>
            <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{formatCurrency(totalSales)}</span>
            <span className="text-[10px] text-emerald-700 dark:text-emerald-300 block">{salesTxs.length} revenue entries</span>
          </div>

          <div className="p-4 rounded-xl bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 space-y-1">
            <span className="text-[10px] font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wider block">Total Expenses Outflow</span>
            <span className="text-2xl font-black text-rose-600 dark:text-rose-400">{formatCurrency(totalExpenses)}</span>
            <span className="text-[10px] text-rose-700 dark:text-rose-300 block">{expenseTxs.length} expense entries</span>
          </div>

          <div className="p-4 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900/50 space-y-1">
            <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider block">Net Operating Income</span>
            <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">{formatCurrency(netIncome)}</span>
            <span className="text-[10px] text-indigo-700 dark:text-indigo-300 block">Sales minus Expenses</span>
          </div>
        </div>

        {/* Detailed Itemized Ledger Tables */}
        <div className="space-y-6 pt-4">
          
          {/* Sales Table */}
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider mb-2 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
              Monthly Sales Revenue Breakdown ({salesTxs.length})
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-2.5">Date</th>
                    <th className="p-2.5">Category</th>
                    <th className="p-2.5">Description</th>
                    <th className="p-2.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                  {salesTxs.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-4 text-center text-slate-400 italic">No sales recorded for this month.</td>
                    </tr>
                  ) : (
                    salesTxs.map(t => (
                      <tr key={t.id}>
                        <td className="p-2.5 text-slate-900 dark:text-white font-bold">{t.date}</td>
                        <td className="p-2.5">{t.category}</td>
                        <td className="p-2.5 text-slate-500">{t.description || '—'}</td>
                        <td className="p-2.5 text-right font-black text-emerald-600">{formatCurrency(t.amount)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Expenses Table */}
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider mb-2 flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-rose-500" />
              Monthly Expenses Breakdown ({expenseTxs.length})
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-2.5">Date</th>
                    <th className="p-2.5">Category</th>
                    <th className="p-2.5">Description</th>
                    <th className="p-2.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                  {expenseTxs.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-4 text-center text-slate-400 italic">No expenses recorded for this month.</td>
                    </tr>
                  ) : (
                    expenseTxs.map(t => (
                      <tr key={t.id}>
                        <td className="p-2.5 text-slate-900 dark:text-white font-bold">{t.date}</td>
                        <td className="p-2.5">{t.category}</td>
                        <td className="p-2.5 text-slate-500">{t.description || '—'}</td>
                        <td className="p-2.5 text-right font-black text-rose-600">{formatCurrency(t.amount)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
