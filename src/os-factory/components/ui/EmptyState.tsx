import React from 'react';
import { EmptyStateProps } from '../../types';
import { classNames } from '../../utils';
import { Boxes } from 'lucide-react';

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  action,
  className = '',
}) => {
  return (
    <div
      className={classNames(
        'flex flex-col items-center justify-center p-8 lg:p-12 text-center bg-white border border-slate-200 rounded-xl shadow-2xs space-y-3 min-h-[320px]',
        className
      )}
    >
      <div className="w-12 h-12 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100 shrink-0">
        {icon || <Boxes className="w-6 h-6 text-indigo-600" />}
      </div>
      <h3 className="text-base font-bold text-slate-900 tracking-tight">{title}</h3>
      <p className="text-xs text-slate-500 max-w-md leading-relaxed">{description}</p>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
};
