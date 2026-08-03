import React from 'react';
import { ContentLayout } from '../layouts/ContentLayout';
import { SectionCard, Badge } from '../components/ui';
import { NAVIGATION_CONFIG } from '../config/navigation';

export const ProjectsPage: React.FC = () => {
  const item = NAVIGATION_CONFIG.find((n) => n.id === 'projects');

  return (
    <ContentLayout
      title={item?.title || 'Projects'}
      description={item?.description || 'Software project directory and lifecycle management.'}
      moduleId={item?.moduleId || '005'}
    >
      <div className="space-y-6">
        <SectionCard
          title="Project Lifecycle Directory"
          subtitle="Module 005 Infrastructure Placeholder"
          action={<Badge variant="warning">PLANNED MODULE</Badge>}
        >
          <div className="py-8 text-center space-y-2">
            <p className="text-sm text-slate-600 font-medium">
              Registered Module Route: <code className="bg-slate-100 px-2 py-1 rounded text-xs font-mono text-indigo-600">/projects</code>
            </p>
            <p className="text-xs text-slate-500 max-w-lg mx-auto">
              This workspace is reserved for project portfolio management, build artifact history, and project configuration state.
            </p>
          </div>
        </SectionCard>
      </div>
    </ContentLayout>
  );
};
