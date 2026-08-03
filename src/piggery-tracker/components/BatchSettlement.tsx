import React, { useState } from 'react';
import { BatchSettlementSummary } from '../types';
import { formatCurrency, formatKg } from '../utils/formatters';
import { Calculator, Scale, TrendingUp, DollarSign, ShieldCheck, ChevronDown, ChevronUp } from 'lucide-react';

interface BatchSettlementProps {
  summary: BatchSettlementSummary;
  batchTag: string;
}

export const BatchSettlement: React.FC<BatchSettlementProps> = ({
  summary,
}) => {
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);

  return (
    <div className="bg-[#F3F0E9] rounded-2xl border border-[#E5E1D8] shadow-sm overflow-hidden">
      {/* Header */}
      <div 
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="bg-[#EAF0EB] text-[#2D3A2A] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 cursor-pointer select-none hover:bg-[#E2E8E2] transition-colors border-b border-[#D0DAD1]"
      >
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-[#2D3A2A]/10 text-[#2D3A2A] rounded-lg">
            <Calculator className="w-4 h-4 text-[#2D3A2A]" />
          </div>
          <span className="text-xs font-bold text-[#2D3A2A]">Automated Sales Metrics</span>
        </div>

        <div className="flex items-center gap-2 flex-wrap" onClick={(e) => e.stopPropagation()}>
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-0.5 bg-[#2D3A2A]/10 border border-[#2D3A2A]/15 text-[#2D3A2A] text-xs font-semibold rounded-full">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
            <span>Automated Calculations</span>
          </div>

          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="px-2.5 py-1 bg-white border border-[#CBD5CC] rounded-lg text-[#2D3A2A] hover:bg-[#F0F4F1] transition-colors flex items-center gap-1 text-xs font-bold cursor-pointer shadow-2xs"
          >
            <span>{isCollapsed ? 'Expand Settlement' : 'Collapse Settlement'}</span>
            {isCollapsed ? <ChevronDown className="w-3.5 h-3.5 text-[#5C6A5A]" /> : <ChevronUp className="w-3.5 h-3.5 text-[#5C6A5A]" />}
          </button>
        </div>
      </div>

      {!isCollapsed && (
      <div className="p-2 sm:p-3 space-y-2">
        {/* 3 Automated Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          
          {/* Total Kilos Sold */}
          <div className="p-2 sm:p-2.5 rounded-lg border border-[#E5E1D8] bg-white hover:border-[#D9D3C7] transition-all relative shadow-2xs">
            <div className="flex items-center justify-between mb-0.5">
              <span className="text-[10px] font-extrabold text-[#2D3A2A] uppercase tracking-wider">
                Total Kilos Sold
              </span>
              <Scale className="w-3 h-3 text-[#A0988A]" />
            </div>
            <div className="text-sm sm:text-base font-extrabold text-[#2D3A2A]">
              {formatKg(summary.totalKilosSold)}
            </div>
            <span className="text-[8.5px] text-[#A0988A] block mt-0.5">
              Formula: <code className="bg-[#F3F0E9] px-1 py-0.2 rounded text-[#3A352F] font-mono">SUM(Kilos Sold)</code>
            </span>
          </div>

          {/* Total Caretaker Kilo Commission */}
          <div className="p-2 sm:p-2.5 rounded-lg border border-[#8BA888]/50 bg-[#E8EFEA] hover:bg-[#dfe8e1] transition-all relative shadow-2xs">
            <div className="flex items-center justify-between mb-0.5">
              <span className="text-[10px] font-extrabold text-[#2D3A2A] uppercase tracking-wider">
                Total Caretaker Kilo Commission
              </span>
              <TrendingUp className="w-3 h-3 text-[#5A6E59]" />
            </div>
            <div className="text-sm sm:text-base font-extrabold text-[#2D3A2A]">
              {formatCurrency(summary.totalCaretakerCommission)}
            </div>
            <span className="text-[8.5px] text-[#5A6E59] block mt-0.5">
              Formula: <code className="bg-[#FAF9F6] px-1 py-0.2 rounded font-mono text-[#2D3A2A]">SUM(Kilos × (Caretaker - Owner Price))</code>
            </span>
          </div>

          {/* Total Owner Base Sales */}
          <div className="p-2 sm:p-2.5 rounded-lg border border-[#D9D3C7] bg-[#FAF9F6] hover:bg-white transition-all relative shadow-2xs">
            <div className="flex items-center justify-between mb-0.5">
              <span className="text-[10px] font-extrabold text-[#3A352F] uppercase tracking-wider">
                Total Owner Base Sales
              </span>
              <DollarSign className="w-3 h-3 text-[#5A5A40]" />
            </div>
            <div className="text-sm sm:text-base font-extrabold text-[#3A352F]">
              {formatCurrency(summary.totalOwnerBaseSales)}
            </div>
            <span className="text-[8.5px] text-[#A0988A] block mt-0.5">
              Formula: <code className="bg-[#E5E1D8] px-1 py-0.2 rounded font-mono text-[#3A352F]">SUM(Kilos × Owner Price)</code>
            </span>
          </div>

        </div>

        {/* Calculation Summary Banner */}
        <div className="bg-[#EAF0EB] text-[#2D3A2A] border border-[#CBD5CC] px-3 py-2 rounded-lg text-[11px] flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-[#2D3A2A]">Total Customer Cash Collected:</span>
            <span className="font-extrabold text-[#2D3A2A] text-xs sm:text-sm">{formatCurrency(summary.totalCustomerGrossSales)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[#5C6A5A] font-medium">Total Owner Base Sales:</span>
            <span className="font-bold text-[#2D3A2A]">{formatCurrency(summary.totalOwnerBaseSales)}</span>
          </div>
        </div>

      </div>
      )}
    </div>
  );
};
