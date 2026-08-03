import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { TopHeader } from './TopHeader';
import { useSidebarState } from '../hooks';

export const MainLayout: React.FC = () => {
  const { isOpen, toggle } = useSidebarState(true);

  return (
    <div id="app-root-layout" className="flex h-full w-full overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Left Sidebar Navigation */}
      <Sidebar isOpen={isOpen} onToggle={toggle} />

      {/* Main Workspace Container Stack */}
      <div id="app-main-container" className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Top Header */}
        <TopHeader />

        {/* Main Content Workspace */}
        <main id="main-content-area" className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
