/**
 * OS Factory - Layout & Dimension Constants
 * Global values for framework shell calculations.
 */

export const LAYOUT_CONSTANTS = {
  SIDEBAR_EXPANDED_WIDTH: '16rem',  // 256px
  SIDEBAR_COLLAPSED_WIDTH: '5rem',  // 80px
  HEADER_HEIGHT: '4rem',           // 64px
  PAGE_MAX_WIDTH: '80rem',          // 1280px (max-w-7xl)
  ANIMATION_DURATION_MS: 200,      // Reserved for transition timings
  PAGE_PADDING_DESKTOP: '2.5rem',  // 40px (p-10)
  PAGE_PADDING_MOBILE: '1.25rem',  // 20px (p-5)
} as const;

export const APP_METADATA = {
  NAME: 'OS Factory',
  TAGLINE: 'Operating System Factory',
  VERSION: '1.0.0',
  FRAMEWORK: 'React + TypeScript + Vite',
  PHASE: 'Phase 2 - Engineering Standards',
  DEFAULT_MODULE_ID: '001',
} as const;
