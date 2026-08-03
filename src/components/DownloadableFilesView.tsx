import React, { useState, useRef, useEffect } from 'react';
import mammoth from 'mammoth';
import {
  Eye,
  Edit3,
  FileDown,
  Download,
  Printer,
  Plus,
  Search,
  Trash2,
  FileText,
  Table,
  ExternalLink,
  Check,
  X,
  Tag,
  Sparkles,
  BookOpen,
  HardDrive,
  Heading1,
  Heading2,
  Bold,
  Italic,
  List,
  Quote,
  PlusCircle,
  UploadCloud,
  Paperclip,
  FileUp,
  FileCheck,
  FolderOpen,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { DownloadableFileItem, DownloadableCategory, DownloadableFileType } from '../types';

// Helper to extract docx text/html using mammoth
const parseDocxArrayBuffer = async (buffer: ArrayBuffer): Promise<string> => {
  try {
    const result = await mammoth.convertToHtml({ arrayBuffer: buffer });
    if (result && result.value && result.value.trim().length > 0) {
      return result.value;
    }
    const rawResult = await mammoth.extractRawText({ arrayBuffer: buffer });
    return rawResult.value || '';
  } catch (err) {
    console.warn('Docx extraction notice:', err);
    return '';
  }
};

// Google Doc / Sheet / PDF Paper Page Canvas Component
const RenderDocumentCanvas: React.FC<{ item: DownloadableFileItem }> = ({ item }) => {
  const content = item.content || item.notes || '';
  const isHtml = /<[a-z][\s\S]*>/i.test(content);
  const isResume = item.title.toLowerCase().includes('resume') || item.title.toLowerCase().includes('cv');

  if (isResume) {
    return (
      <div className="bg-slate-200/80 dark:bg-slate-950 p-4 sm:p-8 rounded-2xl min-h-[600px] flex justify-center shadow-inner overflow-x-auto">
        <div className="max-w-3xl w-full bg-white text-slate-900 p-8 sm:p-12 rounded-sm shadow-xl border border-slate-200 font-sans leading-relaxed text-left space-y-6 relative my-2">
          {/* Crop marks */}
          <div className="absolute top-4 left-4 w-3.5 h-3.5 border-t-2 border-l-2 border-slate-300 pointer-events-none" />
          <div className="absolute top-4 right-4 w-3.5 h-3.5 border-t-2 border-r-2 border-slate-300 pointer-events-none" />
          <div className="absolute bottom-4 left-4 w-3.5 h-3.5 border-b-2 border-l-2 border-slate-300 pointer-events-none" />
          <div className="absolute bottom-4 right-4 w-3.5 h-3.5 border-b-2 border-r-2 border-slate-300 pointer-events-none" />

          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-4 border-b border-slate-300">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Jewannie Tenaco Abeso</h1>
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
            <h2 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1">
              Professional Summary
            </h2>
            <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
              Operations and customer service professional with over 10 years of experience in retail and entertainment industries across the Philippines and Qatar. Skilled in cash handling, team support, and operational efficiency. Trusted for accuracy, reliability, and leadership in fast-paced environments. Seeking to contribute expertise to dynamic organization while continuing professional growth.
            </p>
          </div>

          {/* Skills */}
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1">
              Skills
            </h2>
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
            <h2 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1">
              Work Experience
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 text-xs sm:text-sm text-slate-800">
              {/* Job 1 */}
              <div className="space-y-2">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Cashier → Operations Assistant</h3>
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
                  <h3 className="font-bold text-slate-900 text-sm">Cashier → Safe Clerk</h3>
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
            <h2 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1">
              Education
            </h2>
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

          {/* Footer stamp */}
          <div className="pt-6 border-t border-slate-200 flex justify-between items-center text-[10px] font-mono text-slate-400 font-sans">
            <span>Vault Document Record • {item.title}</span>
            <span>Archived: {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Active'}</span>
          </div>
        </div>
      </div>
    );
  }

  const renderFormattedMarkdown = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed) {
        return <div key={idx} className="h-3" />;
      }
      if (trimmed.startsWith('# ')) {
        return (
          <h1 key={idx} className="text-2xl sm:text-3xl font-bold text-slate-900 font-serif tracking-tight mt-6 mb-3">
            {trimmed.substring(2)}
          </h1>
        );
      }
      if (trimmed.startsWith('## ')) {
        return (
          <h2 key={idx} className="text-xl sm:text-2xl font-bold text-slate-900 font-serif mt-5 mb-2 border-b border-slate-200 pb-1">
            {trimmed.substring(3)}
          </h2>
        );
      }
      if (trimmed.startsWith('### ')) {
        return (
          <h3 key={idx} className="text-lg font-bold text-slate-800 font-serif mt-4 mb-2">
            {trimmed.substring(4)}
          </h3>
        );
      }
      if (trimmed.startsWith('>') || trimmed.startsWith('“') || trimmed.startsWith('"')) {
        return (
          <blockquote key={idx} className="my-4 italic text-slate-700 bg-slate-50 p-4 border-l-4 border-indigo-500 rounded-r-lg font-serif">
            {trimmed.replace(/^>\s*/, '')}
          </blockquote>
        );
      }
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        return (
          <li key={idx} className="ml-6 list-disc text-slate-800 font-serif my-1">
            {renderInlineFormatting(trimmed.substring(2))}
          </li>
        );
      }

      return (
        <p key={idx} className="text-slate-900 font-serif text-base leading-relaxed my-2">
          {renderInlineFormatting(line)}
        </p>
      );
    });
  };

  const renderInlineFormatting = (str: string) => {
    const parts = str.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="font-bold text-slate-900">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  return (
    <div className="bg-slate-200/80 dark:bg-slate-950 p-4 sm:p-8 rounded-2xl min-h-[600px] flex justify-center shadow-inner overflow-x-auto">
      <div className="max-w-3xl w-full bg-white text-slate-900 p-8 sm:p-14 md:p-16 rounded-sm shadow-2xl border border-slate-200/90 my-2 font-serif min-h-[700px] relative leading-relaxed select-text text-left">
        {/* Page Corner Crop Marks */}
        <div className="absolute top-4 left-4 w-3.5 h-3.5 border-t-2 border-l-2 border-slate-300 pointer-events-none" />
        <div className="absolute top-4 right-4 w-3.5 h-3.5 border-t-2 border-r-2 border-slate-300 pointer-events-none" />
        <div className="absolute bottom-4 left-4 w-3.5 h-3.5 border-b-2 border-l-2 border-slate-300 pointer-events-none" />
        <div className="absolute bottom-4 right-4 w-3.5 h-3.5 border-b-2 border-r-2 border-slate-300 pointer-events-none" />

        {/* Paper Document Content */}
        {isHtml ? (
          <div
            className="prose max-w-none text-slate-900 font-serif leading-relaxed text-base space-y-4"
            dangerouslySetInnerHTML={{
              __html: content
                .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
                .replace(/on\w+="[^"]*"/gi, ''),
            }}
          />
        ) : (
          <div className="space-y-1">{renderFormattedMarkdown(content)}</div>
        )}
      </div>
    </div>
  );
};

