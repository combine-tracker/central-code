import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Save,
  Image as ImageIcon,
  FileText,
  DollarSign,
  Tag,
  BookOpen,
  Sparkles,
  Layers,
  Folder,
  Upload,
  Globe,
  Lock,
  Key,
  Eye,
  Trash2,
  FolderOpen,
  FileCheck,
  Link as LinkIcon,
} from 'lucide-react';
import {
  Product,
  ProductCategory,
  ProductStatus,
  TargetAge,
  PublishingPlatform,
  BookCollection,
  ProductAccessLevel,
} from '../types';

interface ProductFormModalProps {
  productToEdit: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (productData: Partial<Product>) => void;
}

const CATEGORIES: ProductCategory[] = [
  'Story Book',
  'Coloring Book',
  'Learning Book',
  'Activity Book',
  'Comic Book',
];

const COLLECTIONS: BookCollection[] = [
  'Animals',
  'Dinosaurs',
  'Farm',
  'Fantasy',
  'Vehicles',
  'Nature',
  'Character Books',
  'Holidays',
  'ABC & Numbers',
  'General',
];

const AGE_GROUPS: TargetAge[] = [
  '0-2 Years',
  '3-5 Years',
  '4-6 Years',
  '5-7 Years',
  '8-12 Years',
];

const STATUSES: ProductStatus[] = [
  'Draft',
  'Needs Review',
  'Finished',
  'Published',
  'Archived',
];

const PLATFORMS: PublishingPlatform[] = [
  'Amazon KDP',
  'Etsy',
  'Teachers Pay Teachers',
  'Gumroad',
  'Personal Website',
  'IngramSpark',
];

