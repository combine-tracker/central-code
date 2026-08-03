import React from 'react';
import { ContentLayout } from '../layouts/ContentLayout';
import { EmptyState, Button } from '../components/ui';
import { Hammer, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

interface UnderConstructionPageProps {
  moduleTitle?: string;
  moduleId?: string;
}

export const UnderConstructionPage: React.FC<UnderConstructionPageProps> = ({
  moduleTitle = 'Active Module',
  moduleId = 'DEV',
}) => {
  return (
    <ContentLayout
      title={moduleTitle}
      description="Active engineering phase in progress."
      moduleId={moduleId}
    >
      <EmptyState
        title={`${moduleTitle} Module - Under Active Construction`}
        description="Engineering standards and components for this module are currently being implemented in accordance with Phase 2 specifications."
        icon={<Hammer className="w-6 h-6 text-amber-600" />}
        action={
          <Link to="/">
            <Button variant="outline" icon={<ArrowLeft className="w-4 h-4" />}>
              Return to Dashboard
            </Button>
          </Link>
        }
      />
    </ContentLayout>
  );
};
