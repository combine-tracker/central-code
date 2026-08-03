import React from 'react';
import { PageProps } from '../types';
import { PageHeader } from '../components/ui/PageHeader';
import { APP_METADATA } from '../config/constants';

interface ContentLayoutProps extends PageProps {
  children?: React.ReactNode;
}

export const ContentLayout: React.FC<ContentLayoutProps> = ({
  title,
  description,
  moduleId = APP_METADATA.DEFAULT_MODULE_ID,
  category = 'OS FACTORY MODULE',
  actions,
  children,
}) => {
  return (
    <div
      id={`content-layout-${title.toLowerCase().replace(/\s+/g, '-')}`}
      className="p-8 lg:p-10 max-w-7xl mx-auto flex flex-col min-h-full space-y-8"
    >
      {/* Centralized Page Header */}
      <PageHeader
        title={title}
        description={description}
        moduleId={moduleId}
        category={category}
        actions={actions}
      />

      {/* Main Content Workspace Container */}
      <div id="layout-content-workspace" className="flex-1 flex flex-col">
        {children}
      </div>

      {/* Standardized Footer Status Bar */}
      <div
        id="content-footer-status"
        className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 shrink-0"
      >
        <div className="flex items-center space-x-6 text-xs">
          <div className="flex items-center">
            <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-bold mr-2">
              Build Tool
            </span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">Vite + React</span>
          </div>
          <div className="flex items-center">
            <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-bold mr-2">
              Language
            </span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">TypeScript</span>
          </div>
          <div className="flex items-center">
            <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-bold mr-2">
              Routing
            </span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">React Router V6</span>
          </div>
        </div>

        <div className="flex items-center text-emerald-500">
          <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></span>
          <span className="text-xs font-bold uppercase tracking-wider">Foundation Ready</span>
        </div>
      </div>
    </div>
  );
};
