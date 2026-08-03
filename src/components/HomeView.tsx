import React, { useState } from 'react';
import { Product, BundleItem, AssetItem, PromptItem, ActiveTab, ProductType } from '../types';
import { Clock, Plus, ArrowRight, ChevronDown, ChevronUp, BookOpen, ExternalLink, Tag } from 'lucide-react';

interface HomeViewProps {
  products: Product[];
  bundles: BundleItem[];
  assets: AssetItem[];
  prompts: PromptItem[];
  onSelectProduct: (product: Product) => void;
  onSelectBundle: (bundle: BundleItem) => void;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenCreateModal: () => void;
  onToggleFavoriteProduct: (id: string) => void;
}

interface CategoryGroup {
  id: string;
  label: string;
  emoji: string;
  types: ProductType[];
  bgColor: string;
  badgeColor: string;
}

const RECENT_CATEGORIES: CategoryGroup[] = [
  { id: 'story', label: 'Story Books', emoji: '📖', types: ['Story Book'], bgColor: 'bg-indigo-50 border-indigo-200 text-indigo-900', badgeColor: 'bg-indigo-600 text-white' },
  { id: 'coloring', label: 'Coloring Books', emoji: '🎨', types: ['Coloring Book'], bgColor: 'bg-rose-50 border-rose-200 text-rose-900', badgeColor: 'bg-rose-600 text-white' },
  { id: 'learning', label: 'Learning Books', emoji: '📚', types: ['Learning Book'], bgColor: 'bg-amber-50 border-amber-200 text-amber-900', badgeColor: 'bg-amber-600 text-white' },
  { id: 'activity', label: 'Activity & Worksheets', emoji: '🧩', types: ['Activity Book', 'Worksheets', 'Flashcards'], bgColor: 'bg-emerald-50 border-emerald-200 text-emerald-900', badgeColor: 'bg-emerald-600 text-white' },
  { id: 'bundle', label: 'Bundles & Special', emoji: '📦', types: ['Bundle Product'], bgColor: 'bg-purple-50 border-purple-200 text-purple-900', badgeColor: 'bg-purple-600 text-white' },
];

