import React from 'react';
import { BatchSettlementSummary } from '../types';
import { formatCurrency, formatKg } from '../utils/formatters';

interface StickySummaryFooterProps {
  summary: BatchSettlementSummary;
}

export const StickySummaryFooter: React.FC<StickySummaryFooterProps> = ({ summary }) => {
  return (
    <div className="fixed bottom-16 left-0 right-0 z-30 bg-[#2D3A2A]/95 text-[#FAF9F6] border-t border-[#3E4E3B] px-4 py-2 backdrop-blur-md shadow-lg md:hidden print:hidden">
      <div className="max-w-7xl mx-auto flex items-center justify-between text-xs">
        <div>
          <span className="text-[10px] text-[#A0988A] block uppercase tracking-wider font-semibold">
            Kilos Sold
          </span>
          <span className="font-bold text-[#FAF9F6]">{formatKg(summary.totalKilosSold)}</span>
        </div>

        <div className="text-center">
          <span className="text-[10px] text-[#A0988A] block uppercase tracking-wider font-semibold">
            Gross Sales
          </span>
          <span className="font-bold text-[#FAF9F6]">{formatCurrency(summary.totalCustomerGrossSales)}</span>
        </div>

        <div className="text-right">
          <span className="text-[10px] text-[#8BA888] block uppercase tracking-wider font-semibold">
            Net Profit Pool
          </span>
          <span className="font-bold text-[#8BA888]">{formatCurrency(summary.netProfitPool)}</span>
        </div>
      </div>
    </div>
  );
};
