import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Edit2, Trash2, Plus, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { Transaction } from '../types';
import { formatCurrency } from '../utils/storage';

interface CategoryGroup {
  category: string;
  total: number;
  count: number;
  transactions: Transaction[];
}

interface TransactionAccordionProps {
  groups: CategoryGroup[];
  type: 'sales' | 'expense';
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (txId: string) => void;
  onQuickAddForCategory?: (category: string) => void;
}

export const TransactionAccordion: React.FC<TransactionAccordionProps> = ({
  groups,
  type,
  onEditTransaction,
  onDeleteTransaction,
  onQuickAddForCategory,
}) => {
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    groups.forEach((g) => {
      initial[g.category] = true;
    });
    return initial;
  });

  const toggleCategory = (category: string) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  return (
    <div className="space-y-3">
      {groups.map((group) => {
        const isExpanded = !!expandedCategories[group.category];

        return (
          <div
            key={group.category}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-2xs transition-all"
          >
            {/* Category Card Header */}
            <div className="p-3.5 sm:p-4 bg-slate-50/80 dark:bg-slate-800/50 flex items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => toggleCategory(group.category)}
                className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer group flex-1"
              >
                <div className="p-1 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 group-hover:bg-indigo-500 group-hover:text-white transition-colors">
                  {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </div>

                <div className="min-w-0">
                  <span className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white block truncate">
                    {group.category}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-400 block">
                    {group.count} {group.count === 1 ? 'entry' : 'entries'} logged
                  </span>
                </div>
              </button>

              <div className="flex items-center gap-3">
                <span className={`font-black text-sm sm:text-base ${
                  type === 'sales' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                }`}>
                  {formatCurrency(group.total)}
                </span>

                {onQuickAddForCategory && (
                  <button
                    type="button"
                    onClick={() => onQuickAddForCategory(group.category)}
                    className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900 font-bold text-xs transition-colors cursor-pointer"
                    title={`Add entry for ${group.category}`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Accordion Content Table */}
            {isExpanded && (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {group.transactions.length === 0 ? (
                  <div className="p-4 text-center text-slate-400 text-xs italic">
                    No transactions recorded for this category yet.
                  </div>
                ) : (
                  group.transactions.map((t) => (
                    <div
                      key={t.id}
                      className="p-3 sm:px-4 flex items-center justify-between gap-3 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                            {t.date}
                          </span>
                          <span className="text-[10px] font-semibold text-slate-400">
                            {t.time || '12:00 PM'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 font-medium truncate">
                          {t.description || `${t.category} item`}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className={`font-black text-xs sm:text-sm ${
                          type === 'sales' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                        }`}>
                          {formatCurrency(t.amount)}
                        </span>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEditTransaction(t)}
                            className="p-1 rounded text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
                            title="Edit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteTransaction(t.id)}
                            className="p-1 rounded text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
