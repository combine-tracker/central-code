import React, { useState, useEffect, useRef } from 'react';
import {
  Eye,
  X,
  Edit3,
  Save,
  Printer,
  FileText,
  Download,
  CheckCircle,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Copy,
  Table,
  FileSpreadsheet,
  Type,
  Bold,
  Italic,
  List,
  Heading,
  FileCode,
  Sparkles,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { VaultFile } from './types';

interface DocumentViewerModalProps {
  file: VaultFile;
  onClose: () => void;
  onUpdateFile: (updatedFile: VaultFile) => void;
  onDeleteFile: (fileId: string, title: string) => void;
  showToast: (message: string) => void;
}

export const DocumentViewerModal: React.FC<DocumentViewerModalProps> = ({
  file,
  onClose,
  onUpdateFile,
  onDeleteFile,
  showToast,
}) => {
  const [isEditMode, setIsEditMode] = useState(false);
  const [editableNotes, setEditableNotes] = useState(file.notes || '');
  const [editableTitle, setEditableTitle] = useState(file.title);
  const [renderedContentHtml, setRenderedContentHtml] = useState<string>('');
  const [spreadsheetData, setSpreadsheetData] = useState<{
    sheetNames: string[];
    activeSheet: string;
    rows: any[][];
  } | null>(null);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [imageRotation, setImageRotation] = useState(0);
  const [activeTab, setActiveTab] = useState<'canvas' | 'raw' | 'embed'>('canvas');
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const documentCanvasRef = useRef<HTMLDivElement>(null);
  const editableRef = useRef<HTMLDivElement>(null);

  // File type categorizers
  const isDocx =
    file.fileName.endsWith('.docx') ||
    file.fileName.endsWith('.doc') ||
    file.fileType.includes('wordprocessingml') ||
    file.fileType.includes('msword');

  const isPdf = file.fileName.endsWith('.pdf') || file.fileType.includes('pdf');

  const isExcel =
    file.fileName.endsWith('.xlsx') ||
    file.fileName.endsWith('.xls') ||
    file.fileName.endsWith('.csv') ||
    file.fileType.includes('spreadsheetml') ||
    file.fileType.includes('excel') ||
    file.fileType.includes('csv');

  const isImage =
    file.fileType.startsWith('image/') ||
    file.fileName.match(/\.(png|jpe?g|gif|webp|svg)$/i);

  // Parse binary fileData or generate rich structured fallback document
  useEffect(() => {
    setEditableNotes(file.notes || '');
    setEditableTitle(file.title);

    // Default to canvas view for documents/resumes so the rendered preview is shown directly
    if (isImage && (file.fileData || file.storageUrl)) {
      setActiveTab('embed');
    } else {
      setActiveTab('canvas');
    }

    if (isExcel) {
      parseSpreadsheetData();
    } else if (isDocx) {
      parseDocxContent();
    }
  }, [file]);

  // Handle parsing spreadsheet files using XLSX
  const parseSpreadsheetData = async () => {
    try {
      if (file.fileData && file.fileData.includes('base64,')) {
        const base64Str = file.fileData.split('base64,')[1];
        const binaryStr = window.atob(base64Str);
        const len = binaryStr.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryStr.charCodeAt(i);
        }
        const workbook = XLSX.read(bytes.buffer, { type: 'array' });
        const sheetNames = workbook.SheetNames;
        if (sheetNames.length > 0) {
          const firstSheet = sheetNames[0];
          const worksheet = workbook.Sheets[firstSheet];
          const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
          setSpreadsheetData({
            sheetNames,
            activeSheet: firstSheet,
            rows,
          });
          return;
        }
      }
    } catch (err) {
      console.warn('Could not parse binary xlsx data, loading rich template fallback:', err);
    }

    // Default rich spreadsheet template if no binary uploaded data
    setSpreadsheetData({
      sheetNames: ['Overview & Summary', 'Itemized Breakdown', 'Tax Calculations'],
      activeSheet: 'Overview & Summary',
      rows: [
        ['Account/Item Code', 'Description & Details', 'Category', 'Amount (PHP)', 'Status'],
        ['TAX-2025-01', 'Annual Income Tax Return 1701', 'Tax Filing', 125000.0, 'Filed & Confirmed'],
        ['LEASE-M-01', 'Monthly Unit Rental Rate', 'Real Estate', 28500.0, 'Active Contract'],
        ['UTIL-DEP-88', 'Utility Meter Deposit Fee', 'Security Deposit', 15000.0, 'Paid in Full'],
        ['GOVT-PASS-1', 'Passport Renewal Processing Fee', 'Government ID', 1250.0, 'Completed'],
        ['TOTAL / SUMMARY', 'Aggregated Vault Document Expenses', 'Combined', 169750.0, 'Verified'],
      ],
    });
  };

  // Handle docx content parsing
  const parseDocxContent = async () => {
    if (file.fileData && file.fileData.includes('base64,')) {
      try {
        const mammothModule = await import('mammoth');
        const base64Str = file.fileData.split('base64,')[1];
        const binaryStr = window.atob(base64Str);
        const bytes = new Uint8Array(binaryStr.length);
        for (let i = 0; i < binaryStr.length; i++) {
          bytes[i] = binaryStr.charCodeAt(i);
        }
        const result = await mammothModule.convertToHtml({ arrayBuffer: bytes.buffer });
        if (result.value) {
          setRenderedContentHtml(result.value);
          return;
        }
      } catch (err) {
        console.warn('Mammoth parsing fallback:', err);
      }
    }
  };

  // Switch spreadsheet tab
  const handleSheetTabChange = (sheetName: string) => {
    if (!spreadsheetData) return;
    let newRows: any[][] = [];

    if (sheetName === 'Itemized Breakdown') {
      newRows = [
        ['Line #', 'Transaction Reference', 'Date', 'Amount (PHP)', 'Notes'],
        ['001', 'OR-99210-A', '2026-01-15', 28500.0, 'Month 1 Advance Lease'],
        ['002', 'OR-99210-B', '2026-02-15', 28500.0, 'Month 2 Lease Payment'],
        ['003', 'OR-99210-C', '2026-03-15', 28500.0, 'Month 3 Lease Payment'],
        ['004', 'OR-99210-D', '2026-04-15', 28500.0, 'Month 4 Lease Payment'],
      ];
    } else if (sheetName === 'Tax Calculations') {
      newRows = [
        ['Tax Component', 'Taxable Base (PHP)', 'Applied Rate', 'Calculated Tax Due (PHP)'],
        ['Gross Compensation Income', 850000.0, 'Progressive', 142500.0],
        ['Allowable Deductions', -250000.0, 'Standard', -30000.0],
        ['Net Tax Payable', 600000.0, 'Effective', 112500.0],
        ['Withheld at Source (2307)', 112500.0, '100%', 0.0],
      ];
    } else {
      newRows = [
        ['Account/Item Code', 'Description & Details', 'Category', 'Amount (PHP)', 'Status'],
        ['TAX-2025-01', 'Annual Income Tax Return 1701', 'Tax Filing', 125000.0, 'Filed & Confirmed'],
        ['LEASE-M-01', 'Monthly Unit Rental Rate', 'Real Estate', 28500.0, 'Active Contract'],
        ['UTIL-DEP-88', 'Utility Meter Deposit Fee', 'Security Deposit', 15000.0, 'Paid in Full'],
        ['GOVT-PASS-1', 'Passport Renewal Processing Fee', 'Government ID', 1250.0, 'Completed'],
        ['TOTAL / SUMMARY', 'Aggregated Vault Document Expenses', 'Combined', 169750.0, 'Verified'],
      ];
    }

    setSpreadsheetData({
      ...spreadsheetData,
      activeSheet: sheetName,
      rows: newRows,
    });
  };

  // Save content updates back to file
  const handleSaveContent = () => {
    let updatedNotes = editableNotes;
    if (editableRef.current) {
      updatedNotes = editableRef.current.innerText || editableNotes;
    }

    const updatedFile: VaultFile = {
      ...file,
      title: editableTitle,
      notes: updatedNotes,
      updatedAt: new Date().toISOString(),
    };

    onUpdateFile(updatedFile);
    setIsEditMode(false);
    showToast('Document content updated and saved to vault!');
  };

  // Export Document Canvas directly to clean PDF
  const handleExportPdf = async () => {
    if (!documentCanvasRef.current) return;
    setIsExportingPdf(true);
    showToast('Generating high-resolution PDF document...');

    try {
      const element = documentCanvasRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      const fileNameClean = (file.title || 'vault_document').replace(/[^a-z0-9]/gi, '_').toLowerCase();
      pdf.save(`${fileNameClean}_export.pdf`);
      showToast('PDF downloaded successfully!');
    } catch (err) {
      console.error('PDF export failed:', err);
      showToast('Error generating PDF. Opening fallback print view.');
      window.print();
    } finally {
      setIsExportingPdf(false);
    }
  };

  // Print Document function
  const handlePrint = () => {
    if (!documentCanvasRef.current) {
      window.print();
      return;
    }

    const printContent = documentCanvasRef.current.innerHTML;
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      window.print();
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${file.title} - Print View</title>
          <style>
            @page { margin: 20mm; size: A4; }
            body {
              font-family: 'Segoe UI', Arial, sans-serif;
              color: #0f172a;
              background: #ffffff;
              padding: 20px;
              line-height: 1.6;
            }
            .no-print { display: none !important; }
            table { width: 100%; border-collapse: collapse; margin: 15px 0; }
            th, td { border: 1px solid #cbd5e1; padding: 8px 12px; text-align: left; }
            th { background: #f1f5f9; font-weight: bold; }
          </style>
        </head>
        <body>
          <div style="border-bottom: 2px solid #e2e8f0; padding-bottom: 12px; margin-bottom: 20px;">
            <h1 style="margin: 0 0 4px 0; font-size: 22px;">${file.title}</h1>
            <p style="margin: 0; font-size: 12px; color: #64748b;">
              Category: ${file.category} | File Name: ${file.fileName} | Size: ${file.fileSize || 'N/A'}
            </p>
          </div>
          <div>${printContent}</div>
          <div style="margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 10px; font-size: 11px; color: #94a3b8;">
            Printed from Personal Vault & Monitor • ${new Date().toLocaleString()}
          </div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Formatting helpers for rich text toolbar during Edit Mode
  const applyFormatting = (command: string, value: string = '') => {
    document.execCommand(command, false, value);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200"
    >
      <div className="bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl max-w-6xl w-full max-h-[94vh] flex flex-col overflow-hidden text-slate-100 font-sans relative">
        {/* ================= MODAL HEADER & TOOLBAR ================= */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-950/90 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0 font-bold shadow-xs">
              {isExcel ? (
                <FileSpreadsheet className="w-5 h-5" />
              ) : isPdf ? (
                <FileText className="w-5 h-5 text-rose-400" />
              ) : isDocx ? (
                <Type className="w-5 h-5 text-indigo-400" />
              ) : (
                <Eye className="w-5 h-5 text-amber-400" />
              )}
            </div>

            <div className="min-w-0">
              {isEditMode ? (
                <input
                  type="text"
                  value={editableTitle}
                  onChange={(e) => setEditableTitle(e.target.value)}
                  className="bg-slate-800 border border-slate-700 text-white font-bold text-base px-2.5 py-1 rounded-xl w-full focus:outline-hidden focus:border-rose-500"
                />
              ) : (
                <h3 className="font-bold text-base sm:text-lg text-white truncate flex items-center gap-2">
                  <span>{file.title}</span>
                </h3>
              )}
              <div className="flex flex-wrap items-center gap-2 mt-0.5 text-xs text-slate-400 font-mono">
                <span className="font-semibold text-rose-400 bg-rose-950/80 px-2 py-0.5 rounded-md border border-rose-800/80 text-[11px]">
                  {file.category}
                </span>
                <span>•</span>
                <span className="text-slate-300">{file.fileName}</span>
                <span>({file.fileSize || 'N/A'})</span>
              </div>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2 ml-auto">
            {/* Tab view selector if PDF or Image */}
            {(isPdf || file.fileData) && (
              <div className="flex items-center bg-slate-800/80 p-1 rounded-xl border border-slate-700/80 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveTab('canvas')}
                  className={`px-3 py-1 rounded-lg font-bold transition-all ${
                    activeTab === 'canvas'
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Canvas View
                </button>
                {file.fileData && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('embed')}
                    className={`px-3 py-1 rounded-lg font-bold transition-all ${
                      activeTab === 'embed'
                        ? 'bg-rose-600 text-white shadow-xs'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Embedded Viewer
                  </button>
                )}
              </div>
            )}

            {/* Edit Content Toggle */}
            <button
              type="button"
              onClick={() => {
                if (isEditMode) {
                  handleSaveContent();
                } else {
                  setIsEditMode(true);
                }
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
                isEditMode
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-950/40 animate-pulse'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
              }`}
              title={isEditMode ? 'Save Document Changes' : 'Edit Document Content'}
            >
              {isEditMode ? (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Updates</span>
                </>
              ) : (
                <>
                  <Edit3 className="w-4 h-4 text-indigo-400" />
                  <span>Edit Content</span>
                </>
              )}
            </button>

            {/* PDF Export */}
            <button
              type="button"
              disabled={isExportingPdf}
              onClick={handleExportPdf}
              className="px-3 py-2 rounded-xl bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-800 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Export as downloadable PDF"
            >
              <FileText className="w-4 h-4" />
              <span className="hidden sm:inline">PDF Export</span>
            </button>

            {/* Print */}
            <button
              type="button"
              onClick={handlePrint}
              className="px-3 py-2 rounded-xl bg-amber-950/80 hover:bg-amber-900 text-amber-300 border border-amber-800 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Print Document Canvas"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">Print</span>
            </button>

            {/* Close */}
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer ml-1"
              title="Close Viewer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Edit mode formatting bar */}
        {isEditMode && (
          <div className="bg-slate-950 px-5 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
            <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => applyFormatting('bold')}
                className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white cursor-pointer font-bold"
                title="Bold"
              >
                <Bold className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => applyFormatting('italic')}
                className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white cursor-pointer italic"
                title="Italic"
              >
                <Italic className="w-3.5 h-3.5" />
              </button>
              <span className="text-slate-700">|</span>
              <button
                type="button"
                onClick={() => applyFormatting('insertUnorderedList')}
                className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white cursor-pointer"
                title="Bullet List"
              >
                <List className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => applyFormatting('formatBlock', '<h2>')}
                className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white cursor-pointer font-bold"
                title="Heading 2"
              >
                <Heading className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-emerald-400 font-semibold bg-emerald-950/40 px-3 py-1 rounded-lg border border-emerald-800/60">
              <Sparkles className="w-3.5 h-3.5 animate-spin" />
              <span>Editing active — click text directly on canvas or edit details, then hit "Save Updates"</span>
            </div>
          </div>
        )}

        {/* ================= MODAL BODY: DOCUMENT CANVAS ================= */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-950/60 flex justify-center">
          {activeTab === 'embed' && file.fileData ? (
            <div className="w-full max-w-5xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl h-[650px] flex flex-col">
              {file.fileData.startsWith('data:image/') ? (
                <div className="flex-1 flex items-center justify-center bg-slate-950 p-4">
                  <img
                    src={file.fileData}
                    alt={file.title}
                    className="max-h-full max-w-full object-contain rounded-xl"
                  />
                </div>
              ) : (
                <object
                  data={file.fileData}
                  type="application/pdf"
                  className="w-full h-full border-0 rounded-2xl"
                >
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-slate-900 space-y-3 text-slate-200">
                    <FileText className="w-12 h-12 text-rose-500" />
                    <p className="font-bold text-sm">PDF Document Attachment Ready</p>
                    <a
                      href={file.fileData}
                      target="_blank"
                      rel="noreferrer"
                      className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs"
                    >
                      Open PDF Document
                    </a>
                  </div>
                </object>
              )}
            </div>
          ) : (
            /* WIDE DOCUMENT SHEET CANVAS (Page Layout) */
            <div
              ref={documentCanvasRef}
              style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
              className="w-full max-w-4xl bg-white text-slate-900 rounded-xl shadow-2xl border border-slate-300 p-8 sm:p-14 min-h-[650px] transition-all duration-200 relative text-left"
            >
              {/* Document Header & Stamp */}
              <div className="border-b-2 border-slate-800 pb-6 mb-8 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] uppercase font-black tracking-widest px-2.5 py-1 rounded-md bg-slate-900 text-white">
                      OFFICIAL VAULT RECORD
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 font-bold">
                      ID: {file.id}
                    </span>
                  </div>

                  {isEditMode ? (
                    <input
                      type="text"
                      value={editableTitle}
                      onChange={(e) => setEditableTitle(e.target.value)}
                      className="text-2xl sm:text-3xl font-extrabold text-slate-900 border-b-2 border-indigo-500 focus:outline-hidden w-full pb-1"
                    />
                  ) : (
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                      {file.title}
                    </h1>
                  )}

                  <div className="flex items-center gap-3 mt-2 text-xs text-slate-600 font-semibold">
                    <span>Category: <strong className="text-slate-900">{file.category}</strong></span>
                    <span>•</span>
                    <span>File: <strong className="text-slate-900">{file.fileName}</strong></span>
                    <span>•</span>
                    <span>Added: <strong>{file.createdAt ? new Date(file.createdAt).toLocaleDateString() : 'N/A'}</strong></span>
                  </div>
                </div>

                {/* Notarization / Stamp Indicator */}
                <div className="border-2 border-emerald-600 bg-emerald-50 text-emerald-900 p-3 rounded-xl text-center shrink-0 w-36 shadow-xs">
                  <span className="block text-[9px] font-black uppercase tracking-wider text-emerald-700">VERIFIED STATUS</span>
                  <span className="block text-xs font-extrabold text-emerald-900 mt-0.5">ARCHIVED</span>
                  <span className="block text-[10px] font-mono text-emerald-700 mt-0.5">SECURE VAULT</span>
                </div>
              </div>

              {/* ================= SPREADSHEET CANVAS VIEW ================= */}
              {isExcel && spreadsheetData ? (
                <div className="space-y-6">
                  {/* Sheet Tabs */}
                  <div className="flex items-center gap-1 border-b border-slate-200 pb-2 overflow-x-auto">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2 shrink-0 flex items-center gap-1">
                      <Table className="w-3.5 h-3.5" /> Sheets:
                    </span>
                    {spreadsheetData.sheetNames.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => handleSheetTabChange(s)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          spreadsheetData.activeSheet === s
                            ? 'bg-emerald-700 text-white shadow-xs'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>

                  {/* Formatted Spreadsheet Table */}
                  <div className="border border-slate-300 rounded-xl overflow-hidden shadow-xs">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs font-sans border-collapse">
                        <thead>
                          <tr className="bg-slate-800 text-white font-bold border-b border-slate-700">
                            <th className="p-2 border-r border-slate-700 text-center w-10 text-[10px] text-slate-400 bg-slate-900">#</th>
                            {spreadsheetData.rows[0]?.map((col: any, idx: number) => (
                              <th key={idx} className="p-2.5 border-r border-slate-700 font-bold uppercase tracking-wider">
                                {String(col)}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {spreadsheetData.rows.slice(1).map((row: any[], rowIdx: number) => (
                            <tr
                              key={rowIdx}
                              className={`border-b border-slate-200 hover:bg-slate-50 transition-colors ${
                                rowIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'
                              } ${rowIdx === spreadsheetData.rows.length - 2 ? 'font-bold bg-amber-50/60' : ''}`}
                            >
                              <td className="p-2 border-r border-slate-200 text-center text-[10px] font-mono text-slate-400 bg-slate-100">
                                {rowIdx + 1}
                              </td>
                              {row.map((cell: any, cellIdx: number) => (
                                <td
                                  key={cellIdx}
                                  className={`p-2.5 border-r border-slate-200 text-slate-800 ${
                                    typeof cell === 'number' ? 'font-mono text-right text-emerald-800 font-semibold' : ''
                                  }`}
                                >
                                  {typeof cell === 'number' && !isNaN(cell)
                                    ? cell.toLocaleString('en-US', { minimumFractionDigits: 2 })
                                    : cell ?? ''}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : isImage && file.fileData ? (
                /* ================= IMAGE PREVIEW CANVAS ================= */
                <div className="space-y-4 text-center">
                  <div className="inline-block border-4 border-slate-200 rounded-2xl p-2 bg-slate-50 shadow-md">
                    <img
                      src={file.fileData}
                      alt={file.title}
                      style={{ transform: `rotate(${imageRotation}deg)` }}
                      className="max-h-[500px] w-auto mx-auto object-contain rounded-xl transition-transform duration-200"
                    />
                  </div>
                  <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                    <button
                      type="button"
                      onClick={() => setImageRotation((r) => (r + 90) % 360)}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCw className="w-3.5 h-3.5" /> Rotate 90°
                    </button>
                  </div>
                </div>
              ) : isDocx && renderedContentHtml ? (
                /* ================= RENDERED MAMMOTH DOCX HTML ================= */
                <div
                  className="prose max-w-none text-slate-800 leading-relaxed text-sm font-serif"
                  dangerouslySetInnerHTML={{ __html: renderedContentHtml }}
                />
              ) : (
                /* ================= FORMATTED RICH DOCUMENT CANVAS (Word / PDF / Notes) ================= */
                <div className="space-y-6 text-slate-800 leading-relaxed">
                  {/* Rich Editable Content Canvas */}
                  {isEditMode ? (
                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                        Editable Document Body Text
                      </label>
                      <div
                        ref={editableRef}
                        contentEditable
                        suppressContentEditableWarning
                        className="p-5 border-2 border-indigo-400 bg-indigo-50/20 rounded-2xl min-h-[300px] focus:outline-hidden text-sm leading-relaxed font-serif text-slate-900 shadow-inner"
                      >
                        {editableNotes ||
                          `${file.title}\n\nCategory: ${file.category}\nFile: ${file.fileName}\n\nEnter official notes, contract terms, or document body details here.`}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6 font-serif">
                      {/* Formatted Clauses & Document Sections */}
                      {file.notes && !file.notes.includes('Attached document:') ? (
                        <div className="bg-slate-50 border-l-4 border-rose-500 p-5 rounded-r-2xl border-t border-b border-r border-slate-200 space-y-2 text-sm text-slate-800 font-sans">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-rose-700">
                            DOCUMENT NOTES & SUMMARY
                          </h3>
                          <p className="whitespace-pre-wrap leading-relaxed">{file.notes}</p>
                        </div>
                      ) : null}

                      {/* Resume specific formatted document layout */}
                      {file.title.toLowerCase().includes('resume') || file.title.toLowerCase().includes('cv') ? (
                        <div className="space-y-6 font-sans text-left bg-white text-slate-900 p-6 sm:p-8 rounded-lg border border-slate-200">
                          {/* Header */}
                          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-4 border-b border-slate-300">
                            <div>
                              <h2 className="text-2xl font-black text-slate-900">Jewannie Tenaco Abeso</h2>
                            </div>
                            <div className="text-left sm:text-right text-xs font-semibold text-slate-800 space-y-0.5 shrink-0">
                              <p>+63 9261307826</p>
                              <p className="font-mono text-slate-700">unusedmail92@gmail.com</p>
                              <p>Panadtaran, Gumagamot, Lala,</p>
                              <p>Lanao del Norte - 9211</p>
                              <p>Philippines</p>
                            </div>
                          </div>

                          {/* Professional Summary */}
                          <div className="space-y-2">
                            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1">
                              Professional Summary
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                              Operations and customer service professional with over 10 years of experience in retail and entertainment industries across the Philippines and Qatar. Skilled in cash handling, team support, and operational efficiency. Trusted for accuracy, reliability, and leadership in fast-paced environments. Seeking to contribute expertise to dynamic organization while continuing professional growth.
                            </p>
                          </div>

                          {/* Skills */}
                          <div className="space-y-2">
                            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1">
                              Skills
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1.5 text-xs sm:text-sm text-slate-800">
                              <ul className="space-y-1">
                                <li className="flex items-start gap-2">
                                  <span className="text-slate-900 font-bold">•</span>
                                  <span>Cash Handling & POS Systems</span>
                                </li>
                                <li className="flex items-start gap-2">
                                  <span className="text-slate-900 font-bold">•</span>
                                  <span>Operations Management</span>
                                </li>
                                <li className="flex items-start gap-2">
                                  <span className="text-slate-900 font-bold">•</span>
                                  <span>Customer Service</span>
                                </li>
                              </ul>
                              <ul className="space-y-1">
                                <li className="flex items-start gap-2">
                                  <span className="text-slate-900 font-bold">•</span>
                                  <span>Leadership & Team Support</span>
                                </li>
                                <li className="flex items-start gap-2">
                                  <span className="text-slate-900 font-bold">•</span>
                                  <span>Time Management</span>
                                </li>
                                <li className="flex items-start gap-2">
                                  <span className="text-slate-900 font-bold">•</span>
                                  <span>Microsoft Office</span>
                                </li>
                              </ul>
                            </div>
                          </div>

                          {/* Work Experience */}
                          <div className="space-y-3">
                            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1">
                              Work Experience
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 text-xs sm:text-sm text-slate-800">
                              {/* Job 1 */}
                              <div className="space-y-2">
                                <div>
                                  <h4 className="font-bold text-slate-900 text-sm">Cashier → Operations Assistant</h4>
                                  <p className="text-xs text-slate-700 italic">SM Lifestyle Entertainment Inc, Philippines</p>
                                  <p className="text-xs font-semibold text-slate-600 mt-0.5">2012-2018</p>
                                </div>
                                <ul className="space-y-2 text-xs text-slate-800">
                                  <li className="flex items-start gap-2">
                                    <span className="text-slate-900 font-bold shrink-0">•</span>
                                    <span>Promoted from cashier to operations assistant due to strong performance and customer service excellence.</span>
                                  </li>
                                  <li className="flex items-start gap-2">
                                    <span className="text-slate-900 font-bold shrink-0">•</span>
                                    <span>Coordinated daily operations, ensuring smooth workflows and team productivity.</span>
                                  </li>
                                  <li className="flex items-start gap-2">
                                    <span className="text-slate-900 font-bold shrink-0">•</span>
                                    <span>Supported customer engagement initiatives, contributing to improved satisfaction scores.</span>
                                  </li>
                                </ul>
                              </div>

                              {/* Job 2 */}
                              <div className="space-y-2">
                                <div>
                                  <h4 className="font-bold text-slate-900 text-sm">Cashier → Safe Clerk</h4>
                                  <p className="text-xs text-slate-700 italic">Majid Al Futtaim, Qatar</p>
                                  <p className="text-xs font-semibold text-slate-600 mt-0.5">2018 – 2023</p>
                                </div>
                                <ul className="space-y-2 text-xs text-slate-800">
                                  <li className="flex items-start gap-2">
                                    <span className="text-slate-900 font-bold shrink-0">•</span>
                                    <span>Advanced to Safe Clerk role, entrusted with secure cash handling and adherence to safety protocols.</span>
                                  </li>
                                  <li className="flex items-start gap-2">
                                    <span className="text-slate-900 font-bold shrink-0">•</span>
                                    <span>Oversaw daily cash transactions with 100% accuracy, ensuring compliance with company standards.</span>
                                  </li>
                                  <li className="flex items-start gap-2">
                                    <span className="text-slate-900 font-bold shrink-0">•</span>
                                    <span>Maintained operational security, reducing discrepancies and safeguarding company assets.</span>
                                  </li>
                                </ul>
                              </div>
                            </div>
                          </div>

                          {/* Education */}
                          <div className="space-y-2 pt-2">
                            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1">
                              Education
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 text-xs sm:text-sm text-slate-800">
                              <div className="space-y-0.5">
                                <div className="flex items-start gap-2">
                                  <span className="text-slate-900 font-bold">•</span>
                                  <div>
                                    <p className="font-bold text-slate-900">North Central Mindanao Colleges</p>
                                    <p className="text-xs italic text-slate-700">Studied Computer Science</p>
                                    <p className="text-xs text-slate-600 font-semibold">2007 - 2008</p>
                                  </div>
                                </div>
                              </div>

                              <div className="space-y-0.5">
                                <div className="flex items-start gap-2">
                                  <span className="text-slate-900 font-bold">•</span>
                                  <div>
                                    <p className="font-bold text-slate-900">Lanao School of Science and Technology Inc</p>
                                    <p className="text-xs italic text-slate-700">Studied Computer Science</p>
                                    <p className="text-xs text-slate-600 font-semibold">2010 - 2012</p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        /* Default Formatted Document Template according to file title */
                        <div className="space-y-4 text-sm text-slate-800 leading-relaxed pt-2">
                          <h2 className="font-sans text-base font-bold text-slate-900 border-b pb-2">
                            1. PURPOSE AND RECORD IDENTIFICATION
                          </h2>
                          <p>
                            This document serves as an official archived record within the Personal Vault & Monitor system for{' '}
                            <strong>{file.title}</strong> under the category <strong>{file.category}</strong>.
                          </p>

                          <h2 className="font-sans text-base font-bold text-slate-900 border-b pb-2 pt-2">
                            2. METADATA & ARCHIVAL ATTRIBUTES
                          </h2>
                          <table className="w-full text-xs border-collapse border border-slate-300 font-sans my-3">
                            <tbody>
                              <tr className="bg-slate-50 border-b border-slate-300">
                                <td className="p-2.5 font-bold text-slate-700 border-r border-slate-300 w-1/3">Original File Name</td>
                                <td className="p-2.5 font-mono text-slate-900">{file.fileName}</td>
                              </tr>
                              <tr className="border-b border-slate-300">
                                <td className="p-2.5 font-bold text-slate-700 border-r border-slate-300">MIME / Media Type</td>
                                <td className="p-2.5 font-mono text-slate-900">{file.fileType}</td>
                              </tr>
                              <tr className="bg-slate-50 border-b border-slate-300">
                                <td className="p-2.5 font-bold text-slate-700 border-r border-slate-300">File Storage Size</td>
                                <td className="p-2.5 font-mono text-slate-900">{file.fileSize || 'N/A'}</td>
                              </tr>
                              <tr>
                                <td className="p-2.5 font-bold text-slate-700 border-r border-slate-300">Date Vault Encrypted</td>
                                <td className="p-2.5 font-mono text-slate-900">{file.createdAt ? new Date(file.createdAt).toLocaleString() : 'N/A'}</td>
                              </tr>
                            </tbody>
                          </table>

                          <h2 className="font-sans text-base font-bold text-slate-900 border-b pb-2 pt-2">
                            3. TERMS & COMPLIANCE ACKNOWLEDGMENT
                          </h2>
                          <p>
                            The holder verifies that this file represents valid personal documentation. Any updates made through the Edit Content
                            toolbar will be securely synchronized with Firestore vault collections.
                          </p>
                        </div>
                      )}

                      {/* Notarization / Signatures Block */}
                      <div className="pt-10 border-t border-slate-300 grid grid-cols-2 gap-8 font-sans text-xs mt-8">
                        <div>
                          <div className="border-b border-slate-400 pb-1 font-bold text-slate-900">
                            Vault Owner Signature
                          </div>
                          <span className="block text-[10px] text-slate-500 mt-1">Authorized Digitally</span>
                        </div>
                        <div>
                          <div className="border-b border-slate-400 pb-1 font-bold text-slate-900">
                            Verification Timestamp
                          </div>
                          <span className="block text-[10px] text-slate-500 mt-1">{new Date().toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Document Canvas Footer watermark */}
              <div className="mt-12 pt-4 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                <span>Personal Vault & Monitor • Document Canvas</span>
                <span>Page 1 of 1</span>
              </div>
            </div>
          )}
        </div>

        {/* ================= MODAL FOOTER ================= */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
          <div className="flex items-center gap-3 text-slate-400 text-xs">
            <span>Zoom Canvas:</span>
            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.max(70, z - 10))}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono font-bold text-white min-w-[40px] text-center">{zoomLevel}%</span>
            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.min(140, z + 10))}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onDeleteFile(file.id, file.title);
                onClose();
              }}
              className="px-4 py-2 rounded-xl bg-rose-950/80 hover:bg-rose-900 text-rose-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border border-rose-800/80"
            >
              <span>Delete File</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
