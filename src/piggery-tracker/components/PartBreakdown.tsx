import React, { useState } from 'react';
import { SaleEntry, PIGGY_PARTS, PiggyPart } from '../types';
import { formatCurrency, formatKg } from '../utils/formatters';
import { PieChart, ChevronDown, ChevronUp } from 'lucide-react';

interface PartBreakdownProps {
  sales: SaleEntry[];
}

export const PartBreakdown: React.FC<PartBreakdownProps> = ({ sales }) => {
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const totalKilosAll = sales.reduce((sum, s) => sum + (s.kilosSold || 0), 0);

  const PART_ICONS: Record<PiggyPart, string> = {
    Meat: '🥩',
    Head: '🐷',
    Liver: '🫀',
    Intestines: '🪱',
    Foot: '🦶',
    Others: '📦',
  };

  const partStats = PIGGY_PARTS.map((part) => {
    const partSales = sales.filter((s) => s.piggyPart === part);
    const totalKilos = partSales.reduce((sum, s) => sum + (s.kilosSold || 0), 0);
    
    const cashSales = partSales.filter((s) => (s.paymentStatus || (s.caretakerPricePerKg > s.ownerPricePerKg ? 'DEBT' : 'CASH')) === 'CASH');
    const debtSales = partSales.filter((s) => (s.paymentStatus || (s.caretakerPricePerKg > s.ownerPricePerKg ? 'DEBT' : 'CASH')) === 'DEBT');

    const cashKilos = cashSales.reduce((sum, s) => sum + (s.kilosSold || 0), 0);
    const debtKilos = debtSales.reduce((sum, s) => sum + (s.kilosSold || 0), 0);

    const ownerAmount = partSales.reduce((sum, s) => sum + ((s.kilosSold || 0) * (s.ownerPricePerKg || 0)), 0);
    
    // Debt commission only
    const caretakerDebtCommission = debtSales.reduce(
      (sum, s) => sum + ((s.kilosSold || 0) * Math.max(0, (s.caretakerPricePerKg || 0) - (s.ownerPricePerKg || 0))),
      0
    );

    return {
      part,
      icon: PART_ICONS[part] || '🥩',
      totalKilos,
      cashKilos,
      debtKilos,
      ownerAmount,
      caretakerDebtCommission,
    };
  });

  // Totals
  const sumTotalKilos = partStats.reduce((acc, p) => acc + p.totalKilos, 0);
  const sumCashKilos = partStats.reduce((acc, p) => acc + p.cashKilos, 0);
  const sumDebtKilos = partStats.reduce((acc, p) => acc + p.debtKilos, 0);
  const sumOwnerAmount = partStats.reduce((acc, p) => acc + p.ownerAmount, 0);
  const sumDebtCommission = partStats.reduce((acc, p) => acc + p.caretakerDebtCommission, 0);

  return (
    <div className="bg-[#F3F0E9] dark:bg-[#253022] rounded-2xl border border-[#E5E1D8] dark:border-[#3E4E3B] shadow-sm overflow-hidden p-4 sm:p-5 space-y-4">
      <div 
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-[#E5E1D8] dark:border-[#3E4E3B] pb-3 gap-2 cursor-pointer select-none hover:opacity-90 transition-opacity"
      >
        <div className="flex items-center gap-2">
          <div className="p-2 bg-[#8BA888]/20 text-[#2D3A2A] dark:text-[#8BA888] rounded-lg">
            <PieChart className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-serif font-semibold text-[#2D3A2A] dark:text-[#FAF9F6]">
              Per-Batch Part & Payment Type Summary
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-center" onClick={(e) => e.stopPropagation()}>
          <span className="text-xs font-bold text-[#2D3A2A] dark:text-[#FAF9F6] bg-[#E8EFEA] dark:bg-[#3E4E3B] border border-[#8BA888]/30 px-2.5 py-1 rounded-lg">
            Total Weight: {formatKg(totalKilosAll)}
          </span>

          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="px-3 py-1 bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] rounded-xl text-[#3A352F] dark:text-[#FAF9F6] hover:bg-[#F3F0E9] transition-colors flex items-center gap-1.5 text-xs font-bold cursor-pointer"
          >
            <span>{isCollapsed ? 'Expand Summary' : 'Collapse Summary'}</span>
            {isCollapsed ? <ChevronDown className="w-4 h-4 text-[#8BA888]" /> : <ChevronUp className="w-4 h-4 text-[#8BA888]" />}
          </button>
        </div>
      </div>

      {!isCollapsed && (
      /* Summary Table */
      <div className="overflow-x-auto rounded-xl border border-[#E5E1D8] dark:border-[#3E4E3B] bg-white dark:bg-[#1E251D]">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-[#E5E1D8]/80 dark:bg-[#253022] text-[#3A352F] dark:text-[#FAF9F6] font-bold uppercase tracking-wider text-[11px] border-b border-[#D9D3C7] dark:border-[#3E4E3B]">
              <th className="py-2.5 px-3">Piggy Part</th>
              <th className="py-2.5 px-3 text-right">Total Kilos (kg)</th>
              <th className="py-2.5 px-3 text-right">Cash Sales (kg)</th>
              <th className="py-2.5 px-3 text-right">Debt Sales (kg)</th>
              <th className="py-2.5 px-3 text-right">Owner Amount (₱)</th>
              <th className="py-2.5 px-3 text-right">Caretaker Debt Comm (₱)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#3E4E3B] font-medium text-[#3A352F] dark:text-[#E5E1D8]">
            {partStats.map((item) => (
              <tr key={item.part} className="hover:bg-[#FAF9F6] dark:hover:bg-[#253022]">
                <td className="py-2.5 px-3 font-bold text-[#2D3A2A] dark:text-[#FAF9F6]">
                  <span className="mr-1.5">{item.icon}</span>
                  <span>{item.part}</span>
                </td>
                <td className="py-2.5 px-3 text-right font-bold text-[#2D3A2A] dark:text-[#FAF9F6]">
                  {formatKg(item.totalKilos)}
                </td>
                <td className="py-2.5 px-3 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                  {formatKg(item.cashKilos)}
                </td>
                <td className="py-2.5 px-3 text-right font-semibold text-rose-700 dark:text-rose-400">
                  {formatKg(item.debtKilos)}
                </td>
                <td className="py-2.5 px-3 text-right font-bold text-[#3A352F] dark:text-[#E5E1D8]">
                  {formatCurrency(item.ownerAmount)}
                </td>
                <td className="py-2.5 px-3 text-right font-bold text-[#5A6E59] dark:text-[#8BA888]">
                  {formatCurrency(item.caretakerDebtCommission)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-[#E5E1D8] dark:bg-[#253022] border-t-2 border-[#D9D3C7] dark:border-[#3E4E3B] font-extrabold text-[#2D3A2A] dark:text-[#FAF9F6]">
            <tr>
              <td className="py-3 px-3 uppercase text-[11px] font-black">TOTALS</td>
              <td className="py-3 px-3 text-right">{formatKg(sumTotalKilos)}</td>
              <td className="py-3 px-3 text-right text-emerald-800 dark:text-emerald-400">{formatKg(sumCashKilos)}</td>
              <td className="py-3 px-3 text-right text-rose-800 dark:text-rose-400">{formatKg(sumDebtKilos)}</td>
              <td className="py-3 px-3 text-right">{formatCurrency(sumOwnerAmount)}</td>
              <td className="py-3 px-3 text-right text-[#5A6E59] dark:text-[#8BA888]">{formatCurrency(sumDebtCommission)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      )}
    </div>
  );
};
