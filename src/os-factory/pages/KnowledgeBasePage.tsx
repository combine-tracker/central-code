import React from 'react';
import { ContentLayout } from '../layouts/ContentLayout';
import { SectionCard, Badge } from '../components/ui';
import { NAVIGATION_CONFIG } from '../config/navigation';

export const KnowledgeBasePage: React.FC = () => {
  const item = NAVIGATION_CONFIG.find((n) => n.id === 'knowledge-base');

  return (
    <ContentLayout
      title={item?.title || 'Knowledge Base'}
      description={item?.description || 'Documentation repository and domain reference library.'}
      moduleId={item?.moduleId || '006'}
    >
      <div className="space-y-6">
        <SectionCard
          title="Domain Knowledge Repository"
          subtitle="Module 006 Infrastructure Placeholder"
          action={<Badge variant="warning">PLANNED MODULE</Badge>}
        >
          <div className="py-8 text-center space-y-2">
            <p className="text-sm text-slate-600 font-medium">
              Registered Module Route: <code className="bg-slate-100 px-2 py-1 rounded text-xs font-mono text-indigo-600">/knowledge-base</code>
            </p>
            <p className="text-xs text-slate-500 max-w-lg mx-auto">
              This workspace is reserved for technical documentation, architectural standards guides, and domain rule repositories.
            </p>
          </div>
        </SectionCard>
      </div>
    </ContentLayout>
  );
};
