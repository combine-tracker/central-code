import React, { useState } from 'react';
import { Product, BundleItem, AssetItem, PromptItem } from '../types';
import { Star, BookOpen, Package, Palette, Bot } from 'lucide-react';

interface FavoritesViewProps {
  products: Product[];
  bundles: BundleItem[];
  assets: AssetItem[];
  prompts: PromptItem[];
  onSelectProduct: (product: Product) => void;
  onSelectBundle: (bundle: BundleItem) => void;
  onToggleFavoriteProduct: (id: string) => void;
  onToggleFavoriteBundle: (id: string) => void;
  onToggleFavoriteAsset: (id: string) => void;
  onToggleFavoritePrompt: (id: string) => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  products,
  bundles,
  assets,
  prompts,
  onSelectProduct,
  onSelectBundle,
  onToggleFavoriteProduct,
  onToggleFavoriteBundle,
  onToggleFavoriteAsset,
  onToggleFavoritePrompt,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'products' | 'bundles' | 'assets' | 'prompts'>('all');

  const favProducts = products.filter((p) => p.isFavorite && !p.isArchived);
  const favBundles = bundles.filter((b) => b.isFavorite && !b.isArchived);
  const favAssets = assets.filter((a) => a.isFavorite && !a.isArchived);
  const favPrompts = prompts.filter((p) => p.isFavorite);

  const totalFavs = favProducts.length + favBundles.length + favAssets.length + favPrompts.length;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2.5 font-outfit">
          <Star className="w-6 h-6 text-amber-500 fill-amber-500" /> Favorites
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 font-jakarta leading-relaxed">
          Your bookmarked products, bundles, assets, and prompts for quick access.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          type="button"
          id="fav-tab-all"
          onClick={() => setActiveTab('all')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'all'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          All Favorites ({totalFavs})
        </button>
        <button
          type="button"
          id="fav-tab-products"
          onClick={() => setActiveTab('products')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'products'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          Products ({favProducts.length})
        </button>
        <button
          type="button"
          id="fav-tab-bundles"
          onClick={() => setActiveTab('bundles')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'bundles'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          Bundles ({favBundles.length})
        </button>
        <button
          type="button"
          id="fav-tab-assets"
          onClick={() => setActiveTab('assets')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'assets'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          Assets ({favAssets.length})
        </button>
        <button
          type="button"
          id="fav-tab-prompts"
          onClick={() => setActiveTab('prompts')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'prompts'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          Prompts ({favPrompts.length})
        </button>
      </div>

      {totalFavs === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center text-slate-500">
          <Star className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <h3 className="font-bold text-slate-800 text-base">No favorites starred yet</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Click the star icon on any product, bundle, asset, or prompt to bookmark it here.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Favorite Products */}
          {(activeTab === 'all' || activeTab === 'products') && favProducts.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-600" />
                <span>Favorite Products ({favProducts.length})</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {favProducts.map((product) => (
                  <div
                    key={product.id}
                    onClick={() => onSelectProduct(product)}
                    className="p-3 bg-white border border-slate-200 rounded-xl hover:shadow-md transition-all cursor-pointer flex items-center gap-3 group"
                  >
                    <img
                      src={product.coverImage}
                      alt={product.title}
                      className="w-12 h-12 rounded-lg object-cover bg-slate-100 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <h4 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 truncate">
                        {product.title}
                      </h4>
                      <p className="text-[10px] text-slate-500 truncate mt-0.5">
                        {product.productType} • {product.theme}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Favorite Bundles */}
          {(activeTab === 'all' || activeTab === 'bundles') && favBundles.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <Package className="w-4 h-4 text-amber-600" />
                <span>Favorite Bundles ({favBundles.length})</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {favBundles.map((bundle) => (
                  <div
                    key={bundle.id}
                    onClick={() => onSelectBundle(bundle)}
                    className="p-4 bg-amber-50/60 border border-amber-200 rounded-xl hover:shadow-md transition-all cursor-pointer group"
                  >
                    <h4 className="font-bold text-sm text-slate-900 group-hover:text-indigo-600">
                      {bundle.name}
                    </h4>
                    <p className="text-xs text-slate-600 line-clamp-1 mt-0.5">
                      {bundle.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Favorite Assets */}
          {(activeTab === 'all' || activeTab === 'assets') && favAssets.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <Palette className="w-4 h-4 text-purple-600" />
                <span>Favorite Assets ({favAssets.length})</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {favAssets.map((asset) => (
                  <div
                    key={asset.id}
                    className="p-3 bg-white border border-slate-200 rounded-xl flex items-center gap-3"
                  >
                    <img
                      src={asset.previewUrl}
                      alt={asset.title}
                      className="w-10 h-10 rounded object-cover bg-slate-100 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <h4 className="text-xs font-bold text-slate-900 truncate">{asset.title}</h4>
                      <p className="text-[10px] text-slate-500 truncate">{asset.category}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Favorite Prompts */}
          {(activeTab === 'all' || activeTab === 'prompts') && favPrompts.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <Bot className="w-4 h-4 text-indigo-600" />
                <span>Favorite Prompts ({favPrompts.length})</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {favPrompts.map((prompt) => (
                  <div key={prompt.id} className="p-3 bg-slate-900 text-slate-100 rounded-xl text-xs font-mono">
                    <p className="font-bold text-indigo-300 font-sans text-xs mb-1">
                      {prompt.title}
                    </p>
                    <p className="truncate text-slate-300">{prompt.promptText}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
