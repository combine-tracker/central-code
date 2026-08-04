import React, { useState } from 'react';
import { Batch, SaleEntry, ExpenseEntry, BatchSettlementSummary } from '../types';
import { calculateBatchSettlement } from '../utils/calculations';
import { SaleForm } from './SaleForm';
import { SalesTable } from './SalesTable';
import { DebtCollectionLedger } from './DebtCollectionLedger';
import { BatchSettlement } from './BatchSettlement';

interface BatchMonitoringTabProps {
  batches: Batch[];
  sales: SaleEntry[];
  expenses: ExpenseEntry[];
  activeBatchId: string;
  onAddSale: (sale: Omit<SaleEntry, 'id' | 'createdAt'>) => void;
  onUpdateSale: (id: string, sale: Omit<SaleEntry, 'id' | 'createdAt'>) => void;
  onDeleteSale: (id: string) => void;
}

export const BatchMonitoringTab: React.FC<BatchMonitoringTabProps> = ({
  batches,
  sales,
  expenses,
  activeBatchId,
  onAddSale,
  onUpdateSale,
  onDeleteSale,
}) => {
  const [editingSale, setEditingSale] = useState<SaleEntry | null>(null);

  const activeBatch = batches.find((b) => b.id === activeBatchId) || batches[0];
  const activeSales = sales.filter((s) => s.batchId === activeBatchId);
  const activeExpenses = expenses.filter((e) => e.batchId === activeBatchId);

  const summary: BatchSettlementSummary = calculateBatchSettlement(
    activeBatchId,
    activeSales,
    activeExpenses
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* 1. Add/Edit Sale Form */}
      <SaleForm
        batches={batches}
        activeBatchId={activeBatchId}
        onAddSale={onAddSale}
        onUpdateSale={onUpdateSale}
        editingSale={editingSale}
        onCancelEdit={() => setEditingSale(null)}
      />

      {/* 2. Automated Sales Metrics Banner */}
      <BatchSettlement summary={summary} batchTag={activeBatch?.tag || 'Current Batch'} />

      {/* 3. Logged Sales Table */}
      <div id="sales-table">
        <SalesTable
          sales={activeSales}
          onEditSale={(sale) => {
            setEditingSale(sale);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onDeleteSale={onDeleteSale}
        />
      </div>

      {/* 4. Accounts Receivable & Debt Collection Ledger */}
      <DebtCollectionLedger
        sales={activeSales}
        onUpdateSale={onUpdateSale}
      />

    </div>
  );
};
