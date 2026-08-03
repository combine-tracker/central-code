import React from 'react';
import { Batch, ExpenseEntry } from '../types';
import { LedgerExpenses } from './LedgerExpenses';

interface PiggeryExpensesTabProps {
  batches: Batch[];
  expenses: ExpenseEntry[];
  sales: any[];
  activeBatchId: string;
  onAddExpense: (expense: Omit<ExpenseEntry, 'id' | 'createdAt'>) => void;
  onUpdateExpense?: (id: string, expense: Omit<ExpenseEntry, 'id' | 'createdAt'>) => void;
  onDeleteExpense: (id: string) => void;
}

export const PiggeryExpensesTab: React.FC<PiggeryExpensesTabProps> = ({
  expenses,
  activeBatchId,
  onAddExpense,
  onUpdateExpense,
  onDeleteExpense,
}) => {
  const activeExpenses = expenses.filter((e) => e.batchId === activeBatchId);

  // If there are expenses in expenses prop, use them so all records are visible
  const displayExpenses = expenses.length > 0 ? expenses : activeExpenses;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Ledger Expenses Form & List */}
      <LedgerExpenses
        expenses={displayExpenses}
        batchId={activeBatchId}
        onAddExpense={onAddExpense}
        onUpdateExpense={onUpdateExpense}
        onDeleteExpense={onDeleteExpense}
      />

    </div>
  );
};
