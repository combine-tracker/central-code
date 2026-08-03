import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Settings,
  Search,
  Plus,
  Copy,
  Check,
  Edit2,
  Trash2,
  Download,
  Upload,
  RefreshCw,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  X,
  Bot,
  Tag,
  FileText,
  Save,
  HardDrive,
  Info,
  Sliders,
  FolderArchive,
  Layers,
  Wand2,
  Star,
  Zap,
  BookOpen,
  Terminal,
  Compass,
  Layout,
  Workflow,
  HelpCircle,
  Lightbulb,
  Award,
  Layers3,
  ShieldCheck,
  Globe,
  Flame,
  Filter,
} from 'lucide-react';
import {
  DetailedAITool,
  DIRECTORY_CATEGORIES,
  COMPREHENSIVE_FREE_AI_DIRECTORY,
  AI_WORKFLOW_COMBINATIONS,
  TOP_RECOMMENDED_BY_CATEGORY,
} from '../data/aiDirectoryData';
import {
  PromptTemplate,
  PROMPT_TOPICS,
  DEFAULT_PROMPT_LIBRARY,
} from '../data/promptLibraryData';
import {
  subscribeDigitalResources,
  saveDigitalResourceToFirestore,
  deleteDigitalResourceFromFirestore,
  resetDigitalResourcesInFirestore,
  seedFirestoreIfEmpty,
} from '../services/firestore';

export const normalizeCat = (cat: string): string => {
  if (!cat) return '';
  return cat
    .replace(/[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]|[\u{1F600}-\u{1F64F}]|[\u{1F680}-\u{1F6FF}]/gu, '')
    .trim()
    .toLowerCase();
};

export const isCategoryMatch = (toolCat: string, filterCat: string): boolean => {
  if (!filterCat || filterCat === 'All') return true;
  if (!toolCat) return false;

  const categories = toolCat.split(/[,|/]/).map((c) => c.trim()).filter(Boolean);
  return categories.some((cat) => {
    if (cat === filterCat) return true;

    const normTool = normalizeCat(cat);
    const normFilter = normalizeCat(filterCat);

    if (normTool === normFilter) return true;

    if (normTool.length >= 3 && normFilter.length >= 3) {
      if (normTool.includes(normFilter) || normFilter.includes(normTool)) return true;
    }
    return false;
  });
};

