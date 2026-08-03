import React from 'react';
import { SectionCardProps } from '../../types';
import { classNames } from '../../utils';

export const SectionCard: React.FC<SectionCardProps> = ({
  title,
  subtitle,
  children,
  action,
  footer,
  className = '',
  headerBorder = true,
}) => {
  return (
    <div
      className={classNames(
        'bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between overflow-hidden shadow-2xs transition-colors',
        className
      )}
    >
      {(title || action) && (
        <div
          className={classNames(
            'px-6 py-4 flex items-center justify-between',
            headerBorder ? 'border-b border-slate-200 dark:border-slate-800' : ''
          )}
        >
          <div>
            {title && (
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                {title}
              </h2>
            )}
            {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
          {action && <div className="shrink-0 ml-4">{action}</div>}
        </div>
      )}

      <div className="p-6 flex-1">{children}</div>

      {footer && (
        <div className="px-6 py-3 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          {footer}
        </div>
      )}
    </div>
  );
};
