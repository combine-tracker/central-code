import React, { useState, useRef, useEffect } from 'react';
import {
  Grid3X3,
  Search,
  Sun,
  Moon,
  FolderDown,
  Upload,
  Download,
  Plus,
  LogOut,
  BookOpen,
  FolderArchive,
  Cpu,
  ChevronDown,
  Check,
  FileText,
  Sparkles,
  Layers,
  ShieldCheck,
  PiggyBank,
  X,
} from 'lucide-react';
import { AppModule } from '../App';
import {
  exportCurrentModuleData,
  exportCompleteWorkspaceData,
  importWorkspaceFile,
} from '../utils/storage';

interface GlobalHeaderProps {
  activeModule: AppModule;
  setActiveModule: (module: AppModule) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  onOpenExitModal: () => void;
  onDataReload?: () => void;
  onOpenPWAModal?: () => void;
  isOnline?: boolean;
  isInstallable?: boolean;
}

export const GlobalHeader: React.FC<GlobalHeaderProps> = ({
  activeModule,
  setActiveModule,
  searchQuery,
  setSearchQuery,
  darkMode,
  setDarkMode,
  onOpenExitModal,
  onDataReload,
  onOpenPWAModal,
  isOnline = true,
  isInstallable = false,
}) => {
  // Dropdown states
  const [isAppLauncherOpen, setIsAppLauncherOpen] = useState(false);
  const [isFileMenuOpen, setIsFileMenuOpen] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);

  // Hidden file input ref for JSON import
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Refs for click outside detection
  const appLauncherRef = useRef<HTMLDivElement>(null);
  const fileMenuRef = useRef<HTMLDivElement>(null);
  const quickAddRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        appLauncherRef.current &&
        !appLauncherRef.current.contains(event.target as Node)
      ) {
        setIsAppLauncherOpen(false);
      }
      if (fileMenuRef.current && !fileMenuRef.current.contains(event.target as Node)) {
        setIsFileMenuOpen(false);
      }
      if (
        quickAddRef.current &&
        !quickAddRef.current.contains(event.target as Node)
      ) {
        setIsQuickAddOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleImportClick = () => {
    setIsFileMenuOpen(false);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await importWorkspaceFile(file, activeModule, () => {
        if (onDataReload) onDataReload();
      });
      e.target.value = '';
    }
  };

  const handleExportCurrentModuleClick = async () => {
    setIsFileMenuOpen(false);
    await exportCurrentModuleData(activeModule);
  };

  const handleExportWorkspaceClick = async () => {
    setIsFileMenuOpen(false);
    await exportCompleteWorkspaceData();
  };

  const toggleDarkMode = () => {
    const nextDark = !darkMode;
    setDarkMode(nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const getModuleDetails = (module: AppModule) => {
    switch (module) {
      case 'publishing-studio':
        return {
          title: 'Publishing Studio',
          tag: 'Library & Books',
          icon: BookOpen,
          emoji: '📖',
          color: 'text-indigo-400',
          bgColor: 'bg-indigo-500/10 border-indigo-500/30',
        };
      case 'digital-resources':
        return {
          title: 'Digital Resources',
          tag: 'AI Tools & Prompts',
          icon: FolderArchive,
          emoji: '📁',
          color: 'text-amber-400',
          bgColor: 'bg-amber-500/10 border-amber-500/30',
        };
      case 'os-factory':
        return {
          title: 'OS Factory',
          tag: 'System Manufacturing',
          icon: Cpu,
          emoji: '⚙️',
          color: 'text-emerald-400',
          bgColor: 'bg-emerald-500/10 border-emerald-500/30',
        };
      case 'personal-vault':
        return {
          title: 'Personal Vault & Monitor',
          tag: 'Vault & Expense Monitor',
          icon: ShieldCheck,
          emoji: '🛡️',
          color: 'text-rose-400',
          bgColor: 'bg-rose-500/10 border-rose-500/30',
        };
      case 'piggery-tracker':
        return {
          title: 'Piggery Monitoring',
          tag: 'Butchering & 50/50 Settlement',
          icon: PiggyBank,
          emoji: '🐷',
          color: 'text-emerald-400',
          bgColor: 'bg-emerald-500/10 border-emerald-500/30',
        };
      case 'sales-expenses':
        return {
          title: 'Sales & Expenses',
          tag: 'Cash & Credit Monitoring',
          icon: Layers,
          emoji: '💰',
          color: 'text-indigo-400',
          bgColor: 'bg-indigo-500/10 border-indigo-500/30',
        };
      default:
        return {
          title: 'Workspace',
          tag: 'App Module',
          icon: Layers,
          emoji: '📱',
          color: 'text-slate-400',
          bgColor: 'bg-slate-500/10 border-slate-500/30',
        };
    }
  };

  const currentDetails = getModuleDetails(activeModule);

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-slate-100 h-16 flex items-center shadow-md select-none">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 w-full flex items-center justify-between gap-2 sm:gap-4">
        
        {/* ================= LEFT: APP LAUNCHER (3x3 BENTO GRID MENU) ================= */}
        <div className="flex items-center gap-2.5 relative" ref={appLauncherRef}>
          {/* Bento Box 3x3 Button */}
          <button
            type="button"
            id="app-launcher-bento-btn"
            onClick={() => setIsAppLauncherOpen(!isAppLauncherOpen)}
            className={`p-2.5 rounded-xl transition-all min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer border ${
              isAppLauncherOpen
                ? 'bg-slate-800 text-indigo-400 border-indigo-500/50 shadow-inner'
                : 'bg-slate-800/80 hover:bg-slate-800 text-slate-200 border-slate-700/80 hover:border-slate-600'
            }`}
            title="App Launcher — Switch Workspace Module"
            aria-label="App Launcher"
            aria-expanded={isAppLauncherOpen}
          >
            <Grid3X3 className="w-5 h-5 text-indigo-400 transition-transform active:scale-90" />
          </button>

          {/* Active Module Indicator Badge / Label */}
          <div className="flex items-center gap-2 hidden xs:flex">
            <span className="text-base">{currentDetails.emoji}</span>
            <div className="leading-tight">
              <span className="font-bold text-xs sm:text-sm text-slate-100 block truncate max-w-[130px] sm:max-w-none">
                {currentDetails.title}
              </span>
              <span className="text-[10px] font-medium text-slate-400 hidden sm:block">
                {currentDetails.tag}
              </span>
            </div>
          </div>

          {/* APP LAUNCHER DROPDOWN FLYOUT MENU */}
          {isAppLauncherOpen && (
            <div className="absolute top-full left-0 mt-2 w-72 sm:w-80 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-2.5 z-50 animate-fadeIn space-y-1">
              <div className="px-3 py-2 border-b border-slate-800/80 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                    <Grid3X3 className="w-3.5 h-3.5 text-indigo-400" />
                    <span>App Launcher</span>
                  </h4>
                  <p className="text-[11px] text-slate-400">Switch workspace module context</p>
                </div>
                <span className="text-[10px] bg-slate-800 text-slate-300 font-bold px-2 py-0.5 rounded-md">
                  6 Modules
                </span>
              </div>

              <div className="space-y-1 pt-1">
                {/* 1. Publishing Studio */}
                <button
                  type="button"
                  id="launcher-app-publishing-studio-btn"
                  onClick={() => {
                    setActiveModule('publishing-studio');
                    setIsAppLauncherOpen(false);
                  }}
                  className={`w-full text-left p-2.5 rounded-xl flex items-center gap-3 transition-all cursor-pointer ${
                    activeModule === 'publishing-studio'
                      ? 'bg-indigo-600/20 border border-indigo-500/40 text-white'
                      : 'hover:bg-slate-800/80 text-slate-300 hover:text-white border border-transparent'
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold shrink-0 shadow-xs">
                    📖
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-100">Publishing Studio</span>
                      {activeModule === 'publishing-studio' && (
                        <span className="text-[10px] font-bold text-indigo-400 bg-indigo-950 px-1.5 py-0.5 rounded-md border border-indigo-800">
                          Active
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 block truncate">
                      Personal Library & Book Manager
                    </span>
                  </div>
                </button>

                {/* 2. Digital Resources */}
                <button
                  type="button"
                  id="launcher-app-digital-resources-btn"
                  onClick={() => {
                    setActiveModule('digital-resources');
                    setIsAppLauncherOpen(false);
                  }}
                  className={`w-full text-left p-2.5 rounded-xl flex items-center gap-3 transition-all cursor-pointer ${
                    activeModule === 'digital-resources'
                      ? 'bg-amber-600/20 border border-amber-500/40 text-white'
                      : 'hover:bg-slate-800/80 text-slate-300 hover:text-white border border-transparent'
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white font-bold shrink-0 shadow-xs">
                    📁
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-100">Digital Resources</span>
                      {activeModule === 'digital-resources' && (
                        <span className="text-[10px] font-bold text-amber-400 bg-amber-950 px-1.5 py-0.5 rounded-md border border-amber-800">
                          Active
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 block truncate">
                      Free AI Directory & Prompts
                    </span>
                  </div>
                </button>

                {/* 3. OS Factory */}
                <button
                  type="button"
                  id="launcher-app-os-factory-btn"
                  onClick={() => {
                    setActiveModule('os-factory');
                    setIsAppLauncherOpen(false);
                  }}
                  className={`w-full text-left p-2.5 rounded-xl flex items-center gap-3 transition-all cursor-pointer ${
                    activeModule === 'os-factory'
                      ? 'bg-emerald-600/20 border border-emerald-500/40 text-white'
                      : 'hover:bg-slate-800/80 text-slate-300 hover:text-white border border-transparent'
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold shrink-0 shadow-xs">
                    ⚙️
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-100">OS Factory</span>
                      {activeModule === 'os-factory' && (
                        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950 px-1.5 py-0.5 rounded-md border border-emerald-800">
                          Active
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 block truncate">
                      Operating System Factory & AI Workspace
                    </span>
                  </div>
                </button>

                {/* 4. Personal Vault & Monitor */}
                <button
                  type="button"
                  id="launcher-app-personal-vault-btn"
                  onClick={() => {
                    setActiveModule('personal-vault');
                    setIsAppLauncherOpen(false);
                  }}
                  className={`w-full text-left p-2.5 rounded-xl flex items-center gap-3 transition-all cursor-pointer ${
                    activeModule === 'personal-vault'
                      ? 'bg-rose-600/20 border border-rose-500/40 text-white'
                      : 'hover:bg-slate-800/80 text-slate-300 hover:text-white border border-transparent'
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 to-amber-600 flex items-center justify-center text-white font-bold shrink-0 shadow-xs">
                    🛡️
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-100">Personal Vault & Monitor</span>
                      {activeModule === 'personal-vault' && (
                        <span className="text-[10px] font-bold text-rose-400 bg-rose-950 px-1.5 py-0.5 rounded-md border border-rose-800">
                          Active
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 block truncate">
                      Isolated Vault, Credentials & Deactivation Monitor
                    </span>
                  </div>
                </button>

                {/* 5. Piggery Monitoring & Settlement */}
                <button
                  type="button"
                  id="launcher-app-piggery-tracker-btn"
                  onClick={() => {
                    setActiveModule('piggery-tracker');
                    setIsAppLauncherOpen(false);
                  }}
                  className={`w-full text-left p-2.5 rounded-xl flex items-center gap-3 transition-all cursor-pointer ${
                    activeModule === 'piggery-tracker'
                      ? 'bg-emerald-700/30 border border-emerald-500/50 text-white'
                      : 'hover:bg-slate-800/80 text-slate-300 hover:text-white border border-transparent'
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-green-800 flex items-center justify-center text-white font-bold shrink-0 shadow-xs">
                    🐷
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-100">Piggery Monitoring</span>
                      {activeModule === 'piggery-tracker' && (
                        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950 px-1.5 py-0.5 rounded-md border border-emerald-800">
                          Active
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 block truncate">
                      Butchering Batches, 50/50 Revenue Split & Debt Ledger
                    </span>
                  </div>
                </button>

                {/* 6. Sales & Expenses Monitoring */}
                <button
                  type="button"
                  id="launcher-app-sales-expenses-btn"
                  onClick={() => {
                    setActiveModule('sales-expenses');
                    setIsAppLauncherOpen(false);
                  }}
                  className={`w-full text-left p-2.5 rounded-xl flex items-center gap-3 transition-all cursor-pointer ${
                    activeModule === 'sales-expenses'
                      ? 'bg-indigo-600/20 border border-indigo-500/40 text-white'
                      : 'hover:bg-slate-800/80 text-slate-300 hover:text-white border border-transparent'
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-700 flex items-center justify-center text-white font-bold shrink-0 shadow-xs">
                    💰
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-100">Sales & Expenses</span>
                      {activeModule === 'sales-expenses' && (
                        <span className="text-[10px] font-bold text-indigo-400 bg-indigo-950 px-1.5 py-0.5 rounded-md border border-indigo-800">
                          Active
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 block truncate">
                      Cash/Credit Monitoring, Utang Log & Monthly SOA
                    </span>
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ================= CENTER: GLOBAL SEARCH BAR ================= */}
        <div className="flex-1 max-w-md mx-1 sm:mx-2 min-w-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              id="global-header-search-input"
              aria-label="Search across workspace modules"
              placeholder={`Search ${currentDetails.title.toLowerCase()} & workspace...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-8 sm:pr-14 py-2 bg-slate-800/90 border border-slate-700/80 rounded-xl text-xs sm:text-sm text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                id="clear-global-header-search-btn"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[11px] font-medium text-slate-400 hover:text-slate-200 bg-slate-700/60 hover:bg-slate-700 px-2 py-0.5 rounded-md min-h-[28px] cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* ================= RIGHT: GLOBAL UTILITIES ================= */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">

          {/* c. Unified Import/Export Menu ('File' Menu) */}
          <div className="relative" ref={fileMenuRef}>
            <button
              type="button"
              id="global-file-menu-btn"
              onClick={() => setIsFileMenuOpen(!isFileMenuOpen)}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer min-h-[40px] ${
                isFileMenuOpen
                  ? 'bg-slate-800 text-white border-indigo-500/50'
                  : 'bg-slate-800/80 hover:bg-slate-800 text-slate-200 border-slate-700/80'
              }`}
              title="File Menu — Import & Export Workspace Data"
              aria-expanded={isFileMenuOpen}
            >
              <FolderDown className="w-4 h-4 text-indigo-400" />
              <span className="hidden md:inline">File</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {/* Hidden Input File for Import Data */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json,.csv"
              className="hidden"
            />

            {isFileMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-72 sm:w-80 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-2 z-50 animate-fadeIn space-y-1">
                <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800/80 flex items-center justify-between">
                  <span>Workspace File Actions</span>
                  <span className="text-[9px] bg-slate-800 text-slate-300 font-medium px-2 py-0.5 rounded-md">
                    JSON & CSV
                  </span>
                </div>

                {/* 1. Import Data (JSON/CSV) */}
                <button
                  type="button"
                  id="global-import-data-btn"
                  onClick={handleImportClick}
                  className="w-full text-left p-2.5 rounded-xl hover:bg-slate-800/90 text-slate-200 hover:text-white flex items-start gap-3 transition-colors cursor-pointer group"
                >
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shrink-0 text-emerald-400 group-hover:scale-105 transition-transform mt-0.5">
                    <Upload className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-xs text-slate-100 group-hover:text-emerald-300 transition-colors flex items-center gap-1.5">
                      <span>📥 Import Data (JSON/CSV)</span>
                    </div>
                    <div className="text-[11px] text-slate-400 leading-tight mt-0.5">
                      Upload local JSON or CSV file into {currentDetails.title}'s database
                    </div>
                  </div>
                </button>

                {/* 2. Export Current Module Data */}
                <button
                  type="button"
                  id="global-export-current-module-btn"
                  onClick={handleExportCurrentModuleClick}
                  className="w-full text-left p-2.5 rounded-xl hover:bg-slate-800/90 text-slate-200 hover:text-white flex items-start gap-3 transition-colors cursor-pointer group"
                >
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center shrink-0 text-indigo-400 group-hover:scale-105 transition-transform mt-0.5">
                    <Download className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-xs text-slate-100 group-hover:text-indigo-300 transition-colors flex items-center gap-1.5">
                      <span>📤 Export Current Module Data</span>
                    </div>
                    <div className="text-[11px] text-slate-400 leading-tight mt-0.5">
                      Download dataset for <span className="font-semibold text-indigo-300">{currentDetails.title}</span> (.json)
                    </div>
                  </div>
                </button>

                {/* 3. Export Complete Workspace (Full Backup) */}
                <button
                  type="button"
                  id="global-export-workspace-btn"
                  onClick={handleExportWorkspaceClick}
                  className="w-full text-left p-2.5 rounded-xl hover:bg-slate-800/90 text-slate-200 hover:text-white flex items-start gap-3 transition-colors cursor-pointer group"
                >
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shrink-0 text-amber-400 group-hover:scale-105 transition-transform mt-0.5">
                    <FolderArchive className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-xs text-slate-100 group-hover:text-amber-300 transition-colors flex items-center gap-1.5">
                      <span>📦 Export Complete Workspace (Full Backup)</span>
                    </div>
                    <div className="text-[11px] text-slate-400 leading-tight mt-0.5">
                      Download single backup containing ALL 3 modules
                    </div>
                  </div>
                </button>

                {/* Divider Line */}
                <div className="my-1 border-t border-slate-800" />

                {/* Auto-Save Status Indicator */}
                <div className="p-1">
                  <div className="px-3 py-2 text-[11px] text-slate-300 font-semibold flex items-center gap-2.5 bg-slate-950/80 rounded-xl border border-slate-800/80 shadow-inner">
                    <span className="relative flex h-2.5 w-2.5 shrink-0">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                    </span>
                    <span className="truncate">Auto-Save: ON — Firebase Connected</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* d. Universal Quick-Add Button */}
          <div className="relative" ref={quickAddRef}>
            <button
              type="button"
              id="global-quick-add-btn"
              onClick={() => setIsQuickAddOpen(!isQuickAddOpen)}
              className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-3 py-2 rounded-xl text-xs font-bold shadow-md shadow-indigo-950/40 active:scale-95 transition-all min-h-[40px] cursor-pointer"
              title="Universal Quick Add"
              aria-expanded={isQuickAddOpen}
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-80" />
            </button>

            {isQuickAddOpen && (
              <div className="absolute right-0 top-full mt-2 w-52 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-1.5 z-50 animate-fadeIn space-y-1">
                <div className="px-2.5 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800">
                  Universal Create
                </div>

                {/* Create Book */}
                <button
                  type="button"
                  id="quick-add-create-book-btn"
                  onClick={() => {
                    setActiveModule('publishing-studio');
                    setIsQuickAddOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:text-white hover:bg-slate-800 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-indigo-400" />
                  <span>Create Book</span>
                </button>

                {/* Upload Asset */}
                <button
                  type="button"
                  id="quick-add-upload-asset-btn"
                  onClick={() => {
                    setActiveModule('digital-resources');
                    setIsQuickAddOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:text-white hover:bg-slate-800 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <FolderArchive className="w-4 h-4 text-amber-400" />
                  <span>Upload Asset</span>
                </button>

                {/* New Factory Item */}
                <button
                  type="button"
                  id="quick-add-new-factory-item-btn"
                  onClick={() => {
                    setActiveModule('os-factory');
                    setIsQuickAddOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:text-white hover:bg-slate-800 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <Cpu className="w-4 h-4 text-emerald-400" />
                  <span>New Factory Item</span>
                </button>
              </div>
            )}
          </div>

          {/* PWA App Status / Config Trigger Button */}
          {onOpenPWAModal && (
            <button
              type="button"
              id="global-pwa-modal-btn"
              onClick={onOpenPWAModal}
              className={`p-2.5 rounded-xl border transition-all active:scale-95 min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer relative ${
                !isOnline
                  ? 'bg-amber-950/80 border-amber-800 text-amber-300'
                  : isInstallable
                  ? 'bg-indigo-950/80 border-indigo-700 text-indigo-300 animate-pulse'
                  : 'bg-slate-800/80 hover:bg-slate-800 text-slate-200 border-slate-700/80'
              }`}
              title="PWA Status, Offline Cache & App Settings"
              aria-label="PWA Settings & App Installation"
            >
              <span className="text-sm">📲</span>
              {!isOnline && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-500 rounded-full ring-2 ring-slate-900" />
              )}
            </button>
          )}

          {/* b. Workspace Theme Toggle */}
          <button
            type="button"
            id="global-workspace-theme-toggle-btn"
            onClick={toggleDarkMode}
            className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-200 border border-slate-700/80 transition-all active:scale-95 min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer"
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle Global Workspace Theme"
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-400" />
            )}
          </button>

          {/* e. Global Exit Button */}
          <button
            type="button"
            id="global-exit-workspace-btn"
            onClick={onOpenExitModal}
            title={`Exit ${currentDetails.title}`}
            className="flex items-center gap-1.5 bg-rose-600/90 hover:bg-rose-600 text-white font-semibold text-xs px-2.5 sm:px-3 py-2 rounded-xl shadow-md shadow-rose-950/40 active:scale-95 transition-all min-h-[40px] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Exit</span>
          </button>

        </div>
      </div>
    </header>
  );
};
