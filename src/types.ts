export type ProductType =
  | 'Story Book'
  | 'Coloring Book'
  | 'Learning Book'
  | 'Activity Book'
  | 'Worksheets'
  | 'Flashcards'
  | 'Bundle Product';

export type ProductCategory = ProductType | 'Comic Book';

export type TargetAge =
  | '0-2 Years'
  | '3-5 Years'
  | '4-6 Years'
  | '5-7 Years'
  | '8-12 Years';

export type ProductStatus =
  | 'Draft'
  | 'Needs Review'
  | 'Finished'
  | 'Published'
  | 'Archived';

export type PublishingPlatform =
  | 'Amazon KDP'
  | 'Etsy'
  | 'Teachers Pay Teachers'
  | 'Gumroad'
  | 'Personal Website'
  | 'IngramSpark';

export type BookCollection =
  | 'Animals'
  | 'Dinosaurs'
  | 'Farm'
  | 'Fantasy'
  | 'Vehicles'
  | 'Nature'
  | 'Character Books'
  | 'Holidays'
  | 'ABC & Numbers'
  | 'General';

export interface ProductProgress {
  storyWritten: number;
  illustrations: number;
  layout: number;
  proofreading: number;
  cover: number;
  export: number;
}

export interface ProductPrompts {
  characterPrompt?: string;
  backgroundPrompt?: string;
  speechBubblePrompt?: string;
  stylePrompt?: string;
  generalNotes?: string;
}

export type ProductAccessLevel = string;

export interface ProductFiles {
  pdfUrl: string; // Interior PDF File
  coverImage: string; // Cover Image Artwork
  canvaLink: string; // Canva Link
  publicViewLink?: string; // Public View Link
  accessLevel?: ProductAccessLevel; // Access Level
  pdfCompressUrl?: string; // PDF Digital Compress
  pdfPagesSeparateUrl?: string; // PDF Digital Download Pages as Separate Files
  pdfPrintPagesSeparateUrl?: string; // Same PDF Print Download Pages as Separate Files
  sourceFolder: string; // Source Artwork Folder
  exportFolder?: string; // Export Folder Path or URL
}

export interface Product {
  id: string;
  title: string;
  subtitle: string;
  author?: string;
  productType: ProductType;
  category?: ProductCategory;
  collection?: BookCollection;
  theme: string;
  series: string;
  ageRange: TargetAge;
  ageGroup?: TargetAge;
  status?: ProductStatus;
  pageCount?: number;
  pages?: number;
  trimSize?: string;
  price?: number;
  language?: string;
  volume?: string;
  isbn?: string;
  description: string;
  tags: string[];
  coverImage: string;
  files: ProductFiles;
  aiPrompt: string;
  prompts?: ProductPrompts;
  notes: string;
  platforms?: PublishingPlatform[];
  progress?: ProductProgress;
  isFavorite: boolean;
  isArchived: boolean;
  lastOpenedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ThemeItem {
  id: string;
  name: string;
  icon: string;
  description: string;
  coverImage: string;
}

export interface SeriesItem {
  id: string;
  name: string;
  characterName: string;
  description: string;
  avatar: string;
  coverImage?: string;
}

export interface BundleItem {
  id: string;
  name: string;
  description: string;
  coverImage: string;
  series?: string;
  theme?: string;
  productIds: string[];
  isFavorite: boolean;
  isArchived: boolean;
  createdAt: string;
}

export type AssetCategory =
  | 'Characters'
  | 'Backgrounds'
  | 'Speech Bubbles'
  | 'Frames & Borders'
  | 'Fonts'
  | 'Color Palettes'
  | 'Textures & Patterns'
  | 'Icons'
  | 'Logos & Branding'
  | 'Templates'
  | 'Decorative Elements'
  | 'Page Layouts';

export interface AssetAttachment {
  id: string;
  name: string;
  type: 'Image' | 'PDF' | 'SVG' | 'PNG' | 'JPG' | 'ZIP' | 'Canva Link' | 'Reference Folder' | 'Other';
  url: string;
}

export interface AssetItem {
  id: string;
  title: string;
  category: AssetCategory;
  tags: string[];
  description: string;
  previewUrl?: string;
  paletteColors?: string[];
  sourceFolder?: string;
  relatedProducts?: string[];
  relatedSeries?: string[];
  relatedThemes?: string[];
  attachments?: AssetAttachment[];
  notes?: string;
  usageCount?: number;
  isFavorite: boolean;
  isArchived: boolean;
  createdAt: string;
  updatedAt?: string;
}

export type PromptCategory =
  | 'Story Prompts'
  | 'Coloring Book Prompts'
  | 'Learning Book Prompts'
  | 'Character Prompts'
  | 'Background Prompts'
  | 'Cover Prompts'
  | 'Speech Bubble Prompts'
  | 'Metadata Prompts'
  | 'Marketing Prompts'
  | 'SEO & Keywords';

export type PromptStatus = 'Approved' | 'Experimental' | 'Archived';

export interface PromptVersion {
  version: string;
  date: string;
  changes: string;
  text: string;
}

export interface PromptItem {
  id: string;
  title: string;
  category: PromptCategory;
  description: string;
  promptText: string;
  exampleOutput?: string;
  relatedSeries?: string[];
  relatedTheme?: string;
  relatedProductType?: ProductType | string;
  tags: string[];
  versionHistory?: PromptVersion[];
  status: PromptStatus;
  notes?: string;
  isFavorite: boolean;
  isArchived: boolean;
  createdAt: string;
  updatedAt?: string;
}

export type DownloadableCategory = 'Manga' | 'Thoughts' | 'Others';

export type DownloadableFileType = 'doc' | 'sheet' | 'pdf' | 'text' | 'gdoc' | 'gsheet';

export interface DownloadableFileItem {
  id: string;
  title: string;
  category: DownloadableCategory;
  fileType: DownloadableFileType;
  fileSize?: string;
  url?: string;
  content?: string;
  sheetData?: string[][];
  tags: string[];
  notes?: string;
  isFavorite?: boolean;
  isArchived?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ActiveTab =
  | 'home'
  | 'product-types'
  | 'themes'
  | 'series'
  | 'bundles'
  | 'assets'
  | 'prompts'
  | 'downloadable-files'
  | 'favorites'
  | 'archive';

export type CreateType =
  | 'Story Book'
  | 'Coloring Book'
  | 'Learning Book'
  | 'Activity Book'
  | 'Worksheets'
  | 'Flashcards'
  | 'Bundle'
  | 'New Series'
  | 'New Theme'
  | 'New Asset'
  | 'New Prompt';

