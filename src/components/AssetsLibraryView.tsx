import React, { useState } from 'react';
import { AssetItem, AssetCategory, AssetAttachment } from '../types';
import {
  Plus,
  Star,
  Search,
  Folder,
  ExternalLink,
  Trash2,
  Tag,
  Paperclip,
  Clock,
  Sparkles,
  Eye,
  X,
  Copy,
  Check,
  FileText,
  Image as ImageIcon,
  Link as LinkIcon,
  Palette,
  Type,
  Maximize2,
} from 'lucide-react';

interface AssetsLibraryViewProps {
  assets: AssetItem[];
  onSaveAsset: (asset: AssetItem) => void;
  onDeleteAsset: (id: string) => void;
  onToggleFavoriteAsset: (id: string) => void;
  onOpenCreateModal: () => void;
}

export const CATEGORY_INFO: Record<
  AssetCategory,
  { emoji: string; description: string; gradient: string }
> = {
  Characters: {
    emoji: '👧',
    description: '3D model sheets, turnarounds, facial expressions, and character sheets.',
    gradient: 'from-amber-500/10 to-orange-500/10 text-amber-600 border-amber-200',
  },
  Backgrounds: {
    emoji: '🌄',
    description: 'Layered scenes, farm pastures, space galaxies, underwater reefs, and woods.',
    gradient: 'from-emerald-500/10 to-teal-500/10 text-emerald-600 border-emerald-200',
  },
  'Speech Bubbles': {
    emoji: '💬',
    description: 'Dialogue callouts, cloud bubbles, action text frames, and sound effects.',
    gradient: 'from-sky-500/10 to-blue-500/10 text-sky-600 border-sky-200',
  },
  'Frames & Borders': {
    emoji: '🖼',
    description: 'Floral margins, decorative corner frames, and KDP print safety bleed borders.',
    gradient: 'from-purple-500/10 to-indigo-500/10 text-purple-600 border-purple-200',
  },
  Fonts: {
    emoji: '🔤',
    description: 'Title fonts, manuscript handwriting pairs, and commercial book typography.',
    gradient: 'from-rose-500/10 to-pink-500/10 text-rose-600 border-rose-200',
  },
  'Color Palettes': {
    emoji: '🎨',
    description: 'Curated studio color palettes, ASE swatches, and character hex codes.',
    gradient: 'from-fuchsia-500/10 to-pink-500/10 text-fuchsia-600 border-fuchsia-200',
  },
  'Textures & Patterns': {
    emoji: '🖌',
    description: 'Sparkle star overlays, seamless watercolors, canvas textures, and paper grain.',
    gradient: 'from-amber-600/10 to-yellow-500/10 text-amber-700 border-amber-300',
  },
  Icons: {
    emoji: '⭐',
    description: 'Activity page icons, educational vector shapes, and checkmarks.',
    gradient: 'from-yellow-500/10 to-amber-500/10 text-yellow-600 border-yellow-200',
  },
  'Logos & Branding': {
    emoji: '🏷',
    description: 'Publisher logo marks, back cover spine badges, and copyright seals.',
    gradient: 'from-slate-500/10 to-slate-700/10 text-slate-700 border-slate-300',
  },
  Templates: {
    emoji: '📚',
    description: 'Canva 8.5x8.5 masters, Photoshop cover layouts, and activity book grids.',
    gradient: 'from-blue-500/10 to-cyan-500/10 text-blue-600 border-blue-200',
  },
  'Decorative Elements': {
    emoji: '🎀',
    description: 'Gold ribbons, star bursts, award badges, and festive decorations.',
    gradient: 'from-pink-500/10 to-rose-500/10 text-pink-600 border-pink-200',
  },
  'Page Layouts': {
    emoji: '📑',
    description: '24-page picture book grid maps, text placement guidelines, and full bleed layouts.',
    gradient: 'from-indigo-500/10 to-violet-500/10 text-indigo-600 border-indigo-200',
  },
};

export const ALL_ASSET_CATEGORIES: AssetCategory[] = [
  'Characters',
  'Backgrounds',
  'Speech Bubbles',
  'Frames & Borders',
  'Fonts',
  'Color Palettes',
  'Textures & Patterns',
  'Icons',
  'Logos & Branding',
  'Templates',
  'Decorative Elements',
  'Page Layouts',
];

