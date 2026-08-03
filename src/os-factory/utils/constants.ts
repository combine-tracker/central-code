import { NAVIGATION_CONFIG } from '../config/navigation';
import { APP_METADATA } from '../config/constants';
import { NavigationItem } from '../types';

export const APP_INFO = {
  name: APP_METADATA.NAME,
  tagline: APP_METADATA.TAGLINE,
  version: APP_METADATA.VERSION,
  module: `${APP_METADATA.DEFAULT_MODULE_ID} - ${APP_METADATA.PHASE}`,
};

export const NAVIGATION_ITEMS: NavigationItem[] = NAVIGATION_CONFIG;
