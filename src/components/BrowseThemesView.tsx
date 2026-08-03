import React, { useState } from 'react';
import { Product, ThemeItem } from '../types';
import { Plus, ArrowLeft } from 'lucide-react';
import { ProductCard } from './ProductCard';

interface BrowseThemesViewProps {
  themes: ThemeItem[];
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onToggleFavorite: (id: string) => void;
  onAddTheme: (theme: ThemeItem) => void;
  onOpenCreateModal: () => void;
}

export const BrowseThemesView: React.FC<BrowseThemesViewProps> = ({
  themes,
  products,
  onSelectProduct,
  onAddTheme,
  onOpenCreateModal,
}) => {
  const [selectedTheme, setSelectedTheme] = useState<ThemeItem | null>(null);
  const [isAddThemeModalOpen, setIsAddThemeModalOpen] = useState<boolean>(false);
  const [newThemeName, setNewThemeName] = useState<string>('');
  const [newThemeIcon, setNewThemeIcon] = useState<string>('⭐');
  const [newThemeDesc, setNewThemeDesc] = useState<string>('');

  const activeProducts = products.filter((p) => !p.isArchived);

  // When a theme is selected, show all products under this theme
  const themeProducts = selectedTheme
    ? activeProducts.filter((p) => p.theme?.toLowerCase() === selectedTheme.name.toLowerCase())
    : [];

  const handleCreateTheme = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newThemeName.trim()) return;
    const created: ThemeItem = {
      id: `theme-${Date.now()}`,
      name: newThemeName.trim(),
      icon: newThemeIcon || '⭐',
      description: newThemeDesc.trim() || 'Custom publishing theme.',
      coverImage:
        'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
    };
    onAddTheme(created);
    setNewThemeName('');
    setNewThemeDesc('');
    setIsAddThemeModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          {selectedTheme ? (
            <button
              type="button"
              id="back-to-all-themes-btn"
              onClick={() => setSelectedTheme(null)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800 mb-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back to All Themes
            </button>
          ) : null}
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2.5 font-outfit">
            <span>🌍</span> {selectedTheme ? `${selectedTheme.icon} ${selectedTheme.name} Theme` : 'Themes'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-jakarta leading-relaxed">
            {selectedTheme
              ? `All publishing files in the ${selectedTheme.name} theme.`
              : 'Organize and locate your library items by theme.'}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {!selectedTheme && (
            <button
              type="button"
              id="add-new-theme-btn"
              onClick={() => setIsAddThemeModalOpen(true)}
              className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white text-xs sm:text-sm font-semibold px-3.5 py-2.5 rounded-xl transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>New Theme</span>
            </button>
          )}

          <button
            type="button"
            id="theme-view-create-product-btn"
            onClick={onOpenCreateModal}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl shadow-xs transition-all"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>New Product</span>
          </button>
        </div>
      </div>

      {/* Main Content: Theme Grid or Selected Theme Products */}
      {!selectedTheme ? (
        /* Themes Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {themes.map((theme) => {
            return (
              <div
                key={theme.id}
                onClick={() => setSelectedTheme(theme)}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-md hover:border-indigo-300 transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-16/9 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800 relative flex items-center justify-center p-4">
                    {theme.coverImage && (theme.coverImage.startsWith('data:') || theme.coverImage.startsWith('blob:')) ? (
                      <img
                        src={theme.coverImage}
                        alt={theme.name}
                        className="w-full h-full object-cover rounded-xl"
                      />
                    ) : (
                      <div className="text-center space-y-1">
                        <span className="text-3xl block">{theme.icon}</span>
                        <span className="inline-block px-3 py-1 rounded-lg bg-slate-200/80 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs uppercase tracking-wider">
                          {theme.name} Theme
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-4">
                    <p className="text-xs text-slate-600 line-clamp-2">{theme.description}</p>
                  </div>
                </div>

                <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">{theme.name}</span>
                  <span className="font-semibold text-indigo-600 group-hover:underline">
                    Open Folder →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Selected Theme's Products List */
        <div className="space-y-6">
          <div className="bg-indigo-50/60 border border-indigo-100 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-4xl">{selectedTheme.icon}</span>
              <div>
                <h2 className="text-lg font-bold text-slate-900">{selectedTheme.name} Theme</h2>
                <p className="text-xs text-slate-600 mt-0.5">{selectedTheme.description}</p>
              </div>
            </div>
          </div>

          {themeProducts.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center text-slate-500">
              <span className="text-4xl block mb-2">{selectedTheme.icon}</span>
              <h3 className="font-bold text-slate-800 text-base">No Products in {selectedTheme.name} Yet</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                Create your first product in {selectedTheme.name} to expand your theme folder.
              </p>
              <button
                type="button"
                id="create-product-for-theme-btn"
                onClick={onOpenCreateModal}
                className="mt-4 inline-flex items-center gap-2 bg-indigo-600 text-white font-semibold text-xs px-4 py-2 rounded-xl"
              >
                <Plus className="w-4 h-4" /> Create Product in {selectedTheme.name}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {themeProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onClick={onSelectProduct}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add New Theme Modal */}
      {isAddThemeModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-1 flex items-center gap-2">
              <span>🌍</span> Create New Theme
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Add a new theme category to organize story books and activity files.
            </p>

            <form onSubmit={handleCreateTheme} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Theme Icon</label>
                <input
                  type="text"
                  id="new-theme-icon-input"
                  value={newThemeIcon}
                  onChange={(e) => setNewThemeIcon(e.target.value)}
                  placeholder="e.g. 🚜, 🌊, 🌌"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Theme Name</label>
                <input
                  type="text"
                  id="new-theme-name-input"
                  value={newThemeName}
                  onChange={(e) => setNewThemeName(e.target.value)}
                  placeholder="e.g. Space Pirates, Jungle Safari"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  id="new-theme-desc-input"
                  value={newThemeDesc}
                  onChange={(e) => setNewThemeDesc(e.target.value)}
                  placeholder="Brief description of products in this theme..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs h-20"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  id="cancel-add-theme-btn"
                  onClick={() => setIsAddThemeModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="submit-add-theme-btn"
                  className="px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-xs"
                >
                  Save Theme
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

