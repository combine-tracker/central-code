import React from 'react';
import { DividerProps } from '../../types';
import { classNames } from '../../utils';

export const Divider: React.FC<DividerProps> = ({
  orientation = 'horizontal',
  label,
  className = '',
}) => {
  if (orientation === 'vertical') {
    return <div className={classNames('w-[1px] bg-slate-200 self-stretch shrink-0', className)} />;
  }

  if (label) {
    return (
      <div className={classNames('relative flex items-center w-full my-4', className)}>
        <div className="flex-grow border-t border-slate-200" />
        <span className="px-3 text-xs font-mono uppercase tracking-widest text-slate-400 bg-white">
          {label}
        </span>
        <div className="flex-grow border-t border-slate-200" />
      </div>
    );
  }

  return <div className={classNames('w-full border-t border-slate-200 my-4 shrink-0', className)} />;
};
