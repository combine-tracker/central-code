import React, { useState, useEffect } from 'react';
import {
  ActiveTab,
  Product,
  SeriesItem,
  ThemeItem,
  BundleItem,
  AssetItem,
  PromptItem,
  DownloadableFileItem,
  ProductProgress,
  ProductType,
} from '../types';
import {
  seedFirestoreIfEmpty,
  subscribeProducts,
  saveProductToFirestore,
  deleteProductFromFirestore,
  subscribeSeries,
  saveSeriesToFirestore,
  deleteSeriesFromFirestore,
  subscribeThemes,
  saveThemeToFirestore,
  deleteThemeFromFirestore,
  subscribeBundles,
  saveBundleToFirestore,
  deleteBundleFromFirestore,
  subscribeAssets,
  saveAssetToFirestore,
  deleteAssetFromFirestore,
  subscribePrompts,
  savePromptToFirestore,
  deletePromptFromFirestore,
  subscribeDownloadableFiles,
  saveDownloadableFileToFirestore,
  deleteDownloadableFileFromFirestore,
  addFavoriteToFirestore,
  removeFavoriteFromFirestore,
  addArchiveToFirestore,
  removeArchiveFromFirestore,
  saveSettingToFirestore,
  subscribeSettings,
} from '../services/firestore';

import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { HomeView } from './HomeView';
import { BrowseProductTypesView } from './BrowseProductTypesView';
import { BrowseThemesView } from './BrowseThemesView';
import { BrowseSeriesView } from './BrowseSeriesView';
import { BundlesView } from './BundlesView';
import { AssetsLibraryView } from './AssetsLibraryView';
import { PromptLibraryView } from './PromptLibraryView';
import { DownloadableFilesView } from './DownloadableFilesView';
import { FavoritesView } from './FavoritesView';
import { ArchiveView } from './ArchiveView';

import { ProductDetailModal } from './ProductDetailModal';
import { ProductFormModal } from './ProductFormModal';
import { CreateNewModal } from './CreateNewModal';
import { ExitModal } from './ExitModal';
import { ExitedScreen } from './ExitedScreen';
import { Sun, Moon, Save, Check, LogOut } from 'lucide-react';

