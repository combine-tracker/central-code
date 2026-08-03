import React from 'react';
import { Batch } from '../types';
import { AlertTriangle, Trash2, X } from 'lucide-react';

interface ConfirmDeleteBatchModalProps {
  batch: Batch;
  salesCount: number;
  expensesCount: number;
  onConfirm: () => void;
  onClose: () => void;
}

export const ConfirmDeleteBatchModal: React.FC<ConfirmDeleteBatchModalProps> = ({
  batch,
  salesCount,
  expensesCount,
  onConfirm,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-[#2D3A2A]/80 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FAF9F6] dark:bg-[#253022] rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border border-[#E5E1D8] dark:border-[#3E4E3B] animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="bg-red-900 text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-300" />
            <h3 className="font-serif font-bold text-sm">Delete Batch Confirmation</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-red-200 hover:text-white rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 text-xs text-[#3A352F] dark:text-[#E5E1D8]">
          <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-xl space-y-1">
            <p className="font-bold text-red-900 dark:text-red-200 text-sm">
              Permanently delete &quot;{batch.tag}&quot;?
            </p>
            <p className="text-[#5A5A40] dark:text-[#A0988A]">
              Date: <span className="font-semibold text-[#2D3A2A] dark:text-[#FAF9F6]">{batch.date}</span>
            </p>
          </div>

          <div className="space-y-2 text-[#3A352F] dark:text-[#FAF9F6]">
            <p>
              Are you sure you want to delete this butchering batch?
            </p>
            <ul className="list-disc list-inside space-y-1 text-red-700 dark:text-red-300 font-semibold bg-red-50/50 dark:bg-red-950/20 p-2.5 rounded-lg border border-red-100 dark:border-red-900/30">
              <li>{salesCount} sale transaction records will be deleted.</li>
              <li>{expensesCount} expense items will be deleted.</li>
              <li>This action cannot be undone.</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-[#E5E1D8] dark:border-[#3E4E3B] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[#D9D3C7] dark:border-[#5A6E59] text-[#3A352F] dark:text-[#FAF9F6] rounded-xl font-bold hover:bg-[#F3F0E9] dark:hover:bg-[#3E4E3B] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onConfirm();
                onClose();
              }}
              className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-extrabold transition-all shadow-md flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <Trash2 className="w-4 h-4" />
              <span>Yes, Delete Batch</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
