import { ReactNode } from 'react';

/**
 * OS Factory - Global Type Definitions
 */

export type NavigationSection = 'main' | 'footer' | 'secondary';

export interface NavigationItem {
  id: string;
  title: string;
  path: string;
  iconName: string;
  moduleId?: string;
  description?: string;
  badge?: string;
  section?: NavigationSection;
  isExternal?: boolean;
}

export type NavItem = NavigationItem;

export interface ModuleInfo {
  id: string;
  name: string;
  version: string;
  status: 'active' | 'in-development' | 'planned';
  description: string;
}

export interface PageMetadata {
  title: string;
  description?: string;
  moduleId?: string;
  category?: string;
  breadcrumbs?: { label: string; path?: string }[];
}

export interface ApplicationConfig {
  name: string;
  tagline: string;
  version: string;
  phase: string;
  environment: 'development' | 'staging' | 'production';
  features: {
    enableSidebarToggle: boolean;
    enableBreadcrumbs: boolean;
    enableStatusBadges: boolean;
    enableModuleHeaders: boolean;
  };
  defaultRoute: string;
}

export interface PageProps extends PageMetadata {
  children?: ReactNode;
  actions?: ReactNode;
}

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  icon?: ReactNode;
}

export type BadgeVariant = 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'indigo';

export interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  className?: string;
}

export interface SectionCardProps {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  action?: ReactNode;
  footer?: ReactNode;
  className?: string;
  headerBorder?: boolean;
}

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export interface DividerProps {
  orientation?: 'horizontal' | 'vertical';
  label?: string;
  className?: string;
}
