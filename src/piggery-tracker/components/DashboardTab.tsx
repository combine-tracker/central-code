import React from 'react';
import { Batch, SaleEntry, ExpenseEntry } from '../types';
import { formatCurrency, formatKg } from '../utils/formatters';
import { calculateCumulativeSettlement } from '../utils/calculations';
import { 
  TrendingUp, Receipt, DollarSign, Award, PiggyBank, ArrowUpRight, ArrowRight, Scale
} from 'lucide-react';

interface DashboardTabProps {
  batches: Batch[];
  sales: SaleEntry[];
  expenses: ExpenseEntry[];
  activeBatchId: string;
  onSelectBatch: (id: string) => void;
  onNavigateToMonitoring: () => void;
  onNavigateToExpenses: () => void;
  onNavigateToVoucher: () => void;
  onOpenNewBatchModal: () => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  batches,
  sales,
  expenses,
  onSelectBatch,
  onNavigateToMonitoring,
}) => {
  const cumulativeStats = calculateCumulativeSettlement(batches, sales, expenses);

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      
      {/* 1. Top 4 Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        
        {/* Cumulative Gross Sales */}
        <div className="bg-[#F4EFE6] dark:bg-[#253022] p-5 rounded-2xl border border-[#E3DED3] dark:border-[#3E4E3B] shadow-2xs flex flex-col justify-between min-h-[125px]">
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-bold text-[#838075] dark:text-[#A0988A] uppercase tracking-wider">
              CUMULATIVE GROSS SALES
            </span>
            <div className="p-2 bg-[#DDE5DC] dark:bg-[#3E4E3B] text-[#2D3A2A] dark:text-[#8BA888] rounded-xl shrink-0">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl sm:text-3xl font-serif font-black tracking-tight text-[#2D3A2A] dark:text-[#FAF9F6]">
              {formatCurrency(cumulativeStats.cumulativeGrossSales)}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#7A766A] dark:text-[#A0988A] mt-1 font-medium">
              <Scale className="w-3.5 h-3.5 text-[#838075]" />
              <span>{formatKg(cumulativeStats.totalKilos)} total pork sold</span>
            </div>
          </div>
        </div>

        {/* Total Operating Expenses */}
        <div className="bg-[#F4EFE6] dark:bg-[#253022] p-5 rounded-2xl border border-[#E3DED3] dark:border-[#3E4E3B] shadow-2xs flex flex-col justify-between min-h-[125px]">
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-bold text-[#838075] dark:text-[#A0988A] uppercase tracking-wider">
              TOTAL OPERATING EXPENSES
            </span>
            <div className="p-2 bg-[#EEDCDA] dark:bg-[#4E3232] text-[#B04C5A] dark:text-[#E28A96] rounded-xl shrink-0">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl sm:text-3xl font-serif font-black tracking-tight text-[#B04C5A] dark:text-[#E28A96]">
              {formatCurrency(cumulativeStats.cumulativeExpenses)}
            </div>
            <div className="text-xs text-[#7A766A] dark:text-[#A0988A] mt-1 font-medium">
              Deducted before 50/50 profit split
            </div>
          </div>
        </div>

        {/* Total Net Profit Pool */}
        <div className="bg-[#F4EFE6] dark:bg-[#253022] p-5 rounded-2xl border border-[#E3DED3] dark:border-[#3E4E3B] shadow-2xs flex flex-col justify-between min-h-[125px]">
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-bold text-[#838075] dark:text-[#A0988A] uppercase tracking-wider">
              TOTAL NET PROFIT POOL
            </span>
            <div className="p-2 bg-[#DDE5DC] dark:bg-[#3E4E3B] text-[#2D3A2A] dark:text-[#8BA888] rounded-xl shrink-0">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl sm:text-3xl font-serif font-black tracking-tight text-[#2D3A2A] dark:text-[#FAF9F6]">
              {formatCurrency(cumulativeStats.cumulativeNetProfitPool)}
            </div>
            <div className="text-xs text-[#7A766A] dark:text-[#A0988A] mt-1 font-medium">
              Split 50/50 between Owner & Caretaker
            </div>
          </div>
        </div>

        {/* Caretaker Commissions */}
        <div className="bg-[#F4EFE6] dark:bg-[#253022] p-5 rounded-2xl border border-[#E3DED3] dark:border-[#3E4E3B] shadow-2xs flex flex-col justify-between min-h-[125px]">
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-bold text-[#838075] dark:text-[#A0988A] uppercase tracking-wider">
              CARETAKER COMMISSIONS
            </span>
            <div className="p-2 bg-[#DDE5DC] dark:bg-[#3E4E3B] text-[#2D3A2A] dark:text-[#8BA888] rounded-xl shrink-0">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl sm:text-3xl font-serif font-black tracking-tight text-[#2D3A2A] dark:text-[#FAF9F6]">
              {formatCurrency(cumulativeStats.totalCaretakerCommissions)}
            </div>
            <div className="text-xs text-[#7A766A] dark:text-[#A0988A] mt-1 font-medium">
              Direct margin payout over owner base
            </div>
          </div>
        </div>

      </div>

      {/* 2. Recent Piggery Batches Section */}
      <div className="bg-[#F4EFE6] dark:bg-[#253022] p-5 sm:p-6 rounded-2xl border border-[#E3DED3] dark:border-[#3E4E3B] shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-serif font-medium text-[#2D3A2A] dark:text-[#FAF9F6]">
              Recent Piggery Batches
            </h2>
            <p className="text-xs text-[#7A766A] dark:text-[#A0988A] mt-0.5">
              Select a batch to jump directly to live sales monitoring
            </p>
          </div>
          <button
            onClick={onNavigateToMonitoring}
            className="text-xs font-semibold text-[#667764] dark:text-[#8BA888] hover:underline cursor-pointer flex items-center gap-1 self-start sm:self-center"
          >
            <span>View Monitoring</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Batch Cards Grid */}
        {batches.length === 0 ? (
          <div className="bg-white dark:bg-[#1E271C] rounded-xl p-8 border border-dashed border-[#CBD5CC] dark:border-[#3E4E3B] text-center space-y-2">
            <PiggyBank className="w-8 h-8 text-[#8BA888] mx-auto opacity-60" />
            <h3 className="text-sm font-bold text-[#2D3A2A] dark:text-[#FAF9F6]">No Batches Created Yet</h3>
            <p className="text-xs text-[#7A766A] dark:text-[#A0988A] max-w-sm mx-auto">
              There are currently no active or archived piggery butchering batches. Click "+ New Batch" above to start logging sales and expenses.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {batches.map((batch) => {
              const batchSales = sales.filter((s) => s.batchId === batch.id);
              const grossSales = batchSales.reduce((sum, s) => sum + (s.totalLineAmount || 0), 0);
              const totalKg = batchSales.reduce((sum, s) => sum + (s.kilosSold || 0), 0);

              // Group parts for display
              const partKgMap: Record<string, number> = {};
              batchSales.forEach((s) => {
                if (s.kilosSold > 0) {
                  partKgMap[s.piggyPart] = (partKgMap[s.piggyPart] || 0) + s.kilosSold;
                }
              });

              const partsSummary = Object.entries(partKgMap)
                .map(([part, kg]) => `${part}: ${kg} kg`)
                .join(' | ');

              return (
                <div
                  key={batch.id}
                  className="bg-white dark:bg-[#1E271C] rounded-xl p-5 border border-[#E3DED3] dark:border-[#3E4E3B] shadow-2xs space-y-3 hover:border-[#8BA888] transition-all"
                >
                  {/* Header: Batch Tag & Status */}
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#F0ECE1] dark:border-[#3E4E3B]">
                    <div className="flex items-center gap-2">
                      <PiggyBank className="w-4 h-4 text-[#8BA888]" />
                      <span className="font-bold text-sm text-[#2D3A2A] dark:text-[#FAF9F6]">
                        {batch.tag}
                      </span>
                    </div>
                    <span className="bg-[#FEF3C7] text-[#B45309] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#FDE68A]">
                      {batch.status || 'Active'}
                    </span>
                  </div>

                  {/* Gross Sales Row */}
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[10px] font-extrabold uppercase text-[#9A9487] dark:text-[#A0988A]">
                      GROSS SALES
                    </span>
                    <span className="font-extrabold text-sm sm:text-base text-[#2D3A2A] dark:text-[#FAF9F6]">
                      {formatCurrency(grossSales)}
                    </span>
                  </div>

                  {/* Part Weight Breakdown */}
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-[#9A9487] dark:text-[#A0988A] block mb-1.5">
                      PART WEIGHT BREAKDOWN:
                    </span>
                    <div className="bg-[#EBE7DF] dark:bg-[#2B3828] p-3 rounded-xl text-xs space-y-1.5">
                      <div className="text-[#3E3A32] dark:text-[#D5D0C5] text-[11px] font-medium leading-relaxed">
                        {partsSummary || 'No sales logged yet'}
                      </div>
                      <div className="flex items-center justify-between pt-1.5 border-t border-[#DED9CE] dark:border-[#3E4E3B] font-bold text-[#2D3A2A] dark:text-[#FAF9F6]">
                        <span>Total Weight:</span>
                        <span>{formatKg(totalKg)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Footer: Date & Open Batch */}
                  <div className="flex items-center justify-between pt-2 text-xs">
                    <span className="text-[11px] text-[#9A9487] dark:text-[#A0988A]">
                      Date: {batch.date || batch.createdAt.slice(0, 10)}
                    </span>
                    <button
                      onClick={() => {
                        onSelectBatch(batch.id);
                        onNavigateToMonitoring();
                      }}
                      className="font-bold text-xs text-[#2D3A2A] dark:text-[#8BA888] hover:underline cursor-pointer flex items-center gap-1"
                    >
                      <span>Open Batch</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};

