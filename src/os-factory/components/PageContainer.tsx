import React from 'react';
import { ContentLayout } from '../layouts/ContentLayout';
import { PageProps } from '../types';

export const PageContainer: React.FC<PageProps> = (props) => {
  return <ContentLayout {...props} />;
};
