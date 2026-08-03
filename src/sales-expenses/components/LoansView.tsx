import React, { useState, useMemo } from 'react';
import { HandCoins, Plus, CheckCircle, AlertTriangle, Calendar, Edit2, Trash2, User, Phone, DollarSign, Clock } from 'lucide-react';
import { LoanRecord, LoanRepayment } from '../types';
import { formatCurrency, loadStoredLoans, saveStoredLoans } from '../utils/storage';
import { salesExpensesSync } from '../services/salesExpensesSync';

interface LoansViewProps {
  loans: LoanRecord[];
  onUpdateLoans: (loans: LoanRecord[]) => void;
  onShowToast: (msg: string) => void;
}

export const LoansView: React.FC<LoansViewProps> = ({
  loans,
  onUpdateLoans,
  onShowToast,
}) => {
  const [filterType, setFilterType] = useState<'all' | 'unpaid' | 'paid'>('unpaid');
  const [searchTerm, setSearchTerm] = useState('');

  // Add / Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLoan, setEditingLoan] = useState<LoanRecord | null>(null);

  const [borrowerName, setBorrowerName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [principalAmount, setPrincipalAmount] = useState<number | ''>('');
  const [dateBorrowed, setDateBorrowed] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');

  // Repayment Modal State
  const [repayLoanId, setRepayLoanId] = useState<string | null>(null);
  const [repayAmount, setRepayAmount] = useState<number | ''>('');
  const [repayDate, setRepayDate] = useState(new Date().toISOString().split('T')[0]);
  const [repayNotes, setRepayNotes] = useState('');

  const filteredLoans = useMemo(() => {
    return loans.filter((loan) => {
      if (filterType === 'unpaid' && loan.isPaid) return false;
      if (filterType === 'paid' && !loan.isPaid) return false;

      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const nameMatch = loan.borrowerName.toLowerCase().includes(query);
        const notesMatch = (loan.notes || '').toLowerCase().includes(query);
        if (!nameMatch && !notesMatch) return false;
      }

      return true;
    });
  }, [loans, filterType, searchTerm]);

  const summary = useMemo(() => {
    const totalPrincipal = loans.reduce((sum, l) => sum + l.principalAmount, 0);
    const totalRepaid = loans.reduce((sum, l) => sum + l.totalRepaid, 0);
    const totalBalance = loans.reduce((sum, l) => sum + (l.isPaid ? 0 : l.remainingBalance), 0);
    const activeCount = loans.filter((l) => !l.isPaid).length;

    return { totalPrincipal, totalRepaid, totalBalance, activeCount };
  }, [loans]);

  const handleOpenAddModal = () => {
    setEditingLoan(null);
    setBorrowerName('');
    setContactNumber('');
    setPrincipalAmount('');
    setDateBorrowed(new Date().toISOString().split('T')[0]);
    setDueDate('');
    setNotes('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (loan: LoanRecord) => {
    setEditingLoan(loan);
    setBorrowerName(loan.borrowerName);
    setContactNumber(loan.contactNumber || '');
    setPrincipalAmount(loan.principalAmount);
    setDateBorrowed(loan.dateBorrowed);
    setDueDate(loan.dueDate || '');
    setNotes(loan.notes || '');
    setIsModalOpen(true);
  };

  const handleSaveLoan = (e: React.FormEvent) => {
    e.preventDefault();
    const principal = typeof principalAmount === 'number' ? principalAmount : parseFloat(principalAmount as any);
    if (!borrowerName.trim() || isNaN(principal) || principal <= 0) return;

    if (editingLoan) {
      const remaining = Math.max(0, principal - editingLoan.totalRepaid);
      const isPaid = remaining <= 0;

      const updated: LoanRecord = {
        ...editingLoan,
        borrowerName: borrowerName.trim(),
        contactNumber: contactNumber.trim(),
        principalAmount: principal,
        dateBorrowed,
        dueDate,
        notes: notes.trim(),
        remainingBalance: remaining,
        isPaid,
      };

      const newLoans = loans.map((l) => (l.id === editingLoan.id ? updated : l));
      onUpdateLoans(newLoans);
      saveStoredLoans(newLoans);
      salesExpensesSync.syncLoanUpsert(updated);
      onShowToast(`Updated loan record for ${updated.borrowerName}`);
    } else {
      const newLoan: LoanRecord = {
        id: `loan-${Date.now()}`,
        borrowerName: borrowerName.trim(),
        contactNumber: contactNumber.trim(),
        principalAmount: principal,
        dateBorrowed,
        dueDate,
        notes: notes.trim(),
        remainingBalance: principal,
        totalRepaid: 0,
        isPaid: false,
        repayments: [],
        createdAt: new Date().toISOString(),
      };

      const newLoans = [newLoan, ...loans];
      onUpdateLoans(newLoans);
      saveStoredLoans(newLoans);
      salesExpensesSync.syncLoanUpsert(newLoan);
      onShowToast(`Added new loan (Utang) for ${newLoan.borrowerName}`);
    }

    setIsModalOpen(false);
  };

  const handleDeleteLoan = (loanId: string, borrower: string) => {
    if (window.confirm(`Are you sure you want to delete the loan record for ${borrower}?`)) {
      const newLoans = loans.filter((l) => l.id !== loanId);
      onUpdateLoans(newLoans);
      saveStoredLoans(newLoans);
      salesExpensesSync.syncLoanDelete(loanId);
      onShowToast(`Deleted loan record for ${borrower}`);
    }
  };

  const handleOpenRepayModal = (loanId: string) => {
    setRepayLoanId(loanId);
    setRepayAmount('');
    setRepayDate(new Date().toISOString().split('T')[0]);
    setRepayNotes('');
  };

  const handleSaveRepayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repayLoanId) return;

    const targetLoan = loans.find((l) => l.id === repayLoanId);
    if (!targetLoan) return;

    const amount = typeof repayAmount === 'number' ? repayAmount : parseFloat(repayAmount as any);
    if (isNaN(amount) || amount <= 0) return;

    const newRepayment: LoanRepayment = {
      id: `repay-${Date.now()}`,
      date: repayDate,
      amount,
      notes: repayNotes.trim(),
    };

    const newTotalRepaid = targetLoan.totalRepaid + amount;
    const newRemaining = Math.max(0, targetLoan.principalAmount - newTotalRepaid);
    const isPaid = newRemaining <= 0;

    const updatedLoan: LoanRecord = {
      ...targetLoan,
      totalRepaid: newTotalRepaid,
      remainingBalance: newRemaining,
      isPaid,
      repayments: [newRepayment, ...(targetLoan.repayments || [])],
    };

    const newLoans = loans.map((l) => (l.id === repayLoanId ? updatedLoan : l));
    onUpdateLoans(newLoans);
    saveStoredLoans(newLoans);
    salesExpensesSync.syncLoanUpsert(updatedLoan);

    setRepayLoanId(null);
    onShowToast(`Recorded payment of ${formatCurrency(amount)} for ${targetLoan.borrowerName}`);
  };

  return (
    <div className="space-y-6">

      {/* Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-amber-200/80 dark:border-amber-900/40 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 shrink-0">
            <HandCoins className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              Loans & Debt Tracker (Utang Log)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Record customer debts, partial repayments, due dates, and track total uncollected balances.
            </p>
          </div>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-amber-500/20 transition-all cursor-pointer self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>+ New Debt Record</span>
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Outstanding Debt</span>
          <span className="text-2xl font-black text-amber-600 dark:text-amber-400">{formatCurrency(summary.totalBalance)}</span>
          <span className="text-[10px] text-slate-500 block">{summary.activeCount} active unpaid records</span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Repaid Collected</span>
          <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{formatCurrency(summary.totalRepaid)}</span>
          <span className="text-[10px] text-slate-500 block">Recovered back to cash</span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Principal Granted</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white">{formatCurrency(summary.totalPrincipal)}</span>
          <span className="text-[10px] text-slate-500 block">{loans.length} total historical debts</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-full sm:w-auto">
          <button
            onClick={() => setFilterType('unpaid')}
            className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filterType === 'unpaid' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Unpaid / Active
          </button>

          <button
            onClick={() => setFilterType('paid')}
            className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filterType === 'paid' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Fully Paid
          </button>

          <button
            onClick={() => setFilterType('all')}
            className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filterType === 'all' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            All Logs ({loans.length})
          </button>
        </div>

        <input
          type="text"
          placeholder="Search borrower name or notes..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full sm:w-64 px-3.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      {/* Loans Grid / Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredLoans.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
            <HandCoins className="w-10 h-10 mx-auto mb-2 text-slate-300 dark:text-slate-700" />
            <p className="font-bold text-sm">No loan records match your current filter.</p>
          </div>
        ) : (
          filteredLoans.map((loan) => (
            <div
              key={loan.id}
              className={`p-4 sm:p-5 rounded-2xl border shadow-xs space-y-3 bg-white dark:bg-slate-900 ${
                loan.isPaid
                  ? 'border-emerald-200 dark:border-emerald-950/50'
                  : 'border-amber-200 dark:border-amber-950/50'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-base text-slate-900 dark:text-white">
                      {loan.borrowerName}
                    </h3>
                    {loan.isPaid ? (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        PAID
                      </span>
                    ) : (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                        UNPAID
                      </span>
                    )}
                  </div>
                  {loan.contactNumber && (
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <Phone className="w-3 h-3 text-slate-400" /> {loan.contactNumber}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEditModal(loan)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteLoan(loan.id, loan.borrowerName)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-center">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Principal</span>
                  <span className="text-xs font-black text-slate-900 dark:text-white">{formatCurrency(loan.principalAmount)}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-emerald-600 uppercase block">Repaid</span>
                  <span className="text-xs font-black text-emerald-600">{formatCurrency(loan.totalRepaid)}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-amber-600 uppercase block">Balance</span>
                  <span className="text-xs font-black text-amber-600">{formatCurrency(loan.remainingBalance)}</span>
                </div>
              </div>

              {loan.notes && (
                <p className="text-xs text-slate-600 dark:text-slate-400 italic bg-slate-50/50 dark:bg-slate-800/30 p-2 rounded-lg">
                  "{loan.notes}"
                </p>
              )}

              <div className="flex items-center justify-between text-xs text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
                <span>Borrowed: {loan.dateBorrowed}</span>
                {loan.dueDate && <span className="font-semibold text-rose-500">Due: {loan.dueDate}</span>}
              </div>

              {!loan.isPaid && (
                <button
                  onClick={() => handleOpenRepayModal(loan.id)}
                  className="w-full py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <DollarSign className="w-4 h-4" />
                  <span>+ Record Partial Payment</span>
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Loan Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-4">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">
              {editingLoan ? 'Edit Debt Record' : 'Record New Loan (Utang)'}
            </h3>

            <form onSubmit={handleSaveLoan} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Borrower Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Juan Cruz"
                  value={borrowerName}
                  onChange={(e) => setBorrowerName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Contact Number (Optional)
                </label>
                <input
                  type="text"
                  placeholder="0917XXXXXXX"
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Amount Borrowed (₱) *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  placeholder="0.00"
                  value={principalAmount}
                  onChange={(e) => setPrincipalAmount(e.target.value === '' ? '' : parseFloat(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-black text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Date Borrowed</label>
                  <input
                    type="date"
                    required
                    value={dateBorrowed}
                    onChange={(e) => setDateBorrowed(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Target Due Date</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Notes / Item Details</label>
                <input
                  type="text"
                  placeholder="e.g. Utang store groceries, 1 sack rice..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-600 text-white font-bold text-xs shadow-md hover:bg-amber-700 cursor-pointer"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Repay Modal */}
      {repayLoanId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-sm shadow-2xl p-6 space-y-4">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">
              Record Debt Repayment
            </h3>

            <form onSubmit={handleSaveRepayment} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Repayment Amount (₱)</label>
                <input
                  type="number"
                  required
                  min="1"
                  step="any"
                  placeholder="0.00"
                  value={repayAmount}
                  onChange={(e) => setRepayAmount(e.target.value === '' ? '' : parseFloat(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-emerald-600 font-black text-base focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Payment Date</label>
                <input
                  type="date"
                  required
                  value={repayDate}
                  onChange={(e) => setRepayDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRepayLoanId(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow-md hover:bg-emerald-700 cursor-pointer"
                >
                  Confirm Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
