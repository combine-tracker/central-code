import React, { useState } from 'react';
import { Batch, SaleEntry, ExpenseEntry } from '../types';
import { calculateBatchSettlement, calculateCumulativeSettlement, calculateLine } from '../utils/calculations';
import { formatCurrency, formatKg, formatDate } from '../utils/formatters';
import { EditBatchModal } from './EditBatchModal';
import { ConfirmDeleteBatchModal } from './ConfirmDeleteBatchModal';
import {
  Printer,
  FileText,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Edit3,
  Trash2,
  ShieldCheck,
  Receipt,
  PiggyBank,
  Layers,
  Award,
  TrendingUp,
} from 'lucide-react';

interface PrintableVoucherTabProps {
  batches: Batch[];
  sales: SaleEntry[];
  expenses: ExpenseEntry[];
  activeBatchId: string;
  onUpdateBatch?: (updatedBatch: Batch) => void;
  onDeleteBatch?: (id: string) => void;
}

export const PrintableVoucherTab: React.FC<PrintableVoucherTabProps> = ({
  batches,
  sales,
  expenses,
  activeBatchId,
  onUpdateBatch,
  onDeleteBatch,
}) => {
  const [selectedBatchFilter, setSelectedBatchFilter] = useState<string>('all');

  // Collapse states for each document section
  const [isMasterCollapsed, setIsMasterCollapsed] = useState<boolean>(false);
  const [isReconciliationCollapsed, setIsReconciliationCollapsed] = useState<boolean>(false);
  const [showPerBatchSales, setShowPerBatchSales] = useState<boolean>(true);
  const [collapsedBatches, setCollapsedBatches] = useState<Record<string, boolean>>({});
  const [isExpensesCollapsed, setIsExpensesCollapsed] = useState<boolean>(false);

  // Edit / Delete batch state
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null);
  const [deletingBatch, setDeletingBatch] = useState<Batch | null>(null);

  // Filtered batches according to dropdown
  const filteredBatches =
    selectedBatchFilter === 'all'
      ? batches
      : batches.filter((b) => b.id === selectedBatchFilter);

  // Cumulative Calculations
  const cumulativeStats = calculateCumulativeSettlement(batches, sales, expenses);

  // Expenses totals & categories
  const totalExpensesSum = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
  const categoryTotals = {
    Feeds: expenses.filter((e) => e.category === 'Feeds').reduce((s, e) => s + e.amount, 0),
    'Labor (Butcher)': expenses.filter((e) => e.category === 'Labor (Butcher)').reduce((s, e) => s + e.amount, 0),
    'Piggy Purchase': expenses.filter((e) => e.category === 'Piggy Purchase').reduce((s, e) => s + e.amount, 0),
    'Purga & Meds': expenses.filter((e) => e.category === 'Purga & Meds').reduce((s, e) => s + e.amount, 0),
    Others: expenses.filter((e) => e.category === 'Others' || !['Feeds', 'Labor (Butcher)', 'Piggy Purchase', 'Purga & Meds'].includes(e.category)).reduce((s, e) => s + e.amount, 0),
  };

  const toggleBatchCollapse = (id: string) => {
    setCollapsedBatches((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handlePrintDocument = (docId?: string) => {
    if (docId) {
      const element = document.getElementById(docId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
    window.print();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Top Header Control Bar */}
      <div className="bg-[#FAF9F6] dark:bg-[#253022] p-5 rounded-2xl border border-[#E5E1D8] dark:border-[#3E4E3B] shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 print:hidden">
        <div>
          <div className="flex items-center gap-2">
            <Receipt className="w-5 h-5 text-[#8BA888]" />
            <h1 className="text-xl font-serif font-light text-[#2D3A2A] dark:text-[#FAF9F6]">
              Printable Documents
            </h1>
          </div>
          <p className="text-xs text-[#5C6A5A] dark:text-[#A0988A] mt-0.5">
            Generate, preview, export PDF, print, edit, or delete batch settlements, buyer sales logs, and expense reports.
          </p>
        </div>

        {/* Batch Filter Dropdown */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-2 bg-white dark:bg-[#1E251D] px-3.5 py-2 border border-[#D9D3C7] dark:border-[#3E4E3B] rounded-xl shadow-2xs">
            <span className="text-xs font-bold text-[#5C6A5A] dark:text-[#A0988A]">Filter Batch:</span>
            <div className="relative flex items-center">
              <select
                value={selectedBatchFilter}
                onChange={(e) => setSelectedBatchFilter(e.target.value)}
                className="bg-transparent text-xs font-extrabold text-[#2D3A2A] dark:text-[#FAF9F6] focus:outline-none cursor-pointer pr-6 appearance-none"
              >
                <option value="all">All Batches ({batches.length})</option>
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.tag}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#8BA888] absolute right-0 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* DOCUMENT 1: MASTER CARETAKER SETTLEMENT FORMAT */}
      {/* ========================================================= */}
      {(selectedBatchFilter === 'all' || batches.length > 0) && (
        <div
          id="doc-master-settlement"
          className="bg-[#FAF9F6] dark:bg-[#253022] border border-[#E5E1D8] dark:border-[#3E4E3B] rounded-2xl overflow-hidden shadow-sm transition-all"
        >
          {/* Card Outer Header */}
          <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5E1D8] dark:border-[#3E4E3B]">
            <div className="flex items-start gap-3">
              <div className="p-2.5 bg-[#8BA888]/20 text-[#2D3A2A] dark:text-[#8BA888] rounded-xl">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-base text-[#2D3A2A] dark:text-[#FAF9F6]">
                  Master Caretaker Settlement Format
                </h3>
                <p className="text-xs text-[#5C6A5A] dark:text-[#A0988A]">
                  Multi-batch cumulative cash settlement, 50/50 net profit split &amp; caretaker commission payout summary document
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-center print:hidden">
              <button
                type="button"
                onClick={() => setIsMasterCollapsed(!isMasterCollapsed)}
                className="px-3 py-1.5 bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] text-[#2D3A2A] dark:text-[#FAF9F6] font-bold text-xs rounded-xl shadow-2xs hover:bg-[#F3F0E9] dark:hover:bg-[#3E4E3B] flex items-center gap-1 cursor-pointer transition-colors"
              >
                {isMasterCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
                <span>{isMasterCollapsed ? 'Expand' : 'Collapse'}</span>
              </button>

              <button
                type="button"
                onClick={() => handlePrintDocument('doc-master-settlement')}
                className="px-4 py-1.5 bg-[#2D3A2A] hover:bg-[#3E4E3B] text-[#FAF9F6] dark:bg-[#8BA888] dark:text-[#2D3A2A] font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <Printer className="w-4 h-4" />
                <span>Print Caretaker Settlement</span>
              </button>
            </div>
          </div>

          {/* Card Body */}
          {!isMasterCollapsed && (
            <div className="p-4 sm:p-6 space-y-6">
              
              {/* Dark Reconciliation Banner */}
              <div className="bg-[#1D281C] text-[#FAF9F6] rounded-2xl p-5 sm:p-6 space-y-6 shadow-md border border-[#3A4B38]">
                
                {/* Reconciliation Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-[#3A4B38] pb-4">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-[#8BA888]" />
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-serif font-bold text-base text-white">Reconciliation</h4>
                        <span className="px-2 py-0.5 bg-[#8BA888]/30 text-[#A2C29F] text-[10px] font-extrabold uppercase rounded-md tracking-wider">
                          Reconciled/Audited
                        </span>
                      </div>
                      <p className="text-xs text-[#A0B09E]">
                        Multi-batch cumulative cash settlement &amp; 50/50 profit sharing breakdown
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsReconciliationCollapsed(!isReconciliationCollapsed)}
                    className="text-xs text-[#8BA888] hover:underline flex items-center gap-1 self-end sm:self-center cursor-pointer print:hidden"
                  >
                    <span>Collapse Reconciliation</span>
                    {isReconciliationCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
                  </button>
                </div>

                {!isReconciliationCollapsed && (
                  <div className="space-y-6">
                    
                    {/* Cumulative Net Profit Calculation (4 Cards Grid) */}
                    <div>
                      <div className="flex items-center justify-between mb-2.5">
                        <span className="text-[10px] font-bold text-[#8BA888] uppercase tracking-widest flex items-center gap-1.5">
                          <TrendingUp className="w-3.5 h-3.5 text-[#8BA888]" />
                          Cumulative Net Profit Calculation
                        </span>

                        <button
                          type="button"
                          onClick={() => setShowPerBatchSales(!showPerBatchSales)}
                          className="text-xs text-[#8BA888] hover:text-[#A2C29F] flex items-center gap-1 cursor-pointer transition-colors print:hidden"
                        >
                          <Layers className="w-3.5 h-3.5" />
                          <span>{showPerBatchSales ? 'Hide Per-Batch Sales' : 'View Per-Batch Breakdown'}</span>
                        </button>
                      </div>

                      {/* PER-BATCH GROSS SALES BREAKDOWN CONTAINER */}
                      {showPerBatchSales && (
                        <div className="bg-[#151E14] border border-[#2A3729] p-3.5 rounded-xl mb-3 space-y-2">
                          <span className="text-[10px] font-bold text-[#A0B09E] uppercase tracking-wider block">
                            PER-BATCH GROSS SALES BREAKDOWN:
                          </span>
                          <div className="flex flex-wrap items-center gap-2">
                            {cumulativeStats.batchBreakdowns.map((b) => (
                              <div
                                key={b.batchId}
                                className="px-3 py-1.5 bg-[#263525] border border-[#3A4B38] rounded-lg text-xs font-medium text-white flex items-center gap-1.5 shadow-2xs"
                              >
                                <span className="text-[#A0B09E]">{b.tag}- {formatDate(b.date)}:</span>
                                <span className="font-extrabold text-white">{formatCurrency(b.grossSales)}</span>
                                <span className="text-[10px] text-[#8BA888] font-semibold">(Comm: {formatCurrency(b.caretakerCommission)})</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        
                        {/* 1. Cumulative Gross Sales */}
                        <div className="bg-[#263525] p-3.5 rounded-xl border border-[#3A4B38] space-y-1">
                          <span className="text-[10px] text-[#A0B09E] font-bold uppercase block">
                            Cumulative Gross Sales
                          </span>
                          <span className="text-xl font-extrabold text-white">
                            {formatCurrency(cumulativeStats.cumulativeGrossSales)}
                          </span>
                          <span className="text-[10px] text-[#788876] block">
                            Total sum of sales across batches
                          </span>
                        </div>

                        {/* 2. Less Total Expenses */}
                        <div className="bg-[#263525] p-3.5 rounded-xl border border-[#3A4B38] space-y-1">
                          <span className="text-[10px] text-[#E58080] font-bold uppercase block">
                            Less: Total Expenses
                          </span>
                          <span className="text-xl font-extrabold text-[#F87171]">
                            -{formatCurrency(cumulativeStats.cumulativeExpenses)}
                          </span>
                          <span className="text-[10px] text-[#788876] block">
                            Total ledger expenses sum
                          </span>
                        </div>

                        {/* 3. Total Net Profit Pool */}
                        <div className="bg-[#263525] p-3.5 rounded-xl border border-[#3A4B38] space-y-1">
                          <span className="text-[10px] text-[#A0B09E] font-bold uppercase block">
                            Total Net Profit Pool
                          </span>
                          <span className="text-xl font-extrabold text-white">
                            {formatCurrency(cumulativeStats.cumulativeNetProfitPool)}
                          </span>
                          <span className="text-[10px] text-[#788876] block">
                            Gross Sales - Operating Expenses
                          </span>
                        </div>

                        {/* 4. 50/50 Profit Split */}
                        <div className="bg-[#263525] p-3.5 rounded-xl border border-[#3A4B38] space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] text-[#A0B09E] font-bold uppercase">
                              50/50 Profit Split
                            </span>
                            <span className="px-1.5 py-0.2 bg-[#3A4B38] text-[9px] text-[#8BA888] font-bold rounded">
                              Pool ≥ 0
                            </span>
                          </div>
                          <div className="text-xs space-y-0.5 pt-1">
                            <div className="flex justify-between">
                              <span className="text-[11px] text-[#A0B09E]">Owner Cash (50%):</span>
                              <span className="font-extrabold text-white">
                                {formatCurrency(cumulativeStats.ownerCash50Percent)}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-[11px] text-[#A0B09E]">Caretaker Cash (50%):</span>
                              <span className="font-extrabold text-white">
                                {formatCurrency(cumulativeStats.caretakerCash50Percent)}
                              </span>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>

                    {/* Final Caretaker Take-Home Cash Summary */}
                    <div className="space-y-3 pt-2">
                      <span className="text-[10px] font-bold text-[#8BA888] uppercase tracking-widest block">
                        Final Caretaker Take-Home Cash Summary
                      </span>

                      <div className="bg-[#151E14] p-4 rounded-xl border border-[#2D3A2A] space-y-3">
                        
                        {/* Caretaker Cash 50% Net Share */}
                        <div className="flex items-center justify-between text-xs pb-2 border-b border-[#2A3729]">
                          <span className="text-[#A0B09E] font-medium">Caretaker Cash (50% Net Share):</span>
                          <span className="font-extrabold text-white text-sm">
                            {formatCurrency(cumulativeStats.caretakerCash50Percent)}
                          </span>
                        </div>

                        {/* Add: Caretaker Total Commissions */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs pb-2 border-b border-[#2A3729]">
                          <div>
                            <span className="text-[#A0B09E] font-medium block">
                              Add: Caretaker Total Commissions:
                            </span>
                            <div className="flex flex-wrap gap-1.5 mt-1">
                              {cumulativeStats.batchBreakdowns.map((b) => (
                                <span
                                  key={b.batchId}
                                  className="px-2 py-0.5 bg-[#263525] text-[10px] text-[#8BA888] rounded border border-[#3A4B38] font-semibold"
                                >
                                  {b.tag}: {formatCurrency(b.caretakerCommission)}
                                </span>
                              ))}
                            </div>
                          </div>
                          <span className="font-extrabold text-[#8BA888] text-sm self-end sm:self-center">
                            +{formatCurrency(cumulativeStats.totalCaretakerCommissions)}
                          </span>
                        </div>

                        {/* Final Caretaker Take-Home Cash Big Pill */}
                        <div className="p-3 bg-[#263A25] border border-[#8BA888]/40 rounded-xl flex items-center justify-between">
                          <span className="text-xs sm:text-sm font-extrabold text-white uppercase tracking-wider">
                            = Caretaker Take-Home Cash:
                          </span>
                          <span className="text-xl sm:text-2xl font-black text-[#8BA888]">
                            {formatCurrency(cumulativeStats.caretakerTakeHomeCash)}
                          </span>
                        </div>

                      </div>
                    </div>

                  </div>
                )}

              </div>

              {/* Signature Lines */}
              <div className="pt-6 border-t border-[#E5E1D8] dark:border-[#3E4E3B] grid grid-cols-1 sm:grid-cols-2 gap-8 text-center text-xs">
                <div className="space-y-8 pt-4">
                  <div className="border-b-2 border-[#2D3A2A] dark:border-[#8BA888] w-3/4 mx-auto"></div>
                  <div>
                    <p className="font-bold text-[#2D3A2A] dark:text-[#FAF9F6] text-sm">Caretaker Signature &amp; Date</p>
                    <p className="text-[10px] text-[#5C6A5A] dark:text-[#A0988A]">Acknowledges Multi-Batch Settlement &amp; Final Cash Received</p>
                  </div>
                </div>

                <div className="space-y-8 pt-4">
                  <div className="border-b-2 border-[#2D3A2A] dark:border-[#8BA888] w-3/4 mx-auto"></div>
                  <div>
                    <p className="font-bold text-[#2D3A2A] dark:text-[#FAF9F6] text-sm">Owner Signature &amp; Date</p>
                    <p className="text-[10px] text-[#5C6A5A] dark:text-[#A0988A]">Audited &amp; Approved Final Settlement</p>
                  </div>
                </div>
              </div>

            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* DOCUMENTS 2 & 3: BATCH OFFICIAL DOCUMENTS (Per Batch) */}
      {/* ========================================================= */}
      {filteredBatches.map((batch) => {
        const batchSales = sales.filter((s) => s.batchId === batch.id);
        const batchExpenses = expenses.filter((e) => e.batchId === batch.id);
        const batchSummary = calculateBatchSettlement(batch.id, batchSales, batchExpenses);
        const isCollapsed = collapsedBatches[batch.id] || false;

        // Part breakdown calculation for Tier 1 table
        const partTypes = ['Meat', 'Head', 'Liver', 'Intestines', 'Foot', 'Others'];
        const partBreakdowns = partTypes.map((partName) => {
          const matchingSales = batchSales.filter(
            (s) => (s.piggyPart || 'Others').toLowerCase() === partName.toLowerCase()
          );
          const kilos = matchingSales.reduce((sum, s) => sum + (s.kilosSold || 0), 0);
          const ownerTotal = matchingSales.reduce((sum, s) => sum + (s.kilosSold || 0) * (s.ownerPricePerKg || 0), 0);
          const caretakerTotal = matchingSales.reduce((sum, s) => {
            const isDebt = s.paymentStatus === 'DEBT';
            const price = isDebt ? Math.max(s.ownerPricePerKg || 0, s.caretakerPricePerKg || 0) : s.ownerPricePerKg || 0;
            return sum + (s.kilosSold || 0) * price;
          }, 0);
          const debtComm = matchingSales.reduce((sum, s) => {
            const isDebt = s.paymentStatus === 'DEBT';
            const comm = isDebt ? Math.max(0, (s.caretakerPricePerKg || 0) - (s.ownerPricePerKg || 0)) : 0;
            return sum + (s.kilosSold || 0) * comm;
          }, 0);

          return {
            part: partName,
            kilos,
            ownerTotal,
            caretakerTotal,
            debtComm,
          };
        });

        const partTotals = {
          kilos: partBreakdowns.reduce((sum, p) => sum + p.kilos, 0),
          ownerTotal: partBreakdowns.reduce((sum, p) => sum + p.ownerTotal, 0),
          caretakerTotal: partBreakdowns.reduce((sum, p) => sum + p.caretakerTotal, 0),
          debtComm: partBreakdowns.reduce((sum, p) => sum + p.debtComm, 0),
        };

        return (
          <div
            key={batch.id}
            id={`doc-batch-${batch.id}`}
            className="bg-[#FAF9F6] dark:bg-[#253022] border border-[#E5E1D8] dark:border-[#3E4E3B] rounded-2xl overflow-hidden shadow-sm transition-all"
          >
            {/* Dark Collapsible Top Bar */}
            <div className="bg-[#212E20] text-[#FAF9F6] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                <span className="px-2.5 py-1 bg-[#334631] text-[#8BA888] font-extrabold rounded-lg border border-[#3E543B]">
                  {batch.tag}
                </span>
                <span className="text-[#A0B09E]">Date: <strong className="text-white">{formatDate(batch.date)}</strong></span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${batch.status === 'Settled' ? 'bg-amber-900/60 text-amber-200' : 'bg-emerald-900/60 text-emerald-200'}`}>
                  {batch.status || 'Active'}
                </span>

                <div className="hidden md:flex items-center gap-3 text-[11px] text-[#A0B09E] border-l border-[#3E543B] pl-3 ml-1">
                  <span>Weight: <strong className="text-white">{formatKg(batchSummary.totalKilosSold)}</strong></span>
                  <span>• Net Pool: <strong className="text-white">{formatCurrency(batchSummary.netProfitPool)}</strong></span>
                  <span>• Caretaker Payout: <strong className="text-white">{formatCurrency(batchSummary.caretakerTotalEarnings)}</strong></span>
                  <span>• Owner Share: <strong className="text-white">{formatCurrency(batchSummary.ownerTotalNetEarnings)}</strong></span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1.5 self-end sm:self-center print:hidden">
                <button
                  type="button"
                  onClick={() => toggleBatchCollapse(batch.id)}
                  className="px-2.5 py-1.5 bg-[#334631] hover:bg-[#3E543B] text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                >
                  {isCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
                  <span>{isCollapsed ? 'Expand' : 'Collapse'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handlePrintDocument(`doc-batch-${batch.id}`)}
                  className="px-2.5 py-1.5 bg-[#334631] hover:bg-[#3E543B] text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                  title="Export PDF / Print"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>PDF</span>
                </button>

                <button
                  type="button"
                  onClick={() => handlePrintDocument(`doc-batch-${batch.id}`)}
                  className="px-2.5 py-1.5 bg-[#8BA888] hover:bg-[#7a9777] text-[#2D3A2A] text-xs font-extrabold rounded-lg transition-all shadow-xs flex items-center gap-1 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>

                {onUpdateBatch && (
                  <button
                    type="button"
                    onClick={() => setEditingBatch(batch)}
                    className="p-1.5 bg-[#334631] hover:bg-[#3E543B] text-[#A0B09E] hover:text-white rounded-lg transition-colors cursor-pointer"
                    title="Edit Batch Details"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                )}

                {onDeleteBatch && (
                  <button
                    type="button"
                    onClick={() => setDeletingBatch(batch)}
                    className="p-1.5 bg-[#334631] hover:bg-red-900/60 text-red-300 rounded-lg transition-colors cursor-pointer"
                    title="Delete Batch"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

            </div>

            {/* Expanded White Paper Document Container */}
            {!isCollapsed && (
              <div className="p-4 sm:p-6 bg-white dark:bg-[#1E251D] text-[#2D3A2A] dark:text-[#E5E1D8] space-y-6">
                
                {/* Official Batch Header Banner */}
                <div className="border-b-2 border-[#2D3A2A] dark:border-[#8BA888] pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-[#2D3A2A] text-[#8BA888] rounded-xl">
                      <PiggyBank className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="font-serif font-black text-lg sm:text-xl text-[#2D3A2A] dark:text-white tracking-tight uppercase">
                        PIGGERY BATCH OFFICIAL DOCUMENTS
                      </h2>
                      <p className="text-xs text-[#5C6A5A] dark:text-[#A0988A]">
                        Audited Batch Part Breakdown &amp; Itemized Buyer Sales Log
                      </p>
                    </div>
                  </div>

                  <div className="text-left sm:text-right bg-[#FAF9F6] dark:bg-[#253022] px-3 py-1.5 rounded-xl border border-[#E5E1D8] dark:border-[#3E4E3B]">
                    <span className="text-[10px] font-bold text-[#8BA888] uppercase block">
                      {batch.tag}
                    </span>
                    <span className="text-xs font-semibold text-[#5C6A5A] dark:text-[#A0988A]">
                      Slaughtering Date: {formatDate(batch.date)}
                    </span>
                  </div>
                </div>

                {/* TIER 1: BATCH SETTLEMENT & CARETAKER PAYOUT SUMMARY */}
                <div className="p-4 bg-[#FAF9F6] dark:bg-[#253022] border border-[#E5E1D8] dark:border-[#3E4E3B] rounded-2xl space-y-3">
                  <div className="flex items-center justify-between border-b border-[#E5E1D8] dark:border-[#3E4E3B] pb-2">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#8BA888]" />
                      <h4 className="text-xs font-serif font-bold uppercase tracking-wider text-[#2D3A2A] dark:text-[#FAF9F6]">
                        TIER 1: BATCH SETTLEMENT &amp; CARETAKER PAYOUT SUMMARY
                      </h4>
                    </div>
                    <span className="px-2 py-0.5 bg-[#8BA888]/20 text-[#2D3A2A] dark:text-[#8BA888] text-[10px] font-extrabold uppercase rounded">
                      Official Settlement
                    </span>
                  </div>

                  {/* Part Summary Table */}
                  <div className="overflow-x-auto">
                    <span className="text-[10px] font-bold text-[#5C6A5A] dark:text-[#A0988A] uppercase tracking-wider block mb-1.5">
                      Embedded Batch Part Summary (By Cut)
                    </span>
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="bg-[#E8EFE9] dark:bg-[#1D271C] text-[#2D3A2A] dark:text-[#FAF9F6] font-bold text-[11px] border-b border-[#D9D3C7] dark:border-[#3E4E3B]">
                          <th className="p-2">Piggy Part</th>
                          <th className="p-2 text-right">Kilos Sold (kg)</th>
                          <th className="p-2 text-right">Owner Base Total (₱)</th>
                          <th className="p-2 text-right">Caretaker Sales Total (₱)</th>
                          <th className="p-2 text-right">Debt Commission (₱)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#2D3A2A]">
                        {partBreakdowns.map((p) => (
                          <tr key={p.part} className="hover:bg-[#FAF9F6] dark:hover:bg-[#1E251D]">
                            <td className="p-2 font-bold">{p.part}</td>
                            <td className="p-2 text-right">{formatKg(p.kilos)}</td>
                            <td className="p-2 text-right">{formatCurrency(p.ownerTotal)}</td>
                            <td className="p-2 text-right font-semibold">{formatCurrency(p.caretakerTotal)}</td>
                            <td className="p-2 text-right text-emerald-700 dark:text-emerald-400 font-semibold">{formatCurrency(p.debtComm)}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="bg-[#2D3A2A] text-white font-extrabold text-xs">
                          <td className="p-2 uppercase">TOTALS</td>
                          <td className="p-2 text-right">{formatKg(partTotals.kilos)}</td>
                          <td className="p-2 text-right">{formatCurrency(partTotals.ownerTotal)}</td>
                          <td className="p-2 text-right">{formatCurrency(partTotals.caretakerTotal)}</td>
                          <td className="p-2 text-right text-[#8BA888]">{formatCurrency(partTotals.debtComm)}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>

                {/* TIER 2: PER-BATCH ITEMIZED BUYER SALES LOG */}
                <div className="p-4 bg-[#FAF9F6] dark:bg-[#253022] border border-[#E5E1D8] dark:border-[#3E4E3B] rounded-2xl space-y-3">
                  <div className="flex items-center justify-between border-b border-[#E5E1D8] dark:border-[#3E4E3B] pb-2">
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[#8BA888]" />
                      <h4 className="text-xs font-serif font-bold uppercase tracking-wider text-[#2D3A2A] dark:text-[#FAF9F6]">
                        TIER 2: PER-BATCH ITEMIZED BUYER SALES LOG
                      </h4>
                    </div>
                    <span className="text-[10px] text-[#5C6A5A] dark:text-[#A0988A] font-bold">
                      {batchSales.length} Transactions Recorded
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left border-collapse min-w-[700px]">
                      <thead>
                        <tr className="bg-[#E8EFE9] dark:bg-[#1D271C] text-[#2D3A2A] dark:text-[#FAF9F6] font-bold text-[10px] uppercase border-b border-[#D9D3C7] dark:border-[#3E4E3B]">
                          <th className="p-2">Buyer Name</th>
                          <th className="p-2">Piggy Part</th>
                          <th className="p-2 text-right">Kilos Sold (kg)</th>
                          <th className="p-2 text-center">Payment Method</th>
                          <th className="p-2 text-right">Owner P/kg</th>
                          <th className="p-2 text-right">Caretaker P/kg</th>
                          <th className="p-2 text-right">Total Line Amount (₱)</th>
                          <th className="p-2 text-right">Caretaker Debt Comm (₱)</th>
                          <th className="p-2 text-right">Remaining Payable (₱)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#2D3A2A] text-[11px]">
                        {batchSales.map((sale) => {
                          const isDebt = sale.paymentStatus === 'DEBT';
                          const line = calculateLine(
                            sale.kilosSold,
                            sale.ownerPricePerKg,
                            sale.caretakerPricePerKg,
                            sale.paymentStatus || 'CASH'
                          );

                          // Calculate remaining payable
                          const lineTotal = isDebt ? sale.kilosSold * (sale.caretakerPricePerKg || sale.ownerPricePerKg) : sale.kilosSold * sale.ownerPricePerKg;
                          const initialPaid = sale.amountPaidToday || 0;
                          const extraPaid = (sale.payments || []).reduce((sum, p) => sum + (p.amount || 0), 0);
                          const totalPaid = initialPaid + extraPaid;
                          const remainingPayable = isDebt ? Math.max(0, lineTotal - totalPaid) : 0;

                          return (
                            <tr key={sale.id} className="hover:bg-[#FAF9F6] dark:hover:bg-[#1E251D]">
                              <td className="p-2 font-bold uppercase text-[#2D3A2A] dark:text-white">{sale.buyerName}</td>
                              <td className="p-2">{sale.piggyPart}</td>
                              <td className="p-2 text-right font-medium">{formatKg(sale.kilosSold)}</td>
                              <td className="p-2 text-center">
                                <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${isDebt ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'}`}>
                                  {isDebt ? 'DEBT' : 'CASH'}
                                </span>
                              </td>
                              <td className="p-2 text-right">{formatCurrency(sale.ownerPricePerKg)}</td>
                              <td className="p-2 text-right">{formatCurrency(isDebt ? sale.caretakerPricePerKg : sale.ownerPricePerKg)}</td>
                              <td className="p-2 text-right font-extrabold">{formatCurrency(lineTotal)}</td>
                              <td className="p-2 text-right text-emerald-700 dark:text-emerald-400 font-semibold">{formatCurrency(line.lineCaretakerCommissionTotal)}</td>
                              <td className="p-2 text-right text-rose-700 dark:text-rose-400 font-bold">{formatCurrency(remainingPayable)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                      <tfoot>
                        <tr className="bg-[#2D3A2A] text-white font-extrabold text-xs">
                          <td className="p-2 uppercase" colSpan={2}>FOOTER TOTALS</td>
                          <td className="p-2 text-right">{formatKg(batchSummary.totalKilosSold)}</td>
                          <td className="p-2 text-center text-[10px] text-[#A0B09E]" colSpan={3}>
                            Cash: {formatCurrency(batchSummary.totalCashCollected)} • Unpaid Debt: {formatCurrency(batchSummary.totalDebtOutstanding)}
                          </td>
                          <td className="p-2 text-right">{formatCurrency(batchSummary.totalCustomerGrossSales)}</td>
                          <td className="p-2 text-right text-[#8BA888]">{formatCurrency(batchSummary.totalCaretakerDebtCommission)}</td>
                          <td className="p-2 text-right text-rose-300">{formatCurrency(batchSummary.totalDebtOutstanding)}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>

              </div>
            )}
          </div>
        );
      })}

      {/* ========================================================= */}
      {/* DOCUMENT 4: ALL PIGGERY OPERATING EXPENSES MASTER REPORT */}
      {/* ========================================================= */}
      {(selectedBatchFilter === 'all' || expenses.length > 0) && (
        <div
          id="doc-operating-expenses"
          className="bg-[#FAF9F6] dark:bg-[#253022] border border-[#E5E1D8] dark:border-[#3E4E3B] rounded-2xl overflow-hidden shadow-sm transition-all"
        >
          {/* Card Outer Header */}
          <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5E1D8] dark:border-[#3E4E3B]">
            <div className="flex items-start gap-3">
              <div className="p-2.5 bg-rose-100 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 rounded-xl">
                <Receipt className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-base text-[#2D3A2A] dark:text-[#FAF9F6]">
                  All Piggery Operating Expenses Master Report
                </h3>
                <p className="text-xs text-[#5C6A5A] dark:text-[#A0988A]">
                  Complete audited ledger of all feeds, butcher labor, piggy purchases, deworming/meds, and operating costs ({expenses.length} records)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-center print:hidden">
              <button
                type="button"
                onClick={() => setIsExpensesCollapsed(!isExpensesCollapsed)}
                className="px-3 py-1.5 bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] text-[#2D3A2A] dark:text-[#FAF9F6] font-bold text-xs rounded-xl shadow-2xs hover:bg-[#F3F0E9] dark:hover:bg-[#3E4E3B] flex items-center gap-1 cursor-pointer transition-colors"
              >
                {isExpensesCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
                <span>{isExpensesCollapsed ? 'Expand' : 'Collapse'}</span>
              </button>

              <button
                type="button"
                onClick={() => handlePrintDocument('doc-operating-expenses')}
                className="px-4 py-1.5 bg-rose-800 hover:bg-rose-900 text-white font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <Printer className="w-4 h-4" />
                <span>Print All Expenses Report</span>
              </button>
            </div>
          </div>

          {/* Card Body */}
          {!isExpensesCollapsed && (
            <div className="p-4 sm:p-6 bg-white dark:bg-[#1E251D] text-[#2D3A2A] dark:text-[#E5E1D8] space-y-6">
              
              {/* Report Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b-2 border-rose-900 pb-3">
                <h2 className="font-serif font-black text-lg sm:text-xl text-rose-950 dark:text-rose-200 tracking-tight uppercase">
                  ALL PIGGERY OPERATING EXPENSES HISTORY
                </h2>
                <div className="text-left sm:text-right">
                  <span className="text-[10px] text-[#5C6A5A] dark:text-[#A0988A] font-bold uppercase block">
                    TOTAL OPERATING EXPENSES
                  </span>
                  <span className="text-xl font-black text-rose-800 dark:text-rose-400">
                    {formatCurrency(totalExpensesSum)}
                  </span>
                </div>
              </div>

              {/* 5 Category Summary Grid Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                <div className="p-2.5 bg-[#FAF9F6] dark:bg-[#253022] border border-[#E5E1D8] dark:border-[#3E4E3B] rounded-xl space-y-0.5">
                  <span className="text-[10px] font-bold text-[#5C6A5A] dark:text-[#A0988A] uppercase block">FEEDS</span>
                  <span className="text-sm font-extrabold text-[#2D3A2A] dark:text-white">{formatCurrency(categoryTotals.Feeds)}</span>
                </div>
                <div className="p-2.5 bg-[#FAF9F6] dark:bg-[#253022] border border-[#E5E1D8] dark:border-[#3E4E3B] rounded-xl space-y-0.5">
                  <span className="text-[10px] font-bold text-[#5C6A5A] dark:text-[#A0988A] uppercase block">LABOR (BUTCHER)</span>
                  <span className="text-sm font-extrabold text-[#2D3A2A] dark:text-white">{formatCurrency(categoryTotals['Labor (Butcher)'])}</span>
                </div>
                <div className="p-2.5 bg-[#FAF9F6] dark:bg-[#253022] border border-[#E5E1D8] dark:border-[#3E4E3B] rounded-xl space-y-0.5">
                  <span className="text-[10px] font-bold text-[#5C6A5A] dark:text-[#A0988A] uppercase block">PIGGY PURCHASE</span>
                  <span className="text-sm font-extrabold text-[#2D3A2A] dark:text-white">{formatCurrency(categoryTotals['Piggy Purchase'])}</span>
                </div>
                <div className="p-2.5 bg-[#FAF9F6] dark:bg-[#253022] border border-[#E5E1D8] dark:border-[#3E4E3B] rounded-xl space-y-0.5">
                  <span className="text-[10px] font-bold text-[#5C6A5A] dark:text-[#A0988A] uppercase block">PURGA &amp; MEDS</span>
                  <span className="text-sm font-extrabold text-[#2D3A2A] dark:text-white">{formatCurrency(categoryTotals['Purga & Meds'])}</span>
                </div>
                <div className="p-2.5 bg-[#FAF9F6] dark:bg-[#253022] border border-[#E5E1D8] dark:border-[#3E4E3B] rounded-xl space-y-0.5">
                  <span className="text-[10px] font-bold text-[#5C6A5A] dark:text-[#A0988A] uppercase block">OTHERS</span>
                  <span className="text-sm font-extrabold text-[#2D3A2A] dark:text-white">{formatCurrency(categoryTotals.Others)}</span>
                </div>
              </div>

              {/* Itemized Expenses Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-[#FAF9F6] dark:bg-[#253022] text-[#2D3A2A] dark:text-[#FAF9F6] font-bold text-[11px] border-b border-[#D9D3C7] dark:border-[#3E4E3B]">
                      <th className="p-2">Date</th>
                      <th className="p-2">Description / Item Name</th>
                      <th className="p-2">Category</th>
                      <th className="p-2 text-right">Qty</th>
                      <th className="p-2 text-right">Unit</th>
                      <th className="p-2 text-right">Total Amount (₱)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#2D3A2A] text-[11px]">
                    {expenses.map((exp) => (
                      <tr key={exp.id} className="hover:bg-[#FAF9F6] dark:hover:bg-[#1E251D]">
                        <td className="p-2 font-medium">{formatDate(exp.date)}</td>
                        <td className="p-2 font-bold">{exp.description}</td>
                        <td className="p-2">
                          <span className="px-2 py-0.5 bg-[#E8EFE9] dark:bg-[#2D3A2A] text-[#2D3A2A] dark:text-[#8BA888] rounded text-[10px] font-semibold">
                            {exp.category}
                          </span>
                        </td>
                        <td className="p-2 text-right font-medium">{exp.quantity}</td>
                        <td className="p-2 text-right text-[#5C6A5A] dark:text-[#A0988A]">{exp.unit}</td>
                        <td className="p-2 text-right font-extrabold text-rose-800 dark:text-rose-400">
                          {formatCurrency(exp.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-rose-950 text-white font-extrabold text-xs">
                      <td className="p-2.5 uppercase" colSpan={5}>
                        GRAND TOTAL ALL PIGGERY OPERATING EXPENSES ({expenses.length} RECORDS)
                      </td>
                      <td className="p-2.5 text-right text-rose-300 text-sm">
                        {formatCurrency(totalExpensesSum)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

            </div>
          )}
        </div>
      )}

      {/* Edit Batch Modal */}
      {editingBatch && onUpdateBatch && (
        <EditBatchModal
          batch={editingBatch}
          onUpdateBatch={onUpdateBatch}
          onClose={() => setEditingBatch(null)}
        />
      )}

      {/* Confirm Delete Batch Modal */}
      {deletingBatch && onDeleteBatch && (
        <ConfirmDeleteBatchModal
          batch={deletingBatch}
          salesCount={sales.filter((s) => s.batchId === deletingBatch.id).length}
          expensesCount={expenses.filter((e) => e.batchId === deletingBatch.id).length}
          onConfirm={() => {
            onDeleteBatch(deletingBatch.id);
            setDeletingBatch(null);
          }}
          onClose={() => setDeletingBatch(null)}
        />
      )}

    </div>
  );
};
