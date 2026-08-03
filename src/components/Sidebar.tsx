import React, { useState } from 'react';
import { ChevronDown, ChevronRight, X } from 'lucide-react';
import { ActiveTab } from '../types';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  sidebarOpen,
  setSidebarOpen,
}) => {
  const [libraryOpen, setLibraryOpen] = useState<boolean>(true);
  const [resourcesOpen, setResourcesOpen] = useState<boolean>(true);

  const libraryItems: {
    id: ActiveTab;
    label: string;
    icon: string;
  }[] = [
    { id: 'product-types', label: 'Product Types', icon: '📖' },
    { id: 'themes', label: 'Themes', icon: '🌍' },
    { id: 'series', label: 'Series', icon: '👧' },
    { id: 'bundles', label: 'Bundles', icon: '📦' },
  ];

  const resourceItems: {
    id: ActiveTab;
    label: string;
    icon: string;
  }[] = [
    { id: 'assets', label: 'Assets', icon: '🎨' },
    { id: 'prompts', label: 'Prompt Vault', icon: '🤖' },
    { id: 'downloadable-files', label: 'Downloadable Files', icon: '📥' },
  ];

  const isLibraryActive = libraryItems.some((item) => item.id === activeTab);
  const isResourcesActive = resourceItems.some((item) => item.id === activeTab);

  return (
    <>
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        aria-label="Sidebar Navigation"
        className={`fixed lg:sticky top-16 z-40 h-[calc(100vh-4rem)] w-72 lg:w-64 bg-slate-900 text-slate-300 border-r border-slate-800 flex flex-col transition-transform duration-200 shadow-xl lg:shadow-none ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 flex items-center justify-between border-b border-slate-800/80 lg:hidden">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Studio Navigation
          </span>
          <button
            type="button"
            id="close-sidebar-mobile-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar navigation"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Navigation Items */}
        <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
          {/* 🏠 Home */}
          <button
            type="button"
            id="sidebar-nav-home"
            onClick={() => {
              setActiveTab('home');
              setSidebarOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all text-left ${
              activeTab === 'home'
                ? 'bg-indigo-600/90 text-white font-semibold shadow-xs shadow-indigo-950'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
            }`}
          >
            <span className="text-base leading-none">🏠</span>
            <span className="truncate">Home</span>
          </button>

          {/* 📂 Library Folder Header */}
          <div className="pt-2">
            <button
              type="button"
              id="sidebar-library-folder-toggle"
              onClick={() => setLibraryOpen(!libraryOpen)}
              className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all text-left ${
                isLibraryActive
                  ? 'text-indigo-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="text-base leading-none">📂</span>
                <span className="truncate uppercase tracking-wider text-[11px] font-bold">Library</span>
              </div>
              {libraryOpen ? (
                <ChevronDown className="w-4 h-4 text-slate-500" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-500" />
              )}
            </button>

            {/* Collapsible Library Items */}
            {libraryOpen && (
              <div className="pl-4 mt-1 space-y-1 border-l border-slate-800 ml-5">
                {libraryItems.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      id={`sidebar-nav-${item.id}`}
                      onClick={() => {
                        setActiveTab(item.id);
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all text-left ${
                        isActive
                          ? 'bg-indigo-600/90 text-white font-semibold shadow-xs'
                          : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                      }`}
                    >
                      <span className="text-sm leading-none">{item.icon}</span>
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 🧰 Resources Folder Header */}
          <div className="pt-2">
            <button
              type="button"
              id="sidebar-resources-folder-toggle"
              onClick={() => setResourcesOpen(!resourcesOpen)}
              className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all text-left ${
                isResourcesActive
                  ? 'text-indigo-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="text-base leading-none">🧰</span>
                <span className="truncate uppercase tracking-wider text-[11px] font-bold">Resources</span>
              </div>
              {resourcesOpen ? (
                <ChevronDown className="w-4 h-4 text-slate-500" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-500" />
              )}
            </button>

            {/* Collapsible Resources Items */}
            {resourcesOpen && (
              <div className="pl-4 mt-1 space-y-1 border-l border-slate-800 ml-5">
                {resourceItems.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      id={`sidebar-nav-${item.id}`}
                      onClick={() => {
                        setActiveTab(item.id);
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all text-left ${
                        isActive
                          ? 'bg-indigo-600/90 text-white font-semibold shadow-xs'
                          : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                      }`}
                    >
                      <span className="text-sm leading-none">{item.icon}</span>
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 🗄 Archive */}
          <div className="pt-2">
            <button
              type="button"
              id="sidebar-nav-archive"
              onClick={() => {
                setActiveTab('archive');
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all text-left ${
                activeTab === 'archive'
                  ? 'bg-indigo-600/90 text-white font-semibold shadow-xs shadow-indigo-950'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <span className="text-base leading-none">🗄</span>
              <span className="truncate">Archive</span>
            </button>
          </div>


        </nav>

        {/* Bottom Studio Info */}
        <div className="p-3.5 border-t border-slate-800/80 bg-slate-950/40 text-[11px] text-slate-400 flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-300">Offline Storage</span>
            <span className="text-emerald-400 font-medium">Ready</span>
          </div>
          <p className="text-slate-400 leading-tight">
            Local data persistence active.
          </p>
        </div>
      </aside>
    </>
  );
};

