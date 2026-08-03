import { ApplicationConfig } from '../types';
import { APP_METADATA } from './constants';

/**
 * OS Factory - Global Application Configuration
 * Centralized settings governing application environment and active modules.
 */
export const appConfig: ApplicationConfig = {
  name: APP_METADATA.NAME,
  tagline: APP_METADATA.TAGLINE,
  version: APP_METADATA.VERSION,
  phase: APP_METADATA.PHASE,
  environment: 'development',
  features: {
    enableSidebarToggle: true,
    enableBreadcrumbs: true,
    enableStatusBadges: true,
    enableModuleHeaders: true,
  },
  defaultRoute: '/',
};
