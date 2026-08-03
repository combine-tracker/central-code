import React from 'react';
import { Search, LogOut, Library, Sun, Moon } from 'lucide-react';
import { ActiveTab } from '../types';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onExitClick: () => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  setActiveTab,
  searchQuery,
  setSearchQuery,
  onExitClick,
  sidebarOpen,
  setSidebarOpen,
  darkMode,
  setDarkMode,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-slate-100 h-16 flex items-center">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex items-center justify-between gap-3 sm:gap-4">
        {/* Left: Brand Logo & Mobile Sidebar Toggle */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            id="mobile-sidebar-toggle-btn"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
            aria-label="Toggle Studio Navigation Sidebar"
            aria-expanded={sidebarOpen}
          >
            <Library className="w-5 h-5 text-indigo-400" />
          </button>

          <button
            type="button"
            id="brand-header-logo-btn"
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2 group text-left focus:outline-hidden"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-amber-500 flex items-center justify-center text-white font-bold text-base sm:text-lg shadow-md shadow-indigo-950 group-hover:scale-105 transition-transform shrink-0">
              📖
            </div>
            <div className="min-w-0">
              <span className="font-bold text-sm sm:text-base text-slate-100 tracking-tight leading-none block truncate">
                Publishing Studio
              </span>
              <span className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase leading-tight block hidden sm:block">
                Personal Library & File Manager
              </span>
            </div>
          </button>
        </div>

        {/* Center: Search Bar */}
        <div className="flex-1 max-w-lg mx-1 sm:mx-2 min-w-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              id="global-search-input"
              aria-label="Search publishing library"
              placeholder="Search books, themes, series, bundles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 sm:pl-10 pr-12 sm:pr-14 py-2 bg-slate-800/90 border border-slate-700/80 rounded-xl text-xs sm:text-sm text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                id="clear-global-search-btn"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[11px] font-medium text-slate-400 hover:text-slate-200 bg-slate-700/60 hover:bg-slate-700 px-2 py-1 rounded-md min-h-[32px]"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Right Actions: Dark Mode Toggle */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            id="navbar-theme-toggle-btn"
            onClick={() => setDarkMode(!darkMode)}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all active:scale-95 min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle Dark Mode"
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-400" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

