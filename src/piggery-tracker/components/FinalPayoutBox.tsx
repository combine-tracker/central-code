import React, { useState } from 'react';
import { Batch, SaleEntry, ExpenseEntry, BatchSettlementSummary } from '../types';
import { formatCurrency } from '../utils/formatters';
import { calculateCumulativeSettlement } from '../utils/calculations';
import { Award, CheckCircle2, DollarSign, Receipt, PieChart, TrendingUp, ChevronDown, ChevronUp, Layers, UserCheck } from 'lucide-react';

interface FinalPayoutBoxProps {
  batches?: Batch[];
  sales?: SaleEntry[];
  expenses?: ExpenseEntry[];
  summary?: BatchSettlementSummary;
}

export const FinalPayoutBox: React.FC<FinalPayoutBoxProps> = ({
  batches = [],
  sales = [],
  expenses = [],
  summary,
}) => {
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [showBatchBreakdown, setShowBatchBreakdown] = useState<boolean>(false);

  // Compute multi-batch cumulative settlement logic
  const cumulative = calculateCumulativeSettlement(batches, sales, expenses);

  // Use multi-batch cumulative numbers if batches provided, else fallback to summary
  const hasBatches = batches.length > 0;
  const grossSales = hasBatches ? cumulative.cumulativeGrossSales : (summary?.totalCustomerGrossSales || 0);
  const totalExpenses = hasBatches ? cumulative.cumulativeExpenses : (summary?.totalExpenses || 0);
  const netProfitPool = hasBatches ? cumulative.cumulativeNetProfitPool : (summary?.netProfitPool || 0);
  const split5050 = hasBatches ? cumulative.profitSplit5050 : (summary?.profitSplit5050 || 0);
  const caretakerComm = hasBatches ? cumulative.totalCaretakerCommissions : (summary?.totalCaretakerDebtCommission || 0);
  const caretakerTakeHome = hasBatches ? cumulative.caretakerTakeHomeCash : (summary?.caretakerTotalEarnings || 0);
  const breakdowns = cumulative.batchBreakdowns;

  return (
    <div className="bg-[#2D3A2A] rounded-2xl border border-[#3E4E3B] shadow-lg text-[#FAF9F6] p-4 sm:p-5 space-y-4">
      
      {/* 1. Header: Reconciliation */}
      <div 
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="flex items-center justify-between gap-3 cursor-pointer select-none pb-2 border-b border-[#3E4E3B] hover:opacity-90 transition-opacity"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#8BA888]/20 text-[#8BA888] border border-[#8BA888]/30 rounded-xl shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-serif font-bold tracking-tight text-[#FAF9F6] flex items-center gap-2">
              <span>Reconciliation</span>
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 bg-[#8BA888]/20 border border-[#8BA888]/30 text-[#8BA888] text-[10px] font-bold rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" /> Synchronized
              </span>
            </h3>
            <p className="text-xs text-[#A0988A]">
              Multi-batch cumulative cash settlement & 50/50 profit sharing breakdown
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsCollapsed(!isCollapsed);
          }}
          className="px-3 py-1.5 bg-[#3E4E3B] border border-[#5A6E59] rounded-xl text-[#FAF9F6] hover:bg-[#5A6E59] transition-colors flex items-center gap-1.5 text-xs font-bold cursor-pointer shrink-0"
        >
          <span>{isCollapsed ? 'Expand Reconciliation' : 'Collapse Reconciliation'}</span>
          {isCollapsed ? <ChevronDown className="w-4 h-4 text-[#8BA888]" /> : <ChevronUp className="w-4 h-4 text-[#8BA888]" />}
        </button>
      </div>

      {!isCollapsed && (
        <div className="space-y-5 pt-1">
          
          {/* SECTION A: Cumulative Net Profit Calculation */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#8BA888] flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4" />
                <span>Cumulative Net Profit Calculation</span>
              </h4>
              {breakdowns.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowBatchBreakdown(!showBatchBreakdown)}
                  className="text-[11px] text-[#8BA888] hover:underline font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>{showBatchBreakdown ? 'Hide Per-Batch Sales' : 'View Per-Batch Breakdown'}</span>
                </button>
              )}
            </div>

            {/* Per-Batch Sales Breakdown Pill Bar */}
            {showBatchBreakdown && breakdowns.length > 0 && (
              <div className="p-3 bg-[#1E251D] border border-[#3E4E3B] rounded-xl text-xs space-y-2 animate-in fade-in duration-150">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#A0988A]">Per-Batch Gross Sales Breakdown:</span>
                <div className="flex flex-wrap gap-2">
                  {breakdowns.map((b) => (
                    <div key={b.batchId} className="px-2.5 py-1 bg-[#2D3A2A] border border-[#5A6E59]/40 rounded-lg flex items-center gap-2">
                      <span className="font-bold text-[#8BA888]">{b.tag}:</span>
                      <span className="font-mono text-[#FAF9F6] font-semibold">{formatCurrency(b.grossSales)}</span>
                      {b.caretakerCommission > 0 && (
                        <span className="text-[10px] text-[#A0988A]">(Comm: {formatCurrency(b.caretakerCommission)})</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4 Calculation Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              
              {/* 1. Cumulative Gross Sales */}
              <div className="bg-[#3E4E3B]/70 border border-[#8BA888]/50 p-3.5 rounded-xl space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#8BA888]">
                    Cumulative Gross Sales
                  </span>
                  <DollarSign className="w-4 h-4 text-[#8BA888]" />
                </div>
                <div className="text-lg sm:text-xl font-black text-[#FAF9F6] tracking-tight">
                  {formatCurrency(grossSales)}
                </div>
                <p className="text-[10px] text-[#A0988A]">Total sum of sales across batches</p>
              </div>

              {/* 2. Less: Total Operating Expenses */}
              <div className="bg-[#3E4E3B]/70 border border-[#C06C84]/40 p-3.5 rounded-xl space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
                    Less: Total Expenses
                  </span>
                  <Receipt className="w-4 h-4 text-rose-400" />
                </div>
                <div className="text-lg sm:text-xl font-black text-rose-200 tracking-tight">
                  -{formatCurrency(totalExpenses)}
                </div>
                <p className="text-[10px] text-[#A0988A]">Total ledger expenses sum</p>
              </div>

              {/* 3. Total Net Profit Pool */}
              <div className="bg-[#3E4E3B]/70 border border-[#5A6E59] p-3.5 rounded-xl space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#FAF9F6]">
                    Total Net Profit Pool
                  </span>
                  <PieChart className="w-4 h-4 text-[#8BA888]" />
                </div>
                <div className="text-lg sm:text-xl font-black text-[#8BA888] tracking-tight">
                  {formatCurrency(netProfitPool)}
                </div>
                <p className="text-[10px] text-[#A0988A]">Gross Sales − Operating Expenses</p>
              </div>

              {/* 4. 50/50 Profit Split */}
              <div className="bg-[#1E251D] border border-[#8BA888]/40 p-3.5 rounded-xl space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#8BA888]">
                    50/50 Profit Split
                  </span>
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-[#8BA888]/20 text-[#8BA888]">
                    Pool ÷ 2
                  </span>
                </div>
                <div className="text-xs space-y-1 pt-0.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[#A0988A]">Owner Cash (50%):</span>
                    <span className="font-bold text-[#FAF9F6]">{formatCurrency(split5050)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#A0988A]">Caretaker Cash (50%):</span>
                    <span className="font-bold text-[#8BA888]">{formatCurrency(split5050)}</span>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* SECTION B: Final Caretaker Take-Home Cash Summary */}
          <div className="p-4 bg-[#1E251D] border-2 border-[#8BA888]/50 rounded-2xl space-y-3 shadow-inner">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#8BA888] flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#8BA888]" />
                <span>Final Caretaker Take-Home Cash Summary</span>
              </h4>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#8BA888]/20 text-[#8BA888] border border-[#8BA888]/30">
                50% Net Share + Commissions
              </span>
            </div>

            <div className="space-y-2 text-xs sm:text-sm pt-1">
              {/* Row 1: Caretaker Cash (50% Net Share) */}
              <div className="flex items-center justify-between py-1 border-b border-[#3E4E3B]">
                <span className="text-[#E5E1D8] font-medium">Caretaker Cash (50% Net Share):</span>
                <span className="font-bold font-mono text-[#FAF9F6] text-sm sm:text-base">
                  {formatCurrency(split5050)}
                </span>
              </div>

              {/* Row 2: Add Caretaker Total Commissions */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between py-1 border-b border-[#3E4E3B] gap-1">
                <div>
                  <span className="text-[#E5E1D8] font-medium">Add: Caretaker Total Commissions:</span>
                  {breakdowns.some((b) => b.caretakerCommission > 0) && (
                    <div className="text-[10px] text-[#A0988A] mt-0.5 flex flex-wrap gap-1.5">
                      {breakdowns.filter((b) => b.caretakerCommission > 0).map((b) => (
                        <span key={b.batchId} className="bg-[#2D3A2A] px-1.5 py-0.5 rounded border border-[#5A6E59]/30">
                          {b.tag}: {formatCurrency(b.caretakerCommission)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <span className="font-bold font-mono text-[#8BA888] text-sm sm:text-base shrink-0">
                  +{formatCurrency(caretakerComm)}
                </span>
              </div>

              {/* Row 3: Final Caretaker Take-Home Cash */}
              <div className="flex items-center justify-between pt-2">
                <span className="text-sm font-extrabold text-[#FAF9F6] uppercase tracking-wide">
                  = Caretaker Take-Home Cash:
                </span>
                <div className="px-3 py-1.5 bg-[#8BA888] text-[#2D3A2A] rounded-xl font-mono font-black text-base sm:text-xl shadow-md">
                  {formatCurrency(caretakerTakeHome)}
                </div>
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
