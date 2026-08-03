import React from 'react';
import { ContentLayout } from '../layouts/ContentLayout';
import { EmptyState, Button } from '../components/ui';
import { FileQuestion, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export const NotFoundPage: React.FC = () => {
  return (
    <ContentLayout
      title="404 - Module Route Not Found"
      description="The requested page route does not exist in the navigation table."
      moduleId="404"
    >
      <EmptyState
        title="Page Route Not Found"
        description="The URL path you attempted to access is not registered in the OS Factory navigation registry."
        icon={<FileQuestion className="w-6 h-6 text-red-600" />}
        action={
          <Link to="/">
            <Button variant="primary" icon={<ArrowLeft className="w-4 h-4" />}>
              Return to Dashboard
            </Button>
          </Link>
        }
      />
    </ContentLayout>
  );
};
