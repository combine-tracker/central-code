import React, { useState } from 'react';
import { PromptItem, PromptCategory, PromptStatus, PromptVersion } from '../types';
import {
  Plus,
  Star,
  Search,
  Copy,
  Check,
  Trash2,
  Tag,
  BookOpen,
  Sparkles,
  Edit2,
  CopyCheck,
  Archive,
  History,
  X,
  FileCode,
  Layers,
  ThumbsUp,
  FlaskConical,
} from 'lucide-react';

interface PromptLibraryViewProps {
  prompts: PromptItem[];
  onSavePrompt: (prompt: PromptItem) => void;
  onDeletePrompt: (id: string) => void;
  onToggleFavoritePrompt: (id: string) => void;
  onOpenCreateModal: () => void;
}

export const PROMPT_VAULT_CATEGORIES: {
  category: PromptCategory;
  emoji: string;
  description: string;
}[] = [
  {
    category: 'Story Prompts',
    emoji: '📖',
    description: 'Core storybook illustration prompts, page spread layouts, and fairytale style hooks.',
  },
  {
    category: 'Coloring Book Prompts',
    emoji: '🎨',
    description: 'Thick black outline vector line art prompts for toddler and kids coloring books.',
  },
  {
    category: 'Learning Book Prompts',
    emoji: '📚',
    description: 'Alphabet tracing headers, counting puzzle artwork, and educational activity icons.',
  },
  {
    category: 'Character Prompts',
    emoji: '👧',
    description: 'Master character turnaround seeds for consistent 3D Pixar & Disney style main characters.',
  },
  {
    category: 'Background Prompts',
    emoji: '🌄',
    description: 'Farm pastures, space nebulae, underwater reefs, and woods without characters.',
  },
  {
    category: 'Cover Prompts',
    emoji: '📘',
    description: 'Full wrap KDP cover layouts leaving focal room for title typography and back cover text.',
  },
  {
    category: 'Speech Bubble Prompts',
    emoji: '💬',
    description: 'Dialogue callout frames, comic speech bubbles, and thought cloud generators.',
  },
  {
    category: 'Metadata Prompts',
    emoji: '📝',
    description: 'ChatGPT / Gemini prompts for KDP titles, subtitles, 400-word descriptions, and keywords.',
  },
  {
    category: 'Marketing Prompts',
    emoji: '📢',
    description: 'Social media captions, reel hooks, email newsletter copy, and A+ Content copy.',
  },
  {
    category: 'SEO & Keywords',
    emoji: '🔍',
    description: 'Long-tail keyword generators for Teachers Pay Teachers, Etsy, and Amazon KDP listings.',
  },
];

export const STATUS_CONFIG: Record<
  PromptStatus,
  { label: string; badgeClass: string; icon: string }
> = {
  Approved: {
    label: 'Approved',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: '✅',
  },
  Experimental: {
    label: 'Experimental',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: '🧪',
  },
  Archived: {
    label: 'Archived',
    badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
    icon: '📦',
  },
};

