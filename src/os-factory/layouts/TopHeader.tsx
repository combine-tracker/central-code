import React from 'react';
import { useLocation } from 'react-router-dom';
import { NAVIGATION_CONFIG } from '../config/navigation';
import { APP_METADATA } from '../config/constants';

export const TopHeader: React.FC = () => {
  const location = useLocation();

  const currentItem = NAVIGATION_CONFIG.find((item) => item.path === location.pathname) || {
    title: 'Workspace',
  };

  return (
    <header
      id="app-top-header"
      className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-8 shrink-0 z-20 transition-colors"
    >
      {/* Current Page Context / Breadcrumbs */}
      <div id="header-breadcrumb" className="flex items-center space-x-2">
        <span className="text-slate-400 dark:text-slate-500 text-sm">Home</span>
        <span className="text-slate-300 dark:text-slate-600 text-sm">/</span>
        <span className="text-slate-900 dark:text-slate-100 font-medium text-sm">
          {currentItem.title}
        </span>
      </div>

      {/* System & User Metadata Indicators */}
      <div id="header-status-panel" className="flex items-center space-x-5">
        <div className="hidden md:flex items-center space-x-2 px-2.5 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-xs font-mono text-slate-500 dark:text-slate-400">
          <span>{APP_METADATA.PHASE}</span>
        </div>

        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-slate-100 dark:bg-slate-800 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center font-bold text-xs text-slate-700 dark:text-slate-200">
            E1
          </div>
          <div className="text-right">
            <p className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase leading-none">Admin</p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Engineer 001</p>
          </div>
        </div>
      </div>
    </header>
  );
};
