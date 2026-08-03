import React, { useState, useRef } from 'react';
import { Batch } from '../types';
import { EditBatchModal } from './EditBatchModal';
import { ConfirmDeleteBatchModal } from './ConfirmDeleteBatchModal';
import { Settings, Plus, Edit2, Trash2, Calendar, Tag, ShieldCheck, RefreshCw, CheckCircle2, Download, Upload, Database } from 'lucide-react';
import { exportCurrentModuleData, importWorkspaceFile } from '../../utils/storage';

interface SettingsTabProps {
  batches: Batch[];
  sales: any[];
  expenses: any[];
  activeBatchId: string;
  onSelectBatch: (id: string) => void;
  onAddBatch: (batch: Omit<Batch, 'id' | 'createdAt'>) => void;
  onUpdateBatch: (batch: Batch) => void;
  onDeleteBatch: (id: string) => void;
  onResetToDefaults: () => void;
  onOpenNewBatchModal: () => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  batches,
  sales,
  expenses,
  activeBatchId,
  onSelectBatch,
  onUpdateBatch,
  onDeleteBatch,
  onResetToDefaults,
  onOpenNewBatchModal,
}) => {
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null);
  const [deletingBatch, setDeletingBatch] = useState<Batch | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await importWorkspaceFile(file, 'piggery-tracker', () => {
        window.location.reload();
      });
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Header */}
      <div className="bg-[#FAF9F6] dark:bg-[#253022] p-5 rounded-2xl border border-[#E5E1D8] dark:border-[#3E4E3B] shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-serif font-light text-[#2D3A2A] dark:text-[#FAF9F6]">
            Batch Management & Settings
          </h1>
          <p className="text-xs text-[#5C6A5A] dark:text-[#A0988A] mt-0.5">
            Configure butchering batch prices, edit status, and manage data records
          </p>
        </div>

        <button
          onClick={onOpenNewBatchModal}
          className="px-4 py-2 bg-[#2D3A2A] hover:bg-[#3E4E3B] text-[#FAF9F6] dark:bg-[#8BA888] dark:text-[#2D3A2A] font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>+ Create New Batch</span>
        </button>
      </div>

      {/* Batches Table */}
      <div className="bg-[#FAF9F6] dark:bg-[#253022] rounded-2xl border border-[#E5E1D8] dark:border-[#3E4E3B] overflow-hidden shadow-sm">
        <div className="p-4 bg-[#EAF0EB] dark:bg-[#1E251D] border-b border-[#D0DAD1] dark:border-[#3E4E3B] flex items-center justify-between">
          <h3 className="text-sm font-serif font-bold text-[#2D3A2A] dark:text-[#FAF9F6]">
            All Butchering Batches ({batches.length})
          </h3>
          <span className="text-[10px] text-[#5C6A5A] dark:text-[#A0988A]">
            Active selection controls sales logger
          </span>
        </div>

        <div className="divide-y divide-[#E5E1D8] dark:divide-[#3E4E3B]">
          {batches.map((b) => {
            const batchSalesCount = sales.filter((s) => s.batchId === b.id).length;
            const batchExpensesCount = expenses.filter((e) => e.batchId === b.id).length;
            const isSelected = b.id === activeBatchId;

            return (
              <div
                key={b.id}
                className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                  isSelected ? 'bg-[#E8EFEA] dark:bg-[#3E4E3B]/30' : 'hover:bg-white dark:hover:bg-[#1E251D]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-xl mt-0.5 ${
                    isSelected
                      ? 'bg-[#2D3A2A] text-[#8BA888]'
                      : 'bg-[#E5E1D8] dark:bg-[#3E4E3B] text-[#5C6A5A] dark:text-[#A0988A]'
                  }`}>
                    <Tag className="w-4 h-4" />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-[#2D3A2A] dark:text-[#FAF9F6]">
                        {b.tag}
                      </span>
                      {isSelected && (
                        <span className="px-2 py-0.5 bg-[#2D3A2A] text-[#8BA888] text-[10px] font-extrabold rounded-md flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Selected Active
                        </span>
                      )}
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                        b.status === 'Active'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                      }`}>
                        {b.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-[#5C6A5A] dark:text-[#A0988A] flex-wrap">
                      <span>Date: <strong className="text-[#2D3A2A] dark:text-[#FAF9F6]">{b.date}</strong></span>
                      <span>Owner ₱/kg: <strong className="text-[#2D3A2A] dark:text-[#FAF9F6]">₱{b.defaultOwnerPrice}</strong></span>
                      <span>Caretaker ₱/kg: <strong className="text-[#2D3A2A] dark:text-[#FAF9F6]">₱{b.defaultCaretakerPrice}</strong></span>
                      <span>Sales: <strong>{batchSalesCount}</strong></span>
                      <span>Expenses: <strong>{batchExpensesCount}</strong></span>
                    </div>
                  </div>
                </div>

                {/* Batch Action Buttons */}
                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  {!isSelected && (
                    <button
                      onClick={() => onSelectBatch(b.id)}
                      className="px-3 py-1.5 bg-[#2D3A2A] hover:bg-[#3E4E3B] text-[#FAF9F6] dark:bg-[#8BA888] dark:text-[#2D3A2A] font-bold text-xs rounded-xl shadow-2xs transition-all cursor-pointer"
                    >
                      Select Active
                    </button>
                  )}

                  <button
                    onClick={() => setEditingBatch(b)}
                    className="p-2 bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] text-[#3A352F] dark:text-[#FAF9F6] hover:bg-[#E8EFEA] rounded-xl transition-all cursor-pointer"
                    title="Edit batch settings"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => setDeletingBatch(b)}
                    className="p-2 bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 hover:bg-rose-600 hover:text-white rounded-xl transition-all cursor-pointer"
                    title="Delete batch"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Data Backup & Restoration */}
      <div className="bg-[#FAF9F6] dark:bg-[#253022] p-5 rounded-2xl border border-[#E5E1D8] dark:border-[#3E4E3B] shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-[#2D3A2A] dark:text-[#FAF9F6]">
          <Database className="w-4 h-4 text-[#8BA888]" />
          <h3 className="font-serif font-bold text-sm">Data Backup & Restoration</h3>
        </div>
        <p className="text-xs text-[#5C6A5A] dark:text-[#A0988A]">
          Export your batches, sales entries, and expense records to JSON backup, or import existing files (.json, .csv) to restore data.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            onClick={() => exportCurrentModuleData('piggery-tracker')}
            className="px-4 py-2 bg-[#2D3A2A] hover:bg-[#3E4E3B] text-[#FAF9F6] dark:bg-[#8BA888] dark:text-[#2D3A2A] font-bold text-xs rounded-xl shadow-2xs transition-all flex items-center gap-2 cursor-pointer active:scale-95"
          >
            <Download className="w-4 h-4" />
            <span>Export Backup (JSON)</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 bg-white dark:bg-[#1E251D] hover:bg-[#E8EFEA] text-[#2D3A2A] dark:text-[#FAF9F6] border border-[#D9D3C7] dark:border-[#3E4E3B] font-bold text-xs rounded-xl shadow-2xs transition-all flex items-center gap-2 cursor-pointer active:scale-95"
          >
            <Upload className="w-4 h-4 text-[#8BA888]" />
            <span>Import Backup (.JSON / .CSV)</span>
          </button>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImportFile}
            accept=".json,.csv"
            className="hidden"
          />
        </div>
      </div>

      {/* Danger Zone / Reset Demo Data */}
      <div className="bg-[#FAF9F6] dark:bg-[#253022] p-5 rounded-2xl border border-rose-200 dark:border-rose-900/40 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-rose-800 dark:text-rose-300">
          <RefreshCw className="w-4 h-4" />
          <h3 className="font-serif font-bold text-sm">Demo Data Reset</h3>
        </div>
        <p className="text-xs text-[#5C6A5A] dark:text-[#A0988A]">
          Reset piggery batches, sales, and expense ledgers back to sample initial state.
        </p>
        <button
          onClick={() => {
            if (window.confirm('Reset all piggery data back to initial demo state?')) {
              onResetToDefaults();
            }
          }}
          className="px-4 py-2 bg-rose-100 hover:bg-rose-200 dark:bg-rose-950 dark:hover:bg-rose-900 text-rose-800 dark:text-rose-200 font-bold text-xs rounded-xl border border-rose-300 dark:border-rose-800 transition-colors cursor-pointer"
        >
          Reset Sample Demo Records
        </button>
      </div>

      {/* Edit Modal */}
      {editingBatch && (
        <EditBatchModal
          batch={editingBatch}
          onUpdateBatch={onUpdateBatch}
          onClose={() => setEditingBatch(null)}
        />
      )}

      {/* Confirm Delete Modal */}
      {deletingBatch && (
        <ConfirmDeleteBatchModal
          batch={deletingBatch}
          salesCount={sales.filter((s) => s.batchId === deletingBatch.id).length}
          expensesCount={expenses.filter((e) => e.batchId === deletingBatch.id).length}
          onConfirm={() => onDeleteBatch(deletingBatch.id)}
          onClose={() => setDeletingBatch(null)}
        />
      )}

    </div>
  );
};
