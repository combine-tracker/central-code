import { NavigationItem } from '../types';

/**
 * OS Factory - Navigation Architecture Registry
 * Defines all top-level module routes for the application shell.
 * Future modules register their navigation entries directly in this configuration.
 */
export const NAVIGATION_CONFIG: NavigationItem[] = [
  {
    id: 'dashboard',
    title: 'Dashboard',
    path: '/',
    iconName: 'LayoutDashboard',
    moduleId: '001',
    description: 'Central workspace overview for OS Factory operations.',
    section: 'main',
  },
  {
    id: 'blueprint',
    title: 'Blueprint',
    path: '/blueprint',
    iconName: 'FileCode2',
    moduleId: '002',
    description: 'System architectural modeling and component structure definitions.',
    section: 'main',
  },
  {
    id: 'manufacturing',
    title: 'Manufacturing',
    path: '/manufacturing',
    iconName: 'Cpu',
    moduleId: '003',
    description: 'Software production pipeline and build generation controls.',
    section: 'main',
  },
  {
    id: 'ai-workspace',
    title: 'AI Workspace',
    path: '/ai-workspace',
    iconName: 'Bot',
    moduleId: '004',
    description: 'Intelligent synthesis environment and model operations hub.',
    section: 'main',
  },
  {
    id: 'projects',
    title: 'Projects',
    path: '/projects',
    iconName: 'FolderKanban',
    moduleId: '005',
    description: 'Software project directory and lifecycle management.',
    section: 'main',
  },
  {
    id: 'knowledge-base',
    title: 'Knowledge Base',
    path: '/knowledge-base',
    iconName: 'BookOpen',
    moduleId: '006',
    description: 'Documentation repository and domain reference library.',
    section: 'main',
  },
  {
    id: 'settings',
    title: 'Settings',
    path: '/settings',
    iconName: 'Settings',
    moduleId: '007',
    description: 'System configuration, environment definitions, and global parameters.',
    section: 'footer',
  },
];
