import React from 'react';
import { ContentLayout } from '../layouts/ContentLayout';
import { EmptyState, Button } from '../components/ui';
import { Clock, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ComingSoonPageProps {
  moduleTitle?: string;
  moduleId?: string;
}

export const ComingSoonPage: React.FC<ComingSoonPageProps> = ({
  moduleTitle = 'Future Module',
  moduleId = 'NEXT',
}) => {
  return (
    <ContentLayout
      title={moduleTitle}
      description="Scheduled module expansion for future OS Factory iterations."
      moduleId={moduleId}
    >
      <EmptyState
        title={`${moduleTitle} Module - Coming Soon`}
        description="This module is registered in the OS Factory architectural framework and scheduled for development in an upcoming phase."
        icon={<Clock className="w-6 h-6 text-indigo-600" />}
        action={
          <Link to="/">
            <Button variant="outline" icon={<ArrowLeft className="w-4 h-4" />}>
              Back to Dashboard
            </Button>
          </Link>
        }
      />
    </ContentLayout>
  );
};
