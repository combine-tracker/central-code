import React, { useState } from 'react';
import { BundleItem, Product } from '../types';
import { Package, Plus, Star, Edit, Trash2, ExternalLink, FileText, Folder, CheckCircle, X } from 'lucide-react';

interface BundlesViewProps {
  bundles: BundleItem[];
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onSaveBundle: (bundle: BundleItem) => void;
  onDeleteBundle: (id: string) => void;
  onToggleFavoriteBundle: (id: string) => void;
  onOpenCreateModal: () => void;
  selectedBundleDetail: BundleItem | null;
  setSelectedBundleDetail: (bundle: BundleItem | null) => void;
}

export const BundlesView: React.FC<BundlesViewProps> = ({
  bundles,
  products,
  onSelectProduct,
  onSaveBundle,
  onDeleteBundle,
  onToggleFavoriteBundle,
  onOpenCreateModal,
  selectedBundleDetail,
  setSelectedBundleDetail,
}) => {
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [bundleToEdit, setBundleToEdit] = useState<BundleItem | null>(null);

  // Form State
  const [name, setName] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [series, setSeries] = useState<string>('Emma Series');
  const [theme, setTheme] = useState<string>('Farm');
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);

  const activeBundles = bundles.filter((b) => !b.isArchived);
  const activeProducts = products.filter((p) => !p.isArchived);

  const handleOpenEdit = (b: BundleItem) => {
    setBundleToEdit(b);
    setName(b.name);
    setDescription(b.description);
    setSeries(b.series || '');
    setTheme(b.theme || '');
    setSelectedProductIds(b.productIds || []);
    setIsEditModalOpen(true);
  };

  const handleOpenCreate = () => {
    setBundleToEdit(null);
    setName('');
    setDescription('');
    setSeries('Emma Series');
    setTheme('');
    setSelectedProductIds([]);
    setIsEditModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    // Pick first product's cover image as fallback cover if available
    const firstProduct = activeProducts.find((p) => selectedProductIds.includes(p.id));
    const coverImage =
      firstProduct?.coverImage ||
      'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=600&q=80';

    const bundle: BundleItem = {
      id: bundleToEdit ? bundleToEdit.id : `bundle-${Date.now()}`,
      name: name.trim(),
      description: description.trim(),
      coverImage,
      series: series || undefined,
      theme: theme || undefined,
      productIds: selectedProductIds,
      isFavorite: bundleToEdit ? bundleToEdit.isFavorite : false,
      isArchived: false,
      createdAt: bundleToEdit ? bundleToEdit.createdAt : new Date().toISOString(),
    };

    onSaveBundle(bundle);
    setIsEditModalOpen(false);
  };

  const toggleProductSelection = (id: string) => {
    setSelectedProductIds((prev) =>
      prev.includes(id) ? prev.filter((pId) => pId !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2.5 font-outfit">
            <span>📦</span> Curated Bundles
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-jakarta leading-relaxed">
            Official publishing packages that bundle multiple story books, coloring books, and activity guides together.
          </p>
        </div>

        <button
          type="button"
          id="create-bundle-view-btn"
          onClick={handleOpenCreate}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl shadow-xs transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Create Bundle</span>
        </button>
      </div>

      {/* Bundles Grid */}
      {activeBundles.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center text-slate-500">
          <span className="text-4xl block mb-2">📦</span>
          <h3 className="font-bold text-slate-800 text-base">No bundles created yet</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Create an official Starter Bundle, Adventure Package, or Complete Collection for your series.
          </p>
          <button
            type="button"
            id="empty-bundle-create-btn"
            onClick={handleOpenCreate}
            className="mt-4 inline-flex items-center gap-2 bg-indigo-600 text-white font-semibold text-xs px-4 py-2 rounded-xl"
          >
            <Plus className="w-4 h-4" /> Create First Bundle
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {activeBundles.map((bundle) => {
            const includedProducts = activeProducts.filter((p) =>
              bundle.productIds.includes(p.id)
            );

            return (
              <div
                key={bundle.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Banner Image & Badges */}
                  <div className="aspect-16/9 bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 relative overflow-hidden flex items-center justify-center p-4">
                    {bundle.coverImage && (bundle.coverImage.startsWith('data:') || bundle.coverImage.startsWith('blob:')) ? (
                      <img
                        src={bundle.coverImage}
                        alt={bundle.name}
                        className="w-full h-full object-cover rounded-xl"
                      />
                    ) : (
                      <div className="text-center space-y-1">
                        <span className="text-3xl block">📦</span>
                        <span className="inline-block px-3 py-1 rounded-lg bg-slate-200/80 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs uppercase tracking-wider">
                          Bundle Package
                        </span>
                      </div>
                    )}

                    <div className="absolute top-3 left-3 flex gap-1.5">
                      {bundle.series && (
                        <span className="px-2.5 py-0.5 rounded-md bg-indigo-600 text-white text-[10px] font-bold">
                          {bundle.series}
                        </span>
                      )}
                      {bundle.theme && (
                        <span className="px-2.5 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-bold">
                          {bundle.theme}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      id={`favorite-bundle-btn-${bundle.id}`}
                      onClick={() => onToggleFavoriteBundle(bundle.id)}
                      className="absolute top-3 right-3 p-1.5 rounded-full bg-white/90 hover:bg-white text-amber-500 shadow-xs transition-colors"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          bundle.isFavorite ? 'fill-amber-400 text-amber-400' : 'text-slate-400'
                        }`}
                      />
                    </button>

                    <div className="absolute bottom-3 left-3 right-3 text-white">
                      <h3 className="font-bold text-base line-clamp-1">{bundle.name}</h3>
                      <span className="text-[11px] text-slate-300">
                        {includedProducts.length} Included Items
                      </span>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-4 space-y-3">
                    <p className="text-xs text-slate-600 line-clamp-2">{bundle.description}</p>

                    {/* Products Included List */}
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
                        Products Included:
                      </span>
                      <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                        {includedProducts.map((p) => (
                          <div
                            key={p.id}
                            onClick={() => onSelectProduct(p)}
                            className="flex items-center gap-2 p-1.5 rounded-lg bg-slate-50 hover:bg-indigo-50 border border-slate-100 transition-colors cursor-pointer text-xs"
                          >
                            <img
                              src={p.coverImage}
                              alt={p.title}
                              className="w-7 h-7 rounded object-cover bg-slate-200 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-slate-800 truncate">{p.title}</p>
                              <p className="text-[10px] text-slate-400 truncate">{p.productType}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      id={`edit-bundle-btn-${bundle.id}`}
                      onClick={() => handleOpenEdit(bundle)}
                      className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-slate-200 rounded-lg transition-colors"
                      title="Edit Bundle"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      id={`delete-bundle-btn-${bundle.id}`}
                      onClick={() => onDeleteBundle(bundle.id)}
                      className="p-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Delete Bundle"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    id={`open-bundle-detail-btn-${bundle.id}`}
                    onClick={() => setSelectedBundleDetail(bundle)}
                    className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-3.5 py-1.5 rounded-xl transition-all"
                  >
                    <span>Open Bundle</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bundle Detail Modal */}
      {selectedBundleDetail && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[11px] font-bold uppercase">
                  Curated Studio Bundle
                </span>
                <h2 className="text-xl font-bold text-slate-900 mt-1">{selectedBundleDetail.name}</h2>
                <p className="text-xs text-slate-500">{selectedBundleDetail.description}</p>
              </div>
              <button
                type="button"
                id="close-bundle-detail-modal-btn"
                onClick={() => setSelectedBundleDetail(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* List of included products with direct file links */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Included Products ({selectedBundleDetail.productIds.length})
              </h3>

              {activeProducts
                .filter((p) => selectedBundleDetail.productIds.includes(p.id))
                .map((product) => (
                  <div
                    key={product.id}
                    className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div
                      onClick={() => {
                        setSelectedBundleDetail(null);
                        onSelectProduct(product);
                      }}
                      className="flex items-center gap-3 cursor-pointer min-w-0"
                    >
                      <img
                        src={product.coverImage}
                        alt={product.title}
                        className="w-12 h-12 rounded-lg object-cover bg-slate-200 shrink-0"
                      />
                      <div className="min-w-0">
                        <h4 className="font-bold text-xs text-slate-900 truncate hover:text-indigo-600">
                          {product.title}
                        </h4>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                          <span className="bg-slate-200 px-1.5 py-0.2 rounded text-slate-700 font-semibold">
                            {product.productType}
                          </span>
                          <span>{product.theme}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-200">
                      {product.files.pdfUrl ? (
                        <a
                          href={product.files.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-bold rounded-lg flex items-center gap-1"
                        >
                          <FileText className="w-3.5 h-3.5" /> PDF
                        </a>
                      ) : (
                        <span className="text-[10px] text-slate-400 bg-slate-100 px-2 py-1 rounded">
                          No PDF
                        </span>
                      )}

                      {product.files.canvaLink && (
                        <a
                          href={product.files.canvaLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 bg-sky-50 hover:bg-sky-100 text-sky-700 text-[11px] font-bold rounded-lg flex items-center gap-1"
                        >
                          <ExternalLink className="w-3.5 h-3.5" /> Canva
                        </a>
                      )}
                    </div>
                  </div>
                ))}
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                id="close-bundle-detail-btn"
                onClick={() => setSelectedBundleDetail(null)}
                className="px-4 py-2 bg-slate-800 text-white font-semibold text-xs rounded-xl"
              >
                Close Bundle
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Bundle Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto shadow-xl border border-slate-200 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <span>📦</span> {bundleToEdit ? 'Edit Bundle' : 'Create New Bundle'}
            </h3>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Bundle Name</label>
                <input
                  type="text"
                  id="bundle-name-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Emma Starter Bundle, Universe Complete Collection"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  id="bundle-desc-input"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what is included in this bundle package..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs h-20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Series (Optional)</label>
                  <input
                    type="text"
                    id="bundle-series-input"
                    value={series}
                    onChange={(e) => setSeries(e.target.value)}
                    placeholder="e.g. Emma Series"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Theme (Optional)</label>
                  <input
                    type="text"
                    id="bundle-theme-input"
                    value={theme}
                    onChange={(e) => setTheme(e.target.value)}
                    placeholder="e.g. Farm, Universe"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                  />
                </div>
              </div>

              {/* Select Products to Include */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Select Products to Include in this Bundle:
                </label>
                <div className="space-y-1.5 max-h-48 overflow-y-auto border border-slate-200 rounded-xl p-2 bg-slate-50">
                  {activeProducts.map((p) => {
                    const isSelected = selectedProductIds.includes(p.id);
                    return (
                      <div
                        key={p.id}
                        onClick={() => toggleProductSelection(p.id)}
                        className={`p-2 rounded-lg border text-xs flex items-center justify-between cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-indigo-50 border-indigo-300 text-indigo-900 font-semibold'
                            : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={p.coverImage}
                            alt={p.title}
                            className="w-6 h-6 rounded object-cover"
                          />
                          <span className="truncate">{p.title}</span>
                          <span className="text-[10px] text-slate-400">({p.productType})</span>
                        </div>
                        {isSelected && <CheckCircle className="w-4 h-4 text-indigo-600 shrink-0" />}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  id="cancel-bundle-form-btn"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="submit-bundle-form-btn"
                  className="px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-xs"
                >
                  Save Bundle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
