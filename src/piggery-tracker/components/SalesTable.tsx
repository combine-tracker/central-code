import React, { useState } from 'react';
import { SaleEntry, PIGGY_PARTS } from '../types';
import { calculateLine } from '../utils/calculations';
import { formatCurrency, formatKg, formatDate } from '../utils/formatters';
import { Search, Filter, Edit2, Trash2, ShoppingCart, UserCheck, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';

interface SalesTableProps {
  sales: SaleEntry[];
  onEditSale: (sale: SaleEntry) => void;
  onDeleteSale: (id: string) => void;
}

export const SalesTable: React.FC<SalesTableProps> = ({
  sales,
  onEditSale,
  onDeleteSale,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedPart, setSelectedPart] = useState<string>('ALL');
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [deletingSale, setDeletingSale] = useState<SaleEntry | null>(null);

  // Filter sales
  const filteredSales = sales.filter((sale) => {
    const matchesSearch =
      sale.buyerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (sale.notes && sale.notes.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesPart = selectedPart === 'ALL' || sale.piggyPart === selectedPart;
    return matchesSearch && matchesPart;
  });

  // Calculate table totals
  const totalKilos = filteredSales.reduce((acc, s) => acc + (s.kilosSold || 0), 0);
  const totalOwnerLine = filteredSales.reduce((acc, s) => acc + ((s.kilosSold || 0) * (s.ownerPricePerKg || 0)), 0);
  const totalCustomerLine = filteredSales.reduce((acc, s) => {
    const status = s.paymentStatus || (s.caretakerPricePerKg > s.ownerPricePerKg ? 'DEBT' : 'CASH');
    const cp = status === 'DEBT' ? (s.caretakerPricePerKg || s.ownerPricePerKg || 0) : (s.ownerPricePerKg || 0);
    return acc + ((s.kilosSold || 0) * cp);
  }, 0);
  const totalCommissionLine = filteredSales.reduce(
    (acc, s) => acc + ((s.kilosSold || 0) * ((s.caretakerPricePerKg || 0) - (s.ownerPricePerKg || 0))),
    0
  );

  const totalCashReceivedLine = filteredSales.reduce((acc, s) => {
    const status = s.paymentStatus || (s.caretakerPricePerKg > s.ownerPricePerKg ? 'DEBT' : 'CASH');
    const line = calculateLine(s.kilosSold, s.ownerPricePerKg, s.caretakerPricePerKg, status);
    if (status === 'CASH') {
      const paid = s.amountPaidToday !== undefined ? s.amountPaidToday : line.totalLineOwnerPrice;
      return acc + paid;
    } else {
      const initialPaid = s.amountPaidToday || 0;
      const extraPaid = (s.payments || []).reduce((sum, p) => sum + (p.amount || 0), 0);
      return acc + Math.min(line.totalLineCaretakerPrice, initialPaid + extraPaid);
    }
  }, 0);

  const totalDebtAmountLine = filteredSales.reduce((acc, s) => {
    const status = s.paymentStatus || (s.caretakerPricePerKg > s.ownerPricePerKg ? 'DEBT' : 'CASH');
    if (status === 'CASH') return acc;
    const line = calculateLine(s.kilosSold, s.ownerPricePerKg, s.caretakerPricePerKg, status);
    const initialPaid = s.amountPaidToday || 0;
    const extraPaid = (s.payments || []).reduce((sum, p) => sum + (p.amount || 0), 0);
    const totalPaid = initialPaid + extraPaid;
    return acc + Math.max(0, line.totalLineCaretakerPrice - totalPaid);
  }, 0);

  const sampleSale = filteredSales[0] || sales[0];
  const sampleDate = sampleSale?.date || new Date().toISOString().split('T')[0];
  const sampleOwnerPrice = sampleSale?.ownerPricePerKg || 210;
  const sampleCaretakerPrice = sampleSale?.caretakerPricePerKg || 250;
  const sampleDebtComm = sampleCaretakerPrice > sampleOwnerPrice ? (sampleCaretakerPrice - sampleOwnerPrice) : 0;

  return (
    <div className="bg-[#F3F0E9] dark:bg-[#253022] rounded-2xl border border-[#E5E1D8] dark:border-[#3E4E3B] shadow-sm overflow-hidden">
      {/* Table Header Controls */}
      <div 
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="p-4 sm:p-5 bg-[#F0EFE9] dark:bg-[#1E251D] border-b border-[#E5E1D8] dark:border-[#3E4E3B] flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 cursor-pointer select-none hover:bg-[#EBE8E0] transition-colors"
      >
        
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-[#8BA888]/20 text-[#2D3A2A] dark:text-[#8BA888] rounded-lg">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-serif font-bold text-[#2D3A2A] dark:text-[#FAF9F6]">
                Logged Sale Transactions ({filteredSales.length})
              </h3>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#5C6A5A] dark:text-[#A0988A] flex-wrap mt-1">
                <span className="bg-white dark:bg-[#253022] px-2 py-0.5 rounded-md border border-[#CBD5CC] dark:border-[#3E4E3B] text-[#2D3A2A] dark:text-[#FAF9F6] shadow-2xs flex items-center gap-1">
                  <span>Date:</span>
                  <span className="font-bold">{formatDate(sampleDate)}</span>
                </span>
                <span className="bg-white dark:bg-[#253022] px-2 py-0.5 rounded-md border border-[#CBD5CC] dark:border-[#3E4E3B] text-[#2D3A2A] dark:text-[#FAF9F6] shadow-2xs flex items-center gap-1">
                  <span>Owner ₱/kg:</span>
                  <span className="font-bold">{formatCurrency(sampleOwnerPrice)}</span>
                </span>
                <span className="bg-white dark:bg-[#253022] px-2 py-0.5 rounded-md border border-[#CBD5CC] dark:border-[#3E4E3B] text-[#2D3A2A] dark:text-[#FAF9F6] shadow-2xs flex items-center gap-1">
                  <span>Debt Comm ₱/kg:</span>
                  <span className="font-bold text-[#5A6E59] dark:text-[#8BA888]">
                    {sampleDebtComm > 0 ? `+${formatCurrency(sampleDebtComm)}` : '₱0.00'}
                  </span>
                </span>
              </div>
            </div>
          </div>

          {/* Quick Cash vs Debt Summary Badges */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="px-2.5 py-1 bg-emerald-100/80 dark:bg-emerald-950/80 border border-emerald-300 dark:border-emerald-800 rounded-xl text-xs font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1">
              <span>💵 Cash Received:</span>
              <span className="font-extrabold">{formatCurrency(totalCashReceivedLine)}</span>
            </div>
            <div className="px-2.5 py-1 bg-rose-100/80 dark:bg-rose-950/80 border border-rose-300 dark:border-rose-800 rounded-xl text-xs font-bold text-rose-900 dark:text-rose-200 flex items-center gap-1">
              <span>💳 Total Debt:</span>
              <span className="font-extrabold">{formatCurrency(totalDebtAmountLine)}</span>
            </div>
          </div>
        </div>

        {/* Filters and Collapse Toggle */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap" onClick={(e) => e.stopPropagation()}>
          {/* Search Input */}
          <div className="relative flex-1 sm:w-48">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#A0988A]" />
            <input
              type="text"
              placeholder="Search buyer or notes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] text-xs text-[#3A352F] dark:text-[#FAF9F6] rounded-xl focus:ring-2 focus:ring-[#8BA888] focus:outline-none"
            />
          </div>

          {/* Part Filter */}
          <div className="relative">
            <Filter className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-[#A0988A]" />
            <select
              value={selectedPart}
              onChange={(e) => setSelectedPart(e.target.value)}
              className="pl-8 pr-7 py-1.5 bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] text-xs font-semibold text-[#2D3A2A] dark:text-[#FAF9F6] rounded-xl focus:ring-2 focus:ring-[#8BA888] focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Parts ({sales.length})</option>
              {PIGGY_PARTS.map((part) => (
                <option key={part} value={part}>
                  {part}
                </option>
              ))}
            </select>
          </div>

          {/* Collapse Toggle Button */}
          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="px-3 py-1.5 bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] rounded-xl text-[#3A352F] dark:text-[#FAF9F6] hover:bg-[#F3F0E9] transition-colors flex items-center gap-1.5 text-xs font-bold shrink-0 cursor-pointer shadow-2xs"
          >
            <span>{isCollapsed ? 'Expand List' : 'Collapse List'}</span>
            {isCollapsed ? <ChevronDown className="w-4 h-4 text-[#8BA888]" /> : <ChevronUp className="w-4 h-4 text-[#8BA888]" />}
          </button>
        </div>

      </div>

      {/* Table Content */}
      {!isCollapsed && (
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-[#E5E1D8]/80 dark:bg-[#1E251D] text-[#3A352F] dark:text-[#FAF9F6] font-bold uppercase tracking-wider text-[11px] border-b border-[#D9D3C7] dark:border-[#3E4E3B]">
              <th className="py-3 px-3">#</th>
              <th className="py-3 px-3">Buyer</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-3">Piggy Part</th>
              <th className="py-3 px-3 text-right">Kilos (kg)</th>
              <th className="py-3 px-3 text-right">Owner Base</th>
              <th className="py-3 px-3 text-right">Total Sale</th>
              <th className="py-3 px-3 text-right">Debt Comm Total</th>
              <th className="py-3 px-3 text-right text-emerald-900 dark:text-emerald-300 bg-emerald-100/60 dark:bg-emerald-950/40 border-l border-emerald-200 dark:border-emerald-800">Cash Received</th>
              <th className="py-3 px-3 text-right text-rose-900 dark:text-rose-300 bg-rose-100/60 dark:bg-rose-950/40">Debt Amount</th>
              <th className="py-3 px-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#3E4E3B] font-medium text-[#3A352F] dark:text-[#E5E1D8] bg-white dark:bg-[#1E251D]">
            {filteredSales.length === 0 ? (
              <tr>
                <td colSpan={11} className="py-8 text-center text-[#A0988A]">
                  <UserCheck className="w-8 h-8 mx-auto mb-2 text-[#D9D3C7]" />
                  <p className="font-semibold text-[#3A352F] dark:text-[#FAF9F6]">No sale transactions found.</p>
                  <p className="text-[11px] mt-0.5">Use the form above to add pig butchering sales.</p>
                </td>
              </tr>
            ) : (
              filteredSales.map((sale, idx) => {
                const status = sale.paymentStatus || (sale.caretakerPricePerKg > sale.ownerPricePerKg ? 'DEBT' : 'CASH');
                const line = calculateLine(
                  sale.kilosSold,
                  sale.ownerPricePerKg,
                  sale.caretakerPricePerKg,
                  status
                );

                const initialPaid = sale.amountPaidToday !== undefined 
                  ? sale.amountPaidToday 
                  : (status === 'CASH' ? line.totalLineOwnerPrice : 0);
                const extraPaid = (sale.payments || []).reduce((sum, p) => sum + (p.amount || 0), 0);
                
                const cashReceived = status === 'CASH' 
                  ? initialPaid 
                  : Math.min(line.totalLineCaretakerPrice, initialPaid + extraPaid);

                const debtAmount = status === 'CASH' 
                  ? 0 
                  : Math.max(0, line.totalLineCaretakerPrice - cashReceived);

                return (
                  <tr key={sale.id} className="hover:bg-[#FAF9F6] dark:hover:bg-[#253022] transition-colors">
                    <td className="py-3 px-3 font-bold text-[#A0988A]">{idx + 1}</td>
                    <td className="py-3 px-3 font-bold text-[#2D3A2A] dark:text-[#FAF9F6]">
                      <div>{sale.buyerName}</div>
                      {sale.notes && (
                        <span className="text-[10px] text-[#A0988A] font-normal block truncate max-w-[140px]">
                          {sale.notes}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="flex flex-col items-start gap-0.5">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${
                          status === 'CASH'
                            ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                            : line.caretakerCommissionPerKg === 0
                              ? 'bg-amber-50 dark:bg-amber-950 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-800'
                              : 'bg-rose-50 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                        }`}>
                          {status === 'CASH' 
                            ? '💵 CASH' 
                            : line.caretakerCommissionPerKg === 0
                              ? '💳 DEBT (EXEMPTED)'
                              : '💳 DEBT'}
                        </span>
                        {status === 'DEBT' && line.caretakerCommissionPerKg === 0 && (
                          <span className="text-[9px] font-bold text-amber-800 dark:text-amber-400">₱0.00 Comm</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#F3F0E9] dark:bg-[#253022] text-[#2D3A2A] dark:text-[#FAF9F6] border border-[#E5E1D8] dark:border-[#3E4E3B]">
                        {sale.piggyPart}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-[#2D3A2A] dark:text-[#FAF9F6] whitespace-nowrap">
                      {formatKg(sale.kilosSold)}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-[#5A5A40] dark:text-[#A0988A]">
                      {formatCurrency(line.totalLineOwnerPrice)}
                    </td>
                    <td className="py-3 px-3 text-right font-extrabold text-[#2D3A2A] dark:text-[#FAF9F6]">
                      {formatCurrency(line.totalLineCaretakerPrice)}
                    </td>
                    <td className="py-3 px-3 text-right font-extrabold text-[#5A6E59] dark:text-[#8BA888]">
                      {formatCurrency(line.lineCaretakerCommissionTotal)}
                    </td>
                    {/* CASH RECEIVED COLUMN */}
                    <td className="py-3 px-3 text-right font-extrabold text-emerald-700 dark:text-emerald-400 bg-emerald-50/40 dark:bg-emerald-950/20 border-l border-emerald-100 dark:border-emerald-900 whitespace-nowrap">
                      {formatCurrency(cashReceived)}
                    </td>
                    {/* DEBT AMOUNT COLUMN */}
                    <td className="py-3 px-3 text-right font-extrabold bg-rose-50/30 dark:bg-rose-950/20 whitespace-nowrap">
                      {debtAmount > 0 ? (
                        <span className="text-[#C06C84] dark:text-rose-300 bg-rose-100/60 dark:bg-rose-950/60 px-1.5 py-0.5 rounded font-extrabold">
                          {formatCurrency(debtAmount)}
                        </span>
                      ) : (
                        <span className="text-emerald-700 dark:text-emerald-400 font-semibold text-[11px]">
                          ₱0.00
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => onEditSale(sale)}
                          className="px-2.5 py-1 text-[11px] font-bold bg-[#E8EFEA] dark:bg-[#3E4E3B] hover:bg-[#8BA888] text-[#2D3A2A] dark:text-[#FAF9F6] hover:text-white rounded-lg border border-[#8BA888]/40 transition-all cursor-pointer flex items-center gap-1 shadow-2xs"
                          title="Edit transaction"
                        >
                          <Edit2 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => setDeletingSale(sale)}
                          className="px-2.5 py-1 text-[11px] font-bold bg-rose-50 dark:bg-rose-950 hover:bg-rose-600 text-rose-700 dark:text-rose-300 hover:text-white rounded-lg border border-rose-200 dark:border-rose-800 transition-all cursor-pointer flex items-center gap-1 shadow-2xs"
                          title="Delete transaction"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>

          {/* Table Summary Footer */}
          {filteredSales.length > 0 && (
            <tfoot className="bg-[#E5E1D8] dark:bg-[#253022] border-t-2 border-[#D9D3C7] dark:border-[#3E4E3B] font-extrabold text-[#2D3A2A] dark:text-[#FAF9F6]">
              <tr>
                <td colSpan={4} className="py-3 px-3 text-[#3A352F] dark:text-[#FAF9F6] font-bold uppercase text-[11px]">
                  Batch Table Subtotal ({filteredSales.length} Items)
                </td>
                <td className="py-3 px-3 text-right font-extrabold text-[#2D3A2A] dark:text-[#FAF9F6]">
                  {formatKg(totalKilos)}
                </td>
                <td className="py-3 px-3 text-right text-[#5A5A40] dark:text-[#A0988A]">
                  {formatCurrency(totalOwnerLine)}
                </td>
                <td className="py-3 px-3 text-right text-[#2D3A2A] dark:text-[#FAF9F6]">
                  {formatCurrency(totalCustomerLine)}
                </td>
                <td className="py-3 px-3 text-right text-[#5A6E59] dark:text-[#8BA888]">
                  {formatCurrency(totalCommissionLine)}
                </td>
                <td className="py-3 px-3 text-right text-emerald-800 dark:text-emerald-300 bg-emerald-100/80 dark:bg-emerald-950/60 font-black border-l border-emerald-200 dark:border-emerald-800">
                  {formatCurrency(totalCashReceivedLine)}
                </td>
                <td className="py-3 px-3 text-right text-[#C06C84] dark:text-rose-300 bg-rose-100/80 dark:bg-rose-950/60 font-black">
                  {formatCurrency(totalDebtAmountLine)}
                </td>
                <td></td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      )}

      {/* Custom Delete Confirmation Modal */}
      {deletingSale && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white dark:bg-[#1E271C] rounded-2xl max-w-md w-full p-5 space-y-4 border border-[#E5E1D8] dark:border-[#3E4E3B] shadow-2xl">
            <div className="flex items-center gap-3 text-rose-700 dark:text-rose-400">
              <div className="p-2.5 bg-rose-100 dark:bg-rose-950/80 rounded-xl">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#2D3A2A] dark:text-[#FAF9F6]">Delete Sale Transaction</h3>
                <p className="text-xs text-[#5C6A5A] dark:text-[#A0988A]">This action cannot be undone.</p>
              </div>
            </div>
            <p className="text-sm text-[#3A352F] dark:text-[#E5E1D8]">
              Are you sure you want to delete the sale transaction for <strong className="text-[#2D3A2A] dark:text-[#FAF9F6]">{deletingSale.buyerName}</strong> ({deletingSale.kilosSold} kg, {deletingSale.piggyPart})?
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E5E1D8] dark:border-[#3E4E3B]">
              <button
                type="button"
                onClick={() => setDeletingSale(null)}
                className="px-4 py-2 text-xs font-bold text-[#5C6A5A] dark:text-[#A0988A] hover:bg-[#F3F0E9] dark:hover:bg-[#253022] rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteSale(deletingSale.id);
                  setDeletingSale(null);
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
