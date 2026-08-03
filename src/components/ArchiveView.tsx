import React, { useState } from 'react';
import { Product, BundleItem, AssetItem } from '../types';
import { Archive, RefreshCw, Trash2, Folder, ArrowLeft, ChevronRight, Layers, Package, Palette } from 'lucide-react';

interface ArchiveViewProps {
  products: Product[];
  bundles: BundleItem[];
  assets: AssetItem[];
  onRestoreProduct: (id: string) => void;
  onDeleteProductPermanently: (id: string) => void;
  onRestoreBundle: (id: string) => void;
  onDeleteBundlePermanently: (id: string) => void;
  onRestoreAsset: (id: string) => void;
  onDeleteAssetPermanently: (id: string) => void;
}

type ArchiveFolderType = 'products' | 'bundles' | 'assets' | null;

export const ArchiveView: React.FC<ArchiveViewProps> = ({
  products,
  bundles,
  assets,
  onRestoreProduct,
  onDeleteProductPermanently,
  onRestoreBundle,
  onDeleteBundlePermanently,
  onRestoreAsset,
  onDeleteAssetPermanently,
}) => {
  const [activeFolder, setActiveFolder] = useState<ArchiveFolderType>(null);

  const archivedProducts = products.filter((p) => p.isArchived);
  const archivedBundles = bundles.filter((b) => b.isArchived);
  const archivedAssets = assets.filter((a) => a.isArchived);

  const totalArchived = archivedProducts.length + archivedBundles.length + archivedAssets.length;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-2.5 font-outfit">
            <span>🗄</span> Studio Archive Directory
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 font-jakarta leading-relaxed">
            Organized folder repository for archived books, bundles, and assets. Select a folder to view its items.
          </p>
        </div>

        {/* Folder Switcher Tabs */}
        {totalArchived > 0 && (
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700/80 shrink-0 self-start sm:self-auto">
            <button
              type="button"
              id="archive-tab-overview"
              onClick={() => setActiveFolder(null)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeFolder === null
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Directory
            </button>
            <button
              type="button"
              id="archive-tab-products"
              onClick={() => setActiveFolder('products')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                activeFolder === 'products'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              📖 Products ({archivedProducts.length})
            </button>
            <button
              type="button"
              id="archive-tab-bundles"
              onClick={() => setActiveFolder('bundles')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                activeFolder === 'bundles'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              📦 Bundles ({archivedBundles.length})
            </button>
            <button
              type="button"
              id="archive-tab-assets"
              onClick={() => setActiveFolder('assets')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                activeFolder === 'assets'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              🎨 Assets ({archivedAssets.length})
            </button>
          </div>
        )}
      </div>

      {totalArchived === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-800 rounded-2xl p-12 text-center text-slate-500 dark:text-slate-400">
          <Archive className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto mb-2" />
          <h3 className="font-bold text-slate-800 dark:text-slate-200 text-base">Archive is Empty</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            When you archive story drafts, bundles, or old graphics assets, they will be organized neatly into folder categories here.
          </p>
        </div>
      ) : activeFolder === null ? (
        /* Organized Folder Directory View (No direct file list shown when opened) */
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Select Category Folder
            </h2>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Archived Items: {totalArchived}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Products Folder */}
            <div
              onClick={() => setActiveFolder('products')}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500 rounded-2xl p-5 transition-all cursor-pointer group shadow-xs hover:shadow-md flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                    <Folder className="w-6 h-6 stroke-[2]" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-extrabold text-xs">
                    {archivedProducts.length} Items
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors flex items-center gap-1.5">
                    <span>📖</span> Products Archive
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Archived Story Books, Coloring Books, Learning Books, and Worksheets.
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-indigo-600 dark:text-indigo-400">
                <span>Open Products Folder</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Bundles Folder */}
            <div
              onClick={() => setActiveFolder('bundles')}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-purple-400 dark:hover:border-purple-500 rounded-2xl p-5 transition-all cursor-pointer group shadow-xs hover:shadow-md flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/80 text-purple-600 dark:text-purple-400 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                    <Package className="w-6 h-6 stroke-[2]" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-extrabold text-xs">
                    {archivedBundles.length} Items
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors flex items-center gap-1.5">
                    <span>📦</span> Bundles Archive
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Archived multi-product collections, series starter kits, and special bundles.
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-purple-600 dark:text-purple-400">
                <span>Open Bundles Folder</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Assets Folder */}
            <div
              onClick={() => setActiveFolder('assets')}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500 rounded-2xl p-5 transition-all cursor-pointer group shadow-xs hover:shadow-md flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                    <Palette className="w-6 h-6 stroke-[2]" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-extrabold text-xs">
                    {archivedAssets.length} Items
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors flex items-center gap-1.5">
                    <span>🎨</span> Assets Archive
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Archived character turnaround sheets, vector backgrounds, palettes, and fonts.
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <span>Open Assets Folder</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Folder Contents View */
        <div className="space-y-4">
          <button
            type="button"
            id="back-to-archive-folders-btn"
            onClick={() => setActiveFolder(null)}
            className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Archive Folders</span>
          </button>

          {activeFolder === 'products' && (
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <span>📖</span> Archived Products ({archivedProducts.length})
                </h2>
              </div>

              {archivedProducts.length === 0 ? (
                <div className="p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-center text-xs text-slate-500">
                  No archived products in this folder.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {archivedProducts.map((p) => (
                    <div
                      key={p.id}
                      className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-between gap-3 shadow-xs hover:border-indigo-300 dark:hover:border-indigo-700 transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {p.coverImage ? (
                          <img
                            src={p.coverImage}
                            alt={p.title}
                            className="w-10 h-10 rounded-xl object-cover bg-slate-100 dark:bg-slate-800 shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-lg shrink-0">
                            📖
                          </div>
                        )}
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">{p.title}</h4>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400">{p.productType}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          id={`restore-product-btn-${p.id}`}
                          onClick={() => onRestoreProduct(p.id)}
                          className="p-1.5 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded-lg text-xs font-medium flex items-center gap-1 transition-all"
                          title="Restore Product"
                        >
                          <RefreshCw className="w-3.5 h-3.5" /> Restore
                        </button>
                        <button
                          type="button"
                          id={`delete-product-perm-btn-${p.id}`}
                          onClick={() => onDeleteProductPermanently(p.id)}
                          className="p-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-all"
                          title="Delete Permanently"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {activeFolder === 'bundles' && (
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <span>📦</span> Archived Bundles ({archivedBundles.length})
                </h2>
              </div>

              {archivedBundles.length === 0 ? (
                <div className="p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-center text-xs text-slate-500">
                  No archived bundles in this folder.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {archivedBundles.map((b) => (
                    <div
                      key={b.id}
                      className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-between gap-3 shadow-xs hover:border-purple-300 dark:hover:border-purple-700 transition-all"
                    >
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">{b.name}</h4>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">{b.productIds.length} items included</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          id={`restore-bundle-btn-${b.id}`}
                          onClick={() => onRestoreBundle(b.id)}
                          className="p-1.5 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded-lg text-xs font-medium flex items-center gap-1 transition-all"
                        >
                          <RefreshCw className="w-3.5 h-3.5" /> Restore
                        </button>
                        <button
                          type="button"
                          id={`delete-bundle-perm-btn-${b.id}`}
                          onClick={() => onDeleteBundlePermanently(b.id)}
                          className="p-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {activeFolder === 'assets' && (
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <span>🎨</span> Archived Assets ({archivedAssets.length})
                </h2>
              </div>

              {archivedAssets.length === 0 ? (
                <div className="p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-center text-xs text-slate-500">
                  No archived assets in this folder.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {archivedAssets.map((a) => (
                    <div
                      key={a.id}
                      className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-between gap-3 shadow-xs hover:border-emerald-300 dark:hover:border-emerald-700 transition-all"
                    >
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">{a.title}</h4>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">{a.category}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          id={`restore-asset-btn-${a.id}`}
                          onClick={() => onRestoreAsset(a.id)}
                          className="p-1.5 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded-lg text-xs font-medium flex items-center gap-1 transition-all"
                        >
                          <RefreshCw className="w-3.5 h-3.5" /> Restore
                        </button>
                        <button
                          type="button"
                          id={`delete-asset-perm-btn-${a.id}`}
                          onClick={() => onDeleteAssetPermanently(a.id)}
                          className="p-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
};