export function DigitalResources() {
  const [activeSubTab, setActiveSubTab] = useState<'ai-directory' | 'prompts' | 'workflows' | 'settings'>('ai-directory');

  // Directory Data State - synced with Firebase Firestore in realtime
  const [aiTools, setAiTools] = useState<DetailedAITool[]>(COMPREHENSIVE_FREE_AI_DIRECTORY);

  // Firestore Sync State
  const [autoBackupEnabled, setAutoBackupEnabled] = useState<boolean>(true);
  const [lastBackupTime, setLastBackupTime] = useState<string>(
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('All');
  const [categorySearchQuery, setCategorySearchQuery] = useState('');

  // Prompt Library State
  const [promptList, setPromptList] = useState<PromptTemplate[]>(DEFAULT_PROMPT_LIBRARY);
  const [selectedPromptTopic, setSelectedPromptTopic] = useState<string>('All');
  const [promptSearchQuery, setPromptSearchQuery] = useState('');
  const [copiedPromptId, setCopiedPromptId] = useState<string | null>(null);

  // Prompt Modal Form State
  const [isPromptModalOpen, setIsPromptModalOpen] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState<PromptTemplate | null>(null);
  const [promptFormTopic, setPromptFormTopic] = useState<string>(PROMPT_TOPICS[0]);
  const [promptFormTitle, setPromptFormTitle] = useState('');
  const [promptFormAudience, setPromptFormAudience] = useState('');
  const [promptFormLevel, setPromptFormLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');
  const [promptFormDescription, setPromptFormDescription] = useState('');
  const [promptFormText, setPromptFormText] = useState('');
  const [promptFormVariables, setPromptFormVariables] = useState('');
  const [promptFormTags, setPromptFormTags] = useState('');

  // Expanded Tool Cards & Selected Tool Modal
  const [expandedToolIds, setExpandedToolIds] = useState<Record<string, boolean>>({
    'ai-dir-1': true,
  });
  const [viewingDetailTool, setViewingDetailTool] = useState<DetailedAITool | null>(null);

  // Form / Add / Edit Modal State
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingTool, setEditingTool] = useState<DetailedAITool | null>(null);

  // Form Fields State
  const [formName, setFormName] = useState('');
  const [formWebsite, setFormWebsite] = useState('');
  const [formCategory, setFormCategory] = useState<string>(DIRECTORY_CATEGORIES[0]);
  const [formCustomCategory, setFormCustomCategory] = useState('');
  const [formWhatItDoes, setFormWhatItDoes] = useState('');
  const [formStrengths, setFormStrengths] = useState('');
  const [formUseCases, setFormUseCases] = useState('');
  const [formFreePlan, setFormFreePlan] = useState('');
  const [formBestFeatures, setFormBestFeatures] = useState('');
  const [formAdvantages, setFormAdvantages] = useState('');
  const [formLimitations, setFormLimitations] = useState('');
  const [formRecommendedFor, setFormRecommendedFor] = useState('');
  const [formPromptBeginner, setFormPromptBeginner] = useState('');
  const [formPromptIntermediate, setFormPromptIntermediate] = useState('');
  const [formPromptAdvanced, setFormPromptAdvanced] = useState('');
  const [formTips, setFormTips] = useState('');
  const [formAlternatives, setFormAlternatives] = useState('');

  // Status Toast & Copy State
  const [statusMessage, setStatusMessage] = useState('');
  const [copiedPromptKey, setCopiedPromptKey] = useState<string | null>(null);

  // Subscribe to Realtime Firestore DigitalResources Collection
  useEffect(() => {
    seedFirestoreIfEmpty();

    const unsubscribe = subscribeDigitalResources((resources) => {
      if (resources && resources.length > 0) {
        const firestoreMap = new Map(resources.map((r) => [r.id, r]));
        const mergedList = resources.map((r) => {
          const defaultTool = COMPREHENSIVE_FREE_AI_DIRECTORY.find((d) => d.id === r.id);
          if (defaultTool && defaultTool.category) {
            if (defaultTool.category.includes('General AI Assistants') && !r.category.includes('General AI Assistants')) {
              return { ...r, category: `${r.category}, ${defaultTool.category}` };
            }
          }
          return r;
        });

        COMPREHENSIVE_FREE_AI_DIRECTORY.forEach((defaultTool) => {
          if (!firestoreMap.has(defaultTool.id)) {
            mergedList.push(defaultTool);
          }
        });

        setAiTools(mergedList);
      } else {
        setAiTools(COMPREHENSIVE_FREE_AI_DIRECTORY);
      }
      setLastBackupTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    });

    return () => unsubscribe();
  }, []);

  const showStatus = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(''), 3500);
  };

  const handleCopyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPromptKey(key);
    setTimeout(() => setCopiedPromptKey(null), 2000);
  };

  const handleCopyPromptText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPromptId(id);
    setTimeout(() => setCopiedPromptId(null), 2000);
  };

  const openPromptModal = (prompt?: PromptTemplate) => {
    if (prompt) {
      setEditingPrompt(prompt);
      setPromptFormTopic(prompt.topic);
      setPromptFormTitle(prompt.title);
      setPromptFormAudience(prompt.targetAudience || '');
      setPromptFormLevel(prompt.level);
      setPromptFormDescription(prompt.description);
      setPromptFormText(prompt.promptText);
      setPromptFormVariables((prompt.variables || []).join(', '));
      setPromptFormTags((prompt.tags || []).join(', '));
    } else {
      setEditingPrompt(null);
      setPromptFormTopic(selectedPromptTopic !== 'All' ? selectedPromptTopic : PROMPT_TOPICS[0]);
      setPromptFormTitle('');
      setPromptFormAudience('');
      setPromptFormLevel('Intermediate');
      setPromptFormDescription('');
      setPromptFormText('');
      setPromptFormVariables('');
      setPromptFormTags('');
    }
    setIsPromptModalOpen(true);
  };

  const closePromptModal = () => {
    setIsPromptModalOpen(false);
    setEditingPrompt(null);
  };

  const handleSavePrompt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptFormTitle.trim() || !promptFormText.trim()) {
      alert('Please enter a Prompt Title and Prompt Text.');
      return;
    }

    const parseList = (str: string) =>
      str
        .split(/[,;\n]/)
        .map((s) => s.trim())
        .filter(Boolean);

    const newPrompt: PromptTemplate = {
      id: editingPrompt ? editingPrompt.id : `prompt-custom-${Date.now()}`,
      topic: promptFormTopic,
      title: promptFormTitle.trim(),
      targetAudience: promptFormAudience.trim(),
      level: promptFormLevel,
      description: promptFormDescription.trim(),
      promptText: promptFormText.trim(),
      variables: parseList(promptFormVariables),
      tags: parseList(promptFormTags),
    };

    if (editingPrompt) {
      setPromptList((prev) => prev.map((p) => (p.id === editingPrompt.id ? newPrompt : p)));
      showStatus('Prompt template updated!');
    } else {
      setPromptList((prev) => [newPrompt, ...prev]);
      showStatus('New prompt template created!');
    }

    closePromptModal();
  };

  const handleDeletePrompt = (id: string) => {
    if (confirm('Are you sure you want to delete this prompt template?')) {
      setPromptList((prev) => prev.filter((p) => p.id !== id));
      showStatus('Prompt template deleted.');
    }
  };

  const toggleExpandTool = (id: string) => {
    setExpandedToolIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Open Form Modal
  const openFormModal = (tool?: DetailedAITool) => {
    if (tool) {
      setEditingTool(tool);
      setFormName(tool.name);
      setFormWebsite(tool.officialWebsite || '');
      setFormCategory(tool.category);
      setFormCustomCategory('');
      setFormWhatItDoes(tool.description.whatItDoes || '');
      setFormStrengths((tool.description.primaryStrengths || []).join(', '));
      setFormUseCases((tool.description.typicalUseCases || []).join(', '));
      setFormFreePlan(tool.freePlanInfo || '');
      setFormBestFeatures((tool.bestFeatures || []).join(', '));
      setFormAdvantages((tool.advantages || []).join(', '));
      setFormLimitations((tool.limitations || []).join(', '));
      setFormRecommendedFor(tool.recommendedFor || '');
      setFormPromptBeginner(tool.examplePrompts.beginner || '');
      setFormPromptIntermediate(tool.examplePrompts.intermediate || '');
      setFormPromptAdvanced(tool.examplePrompts.advanced || '');
      setFormTips((tool.tipsAndBestPractices || []).join('\n'));
      setFormAlternatives((tool.alternativeTools || []).join(', '));
    } else {
      setEditingTool(null);
      setFormName('');
      setFormWebsite('');
      setFormCategory(DIRECTORY_CATEGORIES[0]);
      setFormCustomCategory('');
      setFormWhatItDoes('');
      setFormStrengths('');
      setFormUseCases('');
      setFormFreePlan('');
      setFormBestFeatures('');
      setFormAdvantages('');
      setFormLimitations('');
      setFormRecommendedFor('');
      setFormPromptBeginner('');
      setFormPromptIntermediate('');
      setFormPromptAdvanced('');
      setFormTips('');
      setFormAlternatives('');
    }
    setIsFormModalOpen(true);
  };

  const closeFormModal = () => {
    setIsFormModalOpen(false);
    setEditingTool(null);
  };

  // Save Tool Form Handler
  const handleSaveTool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      alert('Please enter an AI Tool Name.');
      return;
    }

    const categoryToSave =
      formCategory === 'Custom' ? formCustomCategory.trim() || '🧠 General AI Assistants' : formCategory;

    const parseList = (str: string) =>
      str
        .split(/[,;\n]/)
        .map((s) => s.trim())
        .filter(Boolean);

    const parseLines = (str: string) =>
      str
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

    const updatedToolData: DetailedAITool = {
      id: editingTool ? editingTool.id : `ai-custom-${Date.now()}`,
      name: formName.trim(),
      officialWebsite: formWebsite.trim() || 'https://ai.google.com',
      category: categoryToSave,
      description: {
        whatItDoes: formWhatItDoes.trim() || 'No description provided.',
        primaryStrengths: parseList(formStrengths),
        typicalUseCases: parseList(formUseCases),
      },
      freePlanInfo: formFreePlan.trim() || 'Free tier available.',
      bestFeatures: parseList(formBestFeatures),
      advantages: parseList(formAdvantages),
      limitations: parseList(formLimitations),
      recommendedFor: formRecommendedFor.trim() || 'General users',
      examplePrompts: {
        beginner: formPromptBeginner.trim() || 'Provide a brief summary of the main features.',
        intermediate: formPromptIntermediate.trim() || 'Act as an expert assistant and provide a structured plan.',
        advanced: formPromptAdvanced.trim() || 'Analyze the context in detail and produce structured JSON output.',
      },
      tipsAndBestPractices: parseLines(formTips),
      alternativeTools: parseList(formAlternatives),
      createdAt: editingTool ? editingTool.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      await saveDigitalResourceToFirestore(updatedToolData);
      if (editingTool) {
        showStatus(`Updated "${updatedToolData.name}" in Firestore.`);
      } else {
        setExpandedToolIds((prev) => ({ ...prev, [updatedToolData.id]: true }));
        showStatus(`Added "${updatedToolData.name}" to Firestore directory.`);
      }
    } catch (err) {
      console.error('Failed to save resource to Firestore:', err);
      showStatus('Error saving tool to Firestore.');
    }

    closeFormModal();
  };

  const handleDeleteTool = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to remove "${name}" from your AI directory?`)) {
      try {
        await deleteDigitalResourceFromFirestore(id);
        showStatus(`Deleted "${name}" from Firestore.`);
      } catch (err) {
        console.error('Failed to delete tool from Firestore:', err);
        showStatus('Error deleting tool from Firestore.');
      }
    }
  };

  // Settings Export / Import
  const handleExportJSON = () => {
    const dataStr = JSON.stringify(aiTools, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `digital_resources_ai_directory_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showStatus('Exported complete AI Directory database to JSON.');
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            await saveDigitalResourceToFirestore(item);
          }
          showStatus(`Imported ${parsed.length} AI tools into Firestore.`);
        } else {
          alert('Invalid JSON file format. Expected an array of AI tool objects.');
        }
      } catch (err) {
        alert('Failed to parse JSON file or save to Firestore.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleResetDefaults = async () => {
    if (confirm('Reset AI Directory to default curated toolset in Firestore? Custom modifications will be replaced.')) {
      try {
        await resetDigitalResourcesInFirestore();
        showStatus('AI Directory reset to master database defaults in Firestore.');
      } catch (err) {
        console.error('Failed to reset Firestore AI directory:', err);
        showStatus('Error resetting AI directory in Firestore.');
      }
    }
  };

  // Categories Filter Setup
  const uniqueCategoryMap = new Map<string, string>();
  DIRECTORY_CATEGORIES.forEach((cat) => {
    const norm = normalizeCat(cat);
    if (norm && !uniqueCategoryMap.has(norm)) {
      uniqueCategoryMap.set(norm, cat);
    }
  });

  aiTools.forEach((t) => {
    if (t.category) {
      const norm = normalizeCat(t.category);
      if (norm && !uniqueCategoryMap.has(norm)) {
        uniqueCategoryMap.set(norm, t.category);
      }
    }
  });

  const combinedCategoryList: string[] = ['All', ...Array.from(uniqueCategoryMap.values())];

  const filteredCategoryList = combinedCategoryList.filter((cat) =>
    !categorySearchQuery || cat.toLowerCase().includes(categorySearchQuery.toLowerCase().trim())
  );

  const getCategoryCount = (catName: string) => {
    if (catName === 'All') return aiTools.length;
    return aiTools.filter((t) => isCategoryMatch(t.category, catName)).length;
  };

  const filteredTools = aiTools.filter((tool) => {
    const matchesCategory = isCategoryMatch(tool.category, selectedCategoryFilter);
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      tool.name.toLowerCase().includes(q) ||
      tool.category.toLowerCase().includes(q) ||
      (tool.officialWebsite && tool.officialWebsite.toLowerCase().includes(q)) ||
      (tool.description?.whatItDoes && tool.description.whatItDoes.toLowerCase().includes(q)) ||
      (tool.description?.primaryStrengths && tool.description.primaryStrengths.some((s) => s.toLowerCase().includes(q))) ||
      (tool.description?.typicalUseCases && tool.description.typicalUseCases.some((u) => u.toLowerCase().includes(q))) ||
      (tool.bestFeatures && tool.bestFeatures.some((f) => f.toLowerCase().includes(q))) ||
      (tool.advantages && tool.advantages.some((a) => a.toLowerCase().includes(q))) ||
      (tool.recommendedFor && tool.recommendedFor.toLowerCase().includes(q)) ||
      (tool.examplePrompts?.beginner && tool.examplePrompts.beginner.toLowerCase().includes(q)) ||
      (tool.examplePrompts?.intermediate && tool.examplePrompts.intermediate.toLowerCase().includes(q)) ||
      (tool.examplePrompts?.advanced && tool.examplePrompts.advanced.toLowerCase().includes(q));

    return matchesCategory && matchesSearch;
  });

  const filteredPrompts = promptList.filter((prompt) => {
    const matchesTopic = selectedPromptTopic === 'All' || prompt.topic === selectedPromptTopic;
    const q = promptSearchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      prompt.title.toLowerCase().includes(q) ||
      prompt.topic.toLowerCase().includes(q) ||
      prompt.description.toLowerCase().includes(q) ||
      prompt.promptText.toLowerCase().includes(q) ||
      (prompt.tags && prompt.tags.some((t) => t.toLowerCase().includes(q)));

    return matchesTopic && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gradient-to-br dark:from-slate-950 dark:via-indigo-950/40 dark:to-slate-900 text-slate-900 dark:text-slate-100 p-3 sm:p-6 lg:p-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Sleek Minimal Header */}
        <div className="flex items-center justify-between gap-3 pb-2 border-b border-slate-200 dark:border-slate-800">
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2 font-outfit">
            <Wand2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span>AI Tools & Prompt Directory</span>
          </h1>
          <button
            type="button"
            id="digital-resources-add-ai-btn"
            onClick={() => openFormModal()}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold text-xs shadow-md transition-all active:scale-95 shrink-0 cursor-pointer min-h-[40px]"
          >
            <Plus className="w-4 h-4" />
            <span>Add AI Tool</span>
          </button>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2 bg-white dark:bg-slate-900/90 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800/90 shadow-xs flex-wrap">
            <button
              type="button"
              id="subtab-ai-directory-btn"
              onClick={() => setActiveSubTab('ai-directory')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all min-h-[44px] ${
                activeSubTab === 'ai-directory'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/80'
              }`}
            >
              <Bot className="w-4 h-4 text-amber-500 dark:text-amber-300" />
              <span>AI Directory</span>
              <span className="ml-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/20 text-slate-700 dark:text-white text-[11px]">
                {aiTools.length}
              </span>
            </button>

            <button
              type="button"
              id="subtab-prompts-btn"
              onClick={() => setActiveSubTab('prompts')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all min-h-[44px] ${
                activeSubTab === 'prompts'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/80'
              }`}
            >
              <FileText className="w-4 h-4 text-sky-500 dark:text-sky-400" />
              <span>Prompt Library</span>
              <span className="ml-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/20 text-slate-700 dark:text-white text-[11px]">
                {promptList.length}
              </span>
            </button>

            <button
              type="button"
              id="subtab-workflows-btn"
              onClick={() => setActiveSubTab('workflows')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all min-h-[44px] ${
                activeSubTab === 'workflows'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/80'
              }`}
            >
              <Workflow className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
              <span>Workflows & Top Picks</span>
            </button>

            <button
              type="button"
              id="subtab-settings-btn"
              onClick={() => setActiveSubTab('settings')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all min-h-[44px] ${
                activeSubTab === 'settings'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/80'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </button>
          </div>

          {statusMessage && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-100 dark:bg-emerald-950/80 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold rounded-xl animate-fadeIn">
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{statusMessage}</span>
            </div>
          )}
        </div>

        {/* SUBTAB 1: AI DIRECTORY (VERTICAL SIDEBAR + TOOLS GRID) */}
        {activeSubTab === 'ai-directory' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
            {/* Left Column: Vertical Category List / Sidebar */}
            <div className="lg:col-span-1 bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 dark:backdrop-blur-md sticky top-6 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <h3 className="font-bold text-xs sm:text-sm text-slate-800 dark:text-slate-100">
                    Categories ({combinedCategoryList.length - 1})
                  </h3>
                </div>
                {selectedCategoryFilter !== 'All' && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategoryFilter('All')}
                    className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline font-bold"
                  >
                    Reset
                  </button>
                )}
              </div>

              {/* Category Search Input */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 dark:text-slate-500 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search categories..."
                  value={categorySearchQuery}
                  onChange={(e) => setCategorySearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {/* Vertical Scrollable Category List */}
              <div className="space-y-1 max-h-[600px] overflow-y-auto pr-1 custom-scrollbar">
                {filteredCategoryList.map((cat) => {
                  const isSelected = selectedCategoryFilter === cat;
                  const count = getCategoryCount(cat);

                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategoryFilter(cat)}
                      className={`w-full text-left flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                        isSelected
                          ? 'bg-gradient-to-r from-indigo-600 to-purple-600 border border-indigo-400 text-white shadow-md'
                          : 'bg-slate-50 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800/80 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span className="truncate pr-2">{cat}</span>
                      <span
                        className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Column: AI Tools List */}
            <div className="lg:col-span-3 space-y-5">
              {/* Search Toolbar */}
              <div className="bg-white dark:bg-slate-900/90 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 dark:backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
                <div className="relative flex-1 w-full">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    id="ai-directory-search-input"
                    placeholder="Search AI name, description, prompts, or recommendation..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto justify-between sm:justify-end">
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    Showing <strong className="text-slate-900 dark:text-white">{filteredTools.length}</strong> tools
                  </span>
                  <button
                    type="button"
                    id="ai-directory-new-tool-btn"
                    onClick={() => openFormModal()}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all shrink-0 min-h-[40px]"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add AI Tool</span>
                  </button>
                </div>
              </div>

              {/* Active Category Filter Banner */}
              {selectedCategoryFilter !== 'All' && (
                <div className="flex flex-wrap items-center justify-between gap-2 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/80 px-4 py-2.5 rounded-2xl text-xs text-indigo-900 dark:text-indigo-200 shadow-xs">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Filter className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    <span className="text-slate-600 dark:text-slate-400 font-medium">Category Filter:</span>
                    <span className="font-bold text-indigo-900 dark:text-white bg-indigo-100 dark:bg-indigo-900/80 px-2.5 py-0.5 rounded-lg border border-indigo-300 dark:border-indigo-700">
                      {selectedCategoryFilter}
                    </span>
                    <span className="text-indigo-700 dark:text-indigo-300 font-medium">
                      ({filteredTools.length} {filteredTools.length === 1 ? 'tool' : 'tools'})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCategoryFilter('All')}
                    className="flex items-center gap-1 text-[11px] font-bold text-indigo-700 dark:text-indigo-300 hover:text-indigo-900 dark:hover:text-white bg-indigo-100 dark:bg-indigo-900/50 hover:bg-indigo-200 dark:hover:bg-indigo-900 px-3 py-1 rounded-xl border border-indigo-300 dark:border-indigo-800/80 transition-all shrink-0"
                  >
                    <span>Show All Categories</span>
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* AI Tools List */}
              {filteredTools.length === 0 ? (
                <div className="bg-white dark:bg-slate-900/80 border border-dashed border-slate-300 dark:border-slate-800 rounded-3xl p-10 text-center space-y-3 shadow-xs">
                  <Bot className="w-10 h-10 text-indigo-600 dark:text-indigo-400 mx-auto" />
                  <h3 className="font-bold text-base text-slate-800 dark:text-slate-200">No AI Tools Matched</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                    {selectedCategoryFilter !== 'All'
                      ? `No tools found in "${selectedCategoryFilter}"${searchQuery ? ` matching "${searchQuery}"` : ''}.`
                      : 'Try adjusting your search query or choosing a different category from the sidebar.'}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                    {selectedCategoryFilter !== 'All' && (
                      <button
                        type="button"
                        onClick={() => setSelectedCategoryFilter('All')}
                        className="px-3.5 py-2 bg-indigo-50 dark:bg-indigo-950 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 hover:text-indigo-900 dark:hover:text-white font-bold text-xs rounded-xl transition-all"
                      >
                        Reset Category Filter
                      </button>
                    )}
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl transition-all"
                      >
                        Clear Search Query
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openFormModal()}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-bold text-xs rounded-xl shadow-xs hover:bg-indigo-700 transition-all"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add New Entry</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                {filteredTools.map((tool) => {
                  const isExpanded = !!expandedToolIds[tool.id];

                  return (
                    <div
                      key={tool.id}
                      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all overflow-hidden"
                    >
                      {/* Tool Header Summary */}
                      <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/80 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800/80">
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white shrink-0 shadow-sm mt-0.5">
                            <Bot className="w-5 h-5 text-amber-300" />
                          </div>

                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-slate-100 tracking-tight">
                                {tool.name}
                              </h3>
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                                {tool.category}
                              </span>
                              {tool.officialWebsite && (
                                <a
                                  href={tool.officialWebsite}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                                >
                                  <span>Website</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                              {tool.description.whatItDoes}
                            </p>
                          </div>
                        </div>

                        {/* Controls */}
                        <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-200 dark:border-slate-800">
                          <button
                            type="button"
                            onClick={() => setViewingDetailTool(tool)}
                            className="px-3 py-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900 border border-indigo-200 dark:border-indigo-800 rounded-xl transition-all min-h-[40px] flex items-center gap-1.5"
                          >
                            <Info className="w-3.5 h-3.5" />
                            <span>Full Details</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => openFormModal(tool)}
                            title="Edit Tool"
                            className="p-2 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteTool(tool.id, tool.name)}
                            title="Delete Tool"
                            className="p-2 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleExpandTool(tool.id)}
                            className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all min-h-[40px]"
                          >
                            <span>{isExpanded ? 'Collapse' : 'Quick View'}</span>
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Expanded Quick View Body */}
                      {isExpanded && (
                        <div className="p-4 sm:p-6 space-y-5 bg-slate-50/50 dark:bg-slate-900/90 border-t border-slate-200 dark:border-slate-800 animate-fadeIn">
                          {/* Quick Info Grid */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-3.5 bg-white dark:bg-slate-950/80 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                              <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider block flex items-center gap-1">
                                <Zap className="w-3.5 h-3.5" /> Free Plan Info
                              </span>
                              <p className="text-xs text-slate-700 dark:text-slate-300">{tool.freePlanInfo}</p>
                            </div>

                            <div className="p-3.5 bg-white dark:bg-slate-950/80 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                              <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block flex items-center gap-1">
                                <Award className="w-3.5 h-3.5" /> Recommended For
                              </span>
                              <p className="text-xs text-slate-700 dark:text-slate-300">{tool.recommendedFor}</p>
                            </div>
                          </div>

                          {/* Features & Advantages */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1">
                                <ShieldCheck className="w-3.5 h-3.5" /> Best Features & Advantages:
                              </span>
                              <ul className="list-disc list-inside text-xs text-slate-700 dark:text-slate-300 space-y-1">
                                {tool.bestFeatures.slice(0, 3).map((feat, idx) => (
                                  <li key={idx}>{feat}</li>
                                ))}
                              </ul>
                            </div>

                            <div className="space-y-1.5">
                              <span className="text-xs font-bold text-rose-700 dark:text-rose-300 flex items-center gap-1">
                                <Info className="w-3.5 h-3.5" /> Key Limitations:
                              </span>
                              <ul className="list-disc list-inside text-xs text-slate-700 dark:text-slate-300 space-y-1">
                                {tool.limitations.slice(0, 3).map((lim, idx) => (
                                  <li key={idx}>{lim}</li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          {/* Example Prompts Snippets */}
                          <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800/80">
                            <div className="flex items-center justify-between">
                              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                                <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                                <span>Example Prompts (Beginner, Intermediate, Advanced)</span>
                              </h4>
                            </div>

                            <div className="grid grid-cols-1 gap-3">
                              {/* Beginner Prompt */}
                              <div className="p-3 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800/80 space-y-1">
                                <div className="flex items-center justify-between">
                                  <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                                    Beginner Prompt
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopyText(
                                        `${tool.id}-beg`,
                                        tool.examplePrompts.beginner
                                      )
                                    }
                                    className="text-[10px] px-2 py-0.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-md font-bold"
                                  >
                                    {copiedPromptKey === `${tool.id}-beg` ? 'Copied!' : 'Copy'}
                                  </button>
                                </div>
                                <p className="text-[11px] font-mono text-slate-800 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 p-2 rounded-lg border border-slate-200 dark:border-slate-800/60 whitespace-pre-wrap">
                                  {tool.examplePrompts.beginner}
                                </p>
                              </div>

                              {/* Intermediate Prompt */}
                              <div className="p-3 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800/80 space-y-1">
                                <div className="flex items-center justify-between">
                                  <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                                    Intermediate Prompt
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopyText(
                                        `${tool.id}-int`,
                                        tool.examplePrompts.intermediate
                                      )
                                    }
                                    className="text-[10px] px-2 py-0.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-md font-bold"
                                  >
                                    {copiedPromptKey === `${tool.id}-int` ? 'Copied!' : 'Copy'}
                                  </button>
                                </div>
                                <p className="text-[11px] font-mono text-slate-800 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 p-2 rounded-lg border border-slate-200 dark:border-slate-800/60 whitespace-pre-wrap">
                                  {tool.examplePrompts.intermediate}
                                </p>
                              </div>

                              {/* Advanced Prompt */}
                              <div className="p-3 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800/80 space-y-1">
                                <div className="flex items-center justify-between">
                                  <span className="text-[11px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider">
                                    Advanced Prompt
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopyText(
                                        `${tool.id}-adv`,
                                        tool.examplePrompts.advanced
                                      )
                                    }
                                    className="text-[10px] px-2 py-0.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-md font-bold"
                                  >
                                    {copiedPromptKey === `${tool.id}-adv` ? 'Copied!' : 'Copy'}
                                  </button>
                                </div>
                                <p className="text-[11px] font-mono text-slate-800 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 p-2 rounded-lg border border-slate-200 dark:border-slate-800/60 whitespace-pre-wrap">
                                  {tool.examplePrompts.advanced}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

        {/* SUBTAB: PROMPT LIBRARY */}
        {activeSubTab === 'prompts' && (
          <div className="space-y-6 animate-fadeIn">
            {/* Header Search & Add Prompt Bar */}
            <div className="bg-white dark:bg-slate-900/90 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 dark:backdrop-blur-md">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    id="prompt-library-search-input"
                    placeholder="Search prompt templates by topic, title, prompt text, or keywords (e.g., Resume, Cover Letter)..."
                    value={promptSearchQuery}
                    onChange={(e) => setPromptSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                  {promptSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setPromptSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  id="add-prompt-template-btn"
                  onClick={() => openPromptModal()}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all shrink-0 min-h-[44px]"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Prompt Template</span>
                </button>
              </div>
            </div>

            {/* Vertical Topics Sidebar + Main Prompts Area */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
              {/* Left Column: Vertical Topic Sidebar */}
              <div className="lg:col-span-1 bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 dark:backdrop-blur-md sticky top-6 shadow-xs">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-sky-500 dark:text-sky-400" />
                    <h3 className="font-bold text-xs sm:text-sm text-slate-800 dark:text-slate-100">
                      Topics ({PROMPT_TOPICS.length})
                    </h3>
                  </div>
                  {selectedPromptTopic !== 'All' && (
                    <button
                      type="button"
                      onClick={() => setSelectedPromptTopic('All')}
                      className="text-[11px] text-sky-600 dark:text-sky-400 hover:underline font-bold"
                    >
                      Reset
                    </button>
                  )}
                </div>

                <div className="space-y-1 max-h-[600px] overflow-y-auto pr-1 custom-scrollbar">
                  <button
                    type="button"
                    onClick={() => setSelectedPromptTopic('All')}
                    className={`w-full text-left flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      selectedPromptTopic === 'All'
                        ? 'bg-gradient-to-r from-sky-600 to-indigo-600 border border-sky-400 text-white shadow-md'
                        : 'bg-slate-50 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800/80 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span>All Topics</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                      {promptList.length}
                    </span>
                  </button>

                  {PROMPT_TOPICS.map((topic) => {
                    const isSelected = selectedPromptTopic === topic;
                    const topicCount = promptList.filter((p) => p.topic === topic).length;

                    return (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => setSelectedPromptTopic(topic)}
                        className={`w-full text-left flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                          isSelected
                            ? 'bg-gradient-to-r from-sky-600 to-indigo-600 border border-sky-400 text-white shadow-md'
                            : 'bg-slate-50 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800/80 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <span className="truncate pr-2">{topic}</span>
                        <span
                          className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {topicCount}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Prompt Cards Grid */}
              <div className="lg:col-span-3 space-y-4">
                {filteredPrompts.length === 0 ? (
                  <div className="bg-white dark:bg-slate-900/80 border border-dashed border-slate-300 dark:border-slate-800 rounded-3xl p-10 text-center space-y-3 shadow-xs">
                    <FileText className="w-10 h-10 text-sky-500 dark:text-sky-400 mx-auto" />
                    <h3 className="font-bold text-base text-slate-800 dark:text-slate-200">No Prompts Found</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                      Try selecting a different topic or adjusting your prompt search terms.
                    </p>
                    <button
                      type="button"
                      onClick={() => openPromptModal()}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 text-white font-bold text-xs rounded-xl shadow-xs hover:bg-sky-700 transition-all"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Create Custom Prompt</span>
                    </button>
                  </div>
                ) : (
                  filteredPrompts.map((prompt) => (
                    <div
                      key={prompt.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-sky-500/40 rounded-2xl p-5 space-y-3.5 transition-all shadow-sm group"
                    >
                      {/* Prompt Card Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2.5 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800/80 text-[11px] font-bold">
                              {prompt.topic}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold border ${
                                prompt.level === 'Beginner'
                                  ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                                  : prompt.level === 'Intermediate'
                                  ? 'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                                  : 'bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800'
                              }`}
                            >
                              {prompt.level} Level
                            </span>
                          </div>
                          <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100 group-hover:text-sky-600 dark:group-hover:text-sky-300 transition-colors">
                            {prompt.title}
                          </h3>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleCopyPromptText(prompt.id, prompt.promptText)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all min-h-[36px]"
                          >
                            {copiedPromptId === prompt.id ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Copied!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy Prompt</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => openPromptModal(prompt)}
                            className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all"
                            title="Edit Prompt"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePrompt(prompt.id)}
                            className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-slate-800 rounded-lg transition-all"
                            title="Delete Prompt"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Description & Target Audience */}
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{prompt.description}</p>
                      {prompt.targetAudience && (
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">Target Audience:</span>
                          <span>{prompt.targetAudience}</span>
                        </div>
                      )}

                      {/* Prompt Text Box */}
                      <div className="relative bg-slate-50 dark:bg-slate-950 rounded-xl p-3.5 border border-slate-200 dark:border-slate-800 font-mono text-xs text-sky-900 dark:text-sky-200/90 leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto custom-scrollbar">
                        {prompt.promptText}
                      </div>

                      {/* Variables & Tags */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-200 dark:border-slate-800/80">
                        {prompt.variables && prompt.variables.length > 0 && (
                          <div className="flex items-center gap-1.5 flex-wrap text-[10px]">
                            <span className="text-slate-500 dark:text-slate-400 font-bold">Variables to replace:</span>
                            {prompt.variables.map((v, i) => (
                              <span
                                key={i}
                                className="px-2 py-0.5 rounded-md bg-amber-50 dark:bg-slate-800 text-amber-800 dark:text-amber-300 font-mono border border-amber-200 dark:border-slate-700"
                              >
                                {v}
                              </span>
                            ))}
                          </div>
                        )}
                        {prompt.tags && prompt.tags.length > 0 && (
                          <div className="flex items-center gap-1 flex-wrap text-[10px]">
                            {prompt.tags.map((t, i) => (
                              <span key={i} className="text-slate-400 dark:text-slate-500">
                                #{t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* SUBTAB 2: WORKFLOWS & TOP PICKS */}
        {activeSubTab === 'workflows' && (
          <div className="space-y-8 animate-fadeIn">
            {/* Top 10 Overall Card */}
            <div className="bg-white dark:bg-slate-900/90 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md space-y-6">
              <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-500/20 border border-amber-300 dark:border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-bold mb-2">
                  <Star className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                  <span>Curated Rankings</span>
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <span>Top 10 Best Overall Free AI Tools</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Selected for exceptional utility, generous free tier limits, and high-impact outputs.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {TOP_RECOMMENDED_BY_CATEGORY.top10Overall.map((item) => (
                  <div
                    key={item.rank}
                    className="p-4 bg-slate-50 dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-start gap-3 hover:border-indigo-400 dark:hover:border-indigo-800 transition-all"
                  >
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                      #{item.rank}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900 dark:text-slate-100">{item.name}</span>
                        <span className="px-2 py-0.2 rounded-full text-[10px] font-semibold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-400">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{item.reason}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Best AI by Target Audience / Role */}
            <div className="bg-white dark:bg-slate-900/90 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md space-y-6">
              <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Award className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <span>Best AI Recommendations by Role</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Tailored AI recommendations optimized for specific tasks and specialized goals.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {TOP_RECOMMENDED_BY_CATEGORY.bestForRoles.map((role, idx) => (
                  <div
                    key={idx}
                    className="p-4 bg-slate-50 dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2"
                  >
                    <span className="text-xs font-bold text-amber-700 dark:text-amber-400 block">{role.role}</span>
                    <span className="text-sm font-extrabold text-indigo-700 dark:text-indigo-300 block">
                      {role.topTool}
                    </span>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{role.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Complete Workflows */}
            <div className="bg-white dark:bg-slate-900/90 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md space-y-6">
              <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Workflow className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <span>Best AI Combinations for Complete Workflows</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Recommended multi-tool pipelines where AI tools complement one another to achieve end-to-end results.
                </p>
              </div>

              <div className="space-y-6">
                {AI_WORKFLOW_COMBINATIONS.map((wf) => (
                  <div
                    key={wf.id}
                    className="p-5 sm:p-6 bg-slate-50 dark:bg-slate-950/90 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-slate-100">{wf.title}</h3>
                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                          {wf.targetAudience}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300">{wf.description}</p>
                    </div>

                    {/* Tool Stack Badges */}
                    <div className="space-y-1.5">
                      <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 block">
                        Recommended Tool Stack Combination:
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {wf.recommendedStack.map((toolName, idx) => (
                          <React.Fragment key={idx}>
                            <span className="px-2.5 py-1 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold border border-slate-200 dark:border-slate-700 shadow-xs">
                              {toolName}
                            </span>
                            {idx < wf.recommendedStack.length - 1 && (
                              <span className="text-slate-400 dark:text-slate-500 font-bold text-xs">+</span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>

                    {/* Synergy Explanation */}
                    <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl border border-indigo-200 dark:border-indigo-900/60 space-y-1">
                      <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300 uppercase tracking-wider block">
                        Why They Complement One Another (Synergy)
                      </span>
                      <p className="text-xs text-indigo-900 dark:text-indigo-200 leading-relaxed">
                        {wf.synergyExplanation}
                      </p>
                    </div>

                    {/* Step-by-Step */}
                    <div className="space-y-2">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-300 block">
                        Step-by-Step Execution Guide:
                      </span>
                      <div className="space-y-1.5">
                        {wf.stepByStepGuide.map((step, idx) => (
                          <p key={idx} className="text-xs text-slate-700 dark:text-slate-300 pl-3 border-l-2 border-indigo-500">
                            {step}
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SUBTAB 3: SETTINGS VIEW */}
        {activeSubTab === 'settings' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="bg-white dark:bg-slate-900/90 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md space-y-6 dark:backdrop-blur-md">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <span>Digital Resources Data Management & Backup</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Manage your AI directory database statistics, Firestore real-time auto-sync, or reset state.
                </p>
              </div>

              {/* Stat Counters */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Total Registered AI Tools
                  </span>
                  <span className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">{aiTools.length}</span>
                </div>

                <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Available Categories
                  </span>
                  <span className="text-2xl font-extrabold text-amber-600 dark:text-amber-400">
                    {combinedCategoryList.length - 1}
                  </span>
                </div>

                <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Saved Prompt Templates
                  </span>
                  <span className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                    {aiTools.length * 3}
                  </span>
                </div>
              </div>

              {/* Firebase Firestore Sync */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <span className="font-bold text-sm text-slate-900 dark:text-slate-100 block flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    Firebase Firestore Database Auto-Sync
                  </span>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    All additions, prompt edits, and category changes automatically sync across sessions via Google Cloud Firebase Firestore in real-time.
                  </p>
                  {lastBackupTime && (
                    <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium block">
                      Firestore connected & synced at {lastBackupTime}
                    </span>
                  )}
                </div>

                <div className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                  Auto-Sync Active
                </div>
              </div>

              {/* Reset Defaults */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <span className="font-bold text-sm text-slate-900 dark:text-slate-100 block">
                    Restore Master Directory Defaults
                  </span>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Reset all AI tools and categories to the factory master catalog.
                  </p>
                </div>

                <button
                  type="button"
                  id="reset-directory-defaults-btn"
                  onClick={handleResetDefaults}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 min-h-[44px]"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Reset Defaults</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* FULL DETAILS MODAL */}
      {viewingDetailTool && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
        >
          <div className="relative w-full max-w-3xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 my-auto max-h-[92dvh] flex flex-col animate-fadeIn text-slate-800 dark:text-slate-200">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 text-white p-5 sm:p-6 flex items-center justify-between shrink-0 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-white/10">
                  <Bot className="w-6 h-6 text-amber-300" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg sm:text-xl font-bold">{viewingDetailTool.name}</h2>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/20 text-white">
                      {viewingDetailTool.category}
                    </span>
                  </div>
                  {viewingDetailTool.officialWebsite && (
                    <a
                      href={viewingDetailTool.officialWebsite}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-indigo-300 hover:underline inline-flex items-center gap-1 mt-0.5"
                    >
                      <span>{viewingDetailTool.officialWebsite}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setViewingDetailTool(null)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-6 text-xs text-slate-700 dark:text-slate-300">
              {/* Description */}
              <div className="space-y-2">
                <h3 className="font-bold text-sm text-indigo-700 dark:text-indigo-300 uppercase tracking-wider">
                  1. What It Does & Strengths
                </h3>
                <p className="leading-relaxed bg-slate-50 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200">
                  {viewingDetailTool.description.whatItDoes}
                </p>

                {viewingDetailTool.description.primaryStrengths.length > 0 && (
                  <div className="space-y-1 pt-1">
                    <span className="font-semibold text-slate-500 dark:text-slate-400 block">Primary Strengths:</span>
                    <ul className="list-disc list-inside space-y-0.5 pl-2">
                      {viewingDetailTool.description.primaryStrengths.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Free Plan */}
              <div className="space-y-2">
                <h3 className="font-bold text-sm text-amber-700 dark:text-amber-300 uppercase tracking-wider">
                  2. Free Plan Information
                </h3>
                <div className="p-3.5 bg-amber-50 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-900/50 text-amber-900 dark:text-amber-100">
                  {viewingDetailTool.freePlanInfo}
                </div>
              </div>

              {/* Best Features, Advantages, Limitations */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h3 className="font-bold text-xs text-emerald-700 dark:text-emerald-300 uppercase tracking-wider">
                    3. Best Features & Advantages
                  </h3>
                  <ul className="list-disc list-inside space-y-1 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                    {viewingDetailTool.bestFeatures.concat(viewingDetailTool.advantages).map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="font-bold text-xs text-rose-700 dark:text-rose-300 uppercase tracking-wider">
                    4. Limitations
                  </h3>
                  <ul className="list-disc list-inside space-y-1 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                    {viewingDetailTool.limitations.map((lim, i) => (
                      <li key={i}>{lim}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Recommended For */}
              <div className="space-y-2">
                <h3 className="font-bold text-xs text-indigo-700 dark:text-indigo-300 uppercase tracking-wider">
                  5. Recommended For
                </h3>
                <p className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                  {viewingDetailTool.recommendedFor}
                </p>
              </div>

              {/* Prompts (Beginner, Intermediate, Advanced) */}
              <div className="space-y-3">
                <h3 className="font-bold text-sm text-purple-700 dark:text-purple-300 uppercase tracking-wider">
                  6. Example Prompts
                </h3>

                <div className="space-y-3">
                  <div className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                    <span className="font-bold text-[11px] text-emerald-700 dark:text-emerald-400 block">Beginner Prompt</span>
                    <pre className="font-mono text-[11px] bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 whitespace-pre-wrap select-all">
                      {viewingDetailTool.examplePrompts.beginner}
                    </pre>
                  </div>

                  <div className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                    <span className="font-bold text-[11px] text-amber-700 dark:text-amber-400 block">Intermediate Prompt</span>
                    <pre className="font-mono text-[11px] bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 whitespace-pre-wrap select-all">
                      {viewingDetailTool.examplePrompts.intermediate}
                    </pre>
                  </div>

                  <div className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                    <span className="font-bold text-[11px] text-purple-700 dark:text-purple-400 block">Advanced Prompt</span>
                    <pre className="font-mono text-[11px] bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 whitespace-pre-wrap select-all">
                      {viewingDetailTool.examplePrompts.advanced}
                    </pre>
                  </div>
                </div>
              </div>

              {/* Tips & Best Practices */}
              {viewingDetailTool.tipsAndBestPractices.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-bold text-xs text-amber-700 dark:text-amber-300 uppercase tracking-wider">
                    7. Tips & Best Practices
                  </h3>
                  <ul className="list-disc list-inside space-y-1 bg-slate-50 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                    {viewingDetailTool.tipsAndBestPractices.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Alternative Tools */}
              {viewingDetailTool.alternativeTools.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-bold text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    8. Alternative AI Tools
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {viewingDetailTool.alternativeTools.map((alt, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800 font-semibold text-slate-700 dark:text-slate-300"
                      >
                        {alt}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="bg-slate-100 dark:bg-slate-950 p-4 shrink-0 flex justify-end border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setViewingDetailTool(null)}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT AI TOOL FORM MODAL */}
      {isFormModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
        >
          <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 my-auto max-h-[92dvh] flex flex-col">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 text-white p-5 flex items-center justify-between shrink-0 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <Bot className="w-5 h-5 text-amber-300" />
                <h2 className="text-base sm:text-lg font-bold">
                  {editingTool ? 'Edit AI Tool Entry' : 'Add New AI Tool Entry'}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeFormModal}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Form */}
            <form onSubmit={handleSaveTool} className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 dark:text-slate-300">AI Tool Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Gemini 1.5 Pro"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 dark:text-slate-300">Official Website URL</label>
                  <input
                    type="url"
                    placeholder="e.g. https://gemini.google.com"
                    value={formWebsite}
                    onChange={(e) => setFormWebsite(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 dark:text-slate-300">Category *</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
                >
                  {DIRECTORY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                  <option value="Custom">Custom Category...</option>
                </select>
                {formCategory === 'Custom' && (
                  <input
                    type="text"
                    placeholder="Enter custom category name..."
                    value={formCustomCategory}
                    onChange={(e) => setFormCustomCategory(e.target.value)}
                    className="w-full mt-2 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
                  />
                )}
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 dark:text-slate-300">What It Does & Overview</label>
                <textarea
                  rows={2}
                  placeholder="Explain what kind of tool it is and its primary purpose..."
                  value={formWhatItDoes}
                  onChange={(e) => setFormWhatItDoes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 resize-y"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 dark:text-slate-300">Primary Strengths (comma separated)</label>
                  <input
                    type="text"
                    placeholder="Speed, Multimodal, 1M context"
                    value={formStrengths}
                    onChange={(e) => setFormStrengths(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 dark:text-slate-300">Free Plan Information</label>
                  <input
                    type="text"
                    placeholder="Free daily tier allocation..."
                    value={formFreePlan}
                    onChange={(e) => setFormFreePlan(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 dark:text-slate-300">Best Features (comma separated)</label>
                  <input
                    type="text"
                    placeholder="Code execution, Vision, Web search"
                    value={formBestFeatures}
                    onChange={(e) => setFormBestFeatures(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 dark:text-slate-300">Limitations (comma separated)</label>
                  <input
                    type="text"
                    placeholder="Rate limits, safety filters"
                    value={formLimitations}
                    onChange={(e) => setFormLimitations(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 dark:text-slate-300">Recommended For</label>
                <input
                  type="text"
                  placeholder="e.g. Authors, students, developers, and publishers"
                  value={formRecommendedFor}
                  onChange={(e) => setFormRecommendedFor(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
                />
              </div>

              {/* Prompts Section */}
              <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                <span className="font-bold text-xs text-amber-700 dark:text-amber-300 uppercase tracking-wider block">
                  Dedicated Prompts
                </span>

                <div className="space-y-1">
                  <label className="font-bold text-emerald-700 dark:text-emerald-400">Beginner Prompt</label>
                  <textarea
                    rows={2}
                    placeholder="Enter beginner prompt example..."
                    value={formPromptBeginner}
                    onChange={(e) => setFormPromptBeginner(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 font-mono text-[11px]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-amber-700 dark:text-amber-400">Intermediate Prompt</label>
                  <textarea
                    rows={2}
                    placeholder="Enter intermediate prompt example..."
                    value={formPromptIntermediate}
                    onChange={(e) => setFormPromptIntermediate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 font-mono text-[11px]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-purple-700 dark:text-purple-400">Advanced Prompt</label>
                  <textarea
                    rows={2}
                    placeholder="Enter advanced prompt example..."
                    value={formPromptAdvanced}
                    onChange={(e) => setFormPromptAdvanced(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 font-mono text-[11px]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 dark:text-slate-300">Tips & Best Practices (one per line)</label>
                <textarea
                  rows={2}
                  placeholder="Enter helpful tips for using this AI effectively..."
                  value={formTips}
                  onChange={(e) => setFormTips(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 dark:text-slate-300">Alternative Tools (comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g. ChatGPT, Claude 3.5 Sonnet, Perplexity AI"
                  value={formAlternatives}
                  onChange={(e) => setFormAlternatives(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={closeFormModal}
                  className="px-4 py-2 font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-xs"
                >
                  {editingTool ? 'Save Changes' : 'Create AI Tool Entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Prompt Form Modal */}
      {isPromptModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-sky-500 dark:text-sky-400" />
                <span>{editingPrompt ? 'Edit Prompt Template' : 'Add New Prompt Template'}</span>
              </h3>
              <button
                type="button"
                onClick={closePromptModal}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePrompt} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 dark:text-slate-300">Prompt Topic</label>
                  <select
                    value={promptFormTopic}
                    onChange={(e) => setPromptFormTopic(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
                  >
                    {PROMPT_TOPICS.map((topic) => (
                      <option key={topic} value={topic}>
                        {topic}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 dark:text-slate-300">Skill Level</label>
                  <select
                    value={promptFormLevel}
                    onChange={(e) =>
                      setPromptFormLevel(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')
                    }
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 dark:text-slate-300">Prompt Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Executive Resume & Cover Letter Architect"
                  value={promptFormTitle}
                  onChange={(e) => setPromptFormTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 dark:text-slate-300">Target Audience</label>
                  <input
                    type="text"
                    placeholder="e.g. Job seekers, career changers, professionals"
                    value={promptFormAudience}
                    onChange={(e) => setPromptFormAudience(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 dark:text-slate-300">Variables (comma separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. [Target Job Title], [Years of Experience]"
                    value={promptFormVariables}
                    onChange={(e) => setPromptFormVariables(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 dark:text-slate-300">Description</label>
                <textarea
                  rows={2}
                  placeholder="Briefly describe what this prompt accomplishes..."
                  value={promptFormDescription}
                  onChange={(e) => setPromptFormDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 resize-y"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-sky-600 dark:text-sky-400">Prompt Text *</label>
                <textarea
                  rows={6}
                  required
                  placeholder="Enter full prompt text with instructions and placeholders like [Target Job Title]..."
                  value={promptFormText}
                  onChange={(e) => setPromptFormText(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 font-mono text-[11px] resize-y"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 dark:text-slate-300">Tags (comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g. resume, career, interview, coverletter"
                  value={promptFormTags}
                  onChange={(e) => setPromptFormTags(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={closePromptModal}
                  className="px-4 py-2 font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl shadow-xs"
                >
                  {editingPrompt ? 'Save Changes' : 'Create Prompt Template'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
