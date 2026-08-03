import React from 'react';
import { ButtonProps } from '../../types';
import { classNames } from '../../utils';

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  disabled = false,
  className = '',
  type = 'button',
  icon,
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 shrink-0';

  const sizeStyles = {
    sm: 'px-2.5 py-1.5 text-xs gap-1.5',
    md: 'px-3.5 py-2 text-sm gap-2',
    lg: 'px-4 py-2.5 text-base gap-2.5',
  };

  const variantStyles = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700 border border-transparent shadow-xs disabled:bg-indigo-300',
    secondary: 'bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-200 disabled:bg-slate-50 disabled:text-slate-400',
    outline: 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-300 shadow-2xs disabled:bg-slate-50 disabled:text-slate-400',
    ghost: 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 border border-transparent disabled:text-slate-300',
    danger: 'bg-red-600 text-white hover:bg-red-700 border border-transparent shadow-xs disabled:bg-red-300',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={classNames(
        baseStyles,
        sizeStyles[size],
        variantStyles[variant],
        disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
        className
      )}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </button>
  );
};
