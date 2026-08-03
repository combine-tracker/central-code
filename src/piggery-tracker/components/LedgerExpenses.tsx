import React, { useState } from 'react';
import { ExpenseEntry, EXPENSE_CATEGORIES, ExpenseCategory, EXPENSE_UNITS, ExpenseUnit } from '../types';
import { formatCurrency, getTodayISO, formatDate } from '../utils/formatters';
import {
  Receipt,
  Plus,
  Trash2,
  Edit3,
  Search,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  X,
  CheckCircle2,
  Tag,
  Layers,
} from 'lucide-react';

interface LedgerExpensesProps {
  expenses: ExpenseEntry[];
  batchId: string;
  onAddExpense: (expense: Omit<ExpenseEntry, 'id' | 'createdAt'>) => void;
  onUpdateExpense?: (id: string, expense: Omit<ExpenseEntry, 'id' | 'createdAt'>) => void;
  onDeleteExpense: (id: string) => void;
}

export const LedgerExpenses: React.FC<LedgerExpensesProps> = ({
  expenses,
  batchId,
  onAddExpense,
  onUpdateExpense,
  onDeleteExpense,
}) => {
  // Form State
  const [date, setDate] = useState(getTodayISO());
  const [category, setCategory] = useState<ExpenseCategory>('Feeds');
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [unit, setUnit] = useState<ExpenseUnit>('sacks');
  const [amount, setAmount] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Collapse / UI Controls
  const [isFormCollapsed, setIsFormCollapsed] = useState(false);
  const [isTableCollapsed, setIsTableCollapsed] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Modal States for Edit & Delete
  const [editingExpense, setEditingExpense] = useState<ExpenseEntry | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<ExpenseEntry | null>(null);

  // Edit Form Fields
  const [editDate, setEditDate] = useState('');
  const [editCategory, setEditCategory] = useState<ExpenseCategory>('Feeds');
  const [editDescription, setEditDescription] = useState('');
  const [editQuantity, setEditQuantity] = useState('1');
  const [editUnit, setEditUnit] = useState<ExpenseUnit>('sacks');
  const [editAmount, setEditAmount] = useState('');

  // Handle Add Expense
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const amtNum = parseFloat(amount);
    const qtyNum = parseFloat(quantity) || 1;

    if (!description.trim()) {
      setErrorMsg('Please enter expense description / item name.');
      return;
    }
    if (isNaN(amtNum) || amtNum <= 0) {
      setErrorMsg('Please enter a valid expense total amount.');
      return;
    }

    onAddExpense({
      batchId: batchId || 'batch-01',
      date,
      description: description.trim(),
      category,
      quantity: qtyNum,
      unit,
      amount: amtNum,
    });

    // Reset inputs
    setDescription('');
    setAmount('');
    setQuantity('1');
  };

  // Open Edit Modal
  const handleOpenEdit = (exp: ExpenseEntry) => {
    setEditingExpense(exp);
    setEditDate(exp.date);
    setEditCategory(exp.category);
    setEditDescription(exp.description);
    setEditQuantity(String(exp.quantity || 1));
    setEditUnit((exp.unit as ExpenseUnit) || 'sacks');
    setEditAmount(String(exp.amount));
  };

  // Save Edit
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExpense || !onUpdateExpense) return;

    const amtNum = parseFloat(editAmount);
    const qtyNum = parseFloat(editQuantity) || 1;

    if (!editDescription.trim() || isNaN(amtNum) || amtNum <= 0) return;

    onUpdateExpense(editingExpense.id, {
      batchId: editingExpense.batchId,
      date: editDate,
      description: editDescription.trim(),
      category: editCategory,
      quantity: qtyNum,
      unit: editUnit,
      amount: amtNum,
    });

    setEditingExpense(null);
  };

  // Filter Expenses
  const filteredExpenses = expenses.filter((exp) => {
    const matchesCategory =
      categoryFilter === 'all' || exp.category.toLowerCase() === categoryFilter.toLowerCase();
    const matchesSearch =
      searchTerm.trim() === '' ||
      exp.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exp.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (exp.unit && exp.unit.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const grandTotalExpenses = filteredExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);

  // Category counts
  const categoryCounts = {
    Feeds: expenses.filter((e) => e.category === 'Feeds').length,
    'Labor (Butcher)': expenses.filter((e) => e.category === 'Labor (Butcher)').length,
    Piggy: expenses.filter((e) => e.category === 'Piggy').length,
    Purga: expenses.filter((e) => e.category === 'Purga').length,
    Others: expenses.filter((e) => e.category === 'Others').length,
  };

  return (
    <div className="space-y-6">
      
      {/* 1. TOP SUMMARY CATEGORY PILLS BAR */}
      <div className="flex flex-wrap items-center gap-2 overflow-x-auto pb-1">
        
        {/* Total Transactions Pill */}
        <div className="px-3.5 py-2 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 rounded-2xl flex items-center gap-2 shrink-0">
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
          <span className="text-xs font-black text-rose-800 dark:text-rose-300">
            {expenses.length} transactions
          </span>
        </div>

        {/* Feeds Pill */}
        <div className="px-3.5 py-2 bg-white dark:bg-[#1E251D] border border-[#E5E1D8] dark:border-[#3E4E3B] rounded-2xl flex items-center gap-2 shrink-0 shadow-2xs">
          <span className="text-xs font-bold text-[#2D3A2A] dark:text-[#FAF9F6]">Feeds</span>
          <span className="text-[11px] text-[#5C6A5A] dark:text-[#A0988A]">Sacks &amp; concentrates</span>
          <span className="px-1.5 py-0.2 bg-[#E8EFE9] dark:bg-[#253022] text-[#2D3A2A] dark:text-[#8BA888] rounded-md text-[10px] font-extrabold">
            {categoryCounts.Feeds}
          </span>
        </div>

        {/* Labor (Butcher) Pill */}
        <div className="px-3.5 py-2 bg-white dark:bg-[#1E251D] border border-[#E5E1D8] dark:border-[#3E4E3B] rounded-2xl flex items-center gap-2 shrink-0 shadow-2xs">
          <span className="text-xs font-bold text-[#2D3A2A] dark:text-[#FAF9F6]">Labor (Butcher)</span>
          <span className="text-[11px] text-[#5C6A5A] dark:text-[#A0988A]">Slaughter &amp; dressing</span>
          <span className="px-1.5 py-0.2 bg-[#E8EFE9] dark:bg-[#253022] text-[#2D3A2A] dark:text-[#8BA888] rounded-md text-[10px] font-extrabold">
            {categoryCounts['Labor (Butcher)']}
          </span>
        </div>

        {/* Piggy Purchase Pill */}
        <div className="px-3.5 py-2 bg-white dark:bg-[#1E251D] border border-[#E5E1D8] dark:border-[#3E4E3B] rounded-2xl flex items-center gap-2 shrink-0 shadow-2xs">
          <span className="text-xs font-bold text-[#2D3A2A] dark:text-[#FAF9F6]">Piggy Purchase</span>
          <span className="text-[11px] text-[#5C6A5A] dark:text-[#A0988A]">Initial piggy cost</span>
          <span className="px-1.5 py-0.2 bg-[#E8EFE9] dark:bg-[#253022] text-[#2D3A2A] dark:text-[#8BA888] rounded-md text-[10px] font-extrabold">
            {categoryCounts.Piggy}
          </span>
        </div>

        {/* Purga & Meds Pill */}
        <div className="px-3.5 py-2 bg-white dark:bg-[#1E251D] border border-[#E5E1D8] dark:border-[#3E4E3B] rounded-2xl flex items-center gap-2 shrink-0 shadow-2xs">
          <span className="text-xs font-bold text-[#2D3A2A] dark:text-[#FAF9F6]">Purga &amp; Meds</span>
          <span className="text-[11px] text-[#5C6A5A] dark:text-[#A0988A]">Deworming &amp; vitamins</span>
          <span className="px-1.5 py-0.2 bg-[#E8EFE9] dark:bg-[#253022] text-[#2D3A2A] dark:text-[#8BA888] rounded-md text-[10px] font-extrabold">
            {categoryCounts.Purga}
          </span>
        </div>

        {/* Others Pill */}
        <div className="px-3.5 py-2 bg-white dark:bg-[#1E251D] border border-[#E5E1D8] dark:border-[#3E4E3B] rounded-2xl flex items-center gap-2 shrink-0 shadow-2xs">
          <span className="text-xs font-bold text-[#2D3A2A] dark:text-[#FAF9F6]">Others</span>
          <span className="text-[11px] text-[#5C6A5A] dark:text-[#A0988A]">Ice, bags, transport</span>
          <span className="px-1.5 py-0.2 bg-[#E8EFE9] dark:bg-[#253022] text-[#2D3A2A] dark:text-[#8BA888] rounded-md text-[10px] font-extrabold">
            {categoryCounts.Others}
          </span>
        </div>

      </div>

      {/* 2. ADD NEW OPERATING EXPENSE TRANSACTION CARD */}
      <div className="bg-[#FAF9F6] dark:bg-[#253022] border border-[#E5E1D8] dark:border-[#3E4E3B] rounded-2xl shadow-sm overflow-hidden transition-all">
        
        {/* Form Header */}
        <div className="p-4 sm:p-5 border-b border-[#E5E1D8] dark:border-[#3E4E3B] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#8BA888]/20 text-[#2D3A2A] dark:text-[#8BA888] rounded-xl">
              <Plus className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-base text-[#2D3A2A] dark:text-[#FAF9F6]">
              Add New Operating Expense Transaction
            </h3>
          </div>

          <button
            type="button"
            onClick={() => setIsFormCollapsed(!isFormCollapsed)}
            className="px-3 py-1.5 bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] text-[#2D3A2A] dark:text-[#FAF9F6] font-bold text-xs rounded-xl shadow-2xs hover:bg-[#F3F0E9] dark:hover:bg-[#3E4E3B] flex items-center gap-1 cursor-pointer transition-colors"
          >
            {isFormCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            <span>{isFormCollapsed ? 'Expand Form' : 'Collapse Form'}</span>
          </button>
        </div>

        {/* Form Body */}
        {!isFormCollapsed && (
          <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-4">
            
            {errorMsg && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/80 text-rose-700 dark:text-rose-200 text-xs rounded-xl flex items-center gap-2 border border-rose-200 dark:border-rose-900">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Row 1: Date, Category, Description, Quantity, Unit */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
              
              {/* Date */}
              <div className="lg:col-span-2 space-y-1">
                <label className="text-[11px] font-bold text-[#5C6A5A] dark:text-[#A0988A] block">
                  Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] text-xs font-medium text-[#2D3A2A] dark:text-[#FAF9F6] rounded-xl focus:ring-2 focus:ring-[#8BA888] focus:outline-none"
                  required
                />
              </div>

              {/* Category */}
              <div className="lg:col-span-3 space-y-1">
                <label className="text-[11px] font-bold text-[#5C6A5A] dark:text-[#A0988A] block">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                  className="w-full px-3 py-2 bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] text-xs font-bold text-[#2D3A2A] dark:text-[#FAF9F6] rounded-xl focus:ring-2 focus:ring-[#8BA888] focus:outline-none cursor-pointer"
                >
                  <option value="Feeds">Feeds</option>
                  <option value="Labor (Butcher)">Labor (Butcher)</option>
                  <option value="Piggy">Piggy Purchase</option>
                  <option value="Purga">Purga &amp; Meds</option>
                  <option value="Others">Others</option>
                </select>
              </div>

              {/* Description / Item Name */}
              <div className="lg:col-span-4 space-y-1">
                <label className="text-[11px] font-bold text-[#5C6A5A] dark:text-[#A0988A] block">
                  Description / Item Name
                </label>
                <input
                  type="text"
                  placeholder='e.g., "Starter feed bag", "Deworming purga dosage"'
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] text-xs text-[#2D3A2A] dark:text-[#FAF9F6] rounded-xl focus:ring-2 focus:ring-[#8BA888] focus:outline-none"
                  required
                />
              </div>

              {/* Quantity */}
              <div className="lg:col-span-1 space-y-1">
                <label className="text-[11px] font-bold text-[#5C6A5A] dark:text-[#A0988A] block">
                  Quantity
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] text-xs font-medium text-[#2D3A2A] dark:text-[#FAF9F6] rounded-xl focus:ring-2 focus:ring-[#8BA888] focus:outline-none"
                  required
                />
              </div>

              {/* Unit */}
              <div className="lg:col-span-2 space-y-1">
                <label className="text-[11px] font-bold text-[#5C6A5A] dark:text-[#A0988A] block">
                  Unit
                </label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as ExpenseUnit)}
                  className="w-full px-3 py-2 bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] text-xs font-medium text-[#2D3A2A] dark:text-[#FAF9F6] rounded-xl focus:ring-2 focus:ring-[#8BA888] focus:outline-none cursor-pointer"
                >
                  {EXPENSE_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>

            </div>

            {/* Row 2: Total Expense Amount & Submit Button */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-end justify-between gap-4 pt-2 border-t border-[#E5E1D8] dark:border-[#3E4E3B]">
              
              <div className="sm:max-w-xs w-full space-y-1">
                <label className="text-[11px] font-bold text-[#5C6A5A] dark:text-[#A0988A] block">
                  Total Expense Amount (₱)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-xs font-bold text-[#8BA888]">₱</span>
                  <input
                    type="number"
                    step="1"
                    min="1"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] text-sm font-black text-[#2D3A2A] dark:text-[#FAF9F6] rounded-xl focus:ring-2 focus:ring-[#8BA888] focus:outline-none"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 bg-[#2D3A2A] hover:bg-[#3E4E3B] text-[#FAF9F6] dark:bg-[#8BA888] dark:text-[#1A2218] font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <Plus className="w-4 h-4 text-[#8BA888] dark:text-[#1A2218]" />
                <span>Save Operating Expense</span>
              </button>

            </div>

          </form>
        )}

      </div>

      {/* 3. ALL PIGGERY EXPENSES HISTORY TABLE CARD */}
      <div className="bg-[#FAF9F6] dark:bg-[#253022] border border-[#E5E1D8] dark:border-[#3E4E3B] rounded-2xl shadow-sm overflow-hidden transition-all">
        
        {/* Table Header Controls */}
        <div className="p-4 sm:p-5 border-b border-[#E5E1D8] dark:border-[#3E4E3B] flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#8BA888]/20 text-[#2D3A2A] dark:text-[#8BA888] rounded-xl">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-base text-[#2D3A2A] dark:text-[#FAF9F6]">
                All Piggery Expenses History ({filteredExpenses.length} Records)
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            
            {/* Search Input */}
            <div className="relative flex-1 sm:w-64">
              <Search className="w-3.5 h-3.5 text-[#5C6A5A] dark:text-[#A0988A] absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                placeholder="Search description, tag, category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] text-xs text-[#2D3A2A] dark:text-[#FAF9F6] rounded-xl focus:ring-2 focus:ring-[#8BA888] focus:outline-none"
              />
            </div>

            {/* Category Filter Dropdown */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-1.5 bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] text-xs font-bold text-[#2D3A2A] dark:text-[#FAF9F6] rounded-xl focus:ring-2 focus:ring-[#8BA888] focus:outline-none cursor-pointer"
            >
              <option value="all">All Categories</option>
              <option value="Feeds">Feeds</option>
              <option value="Labor (Butcher)">Labor (Butcher)</option>
              <option value="Piggy">Piggy Purchase</option>
              <option value="Purga">Purga &amp; Meds</option>
              <option value="Others">Others</option>
            </select>

            {/* Collapse Table Button */}
            <button
              type="button"
              onClick={() => setIsTableCollapsed(!isTableCollapsed)}
              className="px-3 py-1.5 bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] text-[#2D3A2A] dark:text-[#FAF9F6] font-bold text-xs rounded-xl shadow-2xs hover:bg-[#F3F0E9] dark:hover:bg-[#3E4E3B] flex items-center gap-1 cursor-pointer transition-colors"
            >
              {isTableCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
              <span>{isTableCollapsed ? 'Expand Table' : 'Collapse Table'}</span>
            </button>

          </div>

        </div>

        {/* Table Body */}
        {!isTableCollapsed && (
          <div className="overflow-x-auto bg-white dark:bg-[#1E251D]">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-[#FAF9F6] dark:bg-[#253022] text-[#2D3A2A] dark:text-[#FAF9F6] font-bold text-[11px] border-b border-[#D9D3C7] dark:border-[#3E4E3B]">
                  <th className="p-3">Date</th>
                  <th className="p-3">Description</th>
                  <th className="p-3">Category</th>
                  <th className="p-3 text-center">Quantity</th>
                  <th className="p-3 text-center">Unit</th>
                  <th className="p-3 text-right">Total Amount (₱)</th>
                  <th className="p-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#2D3A2A] text-[11px]">
                {filteredExpenses.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-[#A0988A] italic">
                      No matching expense transactions found.
                    </td>
                  </tr>
                ) : (
                  filteredExpenses.map((exp) => (
                    <tr
                      key={exp.id}
                      className="hover:bg-[#FAF9F6] dark:hover:bg-[#253022] transition-colors"
                    >
                      <td className="p-3 font-medium whitespace-nowrap text-[#2D3A2A] dark:text-[#FAF9F6]">
                        {formatDate(exp.date)}
                      </td>
                      <td className="p-3 font-bold text-[#2D3A2A] dark:text-white">
                        {exp.description}
                      </td>
                      <td className="p-3">
                        <span className="px-2.5 py-1 bg-[#E8EFE9] dark:bg-[#253022] text-[#2D3A2A] dark:text-[#8BA888] rounded-md text-[10px] font-bold inline-block border border-[#D9D3C7]/50 dark:border-[#3E4E3B]">
                          {exp.category === 'Piggy' ? 'Piggy Purchase' : exp.category === 'Purga' ? 'Purga & Meds' : exp.category}
                        </span>
                      </td>
                      <td className="p-3 text-center font-bold text-[#2D3A2A] dark:text-[#FAF9F6]">
                        {exp.quantity ?? 1}
                      </td>
                      <td className="p-3 text-center text-[#5C6A5A] dark:text-[#A0988A]">
                        {exp.unit || 'sacks'}
                      </td>
                      <td className="p-3 text-right font-black text-rose-800 dark:text-rose-400 text-xs whitespace-nowrap">
                        {formatCurrency(exp.amount)}
                      </td>
                      <td className="p-3 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(exp)}
                            className="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900 text-emerald-800 dark:text-emerald-300 font-bold text-[10px] rounded-lg border border-emerald-200 dark:border-emerald-800/50 flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingExpense(exp)}
                            className="px-2.5 py-1 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900 text-rose-800 dark:text-rose-300 font-bold text-[10px] rounded-lg border border-rose-200 dark:border-rose-800/50 flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot>
                <tr className="bg-[#FAF9F6] dark:bg-[#253022] font-black text-xs border-t-2 border-[#2D3A2A] dark:border-[#8BA888]">
                  <td className="p-3.5 uppercase text-[#2D3A2A] dark:text-[#FAF9F6]" colSpan={5}>
                    GRAND TOTAL OPERATING EXPENSES
                  </td>
                  <td className="p-3.5 text-right text-rose-800 dark:text-rose-400 text-sm whitespace-nowrap">
                    {formatCurrency(grandTotalExpenses)}
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}

      </div>

      {/* EDIT EXPENSE MODAL */}
      {editingExpense && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white dark:bg-[#1E271C] rounded-2xl max-w-lg w-full p-5 sm:p-6 space-y-4 border border-[#E5E1D8] dark:border-[#3E4E3B] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5E1D8] dark:border-[#3E4E3B] pb-3">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-[#8BA888]" />
                <h3 className="text-base font-serif font-bold text-[#2D3A2A] dark:text-[#FAF9F6]">
                  Edit Operating Expense
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingExpense(null)}
                className="p-1 text-[#5C6A5A] dark:text-[#A0988A] hover:bg-[#F3F0E9] dark:hover:bg-[#253022] rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-bold text-[#5C6A5A] dark:text-[#A0988A] block mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-[#253022] border border-[#D9D3C7] dark:border-[#3E4E3B] text-xs font-medium text-[#2D3A2A] dark:text-[#FAF9F6] rounded-xl focus:ring-2 focus:ring-[#8BA888] focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="font-bold text-[#5C6A5A] dark:text-[#A0988A] block mb-1">
                    Category
                  </label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value as ExpenseCategory)}
                    className="w-full px-3 py-2 bg-white dark:bg-[#253022] border border-[#D9D3C7] dark:border-[#3E4E3B] text-xs font-bold text-[#2D3A2A] dark:text-[#FAF9F6] rounded-xl focus:ring-2 focus:ring-[#8BA888] focus:outline-none cursor-pointer"
                  >
                    <option value="Feeds">Feeds</option>
                    <option value="Labor (Butcher)">Labor (Butcher)</option>
                    <option value="Piggy">Piggy Purchase</option>
                    <option value="Purga">Purga &amp; Meds</option>
                    <option value="Others">Others</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="font-bold text-[#5C6A5A] dark:text-[#A0988A] block mb-1">
                    Description / Item Name
                  </label>
                  <input
                    type="text"
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-[#253022] border border-[#D9D3C7] dark:border-[#3E4E3B] text-xs text-[#2D3A2A] dark:text-[#FAF9F6] rounded-xl focus:ring-2 focus:ring-[#8BA888] focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="font-bold text-[#5C6A5A] dark:text-[#A0988A] block mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={editQuantity}
                    onChange={(e) => setEditQuantity(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-[#253022] border border-[#D9D3C7] dark:border-[#3E4E3B] text-xs font-medium text-[#2D3A2A] dark:text-[#FAF9F6] rounded-xl focus:ring-2 focus:ring-[#8BA888] focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="font-bold text-[#5C6A5A] dark:text-[#A0988A] block mb-1">
                    Unit
                  </label>
                  <select
                    value={editUnit}
                    onChange={(e) => setEditUnit(e.target.value as ExpenseUnit)}
                    className="w-full px-3 py-2 bg-white dark:bg-[#253022] border border-[#D9D3C7] dark:border-[#3E4E3B] text-xs font-medium text-[#2D3A2A] dark:text-[#FAF9F6] rounded-xl focus:ring-2 focus:ring-[#8BA888] focus:outline-none cursor-pointer"
                  >
                    {EXPENSE_UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="font-bold text-[#5C6A5A] dark:text-[#A0988A] block mb-1">
                    Total Amount (₱)
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="1"
                    value={editAmount}
                    onChange={(e) => setEditAmount(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-[#253022] border border-[#D9D3C7] dark:border-[#3E4E3B] text-sm font-black text-[#2D3A2A] dark:text-[#FAF9F6] rounded-xl focus:ring-2 focus:ring-[#8BA888] focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E5E1D8] dark:border-[#3E4E3B]">
                <button
                  type="button"
                  onClick={() => setEditingExpense(null)}
                  className="px-4 py-2 text-xs font-bold text-[#5C6A5A] dark:text-[#A0988A] hover:bg-[#F3F0E9] dark:hover:bg-[#253022] rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-extrabold bg-[#2D3A2A] hover:bg-[#3E4E3B] text-[#FAF9F6] dark:bg-[#8BA888] dark:text-[#1A2218] rounded-xl shadow-sm transition-all cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingExpense && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white dark:bg-[#1E271C] rounded-2xl max-w-md w-full p-5 space-y-4 border border-[#E5E1D8] dark:border-[#3E4E3B] shadow-2xl">
            <div className="flex items-center gap-3 text-rose-700 dark:text-rose-400">
              <div className="p-2.5 bg-rose-100 dark:bg-rose-950/80 rounded-xl">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#2D3A2A] dark:text-[#FAF9F6]">Delete Expense</h3>
                <p className="text-xs text-[#5C6A5A] dark:text-[#A0988A]">This will permanently delete this operating expense.</p>
              </div>
            </div>
            <p className="text-sm text-[#3A352F] dark:text-[#E5E1D8]">
              Are you sure you want to delete <strong className="text-[#2D3A2A] dark:text-[#FAF9F6]">{deletingExpense.description}</strong> ({formatCurrency(deletingExpense.amount)})?
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E5E1D8] dark:border-[#3E4E3B]">
              <button
                type="button"
                onClick={() => setDeletingExpense(null)}
                className="px-4 py-2 text-xs font-bold text-[#5C6A5A] dark:text-[#A0988A] hover:bg-[#F3F0E9] dark:hover:bg-[#253022] rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteExpense(deletingExpense.id);
                  setDeletingExpense(null);
                }}
                className="px-4 py-2 text-xs font-bold bg-rose-700 hover:bg-rose-800 text-white rounded-xl shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Confirm Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
