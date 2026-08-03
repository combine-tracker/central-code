import React, { useState } from 'react';
import { Batch } from '../types';
import { getTodayISO } from '../utils/formatters';
import { PlusCircle, X, Calendar, Tag, FileText } from 'lucide-react';

interface NewBatchModalProps {
  onAddBatch: (batch: Omit<Batch, 'id' | 'createdAt'>) => void;
  onClose: () => void;
}

export const NewBatchModal: React.FC<NewBatchModalProps> = ({
  onAddBatch,
  onClose,
}) => {
  const [tag, setTag] = useState<string>(`Batch #${String(Math.floor(Math.random() * 90) + 10)} - ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`);
  const [date, setDate] = useState<string>(getTodayISO());
  const [defaultOwnerPrice, setDefaultOwnerPrice] = useState<string>('210.00');
  const [defaultCaretakerPrice, setDefaultCaretakerPrice] = useState<string>('250.00');
  const [notes, setNotes] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tag.trim()) return;

    onAddBatch({
      tag: tag.trim(),
      date,
      status: 'Active',
      defaultOwnerPrice: parseFloat(defaultOwnerPrice) || 210,
      defaultCaretakerPrice: parseFloat(defaultCaretakerPrice) || 250,
      notes: notes.trim() ? notes.trim() : undefined,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#2D3A2A]/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#FAF9F6] dark:bg-[#253022] rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border border-[#E5E1D8] dark:border-[#3E4E3B]">
        <div className="bg-[#2D3A2A] text-[#FAF9F6] p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-[#8BA888]" />
            <h3 className="font-serif font-light text-sm">Create New Butchering Batch</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-[#A0988A] hover:text-[#FAF9F6] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs text-[#3A352F] dark:text-[#E5E1D8]">
          <div>
            <label className="block font-bold text-[#3A352F] dark:text-[#FAF9F6] mb-1 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-[#A0988A]" /> Batch ID / Tag Name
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

          <div>
            <label className="block font-bold text-[#3A352F] dark:text-[#FAF9F6] mb-1 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#A0988A]" /> Butchering Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] text-[#3A352F] dark:text-[#FAF9F6] rounded-xl focus:ring-2 focus:ring-[#8BA888] focus:outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-[#3A352F] dark:text-[#FAF9F6] mb-1">
                Default Owner ₱/kg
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
              <label className="block font-bold text-[#3A352F] dark:text-[#FAF9F6] mb-1">
                Default Caretaker ₱/kg
              </label>
              <input
                type="number"
                step="0.5"
                value={defaultCaretakerPrice}
                onChange={(e) => setDefaultCaretakerPrice(e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] rounded-xl font-bold text-[#2D3A2A] dark:text-[#FAF9F6] focus:ring-2 focus:ring-[#8BA888] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-[#3A352F] dark:text-[#FAF9F6] mb-1 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-[#A0988A]" /> Notes / Pig Description
            </label>
            <input
              type="text"
              placeholder="e.g. Pig #2 live weight 110kg, butchered early morning"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 bg-white dark:bg-[#1E251D] border border-[#D9D3C7] dark:border-[#3E4E3B] text-[#3A352F] dark:text-[#FAF9F6] rounded-xl focus:ring-2 focus:ring-[#8BA888] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#E5E1D8] dark:border-[#3E4E3B]">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-[#A0988A] font-semibold hover:text-[#3A352F] dark:hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#2D3A2A] hover:bg-[#3E4E3B] text-[#FAF9F6] dark:bg-[#8BA888] dark:text-[#2D3A2A] font-bold rounded-xl shadow-md transition-colors cursor-pointer"
            >
              Create Batch
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
