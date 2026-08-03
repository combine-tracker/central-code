import React, { useState } from 'react';
import { Product, ProductType } from '../types';
import { Plus, Filter } from 'lucide-react';
import { ProductCard } from './ProductCard';

interface BrowseProductTypesViewProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onToggleFavorite: (id: string) => void;
  onArchiveProduct: (id: string) => void;
  onOpenCreateModal: () => void;
}

const PRODUCT_TYPE_OPTIONS: { type: ProductType | 'All'; icon: string; label: string }[] = [
  { type: 'All', icon: '📚', label: 'All Format Types' },
  { type: 'Story Book', icon: '📖', label: 'Story Books' },
  { type: 'Coloring Book', icon: '🎨', label: 'Coloring Books' },
  { type: 'Learning Book', icon: '📚', label: 'Learning Books' },
  { type: 'Activity Book', icon: '🧩', label: 'Activity Books' },
  { type: 'Worksheets', icon: '📝', label: 'Worksheets' },
  { type: 'Flashcards', icon: '🃏', label: 'Flashcards' },
  { type: 'Bundle Product', icon: '📦', label: 'Bundle Products' },
];

export const BrowseProductTypesView: React.FC<BrowseProductTypesViewProps> = ({
  products,
  onSelectProduct,
  onOpenCreateModal,
}) => {
  const [selectedType, setSelectedType] = useState<ProductType | 'All'>('All');
  const [selectedThemeFilter, setSelectedThemeFilter] = useState<string>('All');

  const activeProducts = products.filter((p) => !p.isArchived);

  // Available themes for filtering
  const themesList = Array.from(new Set(activeProducts.map((p) => p.theme).filter(Boolean)));

  const filteredProducts = activeProducts.filter((p) => {
    const matchesType = selectedType === 'All' || p.productType === selectedType;
    const matchesTheme = selectedThemeFilter === 'All' || p.theme === selectedThemeFilter;
    return matchesType && matchesTheme;
  });

  const getEmptyStateText = () => {
    if (selectedType === 'All') return { title: 'No Products Yet', subtitle: 'Create your first Product to build your library.' };
    return {
      title: `No ${selectedType}s Yet`,
      subtitle: `Create your first ${selectedType} to expand your library.`,
    };
  };

  const emptyState = getEmptyStateText();

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-2.5 font-outfit">
            <span>📖</span> Product Types
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 font-jakarta leading-relaxed">
            Organize and locate all your files by product format type.
          </p>
        </div>
        <button
          type="button"
          id="browse-product-types-add-btn"
          onClick={onOpenCreateModal}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl shadow-xs transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>New Product</span>
        </button>
      </div>

      {/* Product Type Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {PRODUCT_TYPE_OPTIONS.map((opt) => {
          const isSelected = selectedType === opt.type;

          return (
            <button
              key={opt.type}
              type="button"
              id={`filter-type-${opt.type.toLowerCase().replace(/\s+/g, '-')}`}
              onClick={() => setSelectedType(opt.type)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                isSelected
                  ? 'bg-slate-900 dark:bg-indigo-600 text-white font-semibold shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
              }`}
            >
              <span>{opt.icon}</span>
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>

      {/* Secondary Filter: Theme dropdown */}
      {themesList.length > 0 && (
        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/60 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-semibold text-slate-700 dark:text-slate-300">Filter Theme:</span>
          <select
            id="theme-filter-select"
            value={selectedThemeFilter}
            onChange={(e) => setSelectedThemeFilter(e.target.value)}
            className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-hidden focus:border-indigo-500"
          >
            <option value="All">All Themes</option>
            {themesList.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-800 rounded-2xl p-12 text-center text-slate-500 dark:text-slate-400">
          <span className="text-4xl block mb-2">📂</span>
          <h3 className="font-bold text-slate-800 dark:text-slate-200 text-base">{emptyState.title}</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-sm mx-auto">
            {emptyState.subtitle}
          </p>
          <button
            type="button"
            id="empty-type-create-btn"
            onClick={onOpenCreateModal}
            className="mt-4 inline-flex items-center gap-2 bg-indigo-600 text-white font-semibold text-xs px-4 py-2 rounded-xl"
          >
            <Plus className="w-4 h-4" /> Create {selectedType === 'All' ? 'Product' : selectedType}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onClick={onSelectProduct}
            />
          ))}
        </div>
      )}
    </div>
  );
};

