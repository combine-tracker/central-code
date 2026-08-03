import React, { useState } from 'react';
import { SaleEntry, CollectionPayment } from '../types';
import { formatCurrency, formatKg } from '../utils/formatters';
import { CreditCard, DollarSign, User, Search, CheckCircle2, Clock, AlertTriangle, History, X, Check, ChevronDown, ChevronUp } from 'lucide-react';

interface DebtCollectionLedgerProps {
  sales: SaleEntry[];
  onUpdateSale: (id: string, sale: Omit<SaleEntry, 'id' | 'createdAt'>) => void;
}

export const DebtCollectionLedger: React.FC<DebtCollectionLedgerProps> = ({
  sales,
  onUpdateSale,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'UNPAID' | 'PARTIAL' | 'PAID'>('ALL');
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  
  // Modal states for recording collection
  const [selectedSale, setSelectedSale] = useState<SaleEntry | null>(null);
  const [collectionAmount, setCollectionAmount] = useState<string>('');
  const [collectionDate, setCollectionDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [collectionNotes, setCollectionNotes] = useState<string>('');
  const [collectionError, setCollectionError] = useState<string | null>(null);

  // History modal state
  const [historySale, setHistorySale] = useState<SaleEntry | null>(null);

  // Filter DEBT sales only (or sales marked as credit)
  const debtSales = sales.filter((s) => s.paymentStatus === 'DEBT');

  // Compute stats for debt sales
  let grandTotalDebt = 0;
  let grandTotalPaid = 0;
  let grandRemainingBalance = 0;

  const debtItems = debtSales.map((sale) => {
    const k = sale.kilosSold || 0;
    const cp = Math.max(sale.ownerPricePerKg || 0, sale.caretakerPricePerKg || sale.ownerPricePerKg || 0);
    const totalDebt = k * cp;
    const initialPaid = sale.amountPaidToday || 0;
    const extraPaid = (sale.payments || []).reduce((sum, p) => sum + (p.amount || 0), 0);
    const totalPaid = initialPaid + extraPaid;
    const remaining = Math.max(0, totalDebt - totalPaid);

    let status: 'UNPAID' | 'PARTIAL' | 'PAID' = 'UNPAID';
    if (totalPaid >= totalDebt - 0.01) {
      status = 'PAID';
    } else if (totalPaid > 0) {
      status = 'PARTIAL';
    }

    grandTotalDebt += totalDebt;
    grandTotalPaid += totalPaid;
    grandRemainingBalance += remaining;

    return {
      sale,
      totalDebt,
      totalPaid,
      remaining,
      status,
    };
  });

  // Filtered Items
  const filteredItems = debtItems.filter((item) => {
    const matchesSearch =
      item.sale.buyerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.sale.piggyPart.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.sale.notes || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'ALL' || item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const sumFilteredTotalDebt = filteredItems.reduce((acc, i) => acc + i.totalDebt, 0);
  const sumFilteredTotalPaid = filteredItems.reduce((acc, i) => acc + i.totalPaid, 0);
  const sumFilteredRemaining = filteredItems.reduce((acc, i) => acc + i.remaining, 0);

  // Open Record Collection Modal
  const handleOpenCollectionModal = (sale: SaleEntry, remaining: number) => {
    setSelectedSale(sale);
    setCollectionAmount(remaining > 0 ? String(remaining) : '');
    setCollectionDate(new Date().toISOString().split('T')[0]);
    setCollectionNotes('');
    setCollectionError(null);
  };

  // Submit Collection Payment
  const handleSaveCollection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSale) return;

    const amt = parseFloat(collectionAmount);
    if (isNaN(amt) || amt <= 0) {
      setCollectionError('Please enter a valid payment amount greater than ₱0.');
      return;
    }

    const k = selectedSale.kilosSold || 0;
    const cp = Math.max(selectedSale.ownerPricePerKg || 0, selectedSale.caretakerPricePerKg || selectedSale.ownerPricePerKg || 0);
    const totalDebt = k * cp;
    const initialPaid = selectedSale.amountPaidToday || 0;
    const extraPaid = (selectedSale.payments || []).reduce((sum, p) => sum + (p.amount || 0), 0);
    const currentRemaining = Math.max(0, totalDebt - (initialPaid + extraPaid));

    if (amt > currentRemaining + 0.01) {
      setCollectionError(`Notice: Amount entered (${formatCurrency(amt)}) exceeds remaining balance (${formatCurrency(currentRemaining)}). Please adjust the payment amount.`);
      return;
    }

    const newPayment: CollectionPayment = {
      id: `coll-${Date.now()}`,
      date: collectionDate,
      amount: amt,
      notes: collectionNotes.trim() ? collectionNotes.trim() : undefined,
      createdAt: new Date().toISOString(),
    };

    const updatedPayments = [...(selectedSale.payments || []), newPayment];

    // Prepare updated sale object
    const { id, createdAt, ...salePayload } = selectedSale;

    onUpdateSale(id, {
      ...salePayload,
      payments: updatedPayments,
    });

    setSelectedSale(null);
  };

  return (
    <div className="bg-[#F3F0E9] dark:bg-[#253022] rounded-2xl border border-[#E5E1D8] dark:border-[#3E4E3B] shadow-sm overflow-hidden">
      
      {/* Header */}
      <div 
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="bg-[#2D3A2A] text-[#FAF9F6] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer select-none hover:bg-[#253022] transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-[#C06C84]/30 text-rose-200 border border-[#C06C84]/40 rounded-xl">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-serif font-semibold">
              Unpaid Debt & Collection Ledger
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap" onClick={(e) => e.stopPropagation()}>
          <span className="px-2.5 py-1 bg-[#C06C84]/20 border border-[#C06C84]/40 text-rose-300 text-xs font-bold rounded-full flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            <span>Debt Records ({debtSales.length})</span>
          </span>

          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="px-3 py-1 bg-[#3E4E3B] border border-[#5A6E59] rounded-xl text-[#FAF9F6] hover:bg-[#5A6E59] transition-colors flex items-center gap-1.5 text-xs font-bold cursor-pointer"
          >
            <span>{isCollapsed ? 'Expand Ledger' : 'Collapse Ledger'}</span>
            {isCollapsed ? <ChevronDown className="w-4 h-4 text-[#8BA888]" /> : <ChevronUp className="w-4 h-4 text-[#8BA888]" />}
          </button>
        </div>
      </div>

      {!isCollapsed && (
      <>
      {/* Filters & Search */}
      <div className="p-4 bg-[#F3F0E9] dark:bg-[#253022] border-b border-[#E5E1D8] dark:border-[#3E4E3B] flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#A0988A]" />
          <input
            type="text"
            placeholder="Search buyer or part..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white dark:bg-[#1E271C] border border-[#D9D3C7] dark:border-[#3E4E3B] rounded-xl focus:ring-2 focus:ring-[#8BA888] focus:outline-none"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 bg-white dark:bg-[#1E271C] p-1 border border-[#D9D3C7] dark:border-[#3E4E3B] rounded-xl w-full sm:w-auto overflow-x-auto">
          {(['ALL', 'UNPAID', 'PARTIAL', 'PAID'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 text-[11px] font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-[#2D3A2A] text-[#FAF9F6] dark:bg-[#8BA888] dark:text-[#1A2218] shadow-2xs'
                  : 'text-[#A0988A] hover:text-[#3A352F]'
              }`}
            >
              {st === 'ALL' ? 'All Credit' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Table List */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#E5E1D8]/60 dark:bg-[#1E271C] text-[#5A5A40] dark:text-[#A0988A] font-bold uppercase tracking-wider border-b border-[#E5E1D8] dark:border-[#3E4E3B]">
            <tr>
              <th className="py-3 px-4">Customer Name</th>
              <th className="py-3 px-4">Item & Details</th>
              <th className="py-3 px-4 text-right">Total Debt</th>
              <th className="py-3 px-4 text-right">Total Paid</th>
              <th className="py-3 px-4 text-right">Remaining Balance</th>
              <th className="py-3 px-4 text-center">Status</th>
              <th className="py-3 px-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#3E4E3B] bg-white dark:bg-[#1A2218]">
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-[#A0988A]">
                  No credit debt transactions found for this selection.
                </td>
              </tr>
            ) : (
              filteredItems.map(({ sale, totalDebt, totalPaid, remaining, status }) => (
                <tr key={sale.id} className="hover:bg-[#FAF9F6] dark:hover:bg-[#253022] transition-colors">
                  {/* Buyer Name */}
                  <td className="py-3 px-4 font-bold text-[#2D3A2A] dark:text-[#FAF9F6]">
                    <div className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-[#8BA888]" />
                      <span>{sale.buyerName}</span>
                    </div>
                  </td>

                  {/* Piggy Part & Kilos */}
                  <td className="py-3 px-4 text-[#5A5A40] dark:text-[#E5E1D8]">
                    <div className="font-semibold">{sale.piggyPart} ({formatKg(sale.kilosSold)})</div>
                    <div className="text-[10px] text-[#A0988A]">{sale.date}</div>
                  </td>

                  {/* Total Debt */}
                  <td className="py-3 px-4 text-right font-bold text-[#3A352F] dark:text-[#E5E1D8]">
                    {formatCurrency(totalDebt)}
                  </td>

                  {/* Total Paid */}
                  <td className="py-3 px-4 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                    {formatCurrency(totalPaid)}
                  </td>

                  {/* Remaining Balance */}
                  <td className="py-3 px-4 text-right font-extrabold text-[#C06C84]">
                    {formatCurrency(remaining)}
                  </td>

                  {/* Status Badge */}
                  <td className="py-3 px-4 text-center">
                    {status === 'UNPAID' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                        <AlertTriangle className="w-3 h-3" /> Unpaid
                      </span>
                    )}
                    {status === 'PARTIAL' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                        <Clock className="w-3 h-3" /> Partial
                      </span>
                    )}
                    {status === 'PAID' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        <CheckCircle2 className="w-3 h-3" /> Fully Paid
                      </span>
                    )}
                  </td>

                  {/* Action */}
                  <td className="py-3 px-4 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => handleOpenCollectionModal(sale, remaining)}
                        className="px-2.5 py-1 bg-[#2D3A2A] hover:bg-[#3E4E3B] text-[#FAF9F6] dark:bg-[#8BA888] dark:text-[#1A2218] text-[11px] font-bold rounded-lg transition-all cursor-pointer shadow-2xs flex items-center gap-1"
                      >
                        <DollarSign className="w-3 h-3" />
                        <span>Record Collection</span>
                      </button>

                      {(sale.payments && sale.payments.length > 0) && (
                        <button
                          onClick={() => setHistorySale(sale)}
                          title="View Payment History"
                          className="p-1 bg-[#E5E1D8] dark:bg-[#3E4E3B] text-[#3A352F] dark:text-[#FAF9F6] rounded-lg hover:bg-[#D9D3C7] transition-all cursor-pointer"
                        >
                          <History className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
          {filteredItems.length > 0 && (
            <tfoot className="bg-[#E8EFEA] dark:bg-[#253022] border-t-2 border-[#8BA888]/40 font-extrabold text-[#2D3A2A] dark:text-[#FAF9F6]">
              <tr>
                <td colSpan={2} className="py-3 px-4 text-[#2D3A2A] dark:text-[#FAF9F6] font-extrabold uppercase text-[11px]">
                  TOTALS
                </td>
                <td className="py-3 px-4 text-right font-extrabold text-[#2D3A2A] dark:text-[#FAF9F6]">
                  {formatCurrency(sumFilteredTotalDebt)}
                </td>
                <td className="py-3 px-4 text-right font-extrabold text-emerald-700 dark:text-emerald-400">
                  {formatCurrency(sumFilteredTotalPaid)}
                </td>
                <td className="py-3 px-4 text-right font-extrabold text-[#C06C84]">
                  {formatCurrency(sumFilteredRemaining)}
                </td>
                <td colSpan={2} className="py-3 px-4"></td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      {/* Record Collection Modal Popup */}
      {selectedSale && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1E271C] border border-[#E5E1D8] dark:border-[#3E4E3B] rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl animate-in fade-in zoom-in duration-150">
            
            <div className="flex items-center justify-between border-b border-[#E5E1D8] dark:border-[#3E4E3B] pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-[#8BA888]/20 text-[#2D3A2A] dark:text-[#8BA888] rounded-lg">
                  <DollarSign className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-sm text-[#2D3A2A] dark:text-[#FAF9F6]">
                  Record Partial / Full Debt Collection
                </h3>
              </div>
              <button
                onClick={() => setSelectedSale(null)}
                className="text-[#A0988A] hover:text-[#3A352F] dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Buyer context summary */}
            <div className="bg-[#FAF9F6] dark:bg-[#253022] p-3 rounded-xl border border-[#E5E1D8] dark:border-[#3E4E3B] space-y-1.5 text-xs">
              <div className="flex justify-between text-[#3A352F] dark:text-[#E5E1D8]">
                <span className="font-medium text-[#A0988A]">Buyer Name:</span>
                <strong className="text-[#2D3A2A] dark:text-[#FAF9F6]">{selectedSale.buyerName}</strong>
              </div>
              <div className="flex justify-between text-[#3A352F] dark:text-[#E5E1D8]">
                <span className="font-medium text-[#A0988A]">Piggy Part / Weight:</span>
                <span>{selectedSale.piggyPart} ({formatKg(selectedSale.kilosSold)})</span>
              </div>
              <div className="flex justify-between text-[#C06C84] pt-1 border-t border-[#E5E1D8] dark:border-[#3E4E3B] font-bold">
                <span>Total Debt Outstanding:</span>
                <span>
                  {formatCurrency(
                    (selectedSale.kilosSold || 0) *
                    Math.max(selectedSale.ownerPricePerKg || 0, selectedSale.caretakerPricePerKg || selectedSale.ownerPricePerKg || 0) -
                    ((selectedSale.amountPaidToday || 0) + ((selectedSale.payments || []).reduce((s, p) => s + p.amount, 0)))
                  )}
                </span>
              </div>
            </div>

            <form onSubmit={handleSaveCollection} className="space-y-4">
              {collectionError && (
                <div className="p-2.5 bg-rose-100 text-rose-800 text-xs rounded-xl font-medium border border-rose-200">
                  {collectionError}
                </div>
              )}

              {/* Date */}
              <div>
                <label className="block text-xs font-semibold text-[#3A352F] dark:text-[#E5E1D8] mb-1">
                  Collection Date
                </label>
                <input
                  type="date"
                  value={collectionDate}
                  onChange={(e) => setCollectionDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white dark:bg-[#253022] border border-[#D9D3C7] dark:border-[#3E4E3B] rounded-xl focus:ring-2 focus:ring-[#8BA888]"
                  required
                />
              </div>

              {/* Amount Collected */}
              <div>
                <label className="block text-xs font-semibold text-[#3A352F] dark:text-[#E5E1D8] mb-1">
                  Cash Amount Received Today (₱)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-xs font-bold text-[#A0988A]">₱</span>
                  <input
                    type="number"
                    step="1"
                    min="1"
                    placeholder="e.g., 150.00"
                    value={collectionAmount}
                    onChange={(e) => setCollectionAmount(e.target.value)}
                    className="w-full pl-7 pr-3 py-2 text-sm font-extrabold bg-white dark:bg-[#253022] border border-[#D9D3C7] dark:border-[#3E4E3B] rounded-xl text-[#2D3A2A] dark:text-[#FAF9F6] focus:ring-2 focus:ring-[#8BA888]"
                    required
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold text-[#3A352F] dark:text-[#E5E1D8] mb-1">
                  Collection Notes / Reference (Optional)
                </label>
                <input
                  type="text"
                  placeholder='e.g., "Partial cash collected at market stall"'
                  value={collectionNotes}
                  onChange={(e) => setCollectionNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white dark:bg-[#253022] border border-[#D9D3C7] dark:border-[#3E4E3B] rounded-xl"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E5E1D8] dark:border-[#3E4E3B]">
                <button
                  type="button"
                  onClick={() => setSelectedSale(null)}
                  className="px-3.5 py-2 text-xs font-semibold text-[#A0988A] hover:text-[#3A352F] dark:hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#2D3A2A] hover:bg-[#3E4E3B] text-[#FAF9F6] dark:bg-[#8BA888] dark:text-[#1A2218] font-bold text-xs rounded-xl shadow-md cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Collection Payment</span>
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* History Modal Popup */}
      {historySale && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1E271C] border border-[#E5E1D8] dark:border-[#3E4E3B] rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5E1D8] dark:border-[#3E4E3B] pb-3">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-[#8BA888]" />
                <h3 className="font-bold text-sm text-[#2D3A2A] dark:text-[#FAF9F6]">
                  Collection History: {historySale.buyerName}
                </h3>
              </div>
              <button
                onClick={() => setHistorySale(null)}
                className="text-[#A0988A] hover:text-[#3A352F] dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs max-h-60 overflow-y-auto pr-1">
              {historySale.amountPaidToday && historySale.amountPaidToday > 0 ? (
                <div className="p-2.5 bg-[#FAF9F6] dark:bg-[#253022] rounded-xl border border-[#E5E1D8] dark:border-[#3E4E3B] flex justify-between items-center">
                  <div>
                    <span className="font-bold block text-[#2D3A2A] dark:text-[#FAF9F6]">Initial Downpayment</span>
                    <span className="text-[10px] text-[#A0988A]">{historySale.date}</span>
                  </div>
                  <span className="font-extrabold text-emerald-700 dark:text-emerald-400">
                    +{formatCurrency(historySale.amountPaidToday)}
                  </span>
                </div>
              ) : null}

              {(historySale.payments || []).map((p, idx) => (
                <div key={p.id || idx} className="p-2.5 bg-[#FAF9F6] dark:bg-[#253022] rounded-xl border border-[#E5E1D8] dark:border-[#3E4E3B] flex justify-between items-center">
                  <div>
                    <span className="font-bold block text-[#2D3A2A] dark:text-[#FAF9F6]">
                      {p.notes || `Collection Payment #${idx + 1}`}
                    </span>
                    <span className="text-[10px] text-[#A0988A]">{p.date}</span>
                  </div>
                  <span className="font-extrabold text-emerald-700 dark:text-emerald-400">
                    +{formatCurrency(p.amount)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2 border-t border-[#E5E1D8] dark:border-[#3E4E3B]">
              <button
                onClick={() => setHistorySale(null)}
                className="px-4 py-1.5 bg-[#2D3A2A] text-[#FAF9F6] dark:bg-[#8BA888] dark:text-[#1A2218] font-bold text-xs rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      </>
      )}

    </div>
  );
};
