import React, { useState, useEffect } from 'react';
import { Batch, PiggyPart, PIGGY_PARTS, SaleEntry } from '../types';
import { calculateLine } from '../utils/calculations';
import { formatCurrency, getTodayISO } from '../utils/formatters';
import { PlusCircle, Save, X, Sparkles, AlertCircle, Calendar, User, ShoppingBag, Scale, DollarSign, Banknote, CreditCard, Lock } from 'lucide-react';

interface SaleFormProps {
  batches: Batch[];
  activeBatchId: string;
  onAddSale: (sale: Omit<SaleEntry, 'id' | 'createdAt'>) => void;
  onUpdateSale?: (id: string, sale: Omit<SaleEntry, 'id' | 'createdAt'>) => void;
  editingSale?: SaleEntry | null;
  onCancelEdit?: () => void;
}

export const SaleForm: React.FC<SaleFormProps> = ({
  batches,
  activeBatchId,
  onAddSale,
  onUpdateSale,
  editingSale,
  onCancelEdit,
}) => {
  const activeBatch = batches.find((b) => b.id === activeBatchId) || batches[0];

  // Form State
  const [date, setDate] = useState<string>(getTodayISO());
  const [batchId, setBatchId] = useState<string>(activeBatchId);
  const [buyerName, setBuyerName] = useState<string>('');
  const [piggyPart, setPiggyPart] = useState<PiggyPart>('Meat');
  const [kilosSold, setKilosSold] = useState<string>('1.0');
  const [ownerPricePerKg, setOwnerPricePerKg] = useState<string>('210.00');
  const [paymentStatus, setPaymentStatus] = useState<'CASH' | 'DEBT'>('CASH');
  const [caretakerCommissionPerKg, setCaretakerCommissionPerKg] = useState<string>('40.00');
  const [amountPaidToday, setAmountPaidToday] = useState<string>('0.00');
  const [notes, setNotes] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Sync when activeBatch or editingSale changes
  useEffect(() => {
    setSuccessMsg(null);
    if (editingSale) {
      setDate(editingSale.date || getTodayISO());
      setBatchId(editingSale.batchId || activeBatchId);
      setBuyerName(editingSale.buyerName || '');
      setPiggyPart(editingSale.piggyPart || 'Meat');
      setKilosSold(String(editingSale.kilosSold ?? 1));
      const op = editingSale.ownerPricePerKg ?? 210;
      const cp = editingSale.caretakerPricePerKg ?? op;
      const status = editingSale.paymentStatus || (cp > op ? 'DEBT' : 'CASH');
      setOwnerPricePerKg(String(op));
      setPaymentStatus(status);
      setCaretakerCommissionPerKg(String(Math.max(0, cp - op)));
      setAmountPaidToday(String(editingSale.amountPaidToday ?? 0));
      setNotes(editingSale.notes || '');
    } else {
      setBatchId(activeBatchId);
      if (activeBatch) {
        const defaultOp = activeBatch.defaultOwnerPrice || 210;
        const defaultCp = activeBatch.defaultCaretakerPrice || 250;
        setOwnerPricePerKg(String(defaultOp));
        setCaretakerCommissionPerKg(String(Math.max(0, defaultCp - defaultOp)));
        if (activeBatch.date) setDate(activeBatch.date);
      }
      setAmountPaidToday('0.00');
    }
  }, [editingSale, activeBatchId, activeBatch]);

  // Payment status change handler
  const handlePaymentStatusChange = (newStatus: 'CASH' | 'DEBT') => {
    setPaymentStatus(newStatus);
    if (newStatus === 'CASH') {
      setCaretakerCommissionPerKg('0.00');
    } else {
      const currentComm = parseFloat(caretakerCommissionPerKg) || 0;
      if (currentComm === 0) {
        const defaultOp = activeBatch?.defaultOwnerPrice || 210;
        const defaultCp = activeBatch?.defaultCaretakerPrice || 250;
        const stdComm = Math.max(0, defaultCp - defaultOp);
        setCaretakerCommissionPerKg(stdComm > 0 ? String(stdComm) : '40.00');
      }
    }
  };

  // Live Calculations
  const kNum = parseFloat(kilosSold) || 0;
  const opNum = parseFloat(ownerPricePerKg) || 0;
  const commNum = paymentStatus === 'CASH' ? 0 : (parseFloat(caretakerCommissionPerKg) || 0);
  const cpNum = opNum + commNum;

  const totalSaleAmount = paymentStatus === 'CASH' ? (kNum * opNum) : (kNum * cpNum);
  const amountPaidNum = paymentStatus === 'CASH' ? totalSaleAmount : (parseFloat(amountPaidToday) || 0);
  const remainingBalance = Math.max(0, totalSaleAmount - amountPaidNum);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!buyerName.trim()) {
      setErrorMsg('Please enter the Name of Buyer.');
      return;
    }
    if (kNum <= 0) {
      setErrorMsg('Kilos sold must be greater than 0.');
      return;
    }
    if (opNum < 0) {
      setErrorMsg('Owner Price per Kg cannot be negative.');
      return;
    }

    const payload = {
      batchId: batchId || activeBatchId,
      date,
      buyerName: buyerName.trim(),
      piggyPart,
      kilosSold: kNum,
      ownerPricePerKg: opNum,
      caretakerPricePerKg: cpNum,
      paymentStatus,
      amountPaidToday: paymentStatus === 'CASH' ? totalSaleAmount : amountPaidNum,
      payments: editingSale?.payments || [],
      notes: notes.trim() ? notes.trim() : undefined,
    };

    if (editingSale && onUpdateSale) {
      onUpdateSale(editingSale.id, payload);
      setSuccessMsg(`✓ Sale transaction for "${payload.buyerName}" updated successfully!`);
    } else {
      onAddSale(payload);
      setSuccessMsg(`✓ New sale transaction for "${payload.buyerName}" (${payload.kilosSold} kg ${payload.piggyPart}) saved successfully!`);
      // Reset form for quick entry of next customer
      setBuyerName('');
      setKilosSold('1.0');
      setAmountPaidToday('0.00');
      setNotes('');
    }
  };

  return (
    <div className="bg-[#F3F0E9] dark:bg-[#253022] rounded-xl border border-[#E5E1D8] dark:border-[#3E4E3B] shadow-2xs overflow-hidden">
      {/* Card Header */}
      <div className="bg-[#EAF0EB] dark:bg-[#1E271C] text-[#2D3A2A] dark:text-[#FAF9F6] px-3.5 py-2.5 flex items-center justify-between border-b border-[#D0DAD1] dark:border-[#3E4E3B]">
        <div className="flex items-center gap-2">
          <div className="p-1 bg-[#2D3A2A]/10 text-[#2D3A2A] dark:text-[#8BA888] rounded-md">
            <PlusCircle className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-serif font-bold text-[#2D3A2A] dark:text-[#FAF9F6]">
              {editingSale ? 'Edit Sale Transaction' : 'Record New Sale Transaction'}
            </h2>
          </div>
        </div>
        {editingSale && onCancelEdit && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="px-2 py-0.5 text-xs font-semibold bg-white dark:bg-[#3E4E3B] border border-[#CBD5CC] dark:border-[#5A6E59] text-[#2D3A2A] dark:text-[#FAF9F6] hover:bg-[#F0F4F1] rounded-md flex items-center gap-1 cursor-pointer shadow-2xs"
          >
            <X className="w-3.5 h-3.5" /> Cancel
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-3 sm:p-3.5 space-y-3">
        {errorMsg && (
          <div className="p-2.5 bg-[#FFF5F5] dark:bg-rose-950/80 border border-[#C06C84]/40 text-[#C06C84] dark:text-rose-200 text-xs font-medium rounded-lg flex items-center gap-2">
            <AlertCircle className="w-3.5 h-3.5 shrink-0 text-[#C06C84]" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-500/60 text-emerald-900 dark:text-emerald-200 text-xs font-semibold rounded-lg flex items-center justify-between gap-2 shadow-2xs animate-in fade-in">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{successMsg}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                document.getElementById('sales-table')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-2 py-0.5 bg-emerald-700 hover:bg-emerald-800 text-white text-[10px] font-bold rounded cursor-pointer transition-all whitespace-nowrap shrink-0"
            >
              View in Table ↓
            </button>
          </div>
        )}

        {/* Inputs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-[#3A352F] dark:text-[#E5E1D8]">
          
          {/* 1. Date */}
          <div>
            <label className="block text-[11px] font-semibold mb-0.5 flex items-center gap-1">
              <Calendar className="w-3 h-3 text-[#5A5A40] dark:text-[#8BA888]" /> Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-2.5 py-1 text-xs bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] rounded-lg focus:ring-1 focus:ring-[#5A6E59] focus:outline-none transition-all text-[#3A352F] dark:text-[#FAF9F6]"
              required
            />
          </div>

          {/* 2. Batch ID / Tag */}
          <div>
            <label className="block text-[11px] font-semibold mb-0.5">
              Batch ID / Tag
            </label>
            <select
              value={batchId}
              onChange={(e) => setBatchId(e.target.value)}
              className="w-full px-2.5 py-1 text-xs bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] rounded-lg focus:ring-1 focus:ring-[#5A6E59] focus:outline-none transition-all font-medium text-[#2D3A2A] dark:text-[#FAF9F6]"
            >
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.tag}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Name of Buyer */}
          <div>
            <label className="block text-[11px] font-semibold mb-0.5 flex items-center gap-1">
              <User className="w-3 h-3 text-[#5A5A40] dark:text-[#8BA888]" /> Name of Buyer
            </label>
            <input
              type="text"
              placeholder='e.g., "Lili" or "Aling Nena"'
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              className="w-full px-2.5 py-1 text-xs bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] rounded-lg focus:ring-1 focus:ring-[#5A6E59] focus:outline-none transition-all font-medium text-[#3A352F] dark:text-[#FAF9F6]"
              required
            />
          </div>

          {/* 4. Piggy Part */}
          <div>
            <label className="block text-[11px] font-semibold mb-0.5 flex items-center gap-1">
              <ShoppingBag className="w-3 h-3 text-[#5A5A40] dark:text-[#8BA888]" /> Piggy Part
            </label>
            <select
              value={piggyPart}
              onChange={(e) => setPiggyPart(e.target.value as PiggyPart)}
              className="w-full px-2.5 py-1 text-xs bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] rounded-lg focus:ring-1 focus:ring-[#5A6E59] focus:outline-none transition-all font-medium text-[#2D3A2A] dark:text-[#FAF9F6]"
            >
              {PIGGY_PARTS.map((part) => (
                <option key={part} value={part}>
                  {part}
                </option>
              ))}
            </select>
          </div>

          {/* 5. Kilos Sold (kg) */}
          <div>
            <label className="block text-[11px] font-semibold mb-0.5 flex items-center gap-1">
              <Scale className="w-3 h-3 text-[#5A5A40] dark:text-[#8BA888]" /> Kilos Sold (kg)
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.01"
                min="0.1"
                placeholder="1.0"
                value={kilosSold}
                onChange={(e) => setKilosSold(e.target.value)}
                className="w-full pl-2.5 pr-8 py-1 text-xs bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] rounded-lg focus:ring-1 focus:ring-[#5A6E59] focus:outline-none font-bold text-[#2D3A2A] dark:text-[#FAF9F6]"
                required
              />
              <span className="absolute right-2.5 top-1.5 text-[10px] font-semibold text-[#A0988A]">
                kg
              </span>
            </div>
          </div>

          {/* 6. Owner Price per Kg (₱) */}
          <div>
            <label className="block text-[11px] font-semibold mb-0.5 flex items-center gap-1">
              <DollarSign className="w-3 h-3 text-[#5A5A40] dark:text-[#8BA888]" /> Owner Price / kg (₱)
            </label>
            <div className="relative">
              <span className="absolute left-2.5 top-1.5 text-xs font-bold text-[#A0988A]">₱</span>
              <input
                type="number"
                step="0.50"
                min="0"
                placeholder="210.00"
                value={ownerPricePerKg}
                onChange={(e) => setOwnerPricePerKg(e.target.value)}
                className="w-full pl-6 pr-2.5 py-1 text-xs bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] rounded-lg focus:ring-1 focus:ring-[#5A6E59] focus:outline-none font-semibold text-[#3A352F] dark:text-[#FAF9F6]"
                required
              />
            </div>
          </div>

          {/* 7. Payment Status Toggle (💵 Cash vs 💳 Credit/Debt) */}
          <div>
            <label className="block text-[11px] font-semibold mb-0.5">
              Payment Status
            </label>
            <div className="grid grid-cols-2 gap-1 p-0.5 bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] rounded-lg">
              <button
                type="button"
                onClick={() => handlePaymentStatusChange('CASH')}
                className={`py-1 px-1.5 rounded-md text-[11px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                  paymentStatus === 'CASH'
                    ? 'bg-[#2D3A2A] text-[#FAF9F6] shadow-2xs'
                    : 'text-[#A0988A] hover:text-[#2D3A2A] dark:hover:text-white'
                }`}
              >
                <Banknote className="w-3.5 h-3.5 text-[#8BA888]" />
                <span>Cash (₱{opNum})</span>
              </button>
              <button
                type="button"
                onClick={() => handlePaymentStatusChange('DEBT')}
                className={`py-1.5 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                  paymentStatus === 'DEBT'
                    ? 'bg-[#C06C84] text-white shadow-sm'
                    : 'text-[#A0988A] hover:text-[#2D3A2A] dark:hover:text-white'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Credit/Debt (₱{cpNum})</span>
              </button>
            </div>
          </div>

          {/* 8. Caretaker Commission per Kg (₱) */}
          <div>
            <label className="block text-xs font-semibold mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-[#5A6E59] dark:text-[#8BA888]" /> Caretaker Comm / kg
              </span>
              {paymentStatus === 'CASH' ? (
                <span className="text-[10px] text-amber-700 dark:text-amber-400 font-bold flex items-center gap-0.5">
                  <Lock className="w-3 h-3" /> Locked ₱0
                </span>
              ) : (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setCaretakerCommissionPerKg('0.00')}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold cursor-pointer transition-colors ${
                      commNum === 0
                        ? 'bg-rose-200 text-rose-900 border border-rose-300'
                        : 'bg-gray-200 text-gray-700 hover:bg-rose-100'
                    }`}
                  >
                    Exempt (₱0)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const defaultOp = activeBatch?.defaultOwnerPrice || 210;
                      const defaultCp = activeBatch?.defaultCaretakerPrice || 250;
                      const stdComm = Math.max(0, defaultCp - defaultOp);
                      setCaretakerCommissionPerKg(stdComm > 0 ? String(stdComm) : '40.00');
                    }}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold cursor-pointer transition-colors ${
                      commNum > 0
                        ? 'bg-emerald-200 text-emerald-900 border border-emerald-300'
                        : 'bg-gray-200 text-gray-700 hover:bg-emerald-100'
                    }`}
                  >
                    Std (₱40)
                  </button>
                </div>
              )}
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-xs font-bold text-[#A0988A]">₱</span>
              <input
                type="number"
                step="0.50"
                min="0"
                disabled={paymentStatus === 'CASH'}
                placeholder={paymentStatus === 'CASH' ? '0.00' : '40.00'}
                value={paymentStatus === 'CASH' ? '0.00' : caretakerCommissionPerKg}
                onChange={(e) => setCaretakerCommissionPerKg(e.target.value)}
                className={`w-full pl-7 pr-3 py-2 text-sm rounded-xl font-semibold border transition-all ${
                  paymentStatus === 'CASH'
                    ? 'bg-[#E5E1D8]/60 dark:bg-slate-800 text-[#A0988A] border-[#D9D3C7] dark:border-slate-700 cursor-not-allowed'
                    : commNum === 0
                      ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 font-bold'
                      : 'bg-[#E8EFEA] dark:bg-[#1E251D] border-[#8BA888] text-[#2D3A2A] dark:text-[#FAF9F6]'
                }`}
              />
            </div>
          </div>

        </div>

        {/* ACCOUNTS RECEIVABLE & DEBT FIELDS BOX */}
        <div className="bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] rounded-lg p-2 sm:p-2.5 space-y-1.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#2D3A2A] dark:text-[#FAF9F6] flex items-center gap-1 border-b border-[#E5E1D8] dark:border-[#3E4E3B] pb-1">
            <CreditCard className="w-3 h-3 text-[#C06C84]" />
            <span>Accounts Receivable & Payment Breakdown</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {/* 1. Total Sale Amount (Auto-Calculated) */}
            <div className="p-2 bg-[#FAF9F6] dark:bg-[#253022] border border-[#E5E1D8] dark:border-[#3E4E3B] rounded-md">
              <label className="block text-[9px] font-bold text-[#A0988A] uppercase tracking-wider mb-0.5">
                Total Sale Amount (Auto)
              </label>
              <div className="text-xs sm:text-sm font-extrabold text-[#2D3A2A] dark:text-[#FAF9F6]">
                {formatCurrency(totalSaleAmount)}
              </div>
              <span className="text-[8.5px] text-[#A0988A] block mt-0.5">
                {kNum} kg × {paymentStatus === 'CASH' ? `₱${opNum} (Cash)` : `₱${cpNum} (Credit)`}
              </span>
            </div>

            {/* 2. Amount Paid Today (₱) Input */}
            <div className="p-2 bg-[#E8EFEA]/80 dark:bg-[#253022] border border-[#8BA888]/50 rounded-md">
              <label className="block text-[9px] font-bold text-[#2D3A2A] dark:text-[#FAF9F6] uppercase tracking-wider mb-0.5 flex items-center justify-between">
                <span>Amount Paid Today (₱)</span>
                {paymentStatus === 'CASH' && (
                  <span className="text-[8.5px] text-emerald-800 dark:text-emerald-400 font-bold">Full Cash</span>
                )}
              </label>
              <div className="relative">
                <span className="absolute left-2 top-0.5 text-[11px] font-bold text-[#2D3A2A] dark:text-[#FAF9F6]">₱</span>
                <input
                  type="number"
                  step="1"
                  min="0"
                  disabled={paymentStatus === 'CASH'}
                  placeholder="0.00"
                  value={paymentStatus === 'CASH' ? totalSaleAmount.toFixed(2) : amountPaidToday}
                  onChange={(e) => setAmountPaidToday(e.target.value)}
                  className={`w-full pl-5 pr-1.5 py-0.5 text-xs font-extrabold rounded border transition-all ${
                    paymentStatus === 'CASH'
                      ? 'bg-[#FAF9F6] dark:bg-slate-800 text-[#2D3A2A] dark:text-[#FAF9F6] border-[#D9D3C7] dark:border-slate-700 cursor-not-allowed'
                      : 'bg-white dark:bg-[#1E251D] text-[#2D3A2A] dark:text-[#FAF9F6] border-[#8BA888]'
                  }`}
                />
              </div>
            </div>

            {/* 3. Remaining Balance (Debt) Auto-calculated */}
            <div className="p-2 bg-[#FFF5F5] dark:bg-rose-950/30 border border-[#C06C84]/30 rounded-md">
              <label className="block text-[9px] font-bold text-[#C06C84] dark:text-rose-300 uppercase tracking-wider mb-0.5">
                Remaining Balance (Debt)
              </label>
              <div className="text-xs sm:text-sm font-extrabold text-[#C06C84] dark:text-rose-300">
                {formatCurrency(remainingBalance)}
              </div>
              <span className="text-[8.5px] text-[#C06C84] dark:text-rose-400 block mt-0.5 font-medium">
                {remainingBalance === 0
                  ? '✓ Fully Settled'
                  : `Total Debt: ${formatCurrency(remainingBalance)}`}
              </span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center justify-end gap-3 pt-1">
          {editingSale && onCancelEdit && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-[#5A5A40] dark:text-[#A0988A] hover:text-[#2D3A2A] dark:hover:text-white transition-colors cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
          <button
            type="submit"
            className="px-5 py-2.5 bg-[#2D3A2A] hover:bg-[#3E4E3B] text-[#FAF9F6] dark:bg-[#8BA888] dark:text-[#2D3A2A] font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4 text-[#8BA888] dark:text-[#2D3A2A]" />
            <span>{editingSale ? 'Save Changes' : '+ Add Sale Entry'}</span>
          </button>
        </div>

      </form>
    </div>
  );
};
