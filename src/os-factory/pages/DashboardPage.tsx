import React from 'react';
import { ContentLayout } from '../layouts/ContentLayout';
import { SectionCard, Badge } from '../components/ui';

export const DashboardPage: React.FC = () => {
  return (
    <ContentLayout
      title="Dashboard"
      description="Project Foundation Phase 2 — Engineering Standards Architecture Visualization"
      moduleId="001"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
        {/* Architecture Map Card */}
        <SectionCard
          title="System Architecture Map"
          subtitle="Layout & Component Hierarchy"
          action={<Badge variant="indigo">PHASE 2 ACTIVE</Badge>}
          className="lg:col-span-7"
        >
          <div className="flex-1 flex flex-col items-center justify-center space-y-4 py-4">
            <div className="w-52 p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-center shadow-2xs">
              <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 mb-1 block">layouts/</span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">MainLayout.tsx</span>
            </div>

            <div className="w-[1px] h-4 bg-slate-300 dark:bg-slate-700" />

            <div className="flex flex-wrap justify-center gap-3">
              <div className="w-32 p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-center shadow-2xs">
                <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 mb-0.5 block">components/</span>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Sidebar.tsx</span>
              </div>
              <div className="w-36 p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-center shadow-2xs">
                <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 mb-0.5 block">layouts/</span>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 underline decoration-indigo-400 underline-offset-4">
                  ContentLayout.tsx
                </span>
              </div>
              <div className="w-32 p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-center shadow-2xs">
                <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 mb-0.5 block">layouts/</span>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">TopHeader.tsx</span>
              </div>
            </div>

            <div className="w-[1px] h-4 bg-slate-300 dark:bg-slate-700" />

            <div className="w-52 p-3 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900 rounded-md text-center shadow-2xs">
              <span className="text-[10px] font-mono text-indigo-400 dark:text-indigo-300 mb-1 block">config/navigation.ts</span>
              <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">Central Route Registry</span>
            </div>
          </div>
        </SectionCard>

        {/* Directory Structure Card */}
        <div className="lg:col-span-5 bg-slate-900 dark:bg-slate-950 rounded-xl p-6 text-slate-300 font-mono text-sm overflow-hidden flex flex-col justify-between border border-slate-800">
          <div className="flex items-center space-x-2 mb-4">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="ml-4 text-xs text-slate-400">src/ (Engineering Standards)</span>
          </div>

          <div className="flex-1 space-y-1.5 py-3 border-t border-slate-800 text-xs overflow-y-auto">
            <div className="flex items-center"><span className="text-indigo-400 mr-2">▸</span> <span>assets/</span></div>
            <div className="flex items-center"><span className="text-indigo-400 mr-2">▸</span> <span className="text-white font-bold">components/</span></div>
            <div className="pl-4 text-slate-500 font-mono">└ ui/ (Button, Badge, Card...)</div>
            <div className="flex items-center"><span className="text-indigo-400 mr-2">▸</span> <span className="text-white font-bold">config/</span></div>
            <div className="pl-4 text-slate-500 font-mono">└ app.config.ts, tokens.ts...</div>
            <div className="flex items-center"><span className="text-indigo-400 mr-2">▸</span> <span>docs/ (ARCHITECTURE.md)</span></div>
            <div className="flex items-center"><span className="text-indigo-400 mr-2">▸</span> <span>hooks/</span></div>
            <div className="flex items-center"><span className="text-indigo-400 mr-2">▸</span> <span>layouts/</span></div>
            <div className="flex items-center"><span className="text-indigo-400 mr-2">▸</span> <span>pages/</span></div>
            <div className="flex items-center"><span className="text-indigo-400 mr-2">▸</span> <span>services/</span></div>
            <div className="flex items-center"><span className="text-indigo-400 mr-2">▸</span> <span>styles/</span></div>
            <div className="flex items-center"><span className="text-indigo-400 mr-2">▸</span> <span>types/</span></div>
            <div className="flex items-center"><span className="text-indigo-400 mr-2">▸</span> <span>utils/</span></div>
          </div>
        </div>
      </div>
    </ContentLayout>
  );
};