export const AssetsLibraryView: React.FC<AssetsLibraryViewProps> = ({
  assets,
  onSaveAsset,
  onDeleteAsset,
  onToggleFavoriteAsset,
  onOpenCreateModal,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<AssetCategory | 'All'>('All');
  const [search, setSearch] = useState<string>('');
  const [onlyFavorites, setOnlyFavorites] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'gallery' | 'folders'>('gallery');
  const [selectedAsset, setSelectedAsset] = useState<AssetItem | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [copiedFolder, setCopiedFolder] = useState<boolean>(false);

  // Attachment adding form state inside modal
  const [newAttName, setNewAttName] = useState<string>('');
  const [newAttType, setNewAttType] = useState<AssetAttachment['type']>('Canva Link');
  const [newAttUrl, setNewAttUrl] = useState<string>('');
  const [isAddingAttachment, setIsAddingAttachment] = useState<boolean>(false);

  // New Asset Form State
  const [title, setTitle] = useState<string>('');
  const [category, setCategory] = useState<AssetCategory>('Characters');
  const [tagsInput, setTagsInput] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [sourceFolder, setSourceFolder] = useState<string>('');
  const [relatedSeriesInput, setRelatedSeriesInput] = useState<string>('');
  const [relatedThemesInput, setRelatedThemesInput] = useState<string>('');
  const [notesInput, setNotesInput] = useState<string>('');

  const activeAssets = assets.filter((a) => !a.isArchived);

  const dynamicCategories: AssetCategory[] = Array.from(
    new Set([
      ...ALL_ASSET_CATEGORIES,
      ...activeAssets.map((a) => a.category as AssetCategory).filter(Boolean),
    ])
  );

  // Filter assets by Category, Favorites, and Search query across Name, Tags, Category, Theme, Series, Usage
  const filteredAssets = activeAssets.filter((a) => {
    const matchesCat = selectedCategory === 'All' || a.category === selectedCategory;
    const matchesFav = !onlyFavorites || a.isFavorite;

    const query = search.toLowerCase().trim();
    if (!query) return matchesCat && matchesFav;

    const matchesName = a.title.toLowerCase().includes(query);
    const matchesCategory = a.category.toLowerCase().includes(query);
    const matchesDesc = a.description.toLowerCase().includes(query);
    const matchesNotes = (a.notes || '').toLowerCase().includes(query);
    const matchesTags = a.tags.some((t) => t.toLowerCase().includes(query));
    const matchesSeries = (a.relatedSeries || []).some((s) => s.toLowerCase().includes(query));
    const matchesThemes = (a.relatedThemes || []).some((th) => th.toLowerCase().includes(query));
    const matchesProducts = (a.relatedProducts || []).some((pr) => pr.toLowerCase().includes(query));

    return (
      matchesCat &&
      matchesFav &&
      (matchesName ||
        matchesCategory ||
        matchesDesc ||
        matchesNotes ||
        matchesTags ||
        matchesSeries ||
        matchesThemes ||
        matchesProducts)
    );
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const relatedSeries = relatedSeriesInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const relatedThemes = relatedThemesInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const newAsset: AssetItem = {
      id: `asset-${Date.now()}`,
      title: title.trim(),
      category,
      tags,
      description: description.trim(),
      previewUrl: previewUrl.trim(),
      sourceFolder: sourceFolder.trim() || `/PublishingStudio/Assets/${category}`,
      relatedSeries: relatedSeries.length > 0 ? relatedSeries : undefined,
      relatedThemes: relatedThemes.length > 0 ? relatedThemes : undefined,
      notes: notesInput.trim() || undefined,
      attachments: [],
      usageCount: 1,
      isFavorite: false,
      isArchived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSaveAsset(newAsset);
    setTitle('');
    setTagsInput('');
    setDescription('');
    setPreviewUrl('');
    setSourceFolder('');
    setRelatedSeriesInput('');
    setRelatedThemesInput('');
    setNotesInput('');
    setIsAddModalOpen(false);
  };

  const handleAddAttachmentToSelected = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsset || !newAttName.trim() || !newAttUrl.trim()) return;

    const newAttachment: AssetAttachment = {
      id: `att-${Date.now()}`,
      name: newAttName.trim(),
      type: newAttType,
      url: newAttUrl.trim(),
    };

    const updated: AssetItem = {
      ...selectedAsset,
      attachments: [...(selectedAsset.attachments || []), newAttachment],
      updatedAt: new Date().toISOString(),
    };

    onSaveAsset(updated);
    setSelectedAsset(updated);
    setNewAttName('');
    setNewAttUrl('');
    setIsAddingAttachment(false);
  };

  const handleRemoveAttachment = (attachmentId: string) => {
    if (!selectedAsset) return;
    const updated: AssetItem = {
      ...selectedAsset,
      attachments: (selectedAsset.attachments || []).filter((att) => att.id !== attachmentId),
      updatedAt: new Date().toISOString(),
    };
    onSaveAsset(updated);
    setSelectedAsset(updated);
  };

  const copyFolderToClipboard = (path: string) => {
    navigator.clipboard.writeText(path);
    setCopiedFolder(true);
    setTimeout(() => setCopiedFolder(false), 2000);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-lg border border-slate-800 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
              Master Resource Hub
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3 font-outfit">
              <span>🎨</span> Asset Library
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed font-jakarta">
              Your central repository storing reusable character model sheets, backgrounds, speech bubbles, color palettes, fonts, and page layouts for all future digital products.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              id="open-add-asset-modal-btn"
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold px-5 py-3 rounded-2xl shadow-md transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Add New Asset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Control Bar: Search, Category Quick-Filters, Favorites & View Toggle */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative flex-1 max-w-lg">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              id="asset-library-search-input"
              placeholder="Search assets by Name, Category, Tags, Series, Theme, Usage..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-hidden focus:bg-white focus:border-indigo-500 transition-all"
            />
            {search && (
              <button
                type="button"
                id="clear-asset-search-btn"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Right Filters & View Modes */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            {/* Favorites Toggle */}
            <button
              type="button"
              id="filter-favorites-asset-btn"
              onClick={() => setOnlyFavorites(!onlyFavorites)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
                onlyFavorites
                  ? 'bg-amber-500/10 border-amber-300 text-amber-700'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Star
                className={`w-3.5 h-3.5 ${
                  onlyFavorites ? 'fill-amber-500 text-amber-500' : 'text-slate-400'
                }`}
              />
              <span>Favorites Only</span>
            </button>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                type="button"
                id="view-mode-gallery-btn"
                onClick={() => setViewMode('gallery')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  viewMode === 'gallery'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Gallery Cards
              </button>
              <button
                type="button"
                id="view-mode-folders-btn"
                onClick={() => setViewMode('folders')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  viewMode === 'folders'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Category Folders
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-1 scrollbar-none border-t border-slate-100">
          <button
            type="button"
            id="cat-pill-all"
            onClick={() => setSelectedCategory('All')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              selectedCategory === 'All'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Resources ({activeAssets.length})
          </button>

          {dynamicCategories.map((cat) => {
            const count = activeAssets.filter((a) => a.category === cat).length;
            const isSelected = selectedCategory === cat;
            const info = CATEGORY_INFO[cat] || {
              emoji: '📁',
              description: `${cat} resources`,
              gradient: 'from-slate-50 to-indigo-50/30 text-indigo-700 border-indigo-200',
            };

            return (
              <button
                key={cat}
                type="button"
                id={`cat-pill-${cat.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                onClick={() => {
                  setSelectedCategory(cat);
                  if (viewMode === 'folders') setViewMode('gallery');
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 border ${
                  isSelected
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span>{info.emoji}</span>
                <span>{cat}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-md text-[10px] font-bold ${
                    isSelected ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* VIEW MODE: Category Folders Grid */}
      {viewMode === 'folders' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {dynamicCategories.map((cat) => {
            const catAssets = activeAssets.filter((a) => a.category === cat);
            const info = CATEGORY_INFO[cat] || {
              emoji: '📁',
              description: `${cat} resources`,
              gradient: 'from-slate-50 to-indigo-50/30 text-indigo-700 border-indigo-200',
            };

            return (
              <div
                key={cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  setViewMode('gallery');
                }}
                className={`p-5 rounded-2xl border transition-all cursor-pointer group flex flex-col justify-between bg-white hover:shadow-md ${info.gradient}`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-3xl p-2.5 rounded-2xl bg-slate-50 border border-slate-100 shadow-2xs group-hover:scale-110 transition-transform">
                      {info.emoji}
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-slate-900 text-white">
                      {catAssets.length} items
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {cat}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                    {info.description}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-400 text-[11px] font-medium">
                    {catAssets.filter((a) => a.isFavorite).length} Favorites
                  </span>
                  <span className="font-bold text-indigo-600 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                    Open Gallery →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW MODE: Gallery Cards */}
      {viewMode === 'gallery' && (
        <>
          {filteredAssets.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-12 text-center text-slate-500 space-y-3">
              <span className="text-5xl block">🎨</span>
              <h3 className="font-bold text-slate-800 text-lg">No assets match your search</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                Try clearing your search filters, selecting a different category, or adding a new character model sheet, font pair, or background pack.
              </p>
              <div className="pt-2 flex items-center justify-center gap-3">
                <button
                  type="button"
                  id="reset-asset-filters-btn"
                  onClick={() => {
                    setSelectedCategory('All');
                    setSearch('');
                    setOnlyFavorites(false);
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl"
                >
                  Reset Filters
                </button>
                <button
                  type="button"
                  id="empty-add-asset-btn"
                  onClick={() => setIsAddModalOpen(true)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 shadow-xs"
                >
                  <Plus className="w-4 h-4" /> Add Asset
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {filteredAssets.map((asset) => {
                const catInfo = CATEGORY_INFO[asset.category] || CATEGORY_INFO['Characters'];
                const attachmentsCount = (asset.attachments || []).length;

                return (
                  <div
                    key={asset.id}
                    onClick={() => setSelectedAsset(asset)}
                    className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-lg hover:border-indigo-300 transition-all cursor-pointer flex flex-col justify-between group"
                  >
                    <div>
                      {/* Visual Header / Specimen Display */}
                      <div className="aspect-16/10 bg-slate-100 relative overflow-hidden flex items-center justify-center p-3 border-b border-slate-100">
                        {/* 🎨 Color Palettes Specimen */}
                        {asset.category === 'Color Palettes' && asset.paletteColors ? (
                          <div className="w-full h-full flex rounded-xl overflow-hidden shadow-inner border border-slate-200">
                            {asset.paletteColors.map((color, idx) => (
                              <div
                                key={idx}
                                style={{ backgroundColor: color }}
                                className="flex-1 h-full relative group/color flex items-end justify-center pb-2"
                              >
                                <span className="text-[9px] font-mono font-bold text-white bg-slate-900/80 px-1 py-0.5 rounded opacity-0 group-hover/color:opacity-100 transition-opacity">
                                  {color}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : asset.category === 'Fonts' ? (
                          /* 🔤 Font Specimen */
                          <div className="w-full h-full bg-slate-900 text-slate-100 p-3 rounded-xl flex flex-col justify-between text-left">
                            <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest font-bold">
                              Typography Pair
                            </span>
                            <div className="space-y-0.5">
                              <p className="text-sm font-extrabold truncate text-white">
                                Aa Bb Cc Storybook
                              </p>
                              <p className="text-[11px] text-slate-400 font-serif italic">
                                The quick brown fox jumps...
                              </p>
                            </div>
                          </div>
                        ) : asset.previewUrl &&
                          (asset.previewUrl.startsWith('http') ||
                            asset.previewUrl.startsWith('data:') ||
                            asset.previewUrl.startsWith('blob:')) ? (
                          /* Image Preview */
                          <img
                            src={asset.previewUrl}
                            alt={asset.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 rounded-lg"
                          />
                        ) : (
                          /* Emoji Icon Specimen Fallback */
                          <div className="text-center space-y-1">
                            <span className="text-4xl block group-hover:scale-110 transition-transform">
                              {catInfo.emoji}
                            </span>
                            <span className="inline-block px-2 py-0.5 rounded-md bg-slate-200/80 text-slate-700 font-bold text-[10px]">
                              {asset.category}
                            </span>
                          </div>
                        )}

                        {/* Top Left Category Badge */}
                        <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-slate-900/80 text-white text-[10px] font-bold backdrop-blur-xs flex items-center gap-1">
                          <span>{catInfo.emoji}</span>
                          <span>{asset.category}</span>
                        </span>

                        {/* Top Right Favorite Star */}
                        <button
                          type="button"
                          id={`fav-asset-btn-${asset.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavoriteAsset(asset.id);
                          }}
                          className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-white/90 hover:bg-white text-amber-500 shadow-xs transition-colors"
                          title="Toggle Favorite"
                        >
                          <Star
                            className={`w-3.5 h-3.5 ${
                              asset.isFavorite ? 'fill-amber-400 text-amber-400' : 'text-slate-400'
                            }`}
                          />
                        </button>
                      </div>

                      {/* Card Body */}
                      <div className="p-4 space-y-2">
                        <h3 className="font-bold text-sm text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
                          {asset.title}
                        </h3>
                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                          {asset.description}
                        </p>

                        {/* Connected Series / Themes Chips */}
                        {((asset.relatedSeries && asset.relatedSeries.length > 0) ||
                          (asset.relatedThemes && asset.relatedThemes.length > 0)) && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {asset.relatedSeries?.map((s) => (
                              <span
                                key={s}
                                className="px-2 py-0.5 bg-indigo-50 text-indigo-700 font-semibold text-[10px] rounded-md"
                              >
                                👧 {s}
                              </span>
                            ))}
                            {asset.relatedThemes?.map((th) => (
                              <span
                                key={th}
                                className="px-2 py-0.5 bg-emerald-50 text-emerald-700 font-semibold text-[10px] rounded-md"
                              >
                                🌄 {th}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Tags */}
                        {asset.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {asset.tags.slice(0, 3).map((t) => (
                              <span
                                key={t}
                                className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-medium rounded-md"
                              >
                                #{t}
                              </span>
                            ))}
                            {asset.tags.length > 3 && (
                              <span className="text-[10px] text-slate-400 font-medium self-center">
                                +{asset.tags.length - 3}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Card Footer */}
                    <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-600 truncate max-w-[140px]">
                        <Paperclip className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{attachmentsCount} File{attachmentsCount !== 1 ? 's' : ''}</span>
                      </div>

                      <span className="font-bold text-indigo-600 group-hover:underline text-[11px]">
                        View Details →
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ASSET DETAIL MODAL / INSPECTOR */}
      {selectedAsset && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full my-auto shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="p-5 sm:p-6 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-3">
                <span className="text-2xl p-2 rounded-xl bg-slate-800">
                  {CATEGORY_INFO[selectedAsset.category]?.emoji || '🎨'}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-indigo-600 text-white text-[10px] font-extrabold uppercase tracking-wider">
                      {selectedAsset.category}
                    </span>
                    {selectedAsset.usageCount && (
                      <span className="px-2.5 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[10px] font-medium">
                        Used in {selectedAsset.usageCount} products
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold text-white mt-0.5">
                    {selectedAsset.title}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  id="modal-fav-toggle-btn"
                  onClick={() => {
                    onToggleFavoriteAsset(selectedAsset.id);
                    setSelectedAsset({ ...selectedAsset, isFavorite: !selectedAsset.isFavorite });
                  }}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 transition-colors"
                  title="Toggle Favorite"
                >
                  <Star
                    className={`w-5 h-5 ${
                      selectedAsset.isFavorite ? 'fill-amber-400 text-amber-400' : 'text-slate-500'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  id="modal-close-asset-btn"
                  onClick={() => setSelectedAsset(null)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body Scrollable */}
            <div className="p-6 space-y-6 overflow-y-auto flex-1 text-slate-800">
              {/* Top Preview Section */}
              <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800 text-white">
                {selectedAsset.category === 'Color Palettes' && selectedAsset.paletteColors ? (
                  <div className="space-y-3">
                    <span className="text-xs font-mono text-indigo-400 font-bold uppercase tracking-wider block">
                      Color Swatch Values
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {selectedAsset.paletteColors.map((col, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl p-3 text-center space-y-1 shadow-inner border border-white/10"
                          style={{ backgroundColor: col }}
                        >
                          <span className="text-[10px] font-mono font-bold text-slate-900 bg-white/90 px-1.5 py-0.5 rounded shadow-2xs block truncate">
                            {col}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : selectedAsset.previewUrl && selectedAsset.previewUrl.startsWith('http') ? (
                  <div className="max-h-64 rounded-xl overflow-hidden flex items-center justify-center bg-slate-950">
                    <img
                      src={selectedAsset.previewUrl}
                      alt={selectedAsset.title}
                      className="max-h-64 object-contain"
                    />
                  </div>
                ) : (
                  <div className="py-8 text-center space-y-2">
                    <span className="text-5xl block">
                      {CATEGORY_INFO[selectedAsset.category]?.emoji || '🎨'}
                    </span>
                    <p className="text-xs text-slate-400">
                      Resource master file ready for publishing layout integration.
                    </p>
                  </div>
                )}
              </div>

              {/* Source Folder Path Box */}
              {selectedAsset.sourceFolder && (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <Folder className="w-5 h-5 text-indigo-600 shrink-0" />
                    <div className="overflow-hidden">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                        Source Directory Path
                      </span>
                      <span className="text-xs font-mono text-slate-800 font-semibold truncate block">
                        {selectedAsset.sourceFolder}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    id="copy-source-folder-btn"
                    onClick={() => copyFolderToClipboard(selectedAsset.sourceFolder!)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl text-xs font-semibold text-slate-700 shrink-0"
                  >
                    {copiedFolder ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy Path
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Description & Notes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Description
                  </span>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                    {selectedAsset.description || 'No detailed description provided.'}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Usage Notes & Seed Specs
                  </span>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-amber-50/60 p-3.5 rounded-xl border border-amber-200/80">
                    {selectedAsset.notes || 'No specific usage notes documented.'}
                  </p>
                </div>
              </div>

              {/* Interconnected Relations: Products, Series, Themes */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                  Connected Studio Projects
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Related Products */}
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                    <span className="text-[10px] font-extrabold uppercase text-indigo-600 block">
                      📚 Related Products
                    </span>
                    {selectedAsset.relatedProducts && selectedAsset.relatedProducts.length > 0 ? (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {selectedAsset.relatedProducts.map((p) => (
                          <span
                            key={p}
                            className="px-2 py-0.5 bg-white border border-slate-200 text-slate-800 text-[11px] font-medium rounded-md"
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-400 italic">None attached</span>
                    )}
                  </div>

                  {/* Related Series */}
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                    <span className="text-[10px] font-extrabold uppercase text-purple-600 block">
                      👧 Related Series
                    </span>
                    {selectedAsset.relatedSeries && selectedAsset.relatedSeries.length > 0 ? (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {selectedAsset.relatedSeries.map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 bg-purple-100 text-purple-800 text-[11px] font-bold rounded-md"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-400 italic">None attached</span>
                    )}
                  </div>

                  {/* Related Themes */}
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                    <span className="text-[10px] font-extrabold uppercase text-emerald-600 block">
                      🌄 Related Themes
                    </span>
                    {selectedAsset.relatedThemes && selectedAsset.relatedThemes.length > 0 ? (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {selectedAsset.relatedThemes.map((th) => (
                          <span
                            key={th}
                            className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[11px] font-bold rounded-md"
                          >
                            {th}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-400 italic">None attached</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Supported Attached Files Section */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                    <Paperclip className="w-4 h-4 text-indigo-600" /> Attached Master Files (Image, PDF, SVG, PNG, JPG, ZIP, Canva, Folder)
                  </span>

                  <button
                    type="button"
                    id="toggle-add-attachment-btn"
                    onClick={() => setIsAddingAttachment(!isAddingAttachment)}
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Attachment
                  </button>
                </div>

                {/* Add Attachment Form */}
                {isAddingAttachment && (
                  <form
                    onSubmit={handleAddAttachmentToSelected}
                    className="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-4 space-y-3 text-xs"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block font-bold text-indigo-900 mb-1">
                          File / Link Name
                        </label>
                        <input
                          type="text"
                          id="att-name-input"
                          placeholder="e.g. Turnaround_Vector.svg"
                          value={newAttName}
                          onChange={(e) => setNewAttName(e.target.value)}
                          className="w-full px-3 py-1.5 bg-white border border-indigo-200 rounded-xl"
                          required
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-indigo-900 mb-1">Format Type</label>
                        <select
                          id="att-type-select"
                          value={newAttType}
                          onChange={(e) =>
                            setNewAttType(e.target.value as AssetAttachment['type'])
                          }
                          className="w-full px-3 py-1.5 bg-white border border-indigo-200 rounded-xl font-medium"
                        >
                          <option value="Image">Image</option>
                          <option value="PNG">PNG</option>
                          <option value="JPG">JPG</option>
                          <option value="SVG">SVG</option>
                          <option value="PDF">PDF</option>
                          <option value="ZIP">ZIP</option>
                          <option value="Canva Link">Canva Link</option>
                          <option value="Reference Folder">Reference Folder</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold text-indigo-900 mb-1">
                          URL / Path
                        </label>
                        <input
                          type="text"
                          id="att-url-input"
                          placeholder="https://canva.com or /path/file.zip"
                          value={newAttUrl}
                          onChange={(e) => setNewAttUrl(e.target.value)}
                          className="w-full px-3 py-1.5 bg-white border border-indigo-200 rounded-xl"
                          required
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setIsAddingAttachment(false)}
                        className="px-3 py-1.5 font-semibold text-slate-600 hover:bg-slate-200 rounded-lg"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-3 py-1.5 font-bold bg-indigo-600 text-white rounded-lg shadow-2xs"
                      >
                        Save Attachment
                      </button>
                    </div>
                  </form>
                )}

                {/* Attachments List */}
                {selectedAsset.attachments && selectedAsset.attachments.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {selectedAsset.attachments.map((att) => (
                      <div
                        key={att.id}
                        className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-2.5 overflow-hidden">
                          <span className="p-1.5 rounded-lg bg-white border border-slate-200 font-extrabold text-[10px] uppercase text-indigo-700 shrink-0">
                            {att.type}
                          </span>
                          <span className="font-semibold text-slate-800 truncate" title={att.name}>
                            {att.name}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {att.url && att.url !== '#' ? (
                            <a
                              href={att.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-indigo-600 hover:underline font-bold text-[11px] flex items-center gap-1"
                            >
                              Open <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => copyFolderToClipboard(att.name)}
                              className="text-indigo-600 font-bold text-[11px]"
                            >
                              Copy
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveAttachment(att.id)}
                            className="p-1 text-slate-400 hover:text-rose-600"
                            title="Remove attachment"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center text-slate-400 text-xs">
                    No attachments uploaded yet. Click "Add Attachment" to link Canva, ZIP, SVG, or PDFs.
                  </div>
                )}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
              <button
                type="button"
                id="delete-selected-asset-btn"
                onClick={() => {
                  if (confirm(`Are you sure you want to delete "${selectedAsset.title}"?`)) {
                    onDeleteAsset(selectedAsset.id);
                    setSelectedAsset(null);
                  }
                }}
                className="flex items-center gap-1.5 px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-bold transition-colors"
              >
                <Trash2 className="w-4 h-4" /> Delete Asset
              </button>

              <button
                type="button"
                id="close-asset-modal-footer-btn"
                onClick={() => setSelectedAsset(null)}
                className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold shadow-xs hover:bg-slate-800"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD ASSET MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <span>🎨</span> Add Master Asset
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Asset Name</label>
                <input
                  type="text"
                  id="add-asset-title-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Emma Character Sheet, Barnyard Vector Pack"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Category</label>
                <select
                  id="add-asset-category-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as AssetCategory)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold"
                >
                  {dynamicCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_INFO[cat]?.emoji || '📁'} {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Preview Image URL (Optional)
                </label>
                <input
                  type="url"
                  id="add-asset-preview-url"
                  value={previewUrl}
                  onChange={(e) => setPreviewUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Source Directory Path</label>
                <input
                  type="text"
                  id="add-asset-source-folder"
                  value={sourceFolder}
                  onChange={(e) => setSourceFolder(e.target.value)}
                  placeholder="/PublishingStudio/Assets/Characters/Emma"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-mono text-[11px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Related Series (Comma Separated)
                  </label>
                  <input
                    type="text"
                    id="add-asset-series-input"
                    value={relatedSeriesInput}
                    onChange={(e) => setRelatedSeriesInput(e.target.value)}
                    placeholder="Emma Series, Milo Series"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Related Themes (Comma Separated)
                  </label>
                  <input
                    type="text"
                    id="add-asset-themes-input"
                    value={relatedThemesInput}
                    onChange={(e) => setRelatedThemesInput(e.target.value)}
                    placeholder="Farm, Ocean, Universe"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Tags (Comma Separated)
                </label>
                <input
                  type="text"
                  id="add-asset-tags-input"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="3D, Turnaround, ModelSheet, KDP"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  id="add-asset-desc-input"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="General purpose and usage description..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl h-16"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Notes / Seed Specs</label>
                <textarea
                  id="add-asset-notes-input"
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  placeholder="Midjourney seed tips, color codes..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl h-16"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  id="cancel-add-asset-btn"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="save-new-asset-btn"
                  className="px-5 py-2 font-bold bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-xs"
                >
                  Save Asset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