export function PublishingStudio() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);

  // Dark Mode & Auto-Save State
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [autoSaveEnabled, setAutoSaveEnabled] = useState<boolean>(true);
  const [lastSavedTime, setLastSavedTime] = useState<string>(
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  // Exit App State
  const [isExitModalOpen, setIsExitModalOpen] = useState<boolean>(false);
  const [isExited, setIsExited] = useState<boolean>(false);

  const toggleDarkMode = (isDark: boolean) => {
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    saveSettingToFirestore('theme', isDark ? 'dark' : 'light');
  };

  // Firestore Realtime Collections State
  const [products, setProducts] = useState<Product[]>([]);
  const [seriesList, setSeriesList] = useState<SeriesItem[]>([]);
  const [themesList, setThemesList] = useState<ThemeItem[]>([]);
  const [bundles, setBundles] = useState<BundleItem[]>([]);
  const [assets, setAssets] = useState<AssetItem[]>([]);
  const [prompts, setPrompts] = useState<PromptItem[]>([]);
  const [downloadableFiles, setDownloadableFiles] = useState<DownloadableFileItem[]>([]);

  // Modals State
  const [selectedProductDetail, setSelectedProductDetail] = useState<Product | null>(null);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);
  const [isFormModalOpen, setIsFormModalOpen] = useState<boolean>(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [selectedBundleDetail, setSelectedBundleDetail] = useState<BundleItem | null>(null);

  // Subscribe to Realtime Firestore Collections
  useEffect(() => {
    seedFirestoreIfEmpty();

    const unsubProducts = subscribeProducts(setProducts);
    const unsubSeries = subscribeSeries(setSeriesList);
    const unsubThemes = subscribeThemes(setThemesList);
    const unsubBundles = subscribeBundles(setBundles);
    const unsubAssets = subscribeAssets(setAssets);
    const unsubPrompts = subscribePrompts(setPrompts);
    const unsubDownloadables = subscribeDownloadableFiles(setDownloadableFiles);
    const unsubSettings = subscribeSettings((settings) => {
      if (settings.theme === 'dark') {
        setDarkMode(true);
        document.documentElement.classList.add('dark');
      } else if (settings.theme === 'light') {
        setDarkMode(false);
        document.documentElement.classList.remove('dark');
      }
    });

    return () => {
      unsubProducts();
      unsubSeries();
      unsubThemes();
      unsubBundles();
      unsubAssets();
      unsubPrompts();
      unsubDownloadables();
      unsubSettings();
    };
  }, []);

  const triggerAutoSave = () => {
    setLastSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  };

  // Product Actions
  const handleSaveProduct = async (productData: Partial<Product>) => {
    triggerAutoSave();
    if (productToEdit) {
      const updated: Product = {
        ...productToEdit,
        ...productData,
        updatedAt: new Date().toISOString(),
      } as Product;
      await saveProductToFirestore(updated);
      if (selectedProductDetail?.id === productToEdit.id) {
        setSelectedProductDetail(updated);
      }
    } else {
      const newProduct: Product = {
        id: `prod-${Date.now()}`,
        title: productData.title || 'Untitled Book',
        subtitle: productData.subtitle || '',
        productType: productData.productType || 'Story Book',
        theme: productData.theme || 'Farm',
        series: productData.series || 'None',
        ageRange: productData.ageRange || '3-5 Years',
        status: productData.status || 'Draft',
        description: productData.description || '',
        tags: productData.tags || [],
        aiPrompt: productData.aiPrompt || '',
        notes: productData.notes || '',
        trimSize: productData.trimSize || '8.5 x 11 in',
        pageCount: productData.pageCount || 24,
        isFavorite: false,
        isArchived: false,
        coverImage:
          productData.coverImage ||
          'https://images.unsplash.com/photo-1596464716127-f2a82984de30?auto=format&fit=crop&w=600&q=80',
        progress: productData.progress || {
          storyWritten: 50,
          illustrations: 30,
          layout: 20,
          proofreading: 0,
          cover: 50,
          export: 0,
        },
        files: productData.files || {
          pdfUrl: '',
          canvaLink: '',
          coverImage:
            'https://images.unsplash.com/photo-1596464716127-f2a82984de30?auto=format&fit=crop&w=600&q=80',
          sourceFolder: '',
          exportFolder: '',
        },
        prompts: productData.prompts || {
          characterPrompt: '',
          backgroundPrompt: '',
          speechBubblePrompt: '',
          stylePrompt: 'Children book illustration',
          generalNotes: '',
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastOpenedAt: new Date().toISOString(),
      };
      await saveProductToFirestore(newProduct);
    }
  };

  const handleSelectProduct = async (product: Product) => {
    const updated = { ...product, lastOpenedAt: new Date().toISOString() };
    await saveProductToFirestore(updated);
    setSelectedProductDetail(updated);
  };

  const handleToggleFavoriteProduct = async (id: string) => {
    triggerAutoSave();
    const target = products.find((p) => p.id === id);
    if (!target) return;
    const nextFav = !target.isFavorite;
    await saveProductToFirestore({ ...target, isFavorite: nextFav });
    if (nextFav) {
      await addFavoriteToFirestore(`fav-prod-${id}`, 'Product', id);
    } else {
      await removeFavoriteFromFirestore(`fav-prod-${id}`);
    }
  };

  const handleArchiveProduct = async (id: string) => {
    triggerAutoSave();
    const target = products.find((p) => p.id === id);
    if (!target) return;
    await saveProductToFirestore({ ...target, isArchived: true });
    await addArchiveToFirestore(`arch-prod-${id}`, 'Product', id);
  };

  const handleRestoreProduct = async (id: string) => {
    triggerAutoSave();
    const target = products.find((p) => p.id === id);
    if (!target) return;
    await saveProductToFirestore({ ...target, isArchived: false });
    await removeArchiveFromFirestore(`arch-prod-${id}`);
  };

  const handleDeleteProductPermanently = async (id: string) => {
    triggerAutoSave();
    await deleteProductFromFirestore(id);
    await removeFavoriteFromFirestore(`fav-prod-${id}`);
    await removeArchiveFromFirestore(`arch-prod-${id}`);
  };

  const handleDuplicateProduct = async (p: Product) => {
    triggerAutoSave();
    const duplicated: Product = {
      ...p,
      id: `prod-${Date.now()}`,
      title: `${p.title} (Copy)`,
      status: 'Draft',
      isFavorite: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await saveProductToFirestore(duplicated);
  };

  const handleUpdateProgress = async (id: string, progress: ProductProgress) => {
    triggerAutoSave();
    const target = products.find((p) => p.id === id);
    if (!target) return;
    const updated = { ...target, progress, updatedAt: new Date().toISOString() };
    await saveProductToFirestore(updated);
    if (selectedProductDetail?.id === id) {
      setSelectedProductDetail(updated);
    }
  };

  const handleUpdateNotes = async (id: string, notes: string) => {
    triggerAutoSave();
    const target = products.find((p) => p.id === id);
    if (!target) return;
    const updated = {
      ...target,
      prompts: { ...target.prompts, generalNotes: notes },
      updatedAt: new Date().toISOString(),
    };
    await saveProductToFirestore(updated);
  };

  // Series & Theme Handlers
  const handleAddSeries = async (seriesItem: SeriesItem) => {
    triggerAutoSave();
    await saveSeriesToFirestore(seriesItem);
  };

  const handleAddTheme = async (themeItem: ThemeItem) => {
    triggerAutoSave();
    await saveThemeToFirestore(themeItem);
  };

  // Bundle Handlers
  const handleSaveBundle = async (b: BundleItem) => {
    triggerAutoSave();
    await saveBundleToFirestore(b);
  };

  const handleDeleteBundle = async (id: string) => {
    triggerAutoSave();
    const target = bundles.find((b) => b.id === id);
    if (!target) return;
    await saveBundleToFirestore({ ...target, isArchived: true });
    await addArchiveToFirestore(`arch-bundle-${id}`, 'Bundle', id);
  };

  const handleToggleFavoriteBundle = async (id: string) => {
    triggerAutoSave();
    const target = bundles.find((b) => b.id === id);
    if (!target) return;
    const nextFav = !target.isFavorite;
    await saveBundleToFirestore({ ...target, isFavorite: nextFav });
    if (nextFav) {
      await addFavoriteToFirestore(`fav-bundle-${id}`, 'Bundle', id);
    } else {
      await removeFavoriteFromFirestore(`fav-bundle-${id}`);
    }
  };

  const handleRestoreBundle = async (id: string) => {
    triggerAutoSave();
    const target = bundles.find((b) => b.id === id);
    if (!target) return;
    await saveBundleToFirestore({ ...target, isArchived: false });
    await removeArchiveFromFirestore(`arch-bundle-${id}`);
  };

  const handleDeleteBundlePermanently = async (id: string) => {
    triggerAutoSave();
    await deleteBundleFromFirestore(id);
    await removeFavoriteFromFirestore(`fav-bundle-${id}`);
    await removeArchiveFromFirestore(`arch-bundle-${id}`);
  };

  // Asset Handlers
  const handleSaveAsset = async (asset: AssetItem) => {
    triggerAutoSave();
    await saveAssetToFirestore(asset);
  };

  const handleDeleteAsset = async (id: string) => {
    triggerAutoSave();
    const target = assets.find((a) => a.id === id);
    if (!target) return;
    await saveAssetToFirestore({ ...target, isArchived: true });
    await addArchiveToFirestore(`arch-asset-${id}`, 'Asset', id);
  };

  const handleToggleFavoriteAsset = async (id: string) => {
    triggerAutoSave();
    const target = assets.find((a) => a.id === id);
    if (!target) return;
    const nextFav = !target.isFavorite;
    await saveAssetToFirestore({ ...target, isFavorite: nextFav });
    if (nextFav) {
      await addFavoriteToFirestore(`fav-asset-${id}`, 'Asset', id);
    } else {
      await removeFavoriteFromFirestore(`fav-asset-${id}`);
    }
  };

  const handleRestoreAsset = async (id: string) => {
    triggerAutoSave();
    const target = assets.find((a) => a.id === id);
    if (!target) return;
    await saveAssetToFirestore({ ...target, isArchived: false });
    await removeArchiveFromFirestore(`arch-asset-${id}`);
  };

  const handleDeleteAssetPermanently = async (id: string) => {
    triggerAutoSave();
    await deleteAssetFromFirestore(id);
    await removeFavoriteFromFirestore(`fav-asset-${id}`);
    await removeArchiveFromFirestore(`arch-asset-${id}`);
  };

  // Prompt Handlers
  const handleSavePrompt = async (prompt: PromptItem) => {
    triggerAutoSave();
    await savePromptToFirestore(prompt);
  };

  const handleDeletePrompt = async (id: string) => {
    triggerAutoSave();
    await deletePromptFromFirestore(id);
    await removeFavoriteFromFirestore(`fav-prompt-${id}`);
  };

  const handleToggleFavoritePrompt = async (id: string) => {
    triggerAutoSave();
    const target = prompts.find((p) => p.id === id);
    if (!target) return;
    const nextFav = !target.isFavorite;
    await savePromptToFirestore({ ...target, isFavorite: nextFav });
    if (nextFav) {
      await addFavoriteToFirestore(`fav-prompt-${id}`, 'Prompt', id);
    } else {
      await removeFavoriteFromFirestore(`fav-prompt-${id}`);
    }
  };

  // Downloadable Files Handlers
  const handleSaveDownloadableFile = async (file: DownloadableFileItem) => {
    triggerAutoSave();
    setDownloadableFiles((prev) => {
      const index = prev.findIndex((f) => f.id === file.id);
      if (index >= 0) {
        const copy = [...prev];
        copy[index] = file;
        return copy;
      }
      return [file, ...prev];
    });
    try {
      await saveDownloadableFileToFirestore(file);
    } catch (err) {
      console.warn('Firestore save downloadable file notice:', err);
    }
  };

  const handleDeleteDownloadableFile = async (id: string) => {
    triggerAutoSave();
    setDownloadableFiles((prev) => prev.filter((f) => f.id !== id));
    try {
      await deleteDownloadableFileFromFirestore(id);
    } catch (err) {
      console.warn('Firestore delete downloadable file notice:', err);
    }
  };

  // Create New Modal Option Selection
  const handleCreateOptionSelect = (
    option: 'product' | 'bundle' | 'series' | 'theme' | 'asset' | 'prompt',
    productType?: ProductType
  ) => {
    if (option === 'product') {
      setProductToEdit(null);
      setIsFormModalOpen(true);
    } else if (option === 'bundle') {
      setActiveTab('bundles');
    } else if (option === 'series') {
      setActiveTab('series');
    } else if (option === 'theme') {
      setActiveTab('themes');
    } else if (option === 'asset') {
      setActiveTab('assets');
    } else if (option === 'prompt') {
      setActiveTab('prompts');
    }
  };

  if (isExited) {
    return <ExitedScreen onReEnter={() => setIsExited(false)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50/90 via-purple-50/50 to-amber-50/70 dark:from-slate-950 dark:via-indigo-950/60 dark:to-slate-900 font-sans text-slate-800 dark:text-slate-100 flex flex-col antialiased relative overflow-x-hidden transition-colors duration-300">
      {/* Lively Background Ambient Glowing Mesh Orbs */}
      <div className="fixed top-12 left-10 w-96 h-96 bg-indigo-400/20 dark:bg-indigo-600/15 rounded-full blur-3xl pointer-events-none z-0 animate-pulse" />
      <div className="fixed top-1/3 right-10 w-96 h-96 bg-amber-300/25 dark:bg-purple-600/15 rounded-full blur-3xl pointer-events-none z-0" />
      <div className="fixed bottom-12 left-1/3 w-96 h-96 bg-emerald-300/20 dark:bg-emerald-600/10 rounded-full blur-3xl pointer-events-none z-0" />

      {/* Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onExitClick={() => setIsExitModalOpen(true)}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />

      <div className="flex-1 max-w-7xl w-full mx-auto flex items-start relative z-10">
        {/* Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />

        {/* Main Content Router */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          {activeTab === 'home' && (
            <HomeView
              products={products}
              bundles={bundles}
              assets={assets}
              prompts={prompts}
              onSelectProduct={handleSelectProduct}
              onSelectBundle={setSelectedBundleDetail}
              setActiveTab={setActiveTab}
              onOpenCreateModal={() => setIsCreateModalOpen(true)}
              onToggleFavoriteProduct={handleToggleFavoriteProduct}
            />
          )}

          {activeTab === 'product-types' && (
            <BrowseProductTypesView
              products={products}
              onSelectProduct={handleSelectProduct}
              onToggleFavorite={handleToggleFavoriteProduct}
              onArchiveProduct={handleArchiveProduct}
              onOpenCreateModal={() => setIsCreateModalOpen(true)}
            />
          )}

          {activeTab === 'themes' && (
            <BrowseThemesView
              themes={themesList}
              products={products}
              onSelectProduct={handleSelectProduct}
              onToggleFavorite={handleToggleFavoriteProduct}
              onAddTheme={handleAddTheme}
              onOpenCreateModal={() => setIsCreateModalOpen(true)}
            />
          )}

          {activeTab === 'series' && (
            <BrowseSeriesView
              seriesList={seriesList}
              products={products}
              bundles={bundles}
              assets={assets}
              prompts={prompts}
              onSelectProduct={handleSelectProduct}
              onSelectBundle={setSelectedBundleDetail}
              onToggleFavorite={handleToggleFavoriteProduct}
              onAddSeries={handleAddSeries}
              onOpenCreateModal={() => setIsCreateModalOpen(true)}
            />
          )}

          {activeTab === 'bundles' && (
            <BundlesView
              bundles={bundles}
              products={products}
              onSelectProduct={handleSelectProduct}
              onSaveBundle={handleSaveBundle}
              onDeleteBundle={handleDeleteBundle}
              onToggleFavoriteBundle={handleToggleFavoriteBundle}
              onOpenCreateModal={() => setIsCreateModalOpen(true)}
              selectedBundleDetail={selectedBundleDetail}
              setSelectedBundleDetail={setSelectedBundleDetail}
            />
          )}

          {activeTab === 'assets' && (
            <AssetsLibraryView
              assets={assets}
              onSaveAsset={handleSaveAsset}
              onDeleteAsset={handleDeleteAsset}
              onToggleFavoriteAsset={handleToggleFavoriteAsset}
              onOpenCreateModal={() => setIsCreateModalOpen(true)}
            />
          )}

          {activeTab === 'prompts' && (
            <PromptLibraryView
              prompts={prompts}
              onSavePrompt={handleSavePrompt}
              onDeletePrompt={handleDeletePrompt}
              onToggleFavoritePrompt={handleToggleFavoritePrompt}
              onOpenCreateModal={() => setIsCreateModalOpen(true)}
            />
          )}

          {activeTab === 'downloadable-files' && (
            <DownloadableFilesView
              files={downloadableFiles}
              onSaveFile={handleSaveDownloadableFile}
              onDeleteFile={handleDeleteDownloadableFile}
              onOpenCreateModal={() => setIsCreateModalOpen(true)}
            />
          )}

          {activeTab === 'favorites' && (
            <FavoritesView
              products={products}
              bundles={bundles}
              assets={assets}
              prompts={prompts}
              onSelectProduct={handleSelectProduct}
              onSelectBundle={setSelectedBundleDetail}
              onToggleFavoriteProduct={handleToggleFavoriteProduct}
              onToggleFavoriteBundle={handleToggleFavoriteBundle}
              onToggleFavoriteAsset={handleToggleFavoriteAsset}
              onToggleFavoritePrompt={handleToggleFavoritePrompt}
            />
          )}

          {activeTab === 'archive' && (
            <ArchiveView
              products={products}
              bundles={bundles}
              assets={assets}
              onRestoreProduct={handleRestoreProduct}
              onDeleteProductPermanently={handleDeleteProductPermanently}
              onRestoreBundle={handleRestoreBundle}
              onDeleteBundlePermanently={handleDeleteBundlePermanently}
              onRestoreAsset={handleRestoreAsset}
              onDeleteAssetPermanently={handleDeleteAssetPermanently}
            />
          )}
        </main>
      </div>

      {/* Dashboard Footer: Mode Switcher & Auto-Save */}
      <footer className="mt-auto py-4 px-4 sm:px-6 lg:px-8 border-t border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md relative z-10">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Publishing Studio Dashboard</span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Firebase Firestore Connected
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            {/* Auto Save Button */}
            <button
              type="button"
              id="dashboard-autosave-toggle-btn"
              onClick={() => {
                const nextState = !autoSaveEnabled;
                setAutoSaveEnabled(nextState);
                if (nextState) {
                  triggerAutoSave();
                }
              }}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all shadow-xs ${
                autoSaveEnabled
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700'
              }`}
              title="Toggle Automatic Data Save"
            >
              <span className={`w-2 h-2 rounded-full ${autoSaveEnabled ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
              <span>{autoSaveEnabled ? 'Auto Save: ON' : 'Auto Save: OFF'}</span>
              {autoSaveEnabled && lastSavedTime && (
                <span className="text-[11px] font-normal text-emerald-600 dark:text-emerald-400">
                  ({lastSavedTime})
                </span>
              )}
            </button>

            {/* Switch Mode: Dark Mode / Light Mode */}
            <button
              type="button"
              id="dashboard-theme-toggle-btn"
              onClick={() => toggleDarkMode(!darkMode)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 shadow-xs transition-all active:scale-95"
              title="Switch theme mode"
            >
              {darkMode ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>
        </div>
      </footer>

      {/* Global Modals */}
      <CreateNewModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSelectOption={handleCreateOptionSelect}
      />

      <ProductDetailModal
        product={selectedProductDetail}
        onClose={() => setSelectedProductDetail(null)}
        onEditProduct={(p) => {
          setProductToEdit(p);
          setIsFormModalOpen(true);
        }}
        onDuplicateProduct={handleDuplicateProduct}
        onDeleteProduct={handleDeleteProductPermanently}
        onToggleFavorite={handleToggleFavoriteProduct}
        onUpdateProgress={handleUpdateProgress}
        onUpdateNotes={handleUpdateNotes}
        onOpenChecklist={() => setActiveTab('product-types')}
      />

      <ProductFormModal
        productToEdit={productToEdit}
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSave={handleSaveProduct}
      />

      <ExitModal
        isOpen={isExitModalOpen}
        onClose={() => setIsExitModalOpen(false)}
        onConfirmExit={() => {
          setIsExitModalOpen(false);
          setIsExited(true);
        }}
      />
    </div>
  );
}
