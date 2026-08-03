import React, { useState } from 'react';
import { Product, SeriesItem, BundleItem, AssetItem, PromptItem } from '../types';
import { Plus, ArrowLeft, Package, Sparkles, Folder } from 'lucide-react';
import { ProductCard } from './ProductCard';

interface BrowseSeriesViewProps {
  seriesList: SeriesItem[];
  products: Product[];
  bundles: BundleItem[];
  assets?: AssetItem[];
  prompts?: PromptItem[];
  onSelectProduct: (product: Product) => void;
  onSelectBundle: (bundle: BundleItem) => void;
  onToggleFavorite: (id: string) => void;
  onAddSeries: (series: SeriesItem) => void;
  onOpenCreateModal: () => void;
}

export const BrowseSeriesView: React.FC<BrowseSeriesViewProps> = ({
  seriesList,
  products,
  bundles,
  assets = [],
  prompts = [],
  onSelectProduct,
  onSelectBundle,
  onAddSeries,
  onOpenCreateModal,
}) => {
  const [selectedSeries, setSelectedSeries] = useState<SeriesItem | null>(null);
  const [isAddSeriesModalOpen, setIsAddSeriesModalOpen] = useState<boolean>(false);
  const [newSeriesName, setNewSeriesName] = useState<string>('');
  const [newCharName, setNewCharName] = useState<string>('');
  const [newSeriesDesc, setNewSeriesDesc] = useState<string>('');

  const activeProducts = products.filter((p) => !p.isArchived);
  const activeBundles = bundles.filter((b) => !b.isArchived);

  // Filter products belonging to selected series
  const seriesProducts = selectedSeries
    ? activeProducts.filter((p) => p.series?.toLowerCase() === selectedSeries.name.toLowerCase())
    : [];

  // Filter bundles belonging to selected series
  const seriesBundles = selectedSeries
    ? activeBundles.filter((b) => b.series?.toLowerCase() === selectedSeries.name.toLowerCase())
    : [];

  // Filter assets belonging to selected series
  const seriesAssets = selectedSeries
    ? assets.filter((a) =>
        (a.relatedSeries || []).some((s) => s.toLowerCase() === selectedSeries.name.toLowerCase())
      )
    : [];

  // Filter prompts belonging to selected series
  const seriesPrompts = selectedSeries
    ? prompts.filter((pr) =>
        (pr.relatedSeries || []).some((s) => s.toLowerCase() === selectedSeries.name.toLowerCase())
      )
    : [];

  const handleCreateSeries = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSeriesName.trim()) return;
    const created: SeriesItem = {
      id: `series-${Date.now()}`,
      name: newSeriesName.trim(),
      characterName: newCharName.trim() || newSeriesName.trim(),
      description: newSeriesDesc.trim() || 'Custom publishing character series.',
      avatar: 'https://images.unsplash.com/photo-1596464716127-f2a82984de30?auto=format&fit=crop&w=300&q=80',
      coverImage: 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=600&q=80',
    };
    onAddSeries(created);
    setNewSeriesName('');
    setNewCharName('');
    setNewSeriesDesc('');
    setIsAddSeriesModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          {selectedSeries ? (
            <button
              type="button"
              id="back-to-all-series-btn"
              onClick={() => setSelectedSeries(null)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800 mb-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back to All Series
            </button>
          ) : null}
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2.5 font-outfit">
            <span>👧</span> {selectedSeries ? `${selectedSeries.name}` : 'Series'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-jakarta leading-relaxed">
            {selectedSeries
              ? `All publishing files and bundles associated with ${selectedSeries.characterName}.`
              : 'Organize your publishing library by character series.'}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {!selectedSeries && (
            <button
              type="button"
              id="add-new-series-btn"
              onClick={() => setIsAddSeriesModalOpen(true)}
              className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white text-xs sm:text-sm font-semibold px-3.5 py-2.5 rounded-xl transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>New Series</span>
            </button>
          )}

          <button
            type="button"
            id="series-view-create-product-btn"
            onClick={onOpenCreateModal}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl shadow-xs transition-all"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>New Product</span>
          </button>
        </div>
      </div>

      {/* Main Content: Series Cards Grid or Selected Series Page */}
      {!selectedSeries ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {seriesList.map((item) => {
            return (
              <div
                key={item.id}
                onClick={() => setSelectedSeries(item)}
                className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-md hover:border-indigo-300 transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    {item.avatar && (item.avatar.startsWith('data:') || item.avatar.startsWith('blob:')) ? (
                      <img
                        src={item.avatar}
                        alt={item.name}
                        className="w-14 h-14 rounded-full object-cover border-2 border-indigo-200 shadow-xs shrink-0"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold flex items-center justify-center text-xl border-2 border-indigo-200 shrink-0">
                        📚
                      </div>
                    )}
                    <div>
                      <h3 className="font-bold text-base text-slate-900 group-hover:text-indigo-600">
                        {item.name}
                      </h3>
                      <p className="text-xs text-indigo-600 font-medium">{item.characterName}</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-3 mb-4 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">{item.name}</span>
                  <span className="font-semibold text-indigo-600 group-hover:underline">
                    Open Folder →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Selected Series View */
        <div className="space-y-8">
          {/* Series Hero Banner */}
          <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 flex flex-col md:flex-row items-center gap-6 shadow-md">
            {selectedSeries.avatar && (selectedSeries.avatar.startsWith('data:') || selectedSeries.avatar.startsWith('blob:')) ? (
              <img
                src={selectedSeries.avatar}
                alt={selectedSeries.name}
                className="w-20 h-20 rounded-2xl object-cover border-2 border-indigo-400 shadow-md shrink-0"
              />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-indigo-900/80 text-white font-bold flex items-center justify-center text-3xl border-2 border-indigo-400 shadow-md shrink-0">
                📚
              </div>
            )}
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-2xl font-bold text-white">{selectedSeries.name}</h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
                {selectedSeries.description}
              </p>
            </div>
          </div>

          {/* Official Series Bundles Section */}
          {seriesBundles.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-800">
                <Package className="w-4 h-4 text-indigo-600" />
                <span>{selectedSeries.name} Bundles</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {seriesBundles.map((bundle) => (
                  <div
                    key={bundle.id}
                    onClick={() => onSelectBundle(bundle)}
                    className="p-4 bg-white border border-slate-200 rounded-2xl hover:shadow-xs transition-all cursor-pointer group"
                  >
                    <h4 className="font-bold text-sm text-slate-900 group-hover:text-indigo-600">
                      {bundle.name}
                    </h4>
                    <p className="text-xs text-slate-600 line-clamp-2 mt-1">
                      {bundle.description}
                    </p>

                    <button
                      type="button"
                      id={`open-series-bundle-btn-${bundle.id}`}
                      className="mt-3 text-xs font-bold text-indigo-600 group-hover:underline inline-flex items-center gap-1"
                    >
                      Open Bundle Folder →
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Series Products List */}
          <section className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
              <span>📚</span> Products in {selectedSeries.name}
            </h3>

            {seriesProducts.length === 0 ? (
              <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center text-slate-500">
                <span className="text-4xl block mb-2">👧</span>
                <h3 className="font-bold text-slate-800 text-base">
                  No Products in {selectedSeries.name} Yet
                </h3>
                <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                  Create your first product in {selectedSeries.name} to expand your series folder.
                </p>
                <button
                  type="button"
                  id="create-product-in-series-btn"
                  onClick={onOpenCreateModal}
                  className="mt-4 inline-flex items-center gap-2 bg-indigo-600 text-white font-semibold text-xs px-4 py-2 rounded-xl"
                >
                  <Plus className="w-4 h-4" /> Add Product to {selectedSeries.name}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {seriesProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onClick={onSelectProduct}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Linked Reusable Assets Section */}
          {seriesAssets.length > 0 && (
            <section className="space-y-3 pt-4 border-t border-slate-200">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                <span>🎨</span> Reusable Master Assets in {selectedSeries.name}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {seriesAssets.map((asset) => (
                  <div
                    key={asset.id}
                    className="p-4 bg-white border border-slate-200 rounded-2xl flex items-center gap-3 shadow-2xs hover:shadow-xs transition-all"
                  >
                    <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-xl shrink-0">
                      🎨
                    </div>
                    <div className="overflow-hidden">
                      <span className="text-[10px] font-bold text-indigo-600 uppercase block">
                        {asset.category}
                      </span>
                      <h4 className="font-bold text-xs text-slate-900 truncate">{asset.title}</h4>
                      <p className="text-[11px] text-slate-500 truncate">{asset.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Linked AI Prompts Section */}
          {seriesPrompts.length > 0 && (
            <section className="space-y-3 pt-4 border-t border-slate-200">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                <span>🤖</span> AI Vault Prompts in {selectedSeries.name}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {seriesPrompts.map((prompt) => (
                  <div
                    key={prompt.id}
                    className="p-4 bg-slate-900 text-white rounded-2xl space-y-2 border border-slate-800 shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded bg-purple-600 text-[10px] font-bold uppercase">
                        {prompt.category}
                      </span>
                      <span className="text-[10px] text-emerald-400 font-bold">
                        {prompt.status}
                      </span>
                    </div>
                    <h4 className="font-bold text-xs text-white truncate">{prompt.title}</h4>
                    <p className="text-[11px] font-mono text-slate-300 line-clamp-2 bg-slate-950 p-2 rounded-lg leading-relaxed">
                      {prompt.promptText}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Add New Series Modal */}
      {isAddSeriesModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-1 flex items-center gap-2">
              <span>👧</span> Create New Series
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Define a main character or book series brand.
            </p>

            <form onSubmit={handleCreateSeries} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Series Name</label>
                <input
                  type="text"
                  id="new-series-name-input"
                  value={newSeriesName}
                  onChange={(e) => setNewSeriesName(e.target.value)}
                  placeholder="e.g. Emma Series, Milo Explorations"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Character Name</label>
                <input
                  type="text"
                  id="new-character-name-input"
                  value={newCharName}
                  onChange={(e) => setNewCharName(e.target.value)}
                  placeholder="e.g. Emma, Milo, Buddy"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  id="new-series-desc-input"
                  value={newSeriesDesc}
                  onChange={(e) => setNewSeriesDesc(e.target.value)}
                  placeholder="Character traits, story premises..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs h-20"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  id="cancel-add-series-btn"
                  onClick={() => setIsAddSeriesModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="submit-add-series-btn"
                  className="px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-xs"
                >
                  Save Series
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

