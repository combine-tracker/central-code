import React from 'react';
import { Batch, SaleEntry, ExpenseEntry, BatchSettlementSummary } from '../types';
import { formatCurrency, formatKg, formatDate } from '../utils/formatters';
import { calculateLine } from '../utils/calculations';
import { Printer, X, CheckCircle2 } from 'lucide-react';

interface PrintVoucherModalProps {
  batch: Batch;
  sales: SaleEntry[];
  expenses: ExpenseEntry[];
  summary: BatchSettlementSummary;
  onClose: () => void;
}

export const PrintVoucherModal: React.FC<PrintVoucherModalProps> = ({
  batch,
  sales,
  expenses,
  summary,
  onClose,
}) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden my-auto print:p-0 print:m-0 print:shadow-none print:max-w-none print:w-full">
        
        {/* Screen Header Controls (Hidden during print) */}
        <div className="bg-[#2D3A2A] text-white p-4 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-[#8BA888]" />
            <h3 className="font-serif font-bold text-sm">Printable Settlement Voucher preview</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-1.5 bg-[#8BA888] hover:bg-[#7a9777] text-[#2D3A2A] font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Voucher</span>
            </button>
            <button
              onClick={onClose}
              className="p-1 text-[#A0988A] hover:text-white rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Voucher Paper */}
        <div className="p-6 sm:p-8 bg-white text-[#1A2218] space-y-6 text-xs print:p-6 print:text-black font-sans">
          
          {/* Header Banner */}
          <div className="border-b-2 border-[#2D3A2A] pb-4 flex justify-between items-start">
            <div>
              <h1 className="text-xl sm:text-2xl font-serif font-black tracking-tight text-[#2D3A2A]">
                Piggery Butchering Batch Settlement Voucher
              </h1>
              <p className="text-xs text-[#5C6A5A] font-medium mt-0.5">
                Piggery Management & Caretaker 50/50 Revenue Settlement Statement
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-[#A0988A] font-bold uppercase block">Batch Reference</span>
              <span className="text-base font-extrabold text-[#2D3A2A]">{batch.tag}</span>
              <span className="text-[11px] text-[#5C6A5A] block mt-0.5">{formatDate(batch.date)}</span>
            </div>
          </div>

          {/* Batch Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-[#F8FA98]/20 border border-[#CBD5CC] rounded-xl text-xs">
            <div>
              <span className="text-[10px] text-[#5C6A5A] font-bold uppercase block">Total Weight Sold</span>
              <span className="font-extrabold text-sm text-[#2D3A2A]">{formatKg(summary.totalKilosSold)}</span>
            </div>
            <div>
              <span className="text-[10px] text-[#5C6A5A] font-bold uppercase block">Owner Base Sales</span>
              <span className="font-extrabold text-sm text-[#2D3A2A]">{formatCurrency(summary.totalOwnerBaseSales)}</span>
            </div>
            <div>
              <span className="text-[10px] text-[#5C6A5A] font-bold uppercase block">Total Expenses</span>
              <span className="font-extrabold text-sm text-rose-700">-{formatCurrency(summary.totalExpenses)}</span>
            </div>
            <div>
              <span className="text-[10px] text-[#5C6A5A] font-bold uppercase block">Net Profit Pool</span>
              <span className="font-extrabold text-sm text-emerald-800">{formatCurrency(summary.netProfitPool)}</span>
            </div>
          </div>

          {/* Sales Table */}
          <div className="space-y-2">
            <h4 className="font-bold text-[#2D3A2A] uppercase text-[11px] tracking-wider border-b border-[#CBD5CC] pb-1">
              Sales Breakdown ({sales.length} Items)
            </h4>
            <table className="w-full text-left text-[11px] border-collapse">
              <thead>
                <tr className="border-b border-[#CBD5CC] font-bold text-[#5C6A5A]">
                  <th className="py-1.5">Buyer</th>
                  <th className="py-1.5">Part</th>
                  <th className="py-1.5 text-right">Kilos</th>
                  <th className="py-1.5 text-right">Owner Price</th>
                  <th className="py-1.5 text-right">Owner Total</th>
                  <th className="py-1.5 text-right">Status</th>
                  <th className="py-1.5 text-right">Debt Comm</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {sales.map((sale) => {
                  const status = sale.paymentStatus || (sale.caretakerPricePerKg > sale.ownerPricePerKg ? 'DEBT' : 'CASH');
                  const line = calculateLine(sale.kilosSold, sale.ownerPricePerKg, sale.caretakerPricePerKg, status);
                  return (
                    <tr key={sale.id}>
                      <td className="py-1.5 font-bold">{sale.buyerName}</td>
                      <td className="py-1.5">{sale.piggyPart}</td>
                      <td className="py-1.5 text-right">{formatKg(sale.kilosSold)}</td>
                      <td className="py-1.5 text-right">{formatCurrency(sale.ownerPricePerKg)}</td>
                      <td className="py-1.5 text-right font-semibold">{formatCurrency(line.totalLineOwnerPrice)}</td>
                      <td className="py-1.5 text-right font-bold text-[10px]">
                        {status === 'CASH' ? 'CASH' : 'DEBT'}
                      </td>
                      <td className="py-1.5 text-right font-bold text-emerald-800">
                        {formatCurrency(line.lineCaretakerCommissionTotal)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Expenses Table */}
          {expenses.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-bold text-[#2D3A2A] uppercase text-[11px] tracking-wider border-b border-[#CBD5CC] pb-1">
                Deducted Operating Expenses ({expenses.length} Items)
              </h4>
              <table className="w-full text-left text-[11px] border-collapse">
                <thead>
                  <tr className="border-b border-[#CBD5CC] font-bold text-[#5C6A5A]">
                    <th className="py-1.5">Date</th>
                    <th className="py-1.5">Category</th>
                    <th className="py-1.5">Description</th>
                    <th className="py-1.5 text-right">Qty</th>
                    <th className="py-1.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAEAEA]">
                  {expenses.map((exp) => (
                    <tr key={exp.id}>
                      <td className="py-1.5">{formatDate(exp.date)}</td>
                      <td className="py-1.5 font-semibold">{exp.category}</td>
                      <td className="py-1.5">{exp.description}</td>
                      <td className="py-1.5 text-right">{exp.quantity} {exp.unit}</td>
                      <td className="py-1.5 text-right font-bold text-rose-700">-{formatCurrency(exp.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Settlement Summary Table */}
          <div className="p-4 bg-[#2D3A2A] text-white rounded-xl space-y-2">
            <h4 className="text-xs font-serif font-bold uppercase tracking-wider text-[#8BA888] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> 50/50 Settlement Breakdown Summary
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-xs">
              <div>
                <span className="text-[10px] text-[#A0988A] block uppercase">Owner 50% Profit Share</span>
                <span className="font-extrabold text-base">{formatCurrency(summary.profitSplit5050)}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#A0988A] block uppercase">Caretaker 50% Share</span>
                <span className="font-extrabold text-base">{formatCurrency(summary.profitSplit5050)}</span>
              </div>
              <div>
                <span className="text-[10px] text-[#8BA888] block uppercase">Caretaker Total Take-Home</span>
                <span className="font-black text-lg text-[#8BA888]">{formatCurrency(summary.caretakerTotalEarnings)}</span>
              </div>
            </div>
          </div>

          {/* Signatures */}
          <div className="pt-8 border-t border-[#CBD5CC] grid grid-cols-2 gap-8 text-center text-xs">
            <div className="space-y-8">
              <div className="border-b border-black w-3/4 mx-auto"></div>
              <p className="font-bold text-[#2D3A2A]">Owner Signature / Date</p>
            </div>
            <div className="space-y-8">
              <div className="border-b border-black w-3/4 mx-auto"></div>
              <p className="font-bold text-[#2D3A2A]">Caretaker Signature / Date</p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