export const HomeView: React.FC<HomeViewProps> = ({
  products,
  onSelectProduct,
  setActiveTab,
  onOpenCreateModal,
}) => {
  const [selectedCategoryGroup, setSelectedCategoryGroup] = useState<string | null>(null);
  const [expandedProductIds, setExpandedProductIds] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setExpandedProductIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Sorted recently opened items
  const allRecent = [...products]
    .filter((p) => !p.isArchived)
    .sort((a, b) => new Date(b.lastOpenedAt || b.updatedAt).getTime() - new Date(a.lastOpenedAt || a.updatedAt).getTime());

  // Filtered by active category
  const filteredRecent = allRecent.filter((p) => {
    const catObj = RECENT_CATEGORIES.find((c) => c.id === selectedCategoryGroup);
    if (!catObj) return true;
    return catObj.types.includes(p.productType);
  });

  return (
    <div className="space-y-8 pb-12">
      {/* Sleek Minimal Header */}
      <div className="flex items-center justify-between gap-3 pb-2 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2 font-outfit">
          <span>🏠</span> Publishing Studio
        </h1>
        <button
          type="button"
          id="home-create-new-btn"
          onClick={onOpenCreateModal}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs sm:text-sm px-4 py-2 rounded-xl shadow-xs active:scale-95 transition-all shrink-0 cursor-pointer min-h-[40px]"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Create New Item</span>
        </button>
      </div>

      {/* Recently Opened Section - 2-Column Grid with Togglable Details */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Recently Opened {selectedCategoryGroup ? `• ${RECENT_CATEGORIES.find(c => c.id === selectedCategoryGroup)?.label}` : '(All Categories)'}</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Click a category to filter, or tap any item to view details.
            </p>
          </div>
          <button
            type="button"
            id="view-all-product-types-opened-btn"
            onClick={() => setActiveTab('product-types')}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 flex items-center gap-1 self-start sm:self-auto cursor-pointer"
          >
            Browse All Library <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Category Cards Selector */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
          {RECENT_CATEGORIES.map((cat) => {
            const count = allRecent.filter((p) => cat.types.includes(p.productType)).length;
            const isSelected = selectedCategoryGroup === cat.id;

            return (
              <button
                key={cat.id}
                type="button"
                id={`recent-cat-btn-${cat.id}`}
                onClick={() => setSelectedCategoryGroup((prev) => (prev === cat.id ? null : cat.id))}
                className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md scale-[1.02]'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl">{cat.emoji}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {count}
                  </span>
                </div>
                <div className="font-bold text-xs line-clamp-1">
                  {cat.label}
                </div>
              </button>
            );
          })}
        </div>

        {/* 2-Column Grid of Recent Items */}
        {filteredRecent.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-800 rounded-2xl p-6 text-center text-slate-500 dark:text-slate-400">
            <span className="text-2xl block mb-1">📂</span>
            <h3 className="font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">No Recently Opened Files in this Category</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Select another category or click "Browse All Library" to open your items.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredRecent.slice(0, 8).map((product) => {
              const isCustomImage = product.coverImage && (product.coverImage.startsWith('data:') || product.coverImage.startsWith('blob:'));
              const formattedDate = new Date(product.lastOpenedAt || product.updatedAt).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              });

              const isExpanded = !!expandedProductIds[product.id];

              return (
                <div
                  key={product.id}
                  onClick={() => toggleExpand(product.id)}
                  className={`bg-white dark:bg-slate-900 border ${
                    isExpanded
                      ? 'border-indigo-500 dark:border-indigo-400 ring-2 ring-indigo-500/10 shadow-md'
                      : 'border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700'
                  } rounded-2xl p-4 transition-all cursor-pointer group flex flex-col justify-between`}
                >
                  {/* Collapsed Header View */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Compact Thumbnail */}
                      <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 overflow-hidden relative">
                        {isCustomImage ? (
                          <img
                            src={product.coverImage}
                            alt={product.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-xl">
                            {product.productType === 'Story Book' ? '📖' :
                             product.productType === 'Coloring Book' ? '🎨' :
                             product.productType === 'Learning Book' ? '💡' :
                             product.productType === 'Worksheets' ? '✏️' :
                             product.productType === 'Activity Book' ? '🧩' :
                             product.productType === 'Flashcards' ? '🃏' : '📦'}
                          </span>
                        )}
                      </div>

                      {/* Main Title & Type Tag */}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-2 py-0.5 rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-extrabold text-[10px]">
                            {product.productType}
                          </span>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                            Opened {formattedDate}
                          </span>
                        </div>

                        <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate mt-1">
                          {product.title}
                        </h3>
                      </div>
                    </div>

                    {/* Toggle Button */}
                    <button
                      type="button"
                      id={`toggle-recent-details-${product.id}`}
                      onClick={(e) => toggleExpand(product.id, e)}
                      className={`p-2 rounded-xl transition-all shrink-0 ${
                        isExpanded
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                      title={isExpanded ? 'Hide Details' : 'Show Details'}
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4 stroke-[2.5]" /> : <ChevronDown className="w-4 h-4 stroke-[2.5]" />}
                    </button>
                  </div>

                  {/* Togglable Details Section */}
                  {isExpanded && (
                    <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3 animate-fadeIn">
                      {product.subtitle && (
                        <p className="text-xs italic text-slate-600 dark:text-slate-300">
                          "{product.subtitle}"
                        </p>
                      )}

                      {/* Tags & Classifications */}
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        {product.theme && (
                          <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 font-bold border border-emerald-200/80 dark:border-emerald-800/50">
                            Theme: {product.theme}
                          </span>
                        )}
                        {product.series && product.series !== 'None' && (
                          <span className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/80 text-indigo-800 dark:text-indigo-300 font-bold border border-indigo-200/80 dark:border-indigo-800/50">
                            Series: {product.series}
                          </span>
                        )}
                        {product.ageRange && (
                          <span className="px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 font-bold border border-amber-200/80 dark:border-amber-800/50">
                            Age: {product.ageRange}
                          </span>
                        )}
                        {product.trimSize && (
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                            {product.trimSize}
                          </span>
                        )}
                      </div>

                      {product.description && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                          {product.description}
                        </p>
                      )}

                      {/* Action Row */}
                      <div className="pt-1 flex items-center justify-between">
                        <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">
                          Status: <strong className="text-slate-700 dark:text-slate-300">{product.status || 'Draft'}</strong>
                        </span>

                        <button
                          type="button"
                          id={`open-full-product-${product.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectProduct(product);
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl transition-all shadow-xs active:scale-95"
                        >
                          <span>Open Full Item</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};