export const PromptLibraryView: React.FC<PromptLibraryViewProps> = ({
  prompts,
  onSavePrompt,
  onDeletePrompt,
  onToggleFavoritePrompt,
  onOpenCreateModal,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<PromptCategory | 'All'>('All');
  const [selectedStatus, setSelectedStatus] = useState<PromptStatus | 'All'>('All');
  const [search, setSearch] = useState<string>('');
  const [onlyFavorites, setOnlyFavorites] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const dynamicCategoryNames = Array.from(
    new Set([
      ...PROMPT_VAULT_CATEGORIES.map((c) => c.category),
      ...prompts.map((p) => p.category).filter(Boolean),
    ])
  );

  const dynamicCategories = dynamicCategoryNames.map((catName) => {
    const existing = PROMPT_VAULT_CATEGORIES.find((c) => c.category === catName);
    return (
      existing || {
        category: catName,
        emoji: '📝',
        description: `Prompts categorized under ${catName}.`,
      }
    );
  });

  // Inspector Drawer / Modal state
  const [selectedPrompt, setSelectedPrompt] = useState<PromptItem | null>(null);
  const [isEditingModalOpen, setIsEditingModalOpen] = useState<boolean>(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);

  // New / Edit Prompt Form State
  const [formTitle, setFormTitle] = useState<string>('');
  const [formCategory, setFormCategory] = useState<PromptCategory>('Story Prompts');
  const [formPromptText, setFormPromptText] = useState<string>('');
  const [formDescription, setFormDescription] = useState<string>('');
  const [formExampleOutput, setFormExampleOutput] = useState<string>('');
  const [formRelatedSeries, setFormRelatedSeries] = useState<string>('');
  const [formRelatedTheme, setFormRelatedTheme] = useState<string>('');
  const [formRelatedProductType, setFormRelatedProductType] = useState<string>('');
  const [formTags, setFormTags] = useState<string>('');
  const [formStatus, setFormStatus] = useState<PromptStatus>('Approved');
  const [formNotes, setFormNotes] = useState<string>('');

  const activePrompts = prompts.filter((p) => !p.isArchived || selectedStatus === 'Archived');

  const approvedCount = prompts.filter((p) => p.status === 'Approved' && !p.isArchived).length;
  const experimentalCount = prompts.filter((p) => p.status === 'Experimental' && !p.isArchived).length;
  const favoriteCount = prompts.filter((p) => p.isFavorite && !p.isArchived).length;

  // Filter prompts by search (keywords, category, series, theme, product type, tags)
  const filteredPrompts = activePrompts.filter((p) => {
    const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesStatus = selectedStatus === 'All' || p.status === selectedStatus;
    const matchesFav = !onlyFavorites || p.isFavorite;

    const query = search.toLowerCase().trim();
    if (!query) return matchesCat && matchesStatus && matchesFav;

    const matchesName = p.title.toLowerCase().includes(query);
    const matchesText = p.promptText.toLowerCase().includes(query);
    const matchesDesc = p.description.toLowerCase().includes(query);
    const matchesCategory = p.category.toLowerCase().includes(query);
    const matchesTags = p.tags.some((t) => t.toLowerCase().includes(query));
    const matchesSeries = (p.relatedSeries || []).some((s) => s.toLowerCase().includes(query));
    const matchesTheme = (p.relatedTheme || '').toLowerCase().includes(query);
    const matchesProdType = (p.relatedProductType || '').toLowerCase().includes(query);

    return (
      matchesCat &&
      matchesStatus &&
      matchesFav &&
      (matchesName ||
        matchesText ||
        matchesDesc ||
        matchesCategory ||
        matchesTags ||
        matchesSeries ||
        matchesTheme ||
        matchesProdType)
    );
  });

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDuplicate = (prompt: PromptItem) => {
    const duplicated: PromptItem = {
      ...prompt,
      id: `prompt-${Date.now()}`,
      title: `${prompt.title} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    onSavePrompt(duplicated);
  };

  const handleToggleArchive = (prompt: PromptItem) => {
    const updated: PromptItem = {
      ...prompt,
      isArchived: !prompt.isArchived,
      status: !prompt.isArchived ? 'Archived' : 'Approved',
      updatedAt: new Date().toISOString(),
    };
    onSavePrompt(updated);
    if (selectedPrompt?.id === prompt.id) setSelectedPrompt(updated);
  };

  const openCreatePromptModal = () => {
    setFormTitle('');
    setFormCategory('Story Prompts');
    setFormPromptText('');
    setFormDescription('');
    setFormExampleOutput('');
    setFormRelatedSeries('');
    setFormRelatedTheme('');
    setFormRelatedProductType('');
    setFormTags('');
    setFormStatus('Approved');
    setFormNotes('');
    setIsAddModalOpen(true);
  };

  const openEditPromptModal = (prompt: PromptItem) => {
    setFormTitle(prompt.title);
    setFormCategory(prompt.category);
    setFormPromptText(prompt.promptText);
    setFormDescription(prompt.description);
    setFormExampleOutput(prompt.exampleOutput || '');
    setFormRelatedSeries((prompt.relatedSeries || []).join(', '));
    setFormRelatedTheme(prompt.relatedTheme || '');
    setFormRelatedProductType(prompt.relatedProductType || '');
    setFormTags((prompt.tags || []).join(', '));
    setFormStatus(prompt.status);
    setFormNotes(prompt.notes || '');
    setSelectedPrompt(prompt);
    setIsEditingModalOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formPromptText.trim()) return;

    const tags = formTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const relatedSeries = formRelatedSeries
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (isEditingModalOpen && selectedPrompt) {
      // Editing existing
      const updated: PromptItem = {
        ...selectedPrompt,
        title: formTitle.trim(),
        category: formCategory,
        promptText: formPromptText.trim(),
        description: formDescription.trim(),
        exampleOutput: formExampleOutput.trim() || undefined,
        relatedSeries: relatedSeries.length > 0 ? relatedSeries : undefined,
        relatedTheme: formRelatedTheme.trim() || undefined,
        relatedProductType: formRelatedProductType.trim() || undefined,
        tags,
        status: formStatus,
        notes: formNotes.trim() || undefined,
        updatedAt: new Date().toISOString(),
      };

      onSavePrompt(updated);
      setSelectedPrompt(updated);
      setIsEditingModalOpen(false);
    } else {
      // Creating new
      const newPrompt: PromptItem = {
        id: `prompt-${Date.now()}`,
        title: formTitle.trim(),
        category: formCategory,
        promptText: formPromptText.trim(),
        description: formDescription.trim(),
        exampleOutput: formExampleOutput.trim() || undefined,
        relatedSeries: relatedSeries.length > 0 ? relatedSeries : undefined,
        relatedTheme: formRelatedTheme.trim() || undefined,
        relatedProductType: formRelatedProductType.trim() || undefined,
        tags,
        status: formStatus,
        notes: formNotes.trim() || undefined,
        isFavorite: false,
        isArchived: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        versionHistory: [
          {
            version: 'v1.0',
            date: new Date().toISOString().split('T')[0],
            changes: 'Initial creation',
            text: formPromptText.trim(),
          },
        ],
      };

      onSavePrompt(newPrompt);
      setIsAddModalOpen(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Hero Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-purple-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-lg border border-slate-800 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-300 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5 text-purple-300" />
              AI Prompt Knowledge Base
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3 font-outfit">
              <span>🤖</span> Prompt Vault
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed font-jakarta">
              Your personal knowledge base storing tested and approved Midjourney, DALL-E, and Gemini prompts to ensure character and visual consistency across all children’s book products.
            </p>

            {/* Quick Metrics Badges */}
            <div className="flex flex-wrap gap-2 pt-4">
              <span className="px-3 py-1 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold flex items-center gap-1.5">
                <span>✅</span> {approvedCount} Approved Prompts
              </span>
              <span className="px-3 py-1 rounded-xl bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-bold flex items-center gap-1.5">
                <span>🧪</span> {experimentalCount} Experimental
              </span>
              <span className="px-3 py-1 rounded-xl bg-purple-500/20 border border-purple-400/30 text-purple-300 text-xs font-bold flex items-center gap-1.5">
                <span>⭐</span> {favoriteCount} Favorites
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              id="vault-add-prompt-btn"
              onClick={openCreatePromptModal}
              className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white text-xs sm:text-sm font-semibold px-5 py-3 rounded-2xl shadow-md transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Add New Prompt</span>
            </button>
          </div>
        </div>
      </div>

      {/* Control Panel: Search & Status Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative flex-1 max-w-lg">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              id="prompt-vault-search-input"
              placeholder="Search by Keywords, Category, Series, Theme, Product Type, Tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-hidden focus:bg-white focus:border-purple-500 transition-all"
            />
            {search && (
              <button
                type="button"
                id="clear-vault-search-btn"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Status Filters & Favorites Toggle */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            {/* Approved Filter */}
            <button
              type="button"
              id="status-filter-approved"
              onClick={() => setSelectedStatus(selectedStatus === 'Approved' ? 'All' : 'Approved')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 ${
                selectedStatus === 'Approved'
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span>✅</span> Approved
            </button>

            {/* Experimental Filter */}
            <button
              type="button"
              id="status-filter-experimental"
              onClick={() =>
                setSelectedStatus(selectedStatus === 'Experimental' ? 'All' : 'Experimental')
              }
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 ${
                selectedStatus === 'Experimental'
                  ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span>🧪</span> Experimental
            </button>

            {/* Favorite Filter */}
            <button
              type="button"
              id="filter-vault-favs"
              onClick={() => setOnlyFavorites(!onlyFavorites)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 ${
                onlyFavorites
                  ? 'bg-amber-50 border-amber-300 text-amber-700'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Star
                className={`w-3.5 h-3.5 ${
                  onlyFavorites ? 'fill-amber-500 text-amber-500' : 'text-slate-400'
                }`}
              />
              Favorites
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-1 scrollbar-none border-t border-slate-100">
          <button
            type="button"
            id="prompt-cat-all-btn"
            onClick={() => setSelectedCategory('All')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              selectedCategory === 'All'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Vault Items ({prompts.length})
          </button>

          {dynamicCategories.map((catItem) => {
            const count = prompts.filter((p) => p.category === catItem.category).length;
            const isSelected = selectedCategory === catItem.category;

            return (
              <button
                key={catItem.category}
                type="button"
                id={`prompt-cat-${catItem.category.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                onClick={() => setSelectedCategory(catItem.category)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 border ${
                  isSelected
                    ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span>{catItem.emoji}</span>
                <span>{catItem.category}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-md text-[10px] font-bold ${
                    isSelected ? 'bg-purple-700 text-purple-100' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* PROMPTS GRID */}
      {filteredPrompts.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-12 text-center text-slate-500 space-y-3">
          <span className="text-5xl block">🤖</span>
          <h3 className="font-bold text-slate-800 text-lg">No AI prompts found</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            Try resetting your search query, or add a new Midjourney, DALL-E, or Gemini prompt template to your Prompt Vault.
          </p>
          <div className="pt-2 flex items-center justify-center gap-3">
            <button
              type="button"
              id="reset-vault-filters-btn"
              onClick={() => {
                setSelectedCategory('All');
                setSelectedStatus('All');
                setSearch('');
                setOnlyFavorites(false);
              }}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl"
            >
              Reset Filters
            </button>
            <button
              type="button"
              id="empty-add-prompt-btn"
              onClick={openCreatePromptModal}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-4 h-4" /> Add Prompt
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredPrompts.map((item) => {
            const statusInfo = STATUS_CONFIG[item.status] || STATUS_CONFIG['Approved'];
            const catEmoji =
              PROMPT_VAULT_CATEGORIES.find((c) => c.category === item.category)?.emoji || '🤖';

            return (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-3xl p-5 hover:shadow-lg transition-all flex flex-col justify-between space-y-4 group"
              >
                <div>
                  {/* Top Badges Header */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <span className="px-2.5 py-1 bg-slate-900 text-white text-[10px] font-extrabold rounded-lg flex items-center gap-1">
                        <span>{catEmoji}</span>
                        <span>{item.category}</span>
                      </span>

                      <span
                        className={`px-2.5 py-0.5 border text-[10px] font-bold rounded-lg flex items-center gap-1 ${statusInfo.badgeClass}`}
                      >
                        <span>{statusInfo.icon}</span>
                        <span>{statusInfo.label}</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        id={`fav-prompt-${item.id}`}
                        onClick={() => onToggleFavoritePrompt(item.id)}
                        className="p-1.5 text-slate-400 hover:text-amber-500 rounded-lg transition-colors"
                        title="Toggle Favorite"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            item.isFavorite ? 'fill-amber-400 text-amber-400' : ''
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        id={`edit-prompt-${item.id}`}
                        onClick={() => openEditPromptModal(item)}
                        className="p-1.5 text-slate-400 hover:text-purple-600 rounded-lg transition-colors"
                        title="Edit Prompt"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        id={`archive-prompt-${item.id}`}
                        onClick={() => handleToggleArchive(item)}
                        className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
                        title={item.isArchived ? 'Unarchive' : 'Archive Prompt'}
                      >
                        <Archive className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h3
                    onClick={() => setSelectedPrompt(item)}
                    className="font-bold text-base text-slate-900 hover:text-purple-600 transition-colors cursor-pointer"
                  >
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>

                  {/* Interconnected Badges (Series / Product Type / Theme) */}
                  {(item.relatedSeries?.length || item.relatedTheme || item.relatedProductType) && (
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {item.relatedSeries?.map((s) => (
                        <span
                          key={s}
                          className="px-2 py-0.5 bg-purple-50 border border-purple-200 text-purple-700 text-[10px] font-bold rounded-md"
                        >
                          👧 {s}
                        </span>
                      ))}
                      {item.relatedTheme && (
                        <span className="px-2 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold rounded-md">
                          🌄 {item.relatedTheme}
                        </span>
                      )}
                      {item.relatedProductType && (
                        <span className="px-2 py-0.5 bg-sky-50 border border-sky-200 text-sky-700 text-[10px] font-bold rounded-md">
                          📖 {item.relatedProductType}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Prompt Text Code Box */}
                  <div className="mt-3 p-3.5 bg-slate-900 text-slate-100 rounded-2xl font-mono text-xs relative group/code border border-slate-800 shadow-inner">
                    <p className="whitespace-pre-wrap leading-relaxed select-all pr-10 text-[11px] font-medium text-slate-200">
                      {item.promptText}
                    </p>

                    <button
                      type="button"
                      id={`copy-prompt-card-${item.id}`}
                      onClick={() => handleCopy(item.id, item.promptText)}
                      className="absolute top-3 right-3 p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white transition-all shadow-xs flex items-center gap-1.5 text-[10px] font-bold"
                      title="Copy Prompt String"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-purple-300" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Footer Controls: Tags & Actions */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  {/* Tags */}
                  <div className="flex flex-wrap gap-1">
                    {item.tags.slice(0, 3).map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-medium rounded-md"
                      >
                        #{t}
                      </span>
                    ))}
                    {item.tags.length > 3 && (
                      <span className="text-[10px] text-slate-400 font-medium self-center">
                        +{item.tags.length - 3}
                      </span>
                    )}
                  </div>

                  {/* Action Links */}
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleDuplicate(item)}
                      className="text-slate-500 hover:text-purple-600 text-[11px] font-semibold flex items-center gap-1"
                    >
                      <CopyCheck className="w-3.5 h-3.5" /> Duplicate
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedPrompt(item)}
                      className="text-purple-600 font-bold hover:underline text-[11px]"
                    >
                      Inspect Details →
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* PROMPT DETAIL INSPECTOR MODAL */}
      {selectedPrompt && !isEditingModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full my-auto shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="p-5 sm:p-6 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-3">
                <span className="text-2xl p-2 rounded-xl bg-slate-800">
                  {PROMPT_VAULT_CATEGORIES.find((c) => c.category === selectedPrompt.category)
                    ?.emoji || '🤖'}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-purple-600 text-white text-[10px] font-extrabold uppercase tracking-wider">
                      {selectedPrompt.category}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold border ${
                        STATUS_CONFIG[selectedPrompt.status]?.badgeClass
                      }`}
                    >
                      {STATUS_CONFIG[selectedPrompt.status]?.icon}{' '}
                      {STATUS_CONFIG[selectedPrompt.status]?.label}
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold text-white mt-0.5">
                    {selectedPrompt.title}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onToggleFavoritePrompt(selectedPrompt.id);
                    setSelectedPrompt({
                      ...selectedPrompt,
                      isFavorite: !selectedPrompt.isFavorite,
                    });
                  }}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 transition-colors"
                >
                  <Star
                    className={`w-5 h-5 ${
                      selectedPrompt.isFavorite ? 'fill-amber-400 text-amber-400' : 'text-slate-500'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPrompt(null)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Scrollable Content */}
            <div className="p-6 space-y-6 overflow-y-auto flex-1 text-slate-800">
              {/* Prompt Syntax Text Block */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <FileCode className="w-4 h-4 text-purple-600" /> AI Command Syntax
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(selectedPrompt.id, selectedPrompt.promptText)}
                    className="flex items-center gap-1.5 px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow-xs transition-all"
                  >
                    {copiedId === selectedPrompt.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-300" /> Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy Prompt
                      </>
                    )}
                  </button>
                </div>

                <div className="p-4 bg-slate-900 text-slate-100 rounded-2xl font-mono text-xs leading-relaxed border border-slate-800 shadow-inner whitespace-pre-wrap select-all">
                  {selectedPrompt.promptText}
                </div>
              </div>

              {/* Description & Example Output */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Description & Purpose
                  </span>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                    {selectedPrompt.description || 'No description added.'}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Example Output / Result
                  </span>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-purple-50/60 p-3.5 rounded-xl border border-purple-200/80">
                    {selectedPrompt.exampleOutput || 'No example output recorded yet.'}
                  </p>
                </div>
              </div>

              {/* Interconnected Relations */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                  Studio Relationships
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                    <span className="text-[10px] font-extrabold uppercase text-purple-600 block">
                      👧 Related Series
                    </span>
                    {selectedPrompt.relatedSeries && selectedPrompt.relatedSeries.length > 0 ? (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {selectedPrompt.relatedSeries.map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 bg-purple-100 text-purple-800 text-[11px] font-bold rounded-md"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-400 italic">Universal</span>
                    )}
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                    <span className="text-[10px] font-extrabold uppercase text-emerald-600 block">
                      🌄 Related Theme
                    </span>
                    {selectedPrompt.relatedTheme ? (
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[11px] font-bold rounded-md inline-block mt-1">
                        {selectedPrompt.relatedTheme}
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400 italic">All Themes</span>
                    )}
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                    <span className="text-[10px] font-extrabold uppercase text-sky-600 block">
                      📖 Product Type
                    </span>
                    {selectedPrompt.relatedProductType ? (
                      <span className="px-2 py-0.5 bg-sky-100 text-sky-800 text-[11px] font-bold rounded-md inline-block mt-1">
                        {selectedPrompt.relatedProductType}
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400 italic">All Products</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Version History & Notes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                {/* Version History */}
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <History className="w-4 h-4 text-purple-600" /> Version History
                  </span>

                  {selectedPrompt.versionHistory && selectedPrompt.versionHistory.length > 0 ? (
                    <div className="space-y-2 max-h-36 overflow-y-auto">
                      {selectedPrompt.versionHistory.map((ver, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between font-semibold text-slate-800">
                            <span className="text-purple-700 font-bold">{ver.version}</span>
                            <span className="text-[10px] text-slate-400 font-mono">{ver.date}</span>
                          </div>
                          <p className="text-[11px] text-slate-600">{ver.changes}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-400 italic">
                      v1.0 Initial release
                    </div>
                  )}
                </div>

                {/* Notes */}
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Testing Notes & Recommendations
                  </span>
                  <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {selectedPrompt.notes || 'No testing notes recorded.'}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEditPromptModal(selectedPrompt)}
                  className="flex items-center gap-1.5 px-3 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold shadow-xs"
                >
                  <Edit2 className="w-4 h-4" /> Edit Prompt
                </button>

                <button
                  type="button"
                  onClick={() => handleDuplicate(selectedPrompt)}
                  className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl text-xs font-semibold text-slate-700"
                >
                  <CopyCheck className="w-4 h-4" /> Duplicate
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`Delete prompt "${selectedPrompt.title}"?`)) {
                      onDeletePrompt(selectedPrompt.id);
                      setSelectedPrompt(null);
                    }
                  }}
                  className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-bold"
                  title="Delete Prompt"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedPrompt(null)}
                  className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold shadow-xs hover:bg-slate-800"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CREATE OR EDIT PROMPT MODAL */}
      {(isAddModalOpen || isEditingModalOpen) && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 my-auto max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <span>🤖</span> {isEditingModalOpen ? 'Edit Vault Prompt' : 'Add Prompt to Vault'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsAddModalOpen(false);
                  setIsEditingModalOpen(false);
                }}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Prompt Name</label>
                  <input
                    type="text"
                    id="vault-form-title"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="e.g. Emma Character Prompt, Cover Full Wrap"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-medium"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category</label>
                  <select
                    id="vault-form-category"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as PromptCategory)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-semibold"
                  >
                    {dynamicCategories.map((c) => (
                      <option key={c.category} value={c.category}>
                        {c.emoji} {c.category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Status Certification
                </label>
                <div className="flex items-center gap-3">
                  {(['Approved', 'Experimental', 'Archived'] as PromptStatus[]).map((st) => (
                    <label
                      key={st}
                      className={`flex-1 flex items-center justify-center gap-1.5 p-2 rounded-xl border font-bold cursor-pointer transition-all ${
                        formStatus === st
                          ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <input
                        type="radio"
                        name="promptStatus"
                        value={st}
                        checked={formStatus === st}
                        onChange={() => setFormStatus(st)}
                        className="sr-only"
                      />
                      <span>{STATUS_CONFIG[st].icon}</span>
                      <span>{st}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Prompt Syntax Command String
                </label>
                <textarea
                  id="vault-form-prompt-text"
                  value={formPromptText}
                  onChange={(e) => setFormPromptText(e.target.value)}
                  placeholder="Cute 4-year-old girl named Emma, blonde pigtails... --ar 1:1 --v 6.0"
                  className="w-full px-3 py-2 bg-slate-900 text-slate-100 font-mono border border-slate-800 rounded-xl text-xs h-28 leading-relaxed"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <input
                  type="text"
                  id="vault-form-desc"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="What this prompt achieves..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Example Output Description / Result
                </label>
                <input
                  type="text"
                  id="vault-form-example-output"
                  value={formExampleOutput}
                  onChange={(e) => setFormExampleOutput(e.target.value)}
                  placeholder="Emma hugging a piglet in a sunny barn..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Related Series</label>
                  <input
                    type="text"
                    id="vault-form-series"
                    value={formRelatedSeries}
                    onChange={(e) => setFormRelatedSeries(e.target.value)}
                    placeholder="Emma Series"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Related Theme</label>
                  <input
                    type="text"
                    id="vault-form-theme"
                    value={formRelatedTheme}
                    onChange={(e) => setFormRelatedTheme(e.target.value)}
                    placeholder="Farm"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Product Type</label>
                  <input
                    type="text"
                    id="vault-form-product-type"
                    value={formRelatedProductType}
                    onChange={(e) => setFormRelatedProductType(e.target.value)}
                    placeholder="Story Book"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Tags (Comma Separated)</label>
                <input
                  type="text"
                  id="vault-form-tags"
                  value={formTags}
                  onChange={(e) => setFormTags(e.target.value)}
                  placeholder="3D, Pixar, Emma, Midjourney"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Testing Notes</label>
                <textarea
                  id="vault-form-notes"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Best Midjourney v6 parameters, seed consistency observations..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl h-16"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  id="cancel-vault-form-btn"
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setIsEditingModalOpen(false);
                  }}
                  className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="submit-vault-form-btn"
                  className="px-5 py-2 font-bold bg-purple-600 hover:bg-purple-500 text-white rounded-xl shadow-xs"
                >
                  Save Prompt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
