import React, { useState } from 'react';
import {
  X,
  Edit2,
  Copy,
  Trash2,
  Star,
  ExternalLink,
  FileText,
  Folder,
  Image as ImageIcon,
  CheckSquare,
  Clipboard,
  Check,
  Download,
  Sliders,
  Sparkles,
  Eye,
  Globe,
  Lock,
  Key,
} from 'lucide-react';
import { Product, ProductProgress } from '../types';
import { calculateOverallProgress } from '../utils/storage';
import { DocumentCanvasViewerModal } from './DocumentCanvasViewerModal';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onEditProduct: (p: Product) => void;
  onDuplicateProduct: (p: Product) => void;
  onDeleteProduct: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onUpdateProgress: (id: string, progress: ProductProgress) => void;
  onUpdateNotes: (id: string, notes: string) => void;
  onOpenChecklist: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onEditProduct,
  onDuplicateProduct,
  onDeleteProduct,
  onToggleFavorite,
  onUpdateProgress,
  onUpdateNotes,
  onOpenChecklist,
}) => {
  if (!product) return null;

  const [activeTab, setActiveTab] = useState<'progress' | 'files' | 'prompts' | 'metadata'>('files');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [editableNotes, setEditableNotes] = useState(
    product.prompts?.generalNotes || product.notes || ''
  );
  const [isCanvasViewerOpen, setIsCanvasViewerOpen] = useState(false);
  const [canvasFileType, setCanvasFileType] = useState<'pdf' | 'cover' | 'canva' | 'compress' | 'pages' | 'printPages' | 'source' | 'export'>('pdf');

  const overallProgress = calculateOverallProgress(product.progress);

  const handleCopyText = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleProgressChange = (key: keyof ProductProgress, val: number) => {
    const updated = {
      ...product.progress,
      [key]: val,
    };
    onUpdateProgress(product.id, updated);
  };

  const handleNotesSave = () => {
    onUpdateNotes(product.id, editableNotes);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-detail-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-6"
    >
      <div className="relative w-full max-w-4xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden border border-slate-200 my-auto max-h-[92dvh] flex flex-col">
        {/* Header Bar */}
        <div className="relative bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-4 sm:p-6 shrink-0">
          <button
            type="button"
            id="detail-close-btn"
            onClick={onClose}
            aria-label="Close detail modal"
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
            {/* Cover Thumbnail */}
            <div className="w-28 h-36 rounded-2xl bg-slate-800/90 border-2 border-white/20 shrink-0 relative flex flex-col items-center justify-center p-2 text-center shadow-lg">
              {(product.coverImage && (product.coverImage.startsWith('data:') || product.coverImage.startsWith('blob:'))) ||
              (product.files?.coverImage && (product.files.coverImage.startsWith('data:') || product.files.coverImage.startsWith('blob:'))) ? (
                <img
                  src={product.coverImage || product.files?.coverImage}
                  alt={product.title}
                  className="w-full h-full object-cover rounded-xl"
                />
              ) : (
                <div className="space-y-1">
                  <span className="text-3xl block">📖</span>
                  <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider block">
                    {product.productType}
                  </span>
                </div>
              )}
            </div>

            {/* Title & Metadata */}
            <div className="flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-500 text-white">
                  {product.productType}
                </span>
                {product.series && product.series !== 'None' && (
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-900/80 text-indigo-200 border border-indigo-700">
                    Series: {product.series}
                  </span>
                )}
                {product.theme && (
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-900/80 text-emerald-200 border border-emerald-700">
                    Theme: {product.theme}
                  </span>
                )}
                <span className="text-xs font-medium text-slate-300">
                  {product.ageRange}
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {product.title}
              </h2>
              {product.subtitle && (
                <p className="text-sm text-slate-300 font-medium">{product.subtitle}</p>
              )}

              <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-slate-300">
                <span>Page Count: <strong className="text-white">{product.pageCount || 24} Pages</strong></span>
                <span>•</span>
                <span>Trim Size: <strong className="text-white">{product.trimSize || '8.5 x 11 in'}</strong></span>
                <span>•</span>
                <span>Status: <strong className="text-amber-300">{product.status}</strong></span>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2 self-start md:self-auto">
              <button
                type="button"
                id="detail-fav-btn"
                onClick={() => onToggleFavorite(product.id)}
                className={`p-2.5 rounded-xl border transition-colors ${
                  product.isFavorite
                    ? 'bg-amber-400 text-slate-950 border-amber-300'
                    : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                }`}
                title="Toggle Favorite"
              >
                <Star className={`w-4 h-4 ${product.isFavorite ? 'fill-slate-950' : ''}`} />
              </button>

              <button
                type="button"
                id="detail-edit-btn"
                onClick={() => {
                  onClose();
                  onEditProduct(product);
                }}
                className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-md"
              >
                <Edit2 className="w-4 h-4" />
                <span>Edit</span>
              </button>

              <button
                type="button"
                id="detail-duplicate-btn"
                onClick={() => {
                  onDuplicateProduct(product);
                  onClose();
                }}
                className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
                title="Duplicate Record"
              >
                <Copy className="w-4 h-4" />
              </button>

              <button
                type="button"
                id="detail-delete-btn"
                onClick={() => {
                  if (confirm('Are you sure you want to delete this product from your studio?')) {
                    onDeleteProduct(product.id);
                    onClose();
                  }
                }}
                className="p-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/40 text-rose-300 transition-colors"
                title="Delete Product"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 pt-3 gap-2 overflow-x-auto text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('files')}
            className={`px-4 py-3 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'files'
                ? 'border-indigo-600 text-indigo-700 bg-white rounded-t-xl'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Folder className="w-4 h-4" />
            Files & Working Links
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('progress')}
            className={`px-4 py-3 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'progress'
                ? 'border-indigo-600 text-indigo-700 bg-white rounded-t-xl'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sliders className="w-4 h-4" />
            Publishing Progress ({overallProgress}%)
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('prompts')}
            className={`px-4 py-3 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'prompts'
                ? 'border-indigo-600 text-indigo-700 bg-white rounded-t-xl'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            AI Generation Prompts
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('metadata')}
            className={`px-4 py-3 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'metadata'
                ? 'border-indigo-600 text-indigo-700 bg-white rounded-t-xl'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="w-4 h-4" />
            Book Details & Metadata
          </button>
        </div>

        {/* Tab Body Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* TAB: FILES & LINKS */}
          {activeTab === 'files' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between bg-indigo-50/80 dark:bg-indigo-950/40 p-3.5 rounded-2xl border border-indigo-200/80 dark:border-indigo-800">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-900 dark:text-indigo-200">
                  <Eye className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Embedded Document Canvas & Digital Selling Assets</span>
                </div>
                {product.files?.accessLevel && (
                  <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-indigo-600 text-white truncate max-w-[200px]">
                    {product.files.accessLevel.startsWith('http') ? 'Canva Access Link Configured' : product.files.accessLevel}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* 1. Cover Image Artwork */}
                <div className="bg-slate-50 dark:bg-slate-900/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-amber-500" />
                      Cover Image Artwork
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCanvasFileType('cover');
                        setIsCanvasViewerOpen(true);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold flex items-center gap-1 transition-colors shadow-2xs"
                    >
                      <Eye className="w-3 h-3" /> Canvas View
                    </button>
                  </div>
                  <div className="flex items-center gap-3 bg-white dark:bg-slate-950 p-2 rounded-xl border border-slate-200 dark:border-slate-800">
                    {product.coverImage || product.files?.coverImage ? (
                      <img
                        src={product.coverImage || product.files?.coverImage}
                        alt="Cover"
                        className="w-10 h-12 object-cover rounded-md border"
                      />
                    ) : (
                      <div className="w-10 h-12 rounded-md bg-slate-100 flex items-center justify-center text-slate-400 text-xs">
                        🖼️
                      </div>
                    )}
                    <span className="text-xs text-slate-600 dark:text-slate-400 font-mono truncate">
                      {product.coverImage || product.files?.coverImage || 'No artwork assigned'}
                    </span>
                  </div>
                </div>

                {/* 2. Interior PDF File */}
                <div className="bg-slate-50 dark:bg-slate-900/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-rose-500" />
                      Interior PDF File (Manuscript)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCanvasFileType('pdf');
                        setIsCanvasViewerOpen(true);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold flex items-center gap-1 transition-colors shadow-2xs"
                    >
                      <Eye className="w-3 h-3" /> View Canvas
                    </button>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-mono break-all bg-white dark:bg-slate-950 p-2 rounded-xl border border-slate-200 dark:border-slate-800">
                    {product.files?.pdfUrl || 'No PDF manuscript assigned'}
                  </p>
                </div>

                {/* 3. Canva & Public View Link */}
                <div className="bg-slate-50 dark:bg-slate-900/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <Globe className="w-4 h-4 text-sky-500" />
                      Canva Link & Public Preview
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCanvasFileType('canva');
                        setIsCanvasViewerOpen(true);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-bold flex items-center gap-1 transition-colors shadow-2xs"
                    >
                      <Eye className="w-3 h-3" /> View Canvas
                    </button>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-mono break-all bg-white dark:bg-slate-950 p-2 rounded-xl border border-slate-200 dark:border-slate-800">
                    {product.files?.canvaLink || product.files?.publicViewLink || 'No Canva or public preview link'}
                  </p>
                </div>

                {/* 4. PDF Digital Compress */}
                <div className="bg-slate-50 dark:bg-slate-900/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-emerald-500" />
                      PDF Digital Compress
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCanvasFileType('compress');
                        setIsCanvasViewerOpen(true);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center gap-1 transition-colors shadow-2xs"
                    >
                      <Eye className="w-3 h-3" /> View Canvas
                    </button>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-mono break-all bg-white dark:bg-slate-950 p-2 rounded-xl border border-slate-200 dark:border-slate-800">
                    {product.files?.pdfCompressUrl || 'No compressed PDF file assigned'}
                  </p>
                </div>

                {/* 5. Split Download Pages */}
                <div className="bg-slate-50 dark:bg-slate-900/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-purple-500" />
                      Split PDF Pages (.ZIP)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCanvasFileType('pages');
                        setIsCanvasViewerOpen(true);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-[11px] font-bold flex items-center gap-1 transition-colors shadow-2xs"
                    >
                      <Eye className="w-3 h-3" /> View Canvas
                    </button>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-mono break-all bg-white dark:bg-slate-950 p-2 rounded-xl border border-slate-200 dark:border-slate-800">
                    {product.files?.pdfPagesSeparateUrl || 'No split pages file assigned'}
                  </p>
                </div>

                {/* 6. Same PDF Print Pages */}
                <div className="bg-slate-50 dark:bg-slate-900/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-orange-500" />
                      Print Ready Separate Pages
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCanvasFileType('printPages');
                        setIsCanvasViewerOpen(true);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-orange-600 hover:bg-orange-500 text-white text-[11px] font-bold flex items-center gap-1 transition-colors shadow-2xs"
                    >
                      <Eye className="w-3 h-3" /> View Canvas
                    </button>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-mono break-all bg-white dark:bg-slate-950 p-2 rounded-xl border border-slate-200 dark:border-slate-800">
                    {product.files?.pdfPrintPagesSeparateUrl || 'No separate print pages file assigned'}
                  </p>
                </div>

                {/* 7. Source Artwork Folder */}
                <div className="bg-slate-50 dark:bg-slate-900/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <Folder className="w-4 h-4 text-amber-600" />
                      Source Folder
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCanvasFileType('source');
                        setIsCanvasViewerOpen(true);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-bold flex items-center gap-1 transition-colors"
                    >
                      <Eye className="w-3 h-3" /> Inspect Canvas
                    </button>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-mono bg-white dark:bg-slate-950 p-2 rounded-xl border border-slate-200 dark:border-slate-800">
                    {product.files?.sourceFolder || '/PublishingStudio/Products/' + product.id}
                  </p>
                </div>

                {/* 8. Export Folder */}
                <div className="bg-slate-50 dark:bg-slate-900/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <Folder className="w-4 h-4 text-emerald-600" />
                      Export Folder
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCanvasFileType('export');
                        setIsCanvasViewerOpen(true);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-bold flex items-center gap-1 transition-colors"
                    >
                      <Eye className="w-3 h-3" /> Inspect Canvas
                    </button>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-mono bg-white dark:bg-slate-950 p-2 rounded-xl border border-slate-200 dark:border-slate-800">
                    {product.files?.exportFolder || '/PublishingStudio/Export/' + product.id}
                  </p>
                </div>
              </div>

              {/* Notes Area */}
              <div className="bg-slate-50 dark:bg-slate-900/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Production Notes & Reminders</span>
                  <button
                    type="button"
                    onClick={handleNotesSave}
                    className="text-xs font-bold text-indigo-700 dark:text-indigo-400 hover:underline"
                  >
                    Save Notes
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={editableNotes}
                  onChange={(e) => setEditableNotes(e.target.value)}
                  placeholder="Add custom editing notes, proofreading reminders, font choices..."
                  className="w-full text-xs p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/30 text-slate-700 dark:text-slate-300"
                />
              </div>
            </div>
          )}

          {/* TAB: PROGRESS TRACKER */}
          {activeTab === 'progress' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 rounded-2xl p-5 text-white flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-indigo-200">
                    Overall Publishing Progress
                  </p>
                  <p className="text-3xl font-black">{overallProgress}%</p>
                  <p className="text-xs text-indigo-100 mt-1">
                    {overallProgress >= 100
                      ? '✅ Fully Completed & Print Ready!'
                      : overallProgress >= 70
                      ? '🚀 Final proofreading and export remaining.'
                      : '🚧 Active Development'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenChecklist();
                  }}
                  className="px-4 py-2 bg-white text-slate-900 rounded-xl font-bold text-xs hover:bg-slate-100 shadow-md flex items-center gap-1.5 transition-all"
                >
                  <CheckSquare className="w-4 h-4 text-emerald-600" />
                  Open KDP Checklist
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                    <span>Story Written / Manuscript</span>
                    <span className="text-indigo-600">{product.progress.storyWritten}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={product.progress.storyWritten}
                    onChange={(e) => handleProgressChange('storyWritten', parseInt(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                    <span>Illustrations & Artwork</span>
                    <span className="text-purple-600">{product.progress.illustrations}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={product.progress.illustrations}
                    onChange={(e) => handleProgressChange('illustrations', parseInt(e.target.value))}
                    className="w-full accent-purple-600 cursor-pointer"
                  />
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                    <span>Canva Page Layout</span>
                    <span className="text-sky-600">{product.progress.layout}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={product.progress.layout}
                    onChange={(e) => handleProgressChange('layout', parseInt(e.target.value))}
                    className="w-full accent-sky-600 cursor-pointer"
                  />
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                    <span>Proofreading</span>
                    <span className="text-emerald-600">{product.progress.proofreading}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={product.progress.proofreading}
                    onChange={(e) => handleProgressChange('proofreading', parseInt(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                    <span>Cover Design</span>
                    <span className="text-amber-600">{product.progress.cover}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={product.progress.cover}
                    onChange={(e) => handleProgressChange('cover', parseInt(e.target.value))}
                    className="w-full accent-amber-600 cursor-pointer"
                  />
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                    <span>Export PDF & Print File</span>
                    <span className="text-cyan-600">{product.progress.export}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={product.progress.export}
                    onChange={(e) => handleProgressChange('export', parseInt(e.target.value))}
                    className="w-full accent-cyan-600 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB: AI PROMPTS */}
          {activeTab === 'prompts' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-500">
                Pre-configured Midjourney and DALL-E prompt commands saved for {product.title}:
              </p>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-700 flex items-center gap-1.5">
                    👧 Character Prompt
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyText(product.prompts?.characterPrompt || '', 'char')}
                    className="text-xs font-bold text-slate-600 hover:text-slate-900 bg-white px-2.5 py-1 rounded-lg border border-slate-200 flex items-center gap-1"
                  >
                    {copiedField === 'char' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Clipboard className="w-3.5 h-3.5" />}
                    {copiedField === 'char' ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <p className="text-xs font-mono text-slate-800 bg-white p-3 rounded-xl border border-slate-200">
                  {product.prompts?.characterPrompt || 'No character prompt specified.'}
                </p>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                    🌳 Background Prompt
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyText(product.prompts?.backgroundPrompt || '', 'bg')}
                    className="text-xs font-bold text-slate-600 hover:text-slate-900 bg-white px-2.5 py-1 rounded-lg border border-slate-200 flex items-center gap-1"
                  >
                    {copiedField === 'bg' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Clipboard className="w-3.5 h-3.5" />}
                    {copiedField === 'bg' ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <p className="text-xs font-mono text-slate-800 bg-white p-3 rounded-xl border border-slate-200">
                  {product.prompts?.backgroundPrompt || 'No background prompt specified.'}
                </p>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-700 flex items-center gap-1.5">
                    💬 Speech Bubble Prompt
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyText(product.prompts?.speechBubblePrompt || '', 'speech')}
                    className="text-xs font-bold text-slate-600 hover:text-slate-900 bg-white px-2.5 py-1 rounded-lg border border-slate-200 flex items-center gap-1"
                  >
                    {copiedField === 'speech' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Clipboard className="w-3.5 h-3.5" />}
                    {copiedField === 'speech' ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <p className="text-xs font-mono text-slate-800 bg-white p-3 rounded-xl border border-slate-200">
                  {product.prompts?.speechBubblePrompt || 'No speech bubble prompt specified.'}
                </p>
              </div>
            </div>
          )}

          {/* TAB: METADATA */}
          {activeTab === 'metadata' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-slate-400 block font-medium">Series</span>
                  <span className="font-bold text-slate-800">{product.series || 'None'}</span>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-slate-400 block font-medium">Theme</span>
                  <span className="font-bold text-slate-800">{product.theme || 'General'}</span>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-slate-400 block font-medium">Trim Size</span>
                  <span className="font-bold text-slate-800">{product.trimSize || '8.5 x 11 in'}</span>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-slate-400 block font-medium">Age Group</span>
                  <span className="font-bold text-slate-800">{product.ageRange}</span>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-slate-400 block font-medium">Language</span>
                  <span className="font-bold text-slate-800">{product.language || 'English'}</span>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-slate-400 block font-medium">Page Count</span>
                  <span className="font-bold text-slate-800">{product.pageCount || 24} Pages</span>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
                <span className="text-xs font-bold text-slate-800">Description</span>
                <p className="text-xs text-slate-600 leading-relaxed bg-white p-3 rounded-xl border border-slate-200">
                  {product.description}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Record ID: <code className="font-mono">{product.id}</code>
          </span>

          <button
            type="button"
            id="close-product-detail-btn"
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 text-white font-bold text-xs rounded-xl hover:bg-slate-800 transition-colors"
          >
            Close
          </button>
        </div>
      </div>

      {/* Embedded Document Canvas Viewer Modal */}
      <DocumentCanvasViewerModal
        product={product}
        isOpen={isCanvasViewerOpen}
        onClose={() => setIsCanvasViewerOpen(false)}
        initialFileType={canvasFileType}
      />
    </div>
  );
};