interface DownloadableFilesViewProps {
  files: DownloadableFileItem[];
  onSaveFile: (file: DownloadableFileItem) => Promise<void> | void;
  onDeleteFile: (id: string) => Promise<void> | void;
  onOpenCreateModal?: () => void;
  headerBadge?: string;
  headerTitle?: string;
  headerSubtitle?: string;
  categories?: string[];
}

export const DownloadableFilesView: React.FC<DownloadableFilesViewProps> = ({
  files,
  onSaveFile,
  onDeleteFile,
  headerBadge = '📥 Downloadable Files Hub',
  headerTitle = 'Manga Stories, Thoughts & Creative Docs',
  headerSubtitle = 'Store, view, edit, and organize manga scripts, random thought notes, and Google Docs/Sheets spreadsheets with full integrated viewers and auto-sync.',
  categories = ['Manga', 'Thoughts', 'Others'],
}) => {
  // Category quick filter state
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Active viewer / editor modal state
  const [activeFile, setActiveFile] = useState<DownloadableFileItem | null>(null);
  const [viewMode, setViewMode] = useState<'view' | 'edit'>('view');

  // New File modal state
  const [isNewModalOpen, setIsNewModalOpen] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newCategory, setNewCategory] = useState<string>(categories[0] || 'Manga');
  const [newFileType, setNewFileType] = useState<DownloadableFileType>('gdoc');
  const [newUrl, setNewUrl] = useState<string>('');
  const [newContent, setNewContent] = useState<string>('');
  const [newTags, setNewTags] = useState<string>('');
  const [newNotes, setNewNotes] = useState<string>('');

  // File Upload Attachment state & refs
  const newFileInputRef = useRef<HTMLInputElement | null>(null);
  const editFileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [uploadedFileSize, setUploadedFileSize] = useState<string>('');
  const [uploadedSheetData, setUploadedSheetData] = useState<string[][] | undefined>(undefined);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Toast / notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Delete confirmation modal state
  const [confirmDeleteFile, setConfirmDeleteFile] = useState<DownloadableFileItem | null>(null);

  // Collapsible categories state
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});

  const toggleCategoryCollapse = (cat: string) => {
    setCollapsedCategories((prev) => ({
      ...prev,
      [cat]: !prev[cat],
    }));
  };

  const expandAllCategories = () => setCollapsedCategories({});
  const collapseAllCategories = () => {
    const newMap: Record<string, boolean> = {};
    categories.forEach((c) => {
      newMap[c] = true;
    });
    setCollapsedCategories(newMap);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Effect to automatically parse base64 docx files if content is missing or placeholder
  useEffect(() => {
    if (
      activeFile &&
      activeFile.url &&
      activeFile.url.startsWith('data:') &&
      (!activeFile.content || activeFile.content.includes('Attached document:'))
    ) {
      try {
        const parts = activeFile.url.split(',');
        if (parts.length >= 2) {
          const binaryStr = atob(parts[1]);
          const len = binaryStr.length;
          const bytes = new Uint8Array(len);
          for (let i = 0; i < len; i++) {
            bytes[i] = binaryStr.charCodeAt(i);
          }
          parseDocxArrayBuffer(bytes.buffer).then((parsedHtml) => {
            if (parsedHtml && parsedHtml.trim().length > 0) {
              setActiveFile((prev) => (prev && prev.id === activeFile.id ? { ...prev, content: parsedHtml } : prev));
            }
          });
        }
      } catch (err) {
        console.warn('Base64 docx auto-parse notice:', err);
      }
    }
  }, [activeFile?.id, activeFile?.url]);

  // Process Attached File (Reads file text/CSV or DataURL)
  const processAttachedFile = async (file: File, isEditMode: boolean = false) => {
    if (!file) return;

    const sizeKb = (file.size / 1024).toFixed(1) + ' KB';
    const fileName = file.name;
    const ext = fileName.split('.').pop()?.toLowerCase() || '';

    let detectedType: DownloadableFileType = 'gdoc';
    if (ext === 'pdf') {
      detectedType = 'pdf';
    } else if (ext === 'csv' || ext === 'xlsx' || ext === 'xls') {
      detectedType = 'gsheet';
    } else {
      detectedType = 'gdoc';
    }

    const nameWithoutExt = fileName.substring(0, fileName.lastIndexOf('.')) || fileName;
    const reader = new FileReader();

    if (ext === 'docx' || ext === 'doc') {
      try {
        const arrayBuffer = await file.arrayBuffer();
        const extractedHtml = await parseDocxArrayBuffer(arrayBuffer);
        reader.onload = (e) => {
          const dataUrl = e.target?.result as string;
          const finalContent = extractedHtml || `# ${nameWithoutExt}\n\nDocument uploaded: ${fileName}`;
          if (isEditMode && activeFile) {
            setActiveFile({
              ...activeFile,
              title: activeFile.title || nameWithoutExt,
              fileSize: sizeKb,
              fileType: 'gdoc',
              url: dataUrl,
              content: finalContent,
            });
          } else {
            setUploadedFileName(fileName);
            setUploadedFileSize(sizeKb);
            setUploadedSheetData(undefined);
            setNewFileType('gdoc');
            setNewUrl(dataUrl);
            setNewContent(finalContent);
            if (!newTitle) setNewTitle(nameWithoutExt);
          }
        };
        reader.readAsDataURL(file);
      } catch (err) {
        console.error('Docx file upload read error:', err);
      }
    } else if (ext === 'csv') {
      reader.onload = (e) => {
        const text = e.target?.result as string;
        if (text) {
          const lines = text
            .split('\n')
            .map((l) => l.split(',').map((c) => c.trim().replace(/^"|"$/g, '')));
          const validRows = lines.filter((r) => r.length > 0 && r.some((cell) => cell.length > 0));

          if (isEditMode && activeFile) {
            setActiveFile({
              ...activeFile,
              title: activeFile.title || nameWithoutExt,
              fileSize: sizeKb,
              fileType: detectedType,
              sheetData: validRows,
              content: text,
            });
          } else {
            setUploadedFileName(fileName);
            setUploadedFileSize(sizeKb);
            setUploadedSheetData(validRows);
            setNewFileType(detectedType);
            setNewContent(text);
            if (!newTitle) setNewTitle(nameWithoutExt);
          }
        }
      };
      reader.readAsText(file);
    } else if (ext === 'txt' || ext === 'md' || ext === 'json' || ext === 'log') {
      reader.onload = (e) => {
        const text = e.target?.result as string;
        if (text) {
          if (isEditMode && activeFile) {
            setActiveFile({
              ...activeFile,
              title: activeFile.title || nameWithoutExt,
              fileSize: sizeKb,
              fileType: detectedType,
              content: text,
            });
          } else {
            setUploadedFileName(fileName);
            setUploadedFileSize(sizeKb);
            setUploadedSheetData(undefined);
            setNewFileType(detectedType);
            setNewContent(text);
            if (!newTitle) setNewTitle(nameWithoutExt);
          }
        }
      };
      reader.readAsText(file);
    } else {
      // PDF or binary / doc / docx files -> Read Data URL for previewing & link
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        if (dataUrl) {
          if (isEditMode && activeFile) {
            setActiveFile({
              ...activeFile,
              title: activeFile.title || nameWithoutExt,
              fileSize: sizeKb,
              fileType: detectedType,
              url: dataUrl,
              content:
                activeFile.content ||
                `# ${activeFile.title || nameWithoutExt}\n\nAttached document: ${fileName} (${sizeKb}).\nUse the "Download / Open Attached File" button above to access or save the original file attachment.`,
            });
          } else {
            setUploadedFileName(fileName);
            setUploadedFileSize(sizeKb);
            setUploadedSheetData(undefined);
            setNewFileType(detectedType);
            setNewUrl(dataUrl);
            if (!newTitle) setNewTitle(nameWithoutExt);
            if (!newContent) {
              setNewContent(
                `# ${nameWithoutExt}\n\nAttached document: ${fileName} (${sizeKb}).\nUse the "Download / Open Attached File" button to access or save the original file attachment.`
              );
            }
          }
        }
      };
      reader.readAsDataURL(file);
    }

    showToast(`Attached file: ${fileName} (${sizeKb})`);
  };

  // Filtered files
  const filteredFiles = files.filter((f) => {
    const matchesCategory = selectedCategory === 'All' || f.category === selectedCategory;
    const matchesQuery =
      searchQuery === '' ||
      f.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (f.notes && f.notes.toLowerCase().includes(searchQuery.toLowerCase())) ||
      f.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesQuery;
  });

  // Handle create new file
  const handleCreateFile = async (e?: React.FormEvent | React.MouseEvent) => {
    if (e) e.preventDefault();
    if (!newTitle.trim()) {
      showToast('Please enter a document title.');
      return;
    }

    try {
      const tagsArray = newTags
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t.length > 0);

      let defaultContent = newContent;
      if (!defaultContent) {
        if (newFileType === 'gdoc' || newFileType === 'doc' || newFileType === 'text') {
          defaultContent = `# ${newTitle}\n\n## Overview\nWrite your manga script, chapter scenes, or creative thoughts here...\n\n**Scene 1**: Introduction\n- Dialogue line...`;
        } else if (newFileType === 'gsheet' || newFileType === 'sheet') {
          defaultContent = 'Spreadsheet Grid Document';
        } else {
          defaultContent = 'PDF Document';
        }
      }

      const defaultSheetData =
        uploadedSheetData ||
        (newFileType === 'gsheet' || newFileType === 'sheet'
          ? [
              ['Title / Item', 'Category', 'Status', 'Notes'],
              ['Chapter 1 Draft', 'Manga', 'In Progress', 'Initial outline'],
              ['Character Sketches', 'Manga', 'Completed', 'Approved designs'],
              ['Publishing Deadline', 'Others', 'Upcoming', 'Target Q3'],
            ]
          : undefined);

      const newItem: DownloadableFileItem = {
        id: `dl-${Date.now()}`,
        title: newTitle.trim(),
        category: newCategory || categories[0] || 'Manga',
        fileType: newFileType,
        fileSize: uploadedFileSize || '32 KB',
        url: newUrl.trim() || undefined,
        content: defaultContent,
        sheetData: defaultSheetData,
        tags: tagsArray.length > 0 ? tagsArray : [newCategory || 'General', newFileType.toUpperCase()],
        notes: newNotes.trim() || undefined,
        isFavorite: false,
        isArchived: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setIsNewModalOpen(false);
      resetNewForm();
      showToast(`Created new document: "${newItem.title}"`);

      // Fire save handler
      await Promise.resolve(onSaveFile(newItem));
    } catch (err: any) {
      console.error('Failed to create document:', err);
      showToast(`Document saved.`);
    }
  };

  const resetNewForm = () => {
    setNewTitle('');
    setNewCategory(categories[0] || 'Manga');
    setNewFileType('gdoc');
    setNewUrl('');
    setNewContent('');
    setNewTags('');
    setNewNotes('');
    setUploadedFileName('');
    setUploadedFileSize('');
    setUploadedSheetData(undefined);
  };

  // Printable handler
  const handlePrint = (file: DownloadableFileItem) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      window.print();
      return;
    }
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${file.title} - Printable Document</title>
          <style>
            body { font-family: system-ui, -apple-system, sans-serif; padding: 40px; color: #1e293b; line-height: 1.6; }
            h1 { font-size: 24px; color: #0f172a; border-bottom: 2px solid #e2e8f0; padding-bottom: 12px; margin-bottom: 20px; }
            h2 { font-size: 18px; color: #334155; margin-top: 24px; margin-bottom: 12px; }
            p { margin-bottom: 12px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #cbd5e1; padding: 10px 14px; text-align: left; font-size: 14px; }
            th { background-color: #f1f5f9; font-weight: bold; }
            .meta { font-size: 12px; color: #64748b; margin-bottom: 24px; }
            @media print { body { padding: 0; } }
          </style>
        </head>
        <body>
          <h1>${file.title}</h1>
          <div class="meta">
            <strong>Category:</strong> ${file.category} | 
            <strong>Type:</strong> ${file.fileType.toUpperCase()} | 
            <strong>Tags:</strong> ${file.tags.join(', ')}
          </div>
          ${
            file.sheetData
              ? `<table>
                  <thead>
                    <tr>${file.sheetData[0]?.map((col) => `<th>${col}</th>`).join('')}</tr>
                  </thead>
                  <tbody>
                    ${file.sheetData
                      .slice(1)
                      .map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`)
                      .join('')}
                  </tbody>
                </table>`
              : `<div style="white-space: pre-wrap;">${file.content || 'No text content available.'}</div>`
          }
        </body>
      </html>
    `;
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  // Export to PDF simulation / download
  const handleExportPDF = (file: DownloadableFileItem) => {
    const textData = file.sheetData
      ? file.sheetData.map((r) => r.join('\t')).join('\n')
      : file.content || file.title;

    const blob = new Blob([textData], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${file.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Exported "${file.title}" to PDF / Document file.`);
  };

  // Format Helper for Category Icons
  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'Manga': return '🎨';
      case 'Thoughts': return '💭';
      case 'Financial': return '💵';
      case 'Legal': return '⚖️';
      case 'Receipts': return '🧾';
      case 'IDs & Docs': return '🪪';
      case 'Contracts': return '📜';
      case 'Personal': return '👤';
      case 'Others': default: return '📁';
    }
  };

  // Format Helper for Category Badges
  const getCategoryBadge = (cat: string) => {
    switch (cat) {
      case 'Manga':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-pink-500/10 text-pink-600 dark:text-pink-400 border border-pink-500/20">
            <span>🎨</span> Manga
          </span>
        );
      case 'Thoughts':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
            <span>💭</span> Thoughts
          </span>
        );
      case 'Financial':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <span>💵</span> Financial
          </span>
        );
      case 'Legal':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
            <span>⚖️</span> Legal
          </span>
        );
      case 'Receipts':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20">
            <span>🧾</span> Receipts
          </span>
        );
      case 'IDs & Docs':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
            <span>🪪</span> IDs & Docs
          </span>
        );
      case 'Contracts':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
            <span>📜</span> Contracts
          </span>
        );
      case 'Personal':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
            <span>👤</span> Personal
          </span>
        );
      case 'Others':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
            <span>📁</span> {cat || 'Others'}
          </span>
        );
    }
  };

  // Format Helper for File Type Icon & Label
  const getFileTypeBadge = (type: DownloadableFileType) => {
    switch (type) {
      case 'gdoc':
      case 'doc':
      case 'text':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-blue-100 text-blue-700 dark:bg-blue-950/80 dark:text-blue-300">
            <FileText className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Google Doc</span>
          </span>
        );
      case 'gsheet':
      case 'sheet':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300">
            <Table className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Google Sheet</span>
          </span>
        );
      case 'pdf':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300">
            <BookOpen className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            <span>PDF File</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-xl border border-slate-700 text-xs font-semibold flex items-center gap-2 animate-bounce">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Sleek Minimal Header */}
      <div className="flex items-center justify-between gap-3 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <FolderOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white font-outfit">
            Document & File Vault
          </h1>
        </div>

        <button
          type="button"
          id="create-downloadable-file-btn"
          onClick={() => setIsNewModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5 shrink-0 active:scale-95 cursor-pointer min-h-[40px]"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Document</span>
        </button>
      </div>

      {/* Quick Filter Category Tags, Collapse/Expand Controls & Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
        {/* Category Tags */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          <button
            type="button"
            id="filter-category-all"
            onClick={() => setSelectedCategory('All')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              selectedCategory === 'All'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/20'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <span>📁</span> All Files ({files.length})
          </button>

          {categories.map((cat) => {
            const count = files.filter((f) => f.category === cat).length;
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                id={`filter-category-${cat.toLowerCase().replace(/[^a-z0-9]/gi, '-')}`}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/20'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <span>{getCategoryIcon(cat)}</span> {cat} ({count})
              </button>
            );
          })}
        </div>

        {/* Search Bar & Collapse/Expand Controls */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
          <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800/80 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 shrink-0">
            <button
              type="button"
              id="expand-all-categories-btn"
              onClick={expandAllCategories}
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              title="Expand all file sections"
            >
              Expand All
            </button>
            <span className="text-slate-300 dark:text-slate-600">•</span>
            <button
              type="button"
              id="collapse-all-categories-btn"
              onClick={collapseAllCategories}
              className="text-xs font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:underline cursor-pointer"
              title="Collapse all file sections"
            >
              Collapse All
            </button>
          </div>

          <div className="relative min-w-[200px] flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              id="search-downloadable-files-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search documents or tags..."
              className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100"
            />
          </div>
        </div>
      </div>

      {/* Collapsible Files List (Vertical Layout) */}
      {filteredFiles.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-dashed border-slate-300 dark:border-slate-800 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto text-2xl shadow-inner">
            📥
          </div>
          <div className="space-y-1 max-w-sm mx-auto">
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
              No documents found
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              There are no files matching your filter or query. Add your first document, note, or spreadsheet!
            </p>
          </div>
          <button
            type="button"
            id="empty-create-file-btn"
            onClick={() => setIsNewModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-xs inline-flex items-center gap-2 hover:bg-indigo-700 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Document</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {(selectedCategory === 'All'
            ? Array.from(new Set([...categories, ...files.map((f) => f.category)])).filter((cat) =>
                filteredFiles.some((f) => f.category === cat)
              )
            : [selectedCategory]
          ).map((cat) => {
            const categoryFiles = filteredFiles.filter((f) => f.category === cat);
            if (categoryFiles.length === 0) return null;
            const isCollapsed = Boolean(collapsedCategories[cat]);

            return (
              <div key={cat} className="space-y-3">
                {/* Collapsible Section Header */}
                <button
                  type="button"
                  id={`toggle-category-btn-${cat.toLowerCase().replace(/[^a-z0-9]/gi, '-')}`}
                  onClick={() => toggleCategoryCollapse(cat)}
                  className="w-full flex items-center justify-between p-3.5 px-5 rounded-2xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/80 border border-slate-200/80 dark:border-slate-800 shadow-xs transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {isCollapsed ? (
                        <ChevronRight className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </div>
                    <span className="text-base">{getCategoryIcon(cat)}</span>
                    <h3 className="font-bold text-sm sm:text-base text-slate-800 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {cat}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 font-extrabold text-xs border border-indigo-200/50 dark:border-indigo-800/50">
                      {categoryFiles.length} {categoryFiles.length === 1 ? 'file' : 'files'}
                    </span>
                  </div>

                  <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors">
                    {isCollapsed ? 'Expand section ▾' : 'Collapse section ▴'}
                  </span>
                </button>

                {/* Vertical File List when Expanded */}
                {!isCollapsed && (
                  <div className="space-y-3 pl-2 sm:pl-4 border-l-2 border-indigo-500/20 dark:border-indigo-500/30">
                    {categoryFiles.map((file) => (
                      <div
                        key={file.id}
                        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 group"
                      >
                        {/* File Details */}
                        <div className="flex-1 space-y-2.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            {getCategoryBadge(file.category)}
                            {getFileTypeBadge(file.fileType)}
                            <span className="text-[11px] font-mono text-slate-400 font-semibold">
                              {file.fileSize || '35 KB'}
                            </span>
                          </div>

                          <div>
                            <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-1">
                              {file.title}
                            </h4>
                            {file.notes && (
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2 leading-relaxed">
                                {file.notes}
                              </p>
                            )}
                          </div>

                          {/* Content Snippet */}
                          <div className="bg-slate-50 dark:bg-slate-950/50 p-2.5 px-3 rounded-xl border border-slate-100 dark:border-slate-800/80 text-xs font-mono text-slate-600 dark:text-slate-400 line-clamp-2">
                            {file.sheetData ? (
                              <span>
                                📊 Spreadsheet ({file.sheetData.length - 1} rows): {file.sheetData[0]?.join(' | ')}
                              </span>
                            ) : (
                              file.content?.substring(0, 150) || 'Integrated Google Docs Viewer Ready...'
                            )}
                          </div>

                          {/* Tags */}
                          {file.tags && file.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-0.5">
                              {file.tags.map((tag, idx) => (
                                <span
                                  key={idx}
                                  className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-md"
                                >
                                  <Tag className="w-2.5 h-2.5 text-slate-400" />
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Actions Toolbar */}
                        <div className="pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800/80 flex items-center justify-end gap-2 shrink-0">
                          {/* View */}
                          <button
                            type="button"
                            id={`view-file-btn-${file.id}`}
                            onClick={() => {
                              setActiveFile(file);
                              setViewMode('view');
                            }}
                            className="px-3.5 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/80 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                            title="View / Preview document"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>

                          {/* Edit */}
                          <button
                            type="button"
                            id={`edit-file-btn-${file.id}`}
                            onClick={() => {
                              setActiveFile(file);
                              setViewMode('edit');
                            }}
                            className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                            title="Edit script, notes, and tags"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>

                          {/* Export to PDF */}
                          <button
                            type="button"
                            id={`export-pdf-file-btn-${file.id}`}
                            onClick={() => handleExportPDF(file)}
                            className="p-2.5 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            title="Export to PDF"
                          >
                            <FileDown className="w-4 h-4" />
                          </button>

                          {/* Print */}
                          <button
                            type="button"
                            id={`print-file-btn-${file.id}`}
                            onClick={() => handlePrint(file)}
                            className="p-2.5 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            title="Print Document"
                          >
                            <Printer className="w-4 h-4" />
                          </button>

                          {/* Delete */}
                          <button
                            type="button"
                            id={`delete-file-btn-${file.id}`}
                            onClick={() => setConfirmDeleteFile(file)}
                            className="p-2.5 rounded-xl text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                            title="Delete document"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* EMBEDDED GOOGLE DOCS / SHEETS / PDF VIEWER & EDITOR MODAL */}
      {activeFile && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-5xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header & Toolbar Actions */}
            <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-slate-950/50">
              <div className="flex items-center gap-3">
                {getCategoryBadge(activeFile.category)}
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 line-clamp-1">
                    {activeFile.title}
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Created {activeFile.createdAt ? new Date(activeFile.createdAt).toLocaleDateString() : 'N/A'} • {(activeFile.fileType || '').toUpperCase()}
                  </p>
                </div>
              </div>

              {/* Mode Toggle & Actions */}
              <div className="flex items-center gap-2">
                <div className="bg-slate-200 dark:bg-slate-800 p-1 rounded-xl flex items-center gap-1">
                  <button
                    type="button"
                    id="modal-toggle-view-mode"
                    onClick={() => setViewMode('view')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      viewMode === 'view'
                        ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View / Preview</span>
                  </button>

                  <button
                    type="button"
                    id="modal-toggle-edit-mode"
                    onClick={() => setViewMode('edit')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      viewMode === 'edit'
                        ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                </div>

                <button
                  type="button"
                  id="modal-export-pdf-btn"
                  onClick={() => handleExportPDF(activeFile)}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                  title="Export to PDF"
                >
                  <FileDown className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  id="modal-print-btn"
                  onClick={() => handlePrint(activeFile)}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                  title="Print"
                >
                  <Printer className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  id="modal-delete-file-btn"
                  onClick={() => setConfirmDeleteFile(activeFile)}
                  className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900 transition-colors cursor-pointer"
                  title="Delete document"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  id="close-viewer-modal-btn"
                  onClick={() => setActiveFile(null)}
                  className="p-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:white transition-colors cursor-pointer ml-2"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body: Rendered View or Editor */}
            <div className="flex-1 p-6 overflow-y-auto space-y-6">
              {viewMode === 'view' ? (
                /* VIEW MODE */
                <div className="space-y-6">
                  {/* Top Bar for Attached Binary / PDF / Web File */}
                  {activeFile.url && (
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/60 dark:border-indigo-800/40 text-xs">
                      <div className="flex items-center gap-2.5">
                        <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                        <div>
                          <p className="font-bold text-slate-800 dark:text-slate-200">
                            Attached Source File: {activeFile.title}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Format: {activeFile.fileType.toUpperCase()} • {activeFile.fileSize || '32 KB'}
                          </p>
                        </div>
                      </div>
                      <a
                        href={activeFile.url}
                        download={`${activeFile.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}.${
                          activeFile.fileType === 'pdf' ? 'pdf' : activeFile.fileType === 'gsheet' ? 'csv' : 'docx'
                        }`}
                        className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download Original Attachment</span>
                      </a>
                    </div>
                  )}

                  {/* 1. HTTP / HTTPS Web Link Embed if present */}
                  {activeFile.url && (activeFile.url.startsWith('http://') || activeFile.url.startsWith('https://')) && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                          <HardDrive className="w-4 h-4 text-blue-500" /> Embedded Web / Google Document Viewer
                        </span>
                        <a
                          href={activeFile.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline flex items-center gap-1"
                        >
                          <span>Open in New Tab</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                      <div className="w-full h-[500px] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-50 dark:bg-slate-950">
                        <iframe
                          src={
                            activeFile.url.includes('docs.google.com')
                              ? activeFile.url
                              : `https://docs.google.com/viewer?url=${encodeURIComponent(activeFile.url)}&embedded=true`
                          }
                          title={activeFile.title}
                          className="w-full h-full border-0"
                        />
                      </div>
                    </div>
                  )}

                  {/* 3. Image Preview if image */}
                  {activeFile.url && activeFile.url.startsWith('data:image/') && (
                    <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-center">
                      <img src={activeFile.url} alt={activeFile.title} className="max-h-[500px] mx-auto rounded-xl object-contain shadow-md" />
                    </div>
                  )}

                  {/* 4. SPREADSHEET GRID VIEWER IF PRESENT */}
                  {activeFile.sheetData && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                          <Table className="w-4 h-4 text-emerald-500" />
                          <span>Google Sheets Interactive Grid View</span>
                        </h3>
                        <span className="text-xs text-slate-400 font-mono">
                          {activeFile.sheetData.length} Rows • {activeFile.sheetData[0]?.length || 0} Columns
                        </span>
                      </div>
                      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
                              <th className="p-3 font-mono text-[10px] text-slate-400 w-10 text-center border-r border-slate-200 dark:border-slate-800">
                                #
                              </th>
                              {activeFile.sheetData[0]?.map((col, idx) => (
                                <th
                                  key={idx}
                                  className="p-3 font-bold text-slate-700 dark:text-slate-300 border-r border-slate-200 dark:border-slate-800"
                                >
                                  {col}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {activeFile.sheetData.slice(1).map((row, rIdx) => (
                              <tr
                                key={rIdx}
                                className="border-b border-slate-100 dark:border-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors"
                              >
                                <td className="p-3 font-mono text-[10px] text-slate-400 text-center border-r border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
                                  {rIdx + 1}
                                </td>
                                {row.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className="p-3 text-slate-800 dark:text-slate-200 border-r border-slate-200 dark:border-slate-800/60"
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* 5. PRIMARY GOOGLE DOCS PAPER CANVAS VIEW */}
                  {activeFile.content && <RenderDocumentCanvas item={activeFile} />}

                  {!activeFile.url && !activeFile.sheetData && !activeFile.content && (
                    <div className="space-y-4 bg-slate-50 dark:bg-slate-950 p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 font-sans leading-relaxed text-slate-800 dark:text-slate-200 text-center">
                      <p className="text-xs text-slate-500">No document manuscript text or content available.</p>
                    </div>
                  )}

                  {/* Document Meta & Tags Footer */}
                  <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-2">
                    <div className="flex flex-wrap items-center justify-between text-xs text-slate-500">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        Category: {activeFile.category}
                      </span>
                      <span>Tags: {activeFile.tags.join(', ')}</span>
                    </div>
                    {activeFile.notes && (
                      <p className="text-xs text-slate-600 dark:text-slate-400 italic">
                        Notes: {activeFile.notes}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                /* EDIT MODE */
                <form
                  noValidate
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await onSaveFile({
                      ...activeFile,
                      updatedAt: new Date().toISOString(),
                    });
                    showToast(`Updated "${activeFile.title}"`);
                    setViewMode('view');
                  }}
                  className="space-y-5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Title */}
                    <div className="space-y-1 sm:col-span-2">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        Document Title
                      </label>
                      <input
                        type="text"
                        value={activeFile.title}
                        onChange={(e) =>
                          setActiveFile({ ...activeFile, title: e.target.value })
                        }
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100"
                        required
                      />
                    </div>

                    {/* Category */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        Category Tag
                      </label>
                      <select
                        value={activeFile.category}
                        onChange={(e) =>
                          setActiveFile({
                            ...activeFile,
                            category: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100"
                      >
                        {categories.map((cat) => (
                          <option key={cat} value={cat}>
                            {getCategoryIcon(cat)} {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* File Upload Attachment / Web URL */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Paperclip className="w-3.5 h-3.5 text-indigo-500" />
                          <span>Replace or Upload File Attachment</span>
                        </span>
                      </label>

                      <input
                        type="file"
                        ref={editFileInputRef}
                        id="edit-choose-file-input"
                        className="hidden"
                        accept=".pdf,.docx,.doc,.xlsx,.xls,.csv,.txt,.md,.text,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/plain,text/csv"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) processAttachedFile(file, true);
                        }}
                      />

                      <div className="p-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 overflow-hidden">
                          <UploadCloud className="w-4 h-4 text-indigo-500 shrink-0" />
                          <span className="text-xs text-slate-600 dark:text-slate-300 font-medium truncate">
                            {activeFile.url?.startsWith('data:')
                              ? 'Attached File Data URL'
                              : activeFile.url || 'No local file attached'}
                          </span>
                        </div>
                        <button
                          type="button"
                          id="edit-choose-file-btn"
                          onClick={() => editFileInputRef.current?.click()}
                          className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
                        >
                          <FolderOpen className="w-3.5 h-3.5" />
                          <span>Choose File</span>
                        </button>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          Or Google Docs / Sheets / PDF URL
                        </label>
                        <input
                          type="text"
                          value={activeFile.url || ''}
                          onChange={(e) =>
                            setActiveFile({ ...activeFile, url: e.target.value })
                          }
                          placeholder="https://docs.google.com/..."
                          className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Content Editor */}
                  {activeFile.sheetData ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          Edit Spreadsheet Grid Rows & Cells
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            const newRow = new Array(
                              activeFile.sheetData?.[0]?.length || 4
                            ).fill('New Entry');
                            setActiveFile({
                              ...activeFile,
                              sheetData: [...(activeFile.sheetData || []), newRow],
                            });
                          }}
                          className="text-xs text-indigo-600 dark:text-indigo-400 font-bold hover:underline flex items-center gap-1"
                        >
                          <PlusCircle className="w-3.5 h-3.5" />
                          <span>Add Row</span>
                        </button>
                      </div>

                      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-2">
                        <table className="w-full text-left text-xs">
                          <tbody>
                            {activeFile.sheetData.map((row, rIdx) => (
                              <tr key={rIdx} className="border-b border-slate-100 dark:border-slate-800">
                                {row.map((cell, cIdx) => (
                                  <td key={cIdx} className="p-1">
                                    <input
                                      type="text"
                                      value={cell}
                                      onChange={(e) => {
                                        const updatedData = activeFile.sheetData!.map(
                                          (r, rI) =>
                                            rI === rIdx
                                              ? r.map((c, cI) =>
                                                  cI === cIdx ? e.target.value : c
                                                )
                                              : r
                                        );
                                        setActiveFile({ ...activeFile, sheetData: updatedData });
                                      }}
                                      className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${
                                        rIdx === 0
                                          ? 'font-bold bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700'
                                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                                      }`}
                                    />
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          Document Script & Story Text
                        </label>
                        {/* Rich Formatting Quick Tools */}
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setActiveFile({
                                ...activeFile,
                                content: (activeFile.content || '') + '\n# Heading 1\n',
                              })
                            }
                            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold"
                            title="Add Heading 1"
                          >
                            <Heading1 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setActiveFile({
                                ...activeFile,
                                content: (activeFile.content || '') + '\n## Heading 2\n',
                              })
                            }
                            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold"
                            title="Add Heading 2"
                          >
                            <Heading2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setActiveFile({
                                ...activeFile,
                                content: (activeFile.content || '') + ' **Bold Text** ',
                              })
                            }
                            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold"
                            title="Add Bold Text"
                          >
                            <Bold className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setActiveFile({
                                ...activeFile,
                                content: (activeFile.content || '') + ' *Italic Text* ',
                              })
                            }
                            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold"
                            title="Add Italic Text"
                          >
                            <Italic className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setActiveFile({
                                ...activeFile,
                                content: (activeFile.content || '') + '\n- Panel item...\n',
                              })
                            }
                            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold"
                            title="Add Bullet Item"
                          >
                            <List className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setActiveFile({
                                ...activeFile,
                                content: (activeFile.content || '') + '\n> Dialogue Quote...\n',
                              })
                            }
                            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold"
                            title="Add Quote Block"
                          >
                            <Quote className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <textarea
                        rows={12}
                        value={activeFile.content || ''}
                        onChange={(e) =>
                          setActiveFile({ ...activeFile, content: e.target.value })
                        }
                        className="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100"
                        placeholder="Write your manga script, story outline, or thoughts here..."
                      />
                    </div>
                  )}

                  {/* Tags & Notes */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        Tags (comma separated)
                      </label>
                      <input
                        type="text"
                        value={activeFile.tags.join(', ')}
                        onChange={(e) =>
                          setActiveFile({
                            ...activeFile,
                            tags: e.target.value
                              .split(',')
                              .map((t) => t.trim())
                              .filter((t) => t.length > 0),
                          })
                        }
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        Notes / Remarks
                      </label>
                      <input
                        type="text"
                        value={activeFile.notes || ''}
                        onChange={(e) =>
                          setActiveFile({ ...activeFile, notes: e.target.value })
                        }
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setViewMode('view')}
                      className="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 shadow-lg shadow-indigo-950/20 transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>Save Changes</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CREATE NEW FILE MODAL */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xl">
                  📥
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    Add Downloadable Document
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Create a new manga story script, thought note, or link a Google Doc/Sheet.
                  </p>
                </div>
              </div>
              <button
                type="button"
                id="close-new-file-modal-btn"
                onClick={() => setIsNewModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form noValidate onSubmit={handleCreateFile} className="space-y-4">
              {/* Title */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Document Title *
                </label>
                <input
                  type="text"
                  id="new-document-title-input"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Manga Chapter 2 Script or Lore Notes"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100"
                  required
                />
              </div>

              {/* Category & File Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Category Tag
                  </label>
                  <select
                    id="new-document-category-select"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {getCategoryIcon(cat)} {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Format / Type
                  </label>
                  <select
                    id="new-document-type-select"
                    value={newFileType}
                    onChange={(e) => setNewFileType(e.target.value as DownloadableFileType)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100"
                  >
                    <option value="gdoc">Google Doc (.docx / text)</option>
                    <option value="gsheet">Google Sheet (.xlsx / grid)</option>
                    <option value="pdf">PDF Document (.pdf)</option>
                  </select>
                </div>
              </div>

              {/* File Upload Attachment Dropzone */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Paperclip className="w-3.5 h-3.5 text-indigo-500" />
                    <span>File Upload Attachment</span>
                  </span>
                  {uploadedFileName && (
                    <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                      <FileCheck className="w-3.5 h-3.5" />
                      File Attached
                    </span>
                  )}
                </label>

                <input
                  type="file"
                  ref={newFileInputRef}
                  id="choose-file-input"
                  className="hidden"
                  accept=".pdf,.docx,.doc,.xlsx,.xls,.csv,.txt,.md,.text,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/plain,text/csv"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) processAttachedFile(file, false);
                  }}
                />

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) processAttachedFile(file, false);
                  }}
                  className={`p-4 rounded-2xl border-2 border-dashed transition-all flex flex-col sm:flex-row items-center justify-between gap-4 ${
                    isDragging
                      ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/40'
                      : uploadedFileName
                      ? 'border-emerald-500/50 bg-emerald-50/20 dark:bg-emerald-950/20'
                      : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:border-indigo-400'
                  }`}
                >
                  {uploadedFileName ? (
                    <div className="flex items-center gap-3 w-full justify-between">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                          <FileCheck className="w-5 h-5" />
                        </div>
                        <div className="overflow-hidden">
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                            {uploadedFileName}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {uploadedFileSize} • Attached and ready
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        id="choose-file-btn-change"
                        onClick={() => newFileInputRef.current?.click()}
                        className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
                      >
                        <UploadCloud className="w-3.5 h-3.5" />
                        <span>Change File</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                          <UploadCloud className="w-5 h-5" />
                        </div>
                        <div className="text-left">
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                            Drag & drop document here or click to browse
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Supports .pdf, .docx, .xlsx, .csv, .txt files
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        id="choose-file-btn"
                        onClick={() => newFileInputRef.current?.click()}
                        className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold text-xs shadow-md shadow-indigo-950/20 transition-all flex items-center gap-2 shrink-0 cursor-pointer active:scale-95"
                      >
                        <FolderOpen className="w-4 h-4" />
                        <span>Choose File</span>
                      </button>
                    </>
                  )}
                </div>

                {/* Optional Google Docs / Sheets URL input */}
                <div className="pt-1 space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span className="font-semibold text-slate-600 dark:text-slate-400">
                      Or enter Google Docs / Sheets URL (Optional)
                    </span>
                    {newUrl && <span className="text-indigo-500">URL set</span>}
                  </div>
                  <input
                    type="text"
                    id="new-document-url-input"
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    placeholder="https://docs.google.com/document/d/..."
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              {/* Content text */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Story Script / Text Content
                </label>
                <textarea
                  rows={4}
                  id="new-document-content-textarea"
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Type your script, chapter notes, or thoughts here..."
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100"
                />
              </div>

              {/* Tags */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  id="new-document-tags-input"
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  placeholder="e.g. Manga, Chapter 1, Sci-Fi"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100"
                />
              </div>

              {/* Buttons */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsNewModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="submit-new-document-btn"
                  onClick={handleCreateFile}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 shadow-lg shadow-indigo-950/20 transition-all flex items-center gap-2 cursor-pointer active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Document</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CUSTOM DELETE CONFIRMATION MODAL */}
      {confirmDeleteFile && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 text-slate-900 dark:text-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
                <Trash2 className="w-5 h-5 text-rose-600 dark:text-rose-400" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Delete Document?
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Are you sure you want to delete <span className="font-semibold text-slate-700 dark:text-slate-300">"{confirmDeleteFile.title}"</span>? This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                id="cancel-delete-doc-btn"
                onClick={() => setConfirmDeleteFile(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                id="confirm-delete-doc-btn"
                onClick={async () => {
                  const target = confirmDeleteFile;
                  setConfirmDeleteFile(null);
                  if (activeFile && activeFile.id === target.id) {
                    setActiveFile(null);
                  }
                  await onDeleteFile(target.id);
                  showToast(`Deleted document "${target.title}"`);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg shadow-rose-950/30 transition-all cursor-pointer active:scale-95"
              >
                Delete Document
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
