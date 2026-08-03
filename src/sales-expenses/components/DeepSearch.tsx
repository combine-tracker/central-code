import React, { useState, useMemo } from 'react';
import { Search, Download, RefreshCw, X, TrendingUp, TrendingDown, Activity, ArrowDownLeft, ArrowUpRight, Calendar } from 'lucide-react';
import { Transaction, TransactionType } from '../types';
import { exportToCSV, formatCurrency } from '../utils/storage';

interface DeepSearchProps {
  transactions: Transaction[];
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (txId: string) => void;
}

type DatePeriodOption = 'this-month' | 'last-month' | 'last-7-days' | 'last-30-days' | 'specific-month' | 'custom-range' | 'all-time';

export const DeepSearch: React.FC<DeepSearchProps> = ({
  transactions,
  onEditTransaction,
  onDeleteTransaction,
}) => {
  const [datePeriod, setDatePeriod] = useState<DatePeriodOption>('this-month');
  const [specificMonth, setSpecificMonth] = useState<string>(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  });
  const [customStartDate, setCustomStartDate] = useState<string>('');
  const [customEndDate, setCustomEndDate] = useState<string>('');

  const [selectedType, setSelectedType] = useState<TransactionType | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoryKey, setSelectedCategoryKey] = useState<string>('all');

  // Compute date range based on datePeriod option
  const { periodStart, periodEnd } = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];

    if (datePeriod === 'this-month') {
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const start = `${year}-${month}-01`;
      const lastDay = new Date(year, now.getMonth() + 1, 0).getDate();
      const end = `${year}-${month}-${String(lastDay).padStart(2, '0')}`;
      return { periodStart: start, periodEnd: end };
    }

    if (datePeriod === 'last-month') {
      const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const year = lastMonthDate.getFullYear();
      const month = String(lastMonthDate.getMonth() + 1).padStart(2, '0');
      const start = `${year}-${month}-01`;
      const lastDay = new Date(year, lastMonthDate.getMonth() + 1, 0).getDate();
      const end = `${year}-${month}-${String(lastDay).padStart(2, '0')}`;
      return { periodStart: start, periodEnd: end };
    }

    if (datePeriod === 'last-7-days') {
      const d = new Date(now);
      d.setDate(d.getDate() - 6);
      return { periodStart: d.toISOString().split('T')[0], periodEnd: todayStr };
    }

    if (datePeriod === 'last-30-days') {
      const d = new Date(now);
      d.setDate(d.getDate() - 29);
      return { periodStart: d.toISOString().split('T')[0], periodEnd: todayStr };
    }

    if (datePeriod === 'specific-month') {
      if (!specificMonth) return { periodStart: '', periodEnd: '' };
      const [yearStr, monthStr] = specificMonth.split('-');
      const year = parseInt(yearStr);
      const month = parseInt(monthStr);
      const start = `${yearStr}-${monthStr.padStart(2, '0')}-01`;
      const lastDay = new Date(year, month, 0).getDate();
      const end = `${yearStr}-${monthStr.padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
      return { periodStart: start, periodEnd: end };
    }

    if (datePeriod === 'custom-range') {
      return { periodStart: customStartDate, periodEnd: customEndDate };
    }

    return { periodStart: '', periodEnd: '' }; // all time
  }, [datePeriod, specificMonth, customStartDate, customEndDate]);

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      // 1. Date Range
      if (periodStart && t.date < periodStart) return false;
      if (periodEnd && t.date > periodEnd) return false;

      // 2. Type Filter
      if (selectedType !== 'all' && t.type !== selectedType) {
        return false;
      }

      // 3. Category Filter
      if (selectedCategoryKey !== 'all') {
        if (selectedCategoryKey.endsWith('(Sales)')) {
          const catName = selectedCategoryKey.replace(' (Sales)', '');
          if (t.type !== 'sales' || t.category !== catName) return false;
        } else if (selectedCategoryKey.endsWith('(Exp)')) {
          const catName = selectedCategoryKey.replace(' (Exp)', '');
          if (t.type !== 'expense' || t.category !== catName) return false;
        } else {
          if (t.category !== selectedCategoryKey) return false;
        }
      }

      // 4. Text / Description / Amount search
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase().trim();
        const descMatch = (t.description || '').toLowerCase().includes(query);
        const catMatch = (t.category || '').toLowerCase().includes(query);
        const dateMatch = t.date.includes(query);
        const amountMatch = t.amount.toString().includes(query);
        if (!descMatch && !catMatch && !dateMatch && !amountMatch) return false;
      }

      return true;
    });
  }, [transactions, periodStart, periodEnd, selectedType, selectedCategoryKey, searchTerm]);

  // KPI Calculations
  const summary = useMemo(() => {
    let salesTotal = 0;
    let expenseTotal = 0;

    filteredTransactions.forEach(t => {
      if (t.type === 'sales') {
        salesTotal += t.amount;
      } else {
        expenseTotal += t.amount;
      }
    });

    const netCashFlow = salesTotal - expenseTotal;
    const activeDaysSet = new Set(filteredTransactions.map(t => t.date));

    return {
      salesTotal,
      expenseTotal,
      netCashFlow,
      activeDaysCount: activeDaysSet.size,
      totalRecords: filteredTransactions.length,
    };
  }, [filteredTransactions]);

  // Group by Date for Daily Trend
  const dailyGroups = useMemo(() => {
    const groupsMap = new Map<string, { date: string; sales: number; expenses: number; net: number; items: Transaction[] }>();

    filteredTransactions.forEach(t => {
      const existing = groupsMap.get(t.date) || { date: t.date, sales: 0, expenses: 0, net: 0, items: [] };
      if (t.type === 'sales') {
        existing.sales += t.amount;
      } else {
        existing.expenses += t.amount;
      }
      existing.net = existing.sales - existing.expenses;
      existing.items.push(t);
      groupsMap.set(t.date, existing);
    });

    return Array.from(groupsMap.values()).sort((a, b) => b.date.localeCompare(a.date));
  }, [filteredTransactions]);

  const handleResetFilters = () => {
    setDatePeriod('this-month');
    setSelectedType('all');
    setSearchTerm('');
    setSelectedCategoryKey('all');
    setCustomStartDate('');
    setCustomEndDate('');
  };

  const handleExportCSV = () => {
    exportToCSV(filteredTransactions, `deep_search_export_${datePeriod}`);
  };

  // Category Pills definition matching photo
  const categoryPills = [
    { label: 'Cash In', typeLabel: '(Sales)', key: 'Cash In (Sales)' },
    { label: 'Cash Out', typeLabel: '(Sales)', key: 'Cash Out (Sales)' },
    { label: 'Billing Payments', typeLabel: '(Sales)', key: 'Billing Payments (Sales)' },
    { label: 'Load', typeLabel: '(Sales)', key: 'Load (Sales)' },
    { label: 'Load', typeLabel: '(Exp)', key: 'Load (Exp)' },
    { label: 'Food', typeLabel: '(Exp)', key: 'Food (Exp)' },
    { label: 'Online', typeLabel: '(Exp)', key: 'Online (Exp)' },
    { label: 'Family', typeLabel: '(Exp)', key: 'Family (Exp)' },
    { label: 'Others', typeLabel: '(Exp)', key: 'Others (Exp)' },
  ];

  return (
    <div className="space-y-6">

      {/* Main Filter Card Box */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-5">
        
        {/* Card Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <Search className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Deep Search & Date Analytics
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Search & calculate totals for specific dates, custom date ranges, specific months, or categories.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={handleResetFilters}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 font-bold text-xs transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        </div>

        {/* DATE PERIOD */}
        <div className="space-y-2">
          <label className="text-[11px] font-extrabold uppercase text-slate-500 tracking-wider block">
            DATE PERIOD
          </label>
          <div className="flex flex-wrap gap-2 items-center">
            {[
              { id: 'this-month', label: 'This Month' },
              { id: 'last-month', label: 'Last Month' },
              { id: 'last-7-days', label: 'Last 7 Days' },
              { id: 'last-30-days', label: 'Last 30 Days' },
              { id: 'specific-month', label: 'Specific Month' },
              { id: 'custom-range', label: 'Custom Range' },
              { id: 'all-time', label: 'All Time' },
            ].map(opt => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDatePeriod(opt.id as DatePeriodOption)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  datePeriod === opt.id
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Conditional Month Picker or Custom Range Input */}
          {datePeriod === 'specific-month' && (
            <div className="pt-2 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-500" />
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Select Month:</span>
              <input
                type="month"
                value={specificMonth}
                onChange={(e) => setSpecificMonth(e.target.value)}
                className="px-3 py-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold"
              />
            </div>
          )}

          {datePeriod === 'custom-range' && (
            <div className="pt-2 flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Start:</span>
                <input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="px-2.5 py-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">End:</span>
                <input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  className="px-2.5 py-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold"
                />
              </div>
            </div>
          )}
        </div>

        {/* TRANSACTION TYPE & SEARCH NOTES */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          
          {/* TRANSACTION TYPE */}
          <div className="md:col-span-4 space-y-2">
            <label className="text-[11px] font-extrabold uppercase text-slate-500 tracking-wider block">
              TRANSACTION TYPE
            </label>
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setSelectedType('all')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedType === 'all'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setSelectedType('sales')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedType === 'sales'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Sales
              </button>
              <button
                type="button"
                onClick={() => setSelectedType('expense')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedType === 'expense'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Expenses
              </button>
            </div>
          </div>

          {/* SEARCH NOTES / DESCRIPTION / AMOUNT */}
          <div className="md:col-span-8 space-y-2">
            <label className="text-[11px] font-extrabold uppercase text-slate-500 tracking-wider block">
              SEARCH NOTES / DESCRIPTION / AMOUNT
            </label>
            <div className="relative">
              <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="e.g. Cash out, GCash, Smart, Meralco, Food..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-9 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

        </div>

        {/* FILTER BY SPECIFIC CATEGORY */}
        <div className="space-y-2">
          <label className="text-[11px] font-extrabold uppercase text-slate-500 tracking-wider block">
            FILTER BY SPECIFIC CATEGORY
          </label>
          <div className="flex flex-wrap gap-2">
            {categoryPills.map(chip => {
              const isSelected = selectedCategoryKey === chip.key;
              return (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => setSelectedCategoryKey(isSelected ? 'all' : chip.key)}
                  className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  <span>{chip.label}</span>
                  <span className="ml-1 text-[10px] opacity-70 font-normal">{chip.typeLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

      </div>

      {/* KPI Summary Cards (3 Columns) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        {/* TOTAL DAILY SALES */}
        <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span className="text-[11px] font-extrabold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                TOTAL DAILY SALES
              </span>
            </div>
            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              Inflow
            </span>
          </div>

          <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 tracking-tight">
            {formatCurrency(summary.salesTotal)}
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Total sales registered in filtered period
          </p>
        </div>

        {/* TOTAL DAILY EXPENSES */}
        <div className="p-4 sm:p-5 rounded-2xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <TrendingDown className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              <span className="text-[11px] font-extrabold text-rose-800 dark:text-rose-300 uppercase tracking-wider">
                TOTAL DAILY EXPENSES
              </span>
            </div>
            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
              Outflow
            </span>
          </div>

          <div className="text-2xl sm:text-3xl font-black text-rose-600 dark:text-rose-400 tracking-tight">
            {formatCurrency(summary.expenseTotal)}
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Total expenses registered in filtered period
          </p>
        </div>

        {/* NET CASH FLOW */}
        <div className="p-4 sm:p-5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900/40 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span className="text-[11px] font-extrabold text-indigo-800 dark:text-indigo-300 uppercase tracking-wider">
                NET CASH FLOW
              </span>
            </div>
            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
              {summary.netCashFlow >= 0 ? 'Surplus' : 'Deficit'}
            </span>
          </div>

          <div className={`text-2xl sm:text-3xl font-black tracking-tight ${
            summary.netCashFlow >= 0 ? 'text-indigo-600 dark:text-indigo-400' : 'text-rose-600 dark:text-rose-400'
          }`}>
            {formatCurrency(summary.netCashFlow)}
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Daily Sales minus Daily Expenses
          </p>
        </div>

      </div>

      {/* Daily Cash Flow & Sales Trend Section */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
        
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-500" />
              Daily Cash Flow & Sales Trend
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Visual comparison of Daily Sales, Daily Expenses, and Net Cash Flow trajectory over time.
            </p>
          </div>

          <span className="px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold text-xs">
            {summary.activeDaysCount} Active Days
          </span>
        </div>

        {/* Content / Empty State */}
        {filteredTransactions.length === 0 ? (
          <div className="py-12 text-center text-slate-400 space-y-2">
            <p className="text-xs font-semibold max-w-md mx-auto">
              No daily transaction data found for the current filter criteria. Try adjusting the date range or search parameters above.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {dailyGroups.map((group) => (
              <div key={group.date} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                      {group.date}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold">
                      ({group.items.length} transactions)
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs font-bold">
                    <span className="text-emerald-600">Sales: {formatCurrency(group.sales)}</span>
                    <span className="text-rose-600">Exp: {formatCurrency(group.expenses)}</span>
                    <span className="text-indigo-600">Net: {formatCurrency(group.net)}</span>
                  </div>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {group.items.map(t => (
                    <div key={t.id} className="py-2 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {t.type === 'sales' ? (
                          <span className="p-1 rounded bg-emerald-100 text-emerald-800 text-[10px] font-extrabold shrink-0">
                            <ArrowDownLeft className="w-3 h-3" />
                          </span>
                        ) : (
                          <span className="p-1 rounded bg-rose-100 text-rose-800 text-[10px] font-extrabold shrink-0">
                            <ArrowUpRight className="w-3 h-3" />
                          </span>
                        )}
                        <span className="font-bold text-slate-900 dark:text-white truncate">{t.category}</span>
                        {t.description && <span className="text-slate-500 truncate">({t.description})</span>}
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className={`font-black ${t.type === 'sales' ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {formatCurrency(t.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onEditTransaction(t)}
                          className="text-[10px] text-indigo-600 font-bold hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTransaction(t.id)}
                          className="text-[10px] text-rose-600 font-bold hover:underline cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

      </div>

      {/* Footer bar matching photo */}
      <div className="flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800 gap-2">
        <span>Daily Sales & Expense Tracker • Cash In, Cash Out, Billing, Load & Expenses</span>
        <span>Auto-Save & Real-Time Sync Enabled</span>
      </div>

    </div>
  );
};
