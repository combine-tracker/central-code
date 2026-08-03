import React, { useState } from 'react';
import { Batch } from '../types';
import { Edit3, X, Calendar, Tag, FileText, CheckCircle2 } from 'lucide-react';

interface EditBatchModalProps {
  batch: Batch;
  onUpdateBatch: (updatedBatch: Batch) => void;
  onClose: () => void;
}

export const EditBatchModal: React.FC<EditBatchModalProps> = ({
  batch,
  onUpdateBatch,
  onClose,
}) => {
  const [tag, setTag] = useState<string>(batch.tag || '');
  const [date, setDate] = useState<string>(batch.date || '');
  const [status, setStatus] = useState<'Active' | 'Settled'>(batch.status as 'Active' | 'Settled' || 'Active');
  const [defaultOwnerPrice, setDefaultOwnerPrice] = useState<string>(
    batch.defaultOwnerPrice ? String(batch.defaultOwnerPrice) : '210.00'
  );
  const [defaultCaretakerPrice, setDefaultCaretakerPrice] = useState<string>(
    batch.defaultCaretakerPrice ? String(batch.defaultCaretakerPrice) : '250.00'
  );
  const [notes, setNotes] = useState<string>(batch.notes || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tag.trim()) return;

    onUpdateBatch({
      ...batch,
      tag: tag.trim(),
      date,
      status,
      defaultOwnerPrice: parseFloat(defaultOwnerPrice) || 210,
      defaultCaretakerPrice: parseFloat(defaultCaretakerPrice) || 250,
      notes: notes.trim() ? notes.trim() : undefined,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#2D3A2A]/80 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FAF9F6] dark:bg-[#253022] rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border border-[#E5E1D8] dark:border-[#3E4E3B]">
        
        {/* Header */}
        <div className="bg-[#2D3A2A] text-[#FAF9F6] p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Edit3 className="w-5 h-5 text-[#8BA888]" />
            <h3 className="font-serif font-bold text-sm">Edit Butchering Batch Details</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#A0988A] hover:text-[#FAF9F6] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs text-[#3A352F] dark:text-[#E5E1D8]">
          
          {/* Tag Name */}
          <div>
            <label className="block font-bold mb-1 flex items-center gap-1 text-[#2D3A2A] dark:text-[#FAF9F6]">
              <Tag className="w-3.5 h-3.5 text-[#8BA888]" /> Batch ID / Tag Name
            </label>
            <input
              type="text"
              placeholder='e.g. "Batch #02 - August 05, 2026"'
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              className="w-full px-3 py-2 bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] text-[#3A352F] dark:text-[#FAF9F6] rounded-xl font-medium focus:ring-2 focus:ring-[#8BA888] focus:outline-none"
              required
            />
          </div>

          {/* Date & Status */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold mb-1 flex items-center gap-1 text-[#2D3A2A] dark:text-[#FAF9F6]">
                <Calendar className="w-3.5 h-3.5 text-[#8BA888]" /> Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] text-[#3A352F] dark:text-[#FAF9F6] rounded-xl focus:ring-2 focus:ring-[#8BA888] focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block font-bold mb-1 flex items-center gap-1 text-[#2D3A2A] dark:text-[#FAF9F6]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#8BA888]" /> Batch Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'Active' | 'Settled')}
                className="w-full px-3 py-2 bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] text-[#3A352F] dark:text-[#FAF9F6] rounded-xl font-bold focus:ring-2 focus:ring-[#8BA888] focus:outline-none cursor-pointer"
              >
                <option value="Active">Active (Open)</option>
                <option value="Settled">Settled (Archived)</option>
              </select>
            </div>
          </div>

          {/* Pricing defaults */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold mb-1 text-[#2D3A2A] dark:text-[#FAF9F6]">
                Owner Base ₱/kg
              </label>
              <input
                type="number"
                step="0.5"
                value={defaultOwnerPrice}
                onChange={(e) => setDefaultOwnerPrice(e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] rounded-xl font-bold text-[#3A352F] dark:text-[#FAF9F6] focus:ring-2 focus:ring-[#8BA888] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-bold mb-1 text-[#2D3A2A] dark:text-[#FAF9F6]">
                Caretaker Retail ₱/kg
              </label>
              <input
                type="number"
                step="0.5"
                value={defaultCaretakerPrice}
                onChange={(e) => setDefaultCaretakerPrice(e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] rounded-xl font-bold text-[#3A352F] dark:text-[#FAF9F6] focus:ring-2 focus:ring-[#8BA888] focus:outline-none"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block font-bold mb-1 flex items-center gap-1 text-[#2D3A2A] dark:text-[#FAF9F6]">
              <FileText className="w-3.5 h-3.5 text-[#8BA888]" /> Notes / Details
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Pig weight, butcher details, special notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] text-[#3A352F] dark:text-[#FAF9F6] rounded-xl focus:ring-2 focus:ring-[#8BA888] focus:outline-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-[#E5E1D8] dark:border-[#3E4E3B] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[#D9D3C7] dark:border-[#5A6E59] text-[#3A352F] dark:text-[#FAF9F6] rounded-xl font-bold hover:bg-[#F3F0E9] dark:hover:bg-[#3E4E3B] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#8BA888] hover:bg-[#7a9777] text-[#2D3A2A] rounded-xl font-extrabold transition-all shadow-sm cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
