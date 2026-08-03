import React from 'react';
import { X, BookOpen, Palette, Book, Package, Users, Globe, Image, Bot } from 'lucide-react';
import { ProductType } from '../types';

interface CreateNewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectOption: (option: 'product' | 'bundle' | 'series' | 'theme' | 'asset' | 'prompt', productType?: ProductType) => void;
}

export const CreateNewModal: React.FC<CreateNewModalProps> = ({
  isOpen,
  onClose,
  onSelectOption,
}) => {
  if (!isOpen) return null;

  const createOptions = [
    {
      id: 'storybook',
      icon: '📖',
      title: 'Story Book',
      description: 'Create a narrative children’s story book or picture book.',
      action: () => onSelectOption('product', 'Story Book'),
    },
    {
      id: 'coloringbook',
      icon: '🎨',
      title: 'Coloring Book',
      description: 'Create line-art coloring pages or themed coloring books.',
      action: () => onSelectOption('product', 'Coloring Book'),
    },
    {
      id: 'learningbook',
      icon: '📚',
      title: 'Learning Book',
      description: 'Alphabet, number tracing, vocabulary, and early education.',
      action: () => onSelectOption('product', 'Learning Book'),
    },
    {
      id: 'activitybook',
      icon: '🧩',
      title: 'Activity Book',
      description: 'Mazes, word searches, puzzles, and interactive workbooks.',
      action: () => onSelectOption('product', 'Activity Book'),
    },
    {
      id: 'bundle',
      icon: '📦',
      title: 'New Bundle Package',
      description: 'Package multiple books and activity guides together.',
      action: () => onSelectOption('bundle'),
    },
    {
      id: 'series',
      icon: '👧',
      title: 'New Series / Character',
      description: 'Establish a new recurring main character or book series brand.',
      action: () => onSelectOption('series'),
    },
    {
      id: 'theme',
      icon: '🌍',
      title: 'New Theme Category',
      description: 'Add a new topic (e.g., Farm, Space, Dinosaurs, Ocean).',
      action: () => onSelectOption('theme'),
    },
    {
      id: 'asset',
      icon: '🖼️',
      title: 'New Asset',
      description: 'Store a character turnaround, border, font, or template.',
      action: () => onSelectOption('asset'),
    },
    {
      id: 'prompt',
      icon: '🤖',
      title: 'New AI Prompt',
      description: 'Save Midjourney, DALL-E, or Gemini prompt templates.',
      action: () => onSelectOption('prompt'),
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-new-modal-title"
      className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
    >
      <div className="bg-white rounded-2xl max-w-2xl w-full p-4 sm:p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[92dvh] overflow-y-auto my-auto">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 id="create-new-modal-title" className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <span className="text-indigo-600">+</span> Create New Item
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select what you would like to add to your personal publishing library.
            </p>
          </div>
          <button
            type="button"
            id="close-create-new-modal-btn"
            onClick={onClose}
            aria-label="Close create new item modal"
            className="p-2 text-slate-400 hover:text-slate-700 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {createOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              id={`create-option-btn-${opt.id}`}
              onClick={() => {
                onClose();
                opt.action();
              }}
              className="p-4 bg-slate-50 hover:bg-indigo-50/70 border border-slate-200 hover:border-indigo-300 rounded-xl text-left transition-all group flex flex-col justify-between"
            >
              <div>
                <span className="text-2xl block mb-2">{opt.icon}</span>
                <h3 className="font-bold text-xs text-slate-900 group-hover:text-indigo-700">
                  {opt.title}
                </h3>
                <p className="text-[11px] text-slate-500 mt-1 leading-snug line-clamp-2">
                  {opt.description}
                </p>
              </div>
              <span className="text-[10px] font-bold text-indigo-600 group-hover:underline mt-3 block">
                Select →
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
