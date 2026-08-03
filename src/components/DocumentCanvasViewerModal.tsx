import React, { useState } from 'react';
import {
  X,
  FileText,
  Image as ImageIcon,
  Download,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Eye,
  Lock,
  Globe,
  Key,
  Folder,
  Layers,
  ChevronLeft,
  ChevronRight,
  Printer,
  Table,
  Search,
  Maximize2,
  Copy,
  Check,
} from 'lucide-react';
import { Product, ProductAccessLevel } from '../types';

interface DocumentCanvasViewerModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  initialFileType?: 'pdf' | 'cover' | 'canva' | 'compress' | 'pages' | 'printPages' | 'source' | 'export';
}

export const DocumentCanvasViewerModal: React.FC<DocumentCanvasViewerModalProps> = ({
  product,
  isOpen,
  onClose,
  initialFileType = 'pdf',
}) => {
  if (!isOpen || !product) return null;

  const [activeFileKey, setActiveFileKey] = useState<string>(initialFileType);
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [rotation, setRotation] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [bgCheckerboard, setBgCheckerboard] = useState<boolean>(true);
  const [spreadsheetSearch, setSpreadsheetSearch] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const totalPages = product.pageCount || product.pages || 24;

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 25, 200));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 25, 50));
  const handleRotate = () => setRotation((prev) => (prev + 90) % 360);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Available files list derived from product
  const availableFiles = [
    {
      key: 'cover',
      label: 'Cover Artwork Image',
      type: 'image',
      url: product.coverImage || product.files?.coverImage,
      badge: '.PNG / .JPG Artwork',
    },
    {
      key: 'pdf',
      label: 'Interior PDF File',
      type: 'pdf',
      url: product.files?.pdfUrl,
      badge: 'Manuscript .PDF',
    },
    {
      key: 'compress',
      label: 'PDF Digital Compress',
      type: 'pdf',
      url: product.files?.pdfCompressUrl,
      badge: 'Compressed .PDF',
    },
    {
      key: 'pages',
      label: 'PDF Pages (Separate)',
      type: 'doc',
      url: product.files?.pdfPagesSeparateUrl,
      badge: 'Split Pages .ZIP/.PDF',
    },
    {
      key: 'printPages',
      label: 'Same PDF Print Download Pages',
      type: 'doc',
      url: product.files?.pdfPrintPagesSeparateUrl,
      badge: 'Print High-Res Pages',
    },
    {
      key: 'canva',
      label: 'Canva & Public Link',
      type: 'canva',
      url: product.files?.canvaLink || product.files?.publicViewLink || product.files?.accessLevel,
      badge: product.files?.accessLevel ? 'Canva Access Link' : 'Canva Layout',
    },
    {
      key: 'source',
      label: 'Source Artwork Folder',
      type: 'folder',
      url: product.files?.sourceFolder,
      badge: 'Source Assets',
    },
    {
      key: 'export',
      label: 'Export Release Folder',
      type: 'folder',
      url: product.files?.exportFolder,
      badge: 'Final Release',
    },
  ];

  const activeFileObj = availableFiles.find((f) => f.key === activeFileKey) || availableFiles[0];

  // Dummy spreadsheet sample data for spreadsheet preview
  const sampleSheetData = [
    ['Page #', 'Section / Title', 'Illustration Prompt Status', 'Layout Grid', 'Proofread', 'Print Ready'],
    ['Cover', product.title + ' Cover', 'Finished (300 DPI)', 'Full Bleed 8.5x11', 'Checked', 'Yes'],
    ['Page 1', 'Title Page & Copyright', 'Completed', 'Centered Text', 'Checked', 'Yes'],
    ['Page 2-3', 'Chapter 1: The Farmyard', 'Coloring Lineart Done', '2-Page Spread', 'In Review', 'Yes'],
    ['Page 4-5', 'Emma Meets the Cows', 'Coloring Lineart Done', '2-Page Spread', 'In Review', 'Pending'],
    ['Page 6-7', 'The Barnyard Chicks', 'In Progress', '2-Page Spread', 'Pending', 'Pending'],
    ['Page 8-9', 'Egg Hunt Activity', 'Drafting', 'Grid Activity', 'Pending', 'Pending'],
    ['Page 10-11', 'Animal Sound Tracing', 'Drafting', 'Worksheet Grid', 'Pending', 'Pending'],
  ];

  const filteredSheetRows = sampleSheetData.filter((row, idx) => {
    if (idx === 0) return true;
    if (!spreadsheetSearch) return true;
    return row.some((cell) => cell.toLowerCase().includes(spreadsheetSearch.toLowerCase()));
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="document-canvas-title"
      className="fixed inset-0 z-50 overflow-hidden bg-slate-950/80 backdrop-blur-md flex flex-col p-2 sm:p-4"
    >
      {/* Top Header Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-t-2xl px-4 py-3 text-white flex items-center justify-between shrink-0 shadow-lg">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2 rounded-xl bg-indigo-600/30 border border-indigo-500/40 text-indigo-400 shrink-0">
            <Eye className="w-5 h-5" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Embedded Document Canvas Viewer
              </span>
              {product.files?.accessLevel && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 hidden sm:inline-block">
                  {product.files.accessLevel}
                </span>
              )}
            </div>
            <h2 id="document-canvas-title" className="text-sm sm:text-base font-bold text-white truncate">
              {product.title} <span className="text-slate-400 font-normal">({activeFileObj.label})</span>
            </h2>
          </div>
        </div>

        {/* Header Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {activeFileObj.url && (
            <a
              href={activeFileObj.url}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-md"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Open Original</span>
            </a>
          )}

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors min-w-[38px] min-h-[38px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Canvas Body */}
      <div className="flex-1 bg-slate-900 border-x border-slate-800 flex flex-col md:flex-row overflow-hidden">
        {/* Left Sidebar: Document File Selector */}
        <div className="w-full md:w-64 bg-slate-950/90 border-r border-slate-800 p-3 overflow-y-auto space-y-1 shrink-0">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1 mb-1">
            Product Files & Artwork
          </div>

          {availableFiles.map((item) => {
            const isActive = item.key === activeFileKey;
            const hasUrl = Boolean(item.url);

            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setActiveFileKey(item.key);
                  setRotation(0);
                  setZoomLevel(100);
                }}
                className={`w-full text-left p-2.5 rounded-xl transition-all border flex items-center justify-between ${
                  isActive
                    ? 'bg-gradient-to-r from-amber-500/20 to-orange-500/20 border-amber-500/50 text-white font-bold shadow-xs'
                    : hasUrl
                    ? 'bg-slate-900/60 border-slate-800/80 text-slate-300 hover:bg-slate-800/80 hover:text-white'
                    : 'bg-slate-950/40 border-slate-900 text-slate-600 hover:text-slate-400'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {item.type === 'image' ? (
                    <ImageIcon className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-400' : 'text-sky-400'}`} />
                  ) : item.type === 'pdf' ? (
                    <FileText className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-400' : 'text-rose-400'}`} />
                  ) : item.type === 'canva' ? (
                    <Globe className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-400' : 'text-indigo-400'}`} />
                  ) : (
                    <Folder className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-400' : 'text-emerald-400'}`} />
                  )}
                  <div className="min-w-0">
                    <span className="block text-xs truncate">{item.label}</span>
                    <span className="block text-[10px] text-slate-500 font-mono truncate">{item.badge}</span>
                  </div>
                </div>

                <span className={`w-2 h-2 rounded-full shrink-0 ${hasUrl ? 'bg-emerald-500' : 'bg-slate-700'}`} />
              </button>
            );
          })}

          {/* Quick Product Metadata Summary */}
          <div className="mt-4 pt-4 border-t border-slate-800/80 space-y-2 text-[11px] text-slate-400 px-2">
            <div>
              <span className="text-slate-500 block font-medium">Product Category</span>
              <span className="font-bold text-slate-200">{product.productType}</span>
            </div>
            <div>
              <span className="text-slate-500 block font-medium">Trim Size & Pages</span>
              <span className="font-bold text-slate-200">{product.trimSize || '8.5 x 11 in'} • {totalPages} Pages</span>
            </div>
            {product.files?.accessLevel && (
              <div>
                <span className="text-slate-500 block font-medium">Access Permission</span>
                <span className="font-bold text-amber-300">{product.files.accessLevel}</span>
              </div>
            )}
          </div>
        </div>

        {/* Center Screen: Interactive Document Canvas */}
        <div className="flex-1 bg-slate-950 relative flex flex-col overflow-hidden">
          {/* Canvas Toolbar */}
          <div className="bg-slate-900/90 border-b border-slate-800 px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300 shrink-0">
            {/* Left Controls: Zoom & Rotate */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleZoomOut}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>

              <span className="font-mono text-[11px] font-bold text-slate-200 px-2 min-w-[48px] text-center">
                {zoomLevel}%
              </span>

              <button
                type="button"
                onClick={handleZoomIn}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>

              <div className="h-4 w-px bg-slate-800 mx-1" />

              <button
                type="button"
                onClick={handleRotate}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors flex items-center gap-1"
                title="Rotate Clockwise"
              >
                <RotateCw className="w-4 h-4" />
                <span className="text-[10px] hidden sm:inline">{rotation}°</span>
              </button>

              {activeFileObj.type === 'image' && (
                <button
                  type="button"
                  onClick={() => setBgCheckerboard(!bgCheckerboard)}
                  className={`p-1.5 rounded-lg border text-[11px] font-medium transition-colors ${
                    bgCheckerboard
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                  title="Toggle Transparency Grid"
                >
                  Checkerboard
                </button>
              )}
            </div>

            {/* Middle Controls: Page Navigator for PDFs / Books */}
            {(activeFileObj.type === 'pdf' || activeFileObj.key === 'cover') && (
              <div className="flex items-center gap-2 bg-slate-950 px-3 py-1 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                  disabled={currentPage <= 1}
                  className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <span className="font-mono text-xs font-bold text-slate-200">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                  disabled={currentPage >= totalPages}
                  className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Right Controls: Quick Actions */}
            <div className="flex items-center gap-2">
              {activeFileObj.url && (
                <button
                  type="button"
                  onClick={() => handleCopy(activeFileObj.url!)}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs flex items-center gap-1"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Copied' : 'Copy URL'}</span>
                </button>
              )}

              {activeFileObj.url && (
                <a
                  href={activeFileObj.url}
                  download
                  className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>
              )}
            </div>
          </div>

          {/* Render Area Canvas */}
          <div className="flex-1 overflow-auto p-4 sm:p-8 flex items-center justify-center relative bg-slate-950">
            {/* 1. IMAGE ARTWORK RENDERER */}
            {activeFileObj.type === 'image' && activeFileObj.url ? (
              <div
                className={`transition-all duration-200 p-4 rounded-2xl shadow-2xl border border-slate-800 max-w-full flex flex-col items-center justify-center ${
                  bgCheckerboard
                    ? 'bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px] bg-slate-900'
                    : 'bg-slate-900'
                }`}
                style={{
                  transform: `scale(${zoomLevel / 100}) rotate(${rotation}deg)`,
                  transformOrigin: 'center center',
                }}
              >
                <img
                  src={activeFileObj.url}
                  alt={product.title}
                  className="max-h-[65dvh] max-w-full object-contain rounded-xl border border-slate-700 shadow-xl"
                />
                <div className="mt-3 flex items-center gap-3 text-[11px] text-slate-400 font-mono">
                  <span>Aspect: 8.5 x 11 in (300 DPI Print)</span>
                  <span>•</span>
                  <span>Format: PNG / Artwork Canvas</span>
                </div>
              </div>
            ) : activeFileObj.type === 'pdf' && activeFileObj.url ? (
              /* 2. PDF DOCUMENT CANVAS RENDERER */
              <div
                className="w-full h-full flex flex-col items-center justify-center transition-all duration-200"
                style={{
                  transform: `scale(${zoomLevel / 100}) rotate(${rotation}deg)`,
                  transformOrigin: 'center center',
                }}
              >
                {activeFileObj.url.endsWith('.pdf') || activeFileObj.url.includes('pdf') ? (
                  <iframe
                    src={
                      activeFileObj.url.startsWith('data:') || activeFileObj.url.startsWith('blob:')
                        ? activeFileObj.url
                        : `https://docs.google.com/gview?url=${encodeURIComponent(activeFileObj.url)}&embedded=true`
                    }
                    title="PDF Canvas Viewer"
                    className="w-full max-w-4xl h-[70dvh] rounded-2xl border border-slate-800 shadow-2xl bg-white"
                  />
                ) : (
                  /* Fallback Interactive Page Canvas Simulator */
                  <div className="w-full max-w-2xl bg-white text-slate-900 rounded-2xl p-8 sm:p-12 shadow-2xl border border-slate-300 min-h-[60dvh] flex flex-col justify-between">
                    <div>
                      <div className="border-b border-slate-200 pb-4 mb-6 flex justify-between items-center text-xs text-slate-500 font-mono">
                        <span>PRINT PREVIEW • PAGE {currentPage} OF {totalPages}</span>
                        <span>{product.trimSize || '8.5 x 11 in'}</span>
                      </div>
                      <h3 className="text-2xl font-black text-slate-900 mb-2">{product.title}</h3>
                      <p className="text-sm text-slate-600 italic mb-6">{product.subtitle}</p>
                      <div className="space-y-3 text-xs text-slate-700 leading-relaxed font-serif">
                        <p>
                          {product.description ||
                            'Emma walked down the rolling green farm lane, listening to the cheerful morning clucks of the barnyard hens. Every corner of the sunny farm held a new egg hunt mystery waiting to be solved...'}
                        </p>
                        <p className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-slate-600 font-sans italic">
                          [AI Illustration Frame Page {currentPage}: {product.aiPrompt || 'Cute toddler girl with blonde pigtails feeding farm animals'}]
                        </p>
                      </div>
                    </div>
                    <div className="pt-6 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                      <span>Publisher: Personal Studio</span>
                      <span>Page {currentPage}</span>
                    </div>
                  </div>
                )}
              </div>
            ) : activeFileObj.type === 'canva' && activeFileObj.url ? (
              /* 3. CANVA & PUBLIC VIEW LINK EMBEDDED RENDERER */
              <div className="w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl text-center space-y-6">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center mx-auto text-white shadow-lg">
                  <Globe className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">{activeFileObj.label}</h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                    Active editable Canva layout or public customer preview link configured for this product.
                  </p>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-sky-400 break-all select-all">
                  {activeFileObj.url}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <a
                    href={activeFileObj.url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white font-bold text-xs shadow-md flex items-center gap-2"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Launch Canva Editor</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => handleCopy(activeFileObj.url!)}
                    className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 flex items-center gap-2"
                  >
                    <Copy className="w-4 h-4" />
                    <span>Copy Share Link</span>
                  </button>
                </div>
              </div>
            ) : activeFileObj.type === 'doc' ? (
              /* 4. SPREADSHEET & PAGE STRUCTURE GRID RENDERER */
              <div className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-2xl flex flex-col max-h-[70dvh] overflow-hidden">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800 gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-300 font-bold">
                    <Table className="w-4 h-4 text-emerald-400" />
                    <span>Book Production Page Matrix (.xlsx / Sheet Grid)</span>
                  </div>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
                    <input
                      type="text"
                      placeholder="Search page grid..."
                      value={spreadsheetSearch}
                      onChange={(e) => setSpreadsheetSearch(e.target.value)}
                      className="pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-emerald-500/50"
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-auto mt-3 border border-slate-800 rounded-xl">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800 sticky top-0">
                      <tr>
                        {filteredSheetRows[0].map((header, colIdx) => (
                          <th key={colIdx} className="p-2.5 border-r border-slate-800">
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300 bg-slate-900">
                      {filteredSheetRows.slice(1).map((row, rowIdx) => (
                        <tr key={rowIdx} className="hover:bg-slate-800/50 transition-colors">
                          {row.map((cell, colIdx) => (
                            <td key={colIdx} className="p-2.5 border-r border-slate-800/60 whitespace-nowrap">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              /* 5. NO FILE URL PROVIDED PLACEHOLDER */
              <div className="bg-slate-900 border border-dashed border-slate-800 rounded-2xl p-8 text-center text-slate-400 max-w-md space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center mx-auto text-slate-500">
                  <Folder className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">No File URL or Asset Assigned</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    "{activeFileObj.label}" has not been uploaded or configured yet for this book. Click "Edit" in the product form to attach a direct file upload or link.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer Navigation Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-b-2xl px-4 py-3 text-white flex items-center justify-between shrink-0">
        <div className="text-xs text-slate-400 truncate">
          Product ID: <code className="font-mono text-slate-300">{product.id}</code>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl transition-colors"
        >
          Close Canvas
        </button>
      </div>
    </div>
  );
};