const SAMPLE_COVERS = [
  { name: 'Farm Adventure', url: 'https://images.unsplash.com/photo-1596464716127-f2a82984de30?auto=format&fit=crop&w=600&q=80' },
  { name: 'Fairy Forest', url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80' },
  { name: 'Dinosaur Park', url: 'https://images.unsplash.com/photo-1569317002804-ab77bcf1bce4?auto=format&fit=crop&w=600&q=80' },
  { name: 'ABC Learning', url: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=600&q=80' },
  { name: 'Space Rocket', url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80' },
  { name: 'Ocean Coral', url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&q=80' },
  { name: 'Cozy Bear', url: 'https://images.unsplash.com/photo-1543589077-47d81606c1bf?auto=format&fit=crop&w=600&q=80' },
  { name: 'Puppies & Kittens', url: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=600&q=80' },
];

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  productToEdit,
  isOpen,
  onClose,
  onSave,
}) => {
  if (!isOpen) return null;

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Story Book');
  const [collection, setCollection] = useState<BookCollection>('Farm');
  const [ageGroup, setAgeGroup] = useState<TargetAge>('3-5 Years');
  const [status, setStatus] = useState<ProductStatus>('Draft');
  const [pages, setPages] = useState<number>(32);
  const [price, setPrice] = useState<number>(4.99);
  const [description, setDescription] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [coverImage, setCoverImage] = useState('');

  // Files & Links
  const [pdfUrl, setPdfUrl] = useState('');
  const [canvaLink, setCanvaLink] = useState('');
  const [publicViewLink, setPublicViewLink] = useState('');
  const [accessLevel, setAccessLevel] = useState('');
  const [pdfCompressUrl, setPdfCompressUrl] = useState('');
  const [pdfPagesSeparateUrl, setPdfPagesSeparateUrl] = useState('');
  const [pdfPrintPagesSeparateUrl, setPdfPrintPagesSeparateUrl] = useState('');
  const [sourceFolder, setSourceFolder] = useState('');
  const [exportFolder, setExportFolder] = useState('');

  // Metadata
  const [series, setSeries] = useState('');
  const [volume, setVolume] = useState('');
  const [isbn, setIsbn] = useState('');

  // Prompts
  const [characterPrompt, setCharacterPrompt] = useState('');
  const [backgroundPrompt, setBackgroundPrompt] = useState('');
  const [speechBubblePrompt, setSpeechBubblePrompt] = useState('');

  // Platforms
  const [selectedPlatforms, setSelectedPlatforms] = useState<PublishingPlatform[]>(['Amazon KDP']);

  // Progress
  const [storyWritten, setStoryWritten] = useState(100);
  const [illustrations, setIllustrations] = useState(80);
  const [layout, setLayout] = useState(60);
  const [proofreading, setProofreading] = useState(40);
  const [coverProgress, setCoverProgress] = useState(100);
  const [exportProgress, setExportProgress] = useState(20);

  useEffect(() => {
    if (productToEdit) {
      setTitle(productToEdit.title || '');
      setSubtitle(productToEdit.subtitle || '');
      setAuthor(productToEdit.author || '');
      setCategory(productToEdit.category || 'Story Book');
      setCollection(productToEdit.collection || 'Farm');
      setAgeGroup(productToEdit.ageGroup || '3-5 Years');
      setStatus(productToEdit.status || 'Draft');
      setPages(productToEdit.pages || 32);
      setPrice(productToEdit.price || 4.99);
      setDescription(productToEdit.description || '');
      setTagsInput(productToEdit.tags ? productToEdit.tags.join(', ') : '');
      setCoverImage(
        productToEdit.coverImage || productToEdit.files?.coverImage || ''
      );

      setPdfUrl(productToEdit.files?.pdfUrl || '');
      setCanvaLink(productToEdit.files?.canvaLink || '');
      setPublicViewLink(productToEdit.files?.publicViewLink || '');
      setAccessLevel(productToEdit.files?.accessLevel || '');
      setPdfCompressUrl(productToEdit.files?.pdfCompressUrl || '');
      setPdfPagesSeparateUrl(productToEdit.files?.pdfPagesSeparateUrl || '');
      setPdfPrintPagesSeparateUrl(productToEdit.files?.pdfPrintPagesSeparateUrl || '');
      setSourceFolder(productToEdit.files?.sourceFolder || '');
      setExportFolder(productToEdit.files?.exportFolder || '');

      setSeries(productToEdit.series || '');
      setVolume(productToEdit.volume || '');
      setIsbn(productToEdit.isbn || '');

      setCharacterPrompt(productToEdit.prompts?.characterPrompt || '');
      setBackgroundPrompt(productToEdit.prompts?.backgroundPrompt || '');
      setSpeechBubblePrompt(productToEdit.prompts?.speechBubblePrompt || '');

      setSelectedPlatforms(productToEdit.platforms || ['Amazon KDP']);

      setStoryWritten(productToEdit.progress?.storyWritten ?? 100);
      setIllustrations(productToEdit.progress?.illustrations ?? 80);
      setLayout(productToEdit.progress?.layout ?? 60);
      setProofreading(productToEdit.progress?.proofreading ?? 40);
      setCoverProgress(productToEdit.progress?.cover ?? 100);
      setExportProgress(productToEdit.progress?.export ?? 20);
    } else {
      // Defaults for new product
      setTitle('');
      setSubtitle('');
      setAuthor('Sarah Jenkins');
      setCategory('Story Book');
      setCollection('Farm');
      setAgeGroup('3-5 Years');
      setStatus('Draft');
      setPages(32);
      setPrice(4.99);
      setDescription('');
      setTagsInput('Kids, Story, Animals');
      setCoverImage(SAMPLE_COVERS[0].url);

      setPdfUrl('');
      setCanvaLink('');
      setPublicViewLink('');
      setAccessLevel('');
      setPdfCompressUrl('');
      setPdfPagesSeparateUrl('');
      setPdfPrintPagesSeparateUrl('');
      setSourceFolder('');
      setExportFolder('');

      setSeries('');
      setVolume('');
      setIsbn('');

      setCharacterPrompt('');
      setBackgroundPrompt('');
      setSpeechBubblePrompt('');

      setSelectedPlatforms(['Amazon KDP']);

      setStoryWritten(50);
      setIllustrations(30);
      setLayout(20);
      setProofreading(0);
      setCoverProgress(50);
      setExportProgress(0);
    }
  }, [productToEdit, isOpen]);

  const togglePlatform = (p: PublishingPlatform) => {
    if (selectedPlatforms.includes(p)) {
      setSelectedPlatforms(selectedPlatforms.filter((item) => item !== p));
    } else {
      setSelectedPlatforms([...selectedPlatforms, p]);
    }
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (url: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      if (evt.target?.result) {
        setter(evt.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('Please enter a product title');
      return;
    }

    const tagsArray = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const productPayload: Partial<Product> = {
      title,
      subtitle,
      author,
      category,
      collection,
      ageGroup,
      status,
      pages: Number(pages) || 24,
      price: Number(price) || 4.99,
      description,
      tags: tagsArray,
      series,
      volume,
      isbn,
      platforms: selectedPlatforms,
      progress: {
        storyWritten,
        illustrations,
        layout,
        proofreading,
        cover: coverProgress,
        export: exportProgress,
      },
      files: {
        pdfUrl,
        canvaLink,
        publicViewLink,
        accessLevel,
        pdfCompressUrl,
        pdfPagesSeparateUrl,
        pdfPrintPagesSeparateUrl,
        coverImage: coverImage || SAMPLE_COVERS[0].url,
        sourceFolder,
        exportFolder,
      },
      prompts: {
        characterPrompt,
        backgroundPrompt,
        speechBubblePrompt,
        stylePrompt: 'Children book illustration',
        generalNotes: productToEdit?.prompts?.generalNotes || '',
      },
    };

    onSave(productPayload);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-form-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-6"
    >
      <div className="relative w-full max-w-3xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden border border-slate-200 my-auto max-h-[92dvh] flex flex-col">
        {/* Form Header */}
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white p-4 sm:p-6 flex items-center justify-between shrink-0">
          <div>
            <h2 id="product-form-title" className="text-lg sm:text-xl font-bold">
              {productToEdit ? 'Edit Product' : 'Add New Book Product'}
            </h2>
            <p className="text-xs text-amber-100">
              Fill in details, Canva links, and AI prompts library
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close form modal"
            className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 flex-1 overflow-y-auto space-y-6 text-xs font-medium">
          {/* Section 1: Basic Information */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-slate-900 border-b border-slate-200 pb-2">
              1. Title & Classification
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Emma's Farm Adventure"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/30 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Subtitle</label>
                <input
                  type="text"
                  placeholder="e.g. A Fun Story Around the Barnyard"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/30 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ProductCategory)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/30 text-slate-800"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Collection Theme</label>
                <select
                  value={collection}
                  onChange={(e) => setCollection(e.target.value as BookCollection)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/30 text-slate-800"
                >
                  {COLLECTIONS.map((col) => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Target Age Group</label>
                <select
                  value={ageGroup}
                  onChange={(e) => setAgeGroup(e.target.value as TargetAge)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/30 text-slate-800"
                >
                  {AGE_GROUPS.map((age) => (
                    <option key={age} value={age}>{age}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Publishing Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProductStatus)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/30 text-slate-800"
                >
                  {STATUSES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Pages</label>
                  <input
                    type="number"
                    min="4"
                    max="300"
                    value={pages}
                    onChange={(e) => setPages(parseInt(e.target.value) || 24)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/30 text-slate-800"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-slate-700 font-bold">Price ($)</label>
                    <span className="text-xs font-bold text-orange-600">
                      ≈ ₱{((price || 0) * 58).toFixed(2)} PHP
                    </span>
                  </div>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={price}
                    onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/30 text-slate-800"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Description</label>
              <textarea
                rows={3}
                placeholder="Product summary for Amazon KDP or Etsy listing description..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/30 text-slate-800"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Tags (comma separated)</label>
              <input
                type="text"
                placeholder="Farm, Animals, Adventure, Kindergarten, Emma"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/30 text-slate-800"
              />
            </div>
          </div>

          {/* Section 2: Cover Image Artwork */}
          <div className="space-y-4 bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700/80 pb-2">
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-amber-500" />
                <span>2. Cover Image Artwork</span>
              </h3>
              <span className="text-[11px] font-semibold text-slate-500">Dual Upload & Link Preview</span>
            </div>

            {/* Dual Upload & URL Input Controls */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Direct Upload Artwork
                </label>
                <label className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border-2 border-dashed border-indigo-300 dark:border-indigo-700/80 hover:border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 font-bold text-xs cursor-pointer transition-all active:scale-98">
                  <Upload className="w-4 h-4" />
                  <span>Upload Cover (.png, .jpg, .webp)</span>
                  <input
                    type="file"
                    accept="image/png, image/jpeg, image/webp"
                    onChange={(e) => handleFileUpload(e, setCoverImage)}
                    className="hidden"
                  />
                </label>
                <p className="text-[10px] text-slate-500">Pick artwork file from your device to auto-embed (Recommended: 2000px × 2000px).</p>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Cover Image URL (External Link)
                </label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/..."
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  className="w-full p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/30 text-xs text-slate-800 dark:text-slate-200 font-mono"
                />
              </div>
            </div>

            {/* Live Cover Preview Window */}
            {coverImage ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="relative shrink-0 group">
                    <img
                      src={coverImage}
                      alt="Standard 2000px x 2000px Cover preview"
                      className="w-28 h-28 sm:w-32 sm:h-32 aspect-square object-cover rounded-xl border border-slate-300 dark:border-slate-700 shadow-md"
                    />
                    <span className="absolute bottom-1.5 right-1.5 bg-slate-900/85 backdrop-blur-xs text-amber-300 text-[10px] font-mono px-1.5 py-0.5 rounded-md font-bold shadow-xs">
                      2000 × 2000 px
                    </span>
                  </div>
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-block px-2.5 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-extrabold text-[11px]">
                        Live Artwork Active
                      </span>
                      <span className="inline-block px-2.5 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 font-bold text-[11px] font-mono border border-amber-200 dark:border-amber-800">
                        2000px × 2000px Standard Cover
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate max-w-sm">
                      {coverImage.startsWith('data:') ? 'Uploaded Device File (Base64 Data)' : coverImage}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Formatted as a 1:1 ratio square image cover (2000 × 2000 px) for high-resolution publishing.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setCoverImage('')}
                  className="px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 border border-rose-200 dark:border-rose-800 text-xs font-bold shrink-0 transition-colors"
                >
                  Clear Artwork
                </button>
              </div>
            ) : null}

            {/* Sample Presets */}
            <div>
              <span className="block text-slate-500 font-medium text-xs mb-1.5">
                Or select a sample cover preset:
              </span>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {SAMPLE_COVERS.map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCoverImage(sample.url)}
                    className={`relative rounded-lg overflow-hidden h-14 border-2 transition-all ${
                      coverImage === sample.url
                        ? 'border-amber-500 ring-2 ring-amber-500/40 scale-105'
                        : 'border-slate-200 dark:border-slate-700 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={sample.url} alt={sample.name} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section 3: Expanded Production Files & Digital Selling Links */}
          <div className="space-y-4 bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700/80 pb-2">
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-500" />
                <span>3. Production Files & External Links</span>
              </h3>
              <span className="text-[11px] font-semibold text-slate-500">Digital Selling Links & Uploads</span>
            </div>

            {/* A. Production & Design Links */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Canva Link (Editable Layout)
                </label>
                <input
                  type="text"
                  placeholder="https://canva.com/design/..."
                  value={canvaLink}
                  onChange={(e) => setCanvaLink(e.target.value)}
                  className="w-full p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/30 text-xs text-slate-800 dark:text-slate-200 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Public View Link (Customer Preview)
                </label>
                <input
                  type="text"
                  placeholder="https://preview.studio.com/book-123"
                  value={publicViewLink}
                  onChange={(e) => setPublicViewLink(e.target.value)}
                  className="w-full p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/30 text-xs text-slate-800 dark:text-slate-200 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Canva Access Link (Edit, Comment & View)
                </label>
                <input
                  type="text"
                  placeholder="https://canva.com/design/... (Paste Canva link)"
                  value={accessLevel}
                  onChange={(e) => setAccessLevel(e.target.value)}
                  className="w-full p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/30 text-xs text-slate-800 dark:text-slate-200 font-mono"
                />
              </div>
            </div>

            {/* B. Digital Product File Uploads & Actions */}
            <div className="space-y-3 pt-2">
              <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Digital Files (Upload Device File or Enter Link/Path)
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* 1. Interior PDF File */}
                <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Interior PDF File (Manuscript)
                    </label>
                    <label className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer flex items-center gap-1">
                      <Upload className="w-3 h-3" /> Upload PDF
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={(e) => handleFileUpload(e, setPdfUrl)}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    placeholder="https://drive.google.com/... or upload"
                    value={pdfUrl}
                    onChange={(e) => setPdfUrl(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-mono text-slate-800 dark:text-slate-200"
                  />
                </div>

                {/* 2. PDF Digital Compress */}
                <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      PDF Digital Compress (Web Optimized)
                    </label>
                    <label className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer flex items-center gap-1">
                      <Upload className="w-3 h-3" /> Upload File
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={(e) => handleFileUpload(e, setPdfCompressUrl)}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    placeholder="Compressed PDF download link..."
                    value={pdfCompressUrl}
                    onChange={(e) => setPdfCompressUrl(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-mono text-slate-800 dark:text-slate-200"
                  />
                </div>

                {/* 3. PDF Digital Download Pages as Separate Files */}
                <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      PDF Separate Download Pages (.ZIP)
                    </label>
                    <label className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer flex items-center gap-1">
                      <Upload className="w-3 h-3" /> Upload File
                      <input
                        type="file"
                        onChange={(e) => handleFileUpload(e, setPdfPagesSeparateUrl)}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    placeholder="Split pages zip download link..."
                    value={pdfPagesSeparateUrl}
                    onChange={(e) => setPdfPagesSeparateUrl(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-mono text-slate-800 dark:text-slate-200"
                  />
                </div>

                {/* 4. Same PDF Print Download Pages as Separate Files */}
                <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Same PDF Print Download Pages (Print Ready)
                    </label>
                    <label className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer flex items-center gap-1">
                      <Upload className="w-3 h-3" /> Upload File
                      <input
                        type="file"
                        onChange={(e) => handleFileUpload(e, setPdfPrintPagesSeparateUrl)}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    placeholder="Print pages separate link..."
                    value={pdfPrintPagesSeparateUrl}
                    onChange={(e) => setPdfPrintPagesSeparateUrl(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-mono text-slate-800 dark:text-slate-200"
                  />
                </div>

                {/* 5. Source Artwork Folder */}
                <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Source Artwork Folder Path / Link
                    </label>
                    <label className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer flex items-center gap-1">
                      <FolderOpen className="w-3 h-3" /> Folder
                      <input
                        type="file"
                        onChange={(e) => handleFileUpload(e, setSourceFolder)}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    placeholder="/PublishingStudio/Emma/Source"
                    value={sourceFolder}
                    onChange={(e) => setSourceFolder(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-mono text-slate-800 dark:text-slate-200"
                  />
                </div>

                {/* 6. Export Folder */}
                <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Export Release Folder Path / Link
                    </label>
                    <label className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer flex items-center gap-1">
                      <FolderOpen className="w-3 h-3" /> Folder
                      <input
                        type="file"
                        onChange={(e) => handleFileUpload(e, setExportFolder)}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    placeholder="/PublishingStudio/Emma/Exports"
                    value={exportFolder}
                    onChange={(e) => setExportFolder(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-mono text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: AI Prompts */}
          <div className="space-y-3">
            <h3 className="font-bold text-sm text-slate-900 border-b border-slate-200 pb-2">
              4. AI Prompts Library for This Book
            </h3>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Character Prompt</label>
              <textarea
                rows={2}
                placeholder="Cute 4-year-old girl named Emma, blonde pigtails..."
                value={characterPrompt}
                onChange={(e) => setCharacterPrompt(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/30 text-slate-800 font-mono text-[11px]"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Background Prompt</label>
              <textarea
                rows={2}
                placeholder="Sunny cheerful farm yard with red wooden barn..."
                value={backgroundPrompt}
                onChange={(e) => setBackgroundPrompt(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/30 text-slate-800 font-mono text-[11px]"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Speech Bubble Prompt</label>
              <textarea
                rows={2}
                placeholder="White rounded dialogue speech bubble with black outline and text..."
                value={speechBubblePrompt}
                onChange={(e) => setSpeechBubblePrompt(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/30 text-slate-800 font-mono text-[11px]"
              />
            </div>
          </div>

          {/* Section 5: Target Platforms */}
          <div className="space-y-3">
            <h3 className="font-bold text-sm text-slate-900 border-b border-slate-200 pb-2">
              5. Publishing Platforms
            </h3>

            <div className="flex flex-wrap gap-2">
              {PLATFORMS.map((plat) => {
                const isSelected = selectedPlatforms.includes(plat);
                return (
                  <button
                    key={plat}
                    type="button"
                    onClick={() => togglePlatform(plat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                      isSelected
                        ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {isSelected ? '✓ ' : '+ '} {plat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit Actions */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              id="save-product-submit-btn"
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold shadow-md shadow-amber-500/20 flex items-center gap-2 transition-all"
            >
              <Save className="w-4 h-4" />
              <span>{productToEdit ? 'Save Changes' : 'Create Product'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
