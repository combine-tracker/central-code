import React from 'react';
import { ContentLayout } from '../layouts/ContentLayout';
import { SectionCard, Badge } from '../components/ui';
import { NAVIGATION_CONFIG } from '../config/navigation';

export const SettingsPage: React.FC = () => {
  const item = NAVIGATION_CONFIG.find((n) => n.id === 'settings');

  return (
    <ContentLayout
      title={item?.title || 'Settings'}
      description={item?.description || 'System configuration, environment definitions, and global parameters.'}
      moduleId={item?.moduleId || '007'}
    >
      <div className="space-y-6">
        <SectionCard
          title="System Settings & Configuration"
          subtitle="Module 007 Infrastructure Placeholder"
          action={<Badge variant="warning">PLANNED MODULE</Badge>}
        >
          <div className="py-8 text-center space-y-2">
            <p className="text-sm text-slate-600 font-medium">
              Registered Module Route: <code className="bg-slate-100 px-2 py-1 rounded text-xs font-mono text-indigo-600">/settings</code>
            </p>
            <p className="text-xs text-slate-500 max-w-lg mx-auto">
              This workspace is reserved for platform environment variables, engineering defaults, and global platform preferences.
            </p>
          </div>
        </SectionCard>
      </div>
    </ContentLayout>
  );
};
