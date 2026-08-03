import React from 'react';
import { PageMetadata } from '../../types';
import { Badge } from './Badge';

interface PageHeaderProps extends PageMetadata {
  actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  moduleId,
  category,
  actions,
}) => {
  return (
    <div id="page-header" className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
      <div>
        <div className="flex items-center space-x-2 mb-1">
          {category && (
            <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              {category}
            </span>
          )}
          {moduleId && (
            <Badge variant="indigo" size="sm">
              MODULE {moduleId}
            </Badge>
          )}
        </div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">{title}</h1>
        {description && <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">{description}</p>}
      </div>

      {actions && <div className="flex items-center space-x-3 shrink-0">{actions}</div>}
    </div>
  );
};
