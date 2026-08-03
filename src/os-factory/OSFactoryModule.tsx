import React from 'react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';
import { DashboardPage } from './pages/DashboardPage';
import { BlueprintPage } from './pages/BlueprintPage';
import { ManufacturingPage } from './pages/ManufacturingPage';
import { AIWorkspacePage } from './pages/AIWorkspacePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { KnowledgeBasePage } from './pages/KnowledgeBasePage';
import { SettingsPage } from './pages/SettingsPage';
import { NotFoundPage } from './pages/NotFoundPage';

export function OSFactoryModule() {
  return (
    <div className="w-full h-[calc(100vh-45px)] overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="blueprint" element={<BlueprintPage />} />
            <Route path="manufacturing" element={<ManufacturingPage />} />
            <Route path="ai-workspace" element={<AIWorkspacePage />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="knowledge-base" element={<KnowledgeBasePage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </div>
  );
}

export default OSFactoryModule;
