import {
  Product,
  ThemeItem,
  SeriesItem,
  BundleItem,
  AssetItem,
  PromptItem,
  ProductProgress,
} from '../types';
import { DetailedAITool } from '../data/aiDirectoryData';
import { AppModule } from '../App';
import { Batch, SaleEntry, ExpenseEntry, PiggyPart, ExpenseCategory } from '../piggery-tracker/types';
import {
  COLLECTIONS,
  getCollectionDocs,
  saveProductToFirestore,
  saveSeriesToFirestore,
  saveThemeToFirestore,
  saveBundleToFirestore,
  saveAssetToFirestore,
  savePromptToFirestore,
  saveDigitalResourceToFirestore,
  saveSettingToFirestore,
  resetFirestoreToDefaults,
} from '../services/firestore';
import { appConfig } from '../os-factory/config/app.config';
import { NAVIGATION_CONFIG } from '../os-factory/config/navigation';

export function calculateOverallProgress(progress?: ProductProgress): number {
  if (!progress) return 0;
  const stages = [
    progress.storyWritten || 0,
    progress.illustrations || 0,
    progress.layout || 0,
    progress.proofreading || 0,
    progress.cover || 0,
    progress.export || 0,
  ];
  const sum = stages.reduce((a, b) => a + b, 0);
  return Math.round(sum / stages.length);
}

// Helper to trigger browser JSON file download
export function downloadJSONFile(data: any, filename: string): void {
  const jsonStr = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Export data for the currently active module
export async function exportCurrentModuleData(activeModule: AppModule): Promise<void> {
  const dateStr = new Date().toISOString().slice(0, 10);

  if (activeModule === 'publishing-studio') {
    const products = await getCollectionDocs<Product>(COLLECTIONS.PRODUCTS);
    const series = await getCollectionDocs<SeriesItem>(COLLECTIONS.SERIES);
    const themes = await getCollectionDocs<ThemeItem>(COLLECTIONS.THEMES);
    const productTypes = await getCollectionDocs(COLLECTIONS.PRODUCT_TYPES);
    const bundles = await getCollectionDocs<BundleItem>(COLLECTIONS.BUNDLES);
    const assets = await getCollectionDocs<AssetItem>(COLLECTIONS.ASSETS);
    const prompts = await getCollectionDocs<PromptItem>(COLLECTIONS.PROMPTS);

    const payload = {
      module: 'Publishing Studio',
      exportedAt: new Date().toISOString(),
      products,
      series,
      themes,
      productTypes,
      bundles,
      assets,
      prompts,
    };
    downloadJSONFile(payload, `publishing_studio_export_${dateStr}.json`);
  } else if (activeModule === 'digital-resources') {
    const aiTools = await getCollectionDocs<DetailedAITool>(COLLECTIONS.DIGITAL_RESOURCES);

    const payload = {
      module: 'Digital Resources',
      exportedAt: new Date().toISOString(),
      aiTools,
    };
    downloadJSONFile(payload, `digital_resources_export_${dateStr}.json`);
  } else if (activeModule === 'os-factory') {
    const settings = await getCollectionDocs(COLLECTIONS.SETTINGS);

    const payload = {
      module: 'OS Factory',
      exportedAt: new Date().toISOString(),
      appConfig,
      navigation: NAVIGATION_CONFIG,
      settings,
    };
    downloadJSONFile(payload, `os_factory_export_${dateStr}.json`);
  } else if (activeModule === 'personal-vault') {
    const settings = await getCollectionDocs(COLLECTIONS.SETTINGS);
    const vaultDoc = settings.find((s) => s.id === 'personal_vault_state' || s.key === 'personal_vault_state');
    const localVault = vaultDoc?.value || {};

    const payload = {
      module: 'Personal Vault & Monitor',
      exportedAt: new Date().toISOString(),
      personalVault: localVault,
    };
    downloadJSONFile(payload, `personal_vault_export_${dateStr}.json`);
  } else if (activeModule === 'piggery-tracker') {
    let batches = [];
    let sales = [];
    let expenses = [];
    let activeBatchId = '';
    try {
      batches = JSON.parse(localStorage.getItem('piggery_tracker_batches_v1') || '[]');
      sales = JSON.parse(localStorage.getItem('piggery_tracker_sales_v1') || '[]');
      expenses = JSON.parse(localStorage.getItem('piggery_tracker_expenses_v1') || '[]');
      activeBatchId = localStorage.getItem('piggery_tracker_active_batch_v1') || '';
    } catch {
      // ignore
    }

    const payload = {
      module: 'Piggery Monitoring & Settlement',
      exportedAt: new Date().toISOString(),
      piggeryTracker: {
        batches,
        sales,
        expenses,
        activeBatchId,
      },
    };
    downloadJSONFile(payload, `piggery_tracker_export_${dateStr}.json`);
  } else if (activeModule === 'sales-expenses') {
    let transactions = [];
    let loans = [];
    try {
      transactions = JSON.parse(localStorage.getItem('sales_expenses_module_txs_v1') || '[]');
      loans = JSON.parse(localStorage.getItem('sales_expenses_module_loans_v1') || '[]');
    } catch {
      // ignore
    }

    const payload = {
      module: 'Sales & Expenses Monitoring',
      exportedAt: new Date().toISOString(),
      salesExpenses: {
        transactions,
        loans,
      },
    };
    downloadJSONFile(payload, `sales_expenses_export_${dateStr}.json`);
  }
}

// Export single combined backup containing data from ALL modules
export async function exportCompleteWorkspaceData(): Promise<void> {
  const dateStr = new Date().toISOString().slice(0, 10);

  const [
    products,
    series,
    themes,
    productTypes,
    bundles,
    assets,
    prompts,
    aiTools,
    settings,
  ] = await Promise.all([
    getCollectionDocs<Product>(COLLECTIONS.PRODUCTS),
    getCollectionDocs<SeriesItem>(COLLECTIONS.SERIES),
    getCollectionDocs<ThemeItem>(COLLECTIONS.THEMES),
    getCollectionDocs(COLLECTIONS.PRODUCT_TYPES),
    getCollectionDocs<BundleItem>(COLLECTIONS.BUNDLES),
    getCollectionDocs<AssetItem>(COLLECTIONS.ASSETS),
    getCollectionDocs<PromptItem>(COLLECTIONS.PROMPTS),
    getCollectionDocs<DetailedAITool>(COLLECTIONS.DIGITAL_RESOURCES),
    getCollectionDocs(COLLECTIONS.SETTINGS),
  ]);

  const vaultDoc = settings.find((s) => s.id === 'personal_vault_state' || s.key === 'personal_vault_state');
  const personalVaultData = vaultDoc?.value || {};

  const piggeryDoc = settings.find((s) => s.id === 'piggery_tracker_backup_state' || s.key === 'piggery_tracker_backup_state');
  const piggeryData = piggeryDoc?.value || {
    batches: JSON.parse(localStorage.getItem('piggery_tracker_batches_v1') || '[]'),
    sales: JSON.parse(localStorage.getItem('piggery_tracker_sales_v1') || '[]'),
    expenses: JSON.parse(localStorage.getItem('piggery_tracker_expenses_v1') || '[]'),
    activeBatchId: localStorage.getItem('piggery_tracker_active_batch_v1') || '',
  };

  const salesExpensesTxs = await getCollectionDocs(COLLECTIONS.SETTINGS).catch(() => []);
  const salesExpensesData = {
    transactions: JSON.parse(localStorage.getItem('sales_expenses_transactions') || localStorage.getItem('sales_expenses_module_txs_v1') || '[]'),
    loans: JSON.parse(localStorage.getItem('sales_expenses_loans') || localStorage.getItem('sales_expenses_module_loans_v1') || '[]'),
  };

  const workspacePayload = {
    workspaceName: 'Digital Workspace Studio',
    version: '2.0.0',
    exportedAt: new Date().toISOString(),
    publishingStudio: {
      products,
      series,
      themes,
      productTypes,
      bundles,
      assets,
      prompts,
    },
    digitalResources: {
      aiTools,
    },
    osFactory: {
      appConfig,
      navigation: NAVIGATION_CONFIG,
      settings,
    },
    personalVault: personalVaultData,
    piggeryTracker: piggeryData,
    salesExpenses: salesExpensesData,
  };

  downloadJSONFile(workspacePayload, `complete_workspace_backup_${dateStr}.json`);
}

// Parse CSV text into array of object records
export function parseCSV(text: string): Record<string, string>[] {
  const lines = text.split(/\r?\n/).filter((line) => line.trim() !== '');
  if (lines.length < 2) return [];

  const parseLine = (line: string): string[] => {
    const values: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        values.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current);
    return values;
  };

  const headers = parseLine(lines[0]);
  const results: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseLine(lines[i]);
    if (values.length === 0) continue;
    const obj: Record<string, string> = {};
    headers.forEach((header, idx) => {
      const key = header.trim();
      if (key) {
        obj[key] = values[idx] !== undefined ? values[idx].trim() : '';
      }
    });
    results.push(obj);
  }
  return results;
}

// Universal Import function supporting both .json and .csv
export async function importWorkspaceFile(
  file: File,
  activeModule: AppModule,
  callback?: () => void
): Promise<void> {
  const reader = new FileReader();

  reader.onload = async (e) => {
    try {
      const content = e.target?.result as string;
      const isCSV = file.name.toLowerCase().endsWith('.csv');

      if (isCSV) {
        const rows = parseCSV(content);
        if (rows.length === 0) {
          alert('CSV file appears empty or invalid.');
          return;
        }

        if (activeModule === 'digital-resources') {
          for (let i = 0; i < rows.length; i++) {
            const row = rows[i];
            const descText = row.description || row.Description || row.summary || 'Imported via CSV upload.';
            const newTool: DetailedAITool = {
              id: row.id || row.Id || `csv-tool-${Date.now()}-${i}`,
              name: row.name || row.Name || row.Title || row.tool || `Imported Tool ${i + 1}`,
              officialWebsite: row.url || row.Url || row.link || 'https://example.com',
              category: row.category || row.Category || 'General',
              description: {
                whatItDoes: descText,
                primaryStrengths: row.strengths ? row.strengths.split(';').map((s) => s.trim()) : ['Fast Generation', 'Free Tier'],
                typicalUseCases: row.useCases ? row.useCases.split(';').map((u) => u.trim()) : ['General Content'],
              },
              freePlanInfo: row.pricing || 'Free Plan Available',
              bestFeatures: row.features ? row.features.split(';').map((f) => f.trim()) : ['AI Integration'],
              advantages: ['Easy to use', 'No installation required'],
              limitations: ['Standard free tier limits apply'],
              recommendedFor: row.recommendedFor || 'Creators & Publishers',
              examplePrompts: {
                beginner: 'Create a simple illustration',
                intermediate: 'Generate detailed artwork with specific lighting',
                advanced: 'Full studio prompt workflow with parameters',
              },
              tipsAndBestPractices: ['Experiment with prompts', 'Save favorites'],
              alternativeTools: [],
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            };
            await saveDigitalResourceToFirestore(newTool);
          }
        } else if (activeModule === 'publishing-studio') {
          for (let i = 0; i < rows.length; i++) {
            const row = rows[i];
            const descText = row.description || row.Description || 'Imported via CSV file.';
            const coverUrl = row.coverImage || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c';
            const newProduct: Product = {
              id: row.id || row.Id || `csv-book-${Date.now()}-${i}`,
              title: row.title || row.Title || row.name || `Imported Book ${i + 1}`,
              subtitle: row.subtitle || row.Subtitle || '',
              author: row.author || row.Author || 'Studio Author',
              productType: (row.productType || row.type || 'Story Book') as any,
              series: row.series || 'Standalone',
              theme: row.theme || 'General',
              status: 'Draft',
              ageRange: '4-6 Years',
              pageCount: Number(row.pageCount) || 24,
              isbn: row.isbn || '',
              description: descText,
              tags: row.tags ? row.tags.split(';').map((t) => t.trim()) : ['CSV Import'],
              coverImage: coverUrl,
              files: {
                pdfUrl: row.pdfUrl || '',
                coverImage: coverUrl,
                canvaLink: row.canvaLink || '',
                sourceFolder: row.sourceFolder || '',
              },
              aiPrompt: row.aiPrompt || '',
              notes: 'Imported via CSV',
              price: Number(row.price) || 9.99,
              isFavorite: false,
              isArchived: false,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              progress: {
                storyWritten: 100,
                illustrations: 50,
                layout: 20,
                proofreading: 0,
                cover: 80,
                export: 0,
              },
            };
            await saveProductToFirestore(newProduct);
          }
        } else if (activeModule === 'piggery-tracker' || rows.some((row) => row.buyerName || row.buyer || row.piggyPart || row.kilosSold || row.kilos || row.ownerPrice || row.category || row.amount)) {
          let currentBatches: Batch[] = [];
          let currentSales: SaleEntry[] = [];
          let currentExpenses: ExpenseEntry[] = [];
          let activeBatchId = 'batch-01';

          try {
            const b = localStorage.getItem('piggery_tracker_batches_v1');
            if (b) currentBatches = JSON.parse(b);
            const s = localStorage.getItem('piggery_tracker_sales_v1');
            if (s) currentSales = JSON.parse(s);
            const e = localStorage.getItem('piggery_tracker_expenses_v1');
            if (e) currentExpenses = JSON.parse(e);
            const ab = localStorage.getItem('piggery_tracker_active_batch_v1');
            if (ab) activeBatchId = ab;
          } catch {
            // fallback
          }

          if (currentBatches.length === 0) {
            currentBatches = [
              {
                id: 'batch-01',
                tag: 'Batch #01 - Active',
                date: new Date().toISOString().slice(0, 10),
                status: 'Active',
                createdAt: new Date().toISOString(),
              },
            ];
            activeBatchId = 'batch-01';
          }

          let addedSalesCount = 0;
          let addedExpensesCount = 0;
          let addedBatchesCount = 0;

          for (let i = 0; i < rows.length; i++) {
            const row = rows[i];
            const r: Record<string, string> = {};
            Object.keys(row).forEach((k) => {
              r[k.toLowerCase().replace(/[^a-z0-9]/g, '')] = row[k];
            });

            const date = r.date || r.createdat || r.timestamp || new Date().toISOString().slice(0, 10);
            let rowBatchId = r.batchid || r.batch || activeBatchId;
            const batchTag = r.tag || r.batchtag || r.batchname || r.batch;

            if (batchTag && !currentBatches.some((b) => b.id === rowBatchId || b.tag === batchTag)) {
              const newBatch: Batch = {
                id: rowBatchId.startsWith('batch-') ? rowBatchId : `batch-${Date.now()}-${i}`,
                tag: batchTag,
                date: date,
                status: (r.status as any) || 'Active',
                createdAt: new Date().toISOString(),
              };
              currentBatches.push(newBatch);
              rowBatchId = newBatch.id;
              addedBatchesCount++;
            } else if (batchTag) {
              const matched = currentBatches.find((b) => b.tag === batchTag || b.id === rowBatchId);
              if (matched) rowBatchId = matched.id;
            }

            const buyer = r.buyername || r.buyer || r.customer || r.name;
            const partRaw = r.piggypart || r.part || r.item;
            const kilosRaw = Number(r.kilossold || r.kilos || r.weight || r.kg || 0);
            const ownerPrice = Number(r.ownerpriceperkg || r.ownerprice || r.price || 210);
            const caretakerPrice = Number(r.caretakerpriceperkg || r.caretakerprice || r.caretakercomm || ownerPrice);
            const statusRaw = (r.paymentstatus || r.status || r.payment || '').toUpperCase();
            const paymentStatus: 'CASH' | 'DEBT' = statusRaw.includes('DEBT') || statusRaw.includes('CREDIT') || statusRaw.includes('UNPAID') ? 'DEBT' : 'CASH';

            const categoryRaw = r.category || r.expensecategory;
            const amountRaw = Number(r.amount || r.cost || r.total || r.totalamount || 0);

            if (buyer || (partRaw && kilosRaw > 0)) {
              let piggyPart: PiggyPart = 'Meat';
              const pLower = (partRaw || '').toLowerCase();
              if (pLower.includes('head')) piggyPart = 'Head';
              else if (pLower.includes('liver')) piggyPart = 'Liver';
              else if (pLower.includes('intestine')) piggyPart = 'Intestines';
              else if (pLower.includes('foot') || pLower.includes('feet')) piggyPart = 'Foot';
              else if (pLower.includes('other')) piggyPart = 'Others';
              else if (pLower.includes('meat')) piggyPart = 'Meat';

              const newSale: SaleEntry = {
                id: r.id || `sale-${Date.now()}-${i}`,
                batchId: rowBatchId || activeBatchId,
                date: date,
                buyerName: buyer || `Buyer ${i + 1}`,
                piggyPart: piggyPart,
                kilosSold: kilosRaw > 0 ? kilosRaw : 1.0,
                ownerPricePerKg: ownerPrice,
                caretakerPricePerKg: caretakerPrice,
                paymentStatus: paymentStatus,
                amountPaidToday: paymentStatus === 'CASH' ? ownerPrice * (kilosRaw || 1) : 0,
                notes: r.notes || 'Imported via CSV',
                createdAt: new Date().toISOString(),
              };
              currentSales.push(newSale);
              addedSalesCount++;
            } else if (categoryRaw || (r.description && amountRaw > 0)) {
              let category: ExpenseCategory = 'Others';
              const catLower = (categoryRaw || '').toLowerCase();
              if (catLower.includes('feed')) category = 'Feeds';
              else if (catLower.includes('labor') || catLower.includes('butcher')) category = 'Labor (Butcher)';
              else if (catLower.includes('purga') || catLower.includes('med')) category = 'Purga';
              else if (catLower.includes('pig') || catLower.includes('piggy')) category = 'Piggy';

              const newExpense: ExpenseEntry = {
                id: r.id || `exp-${Date.now()}-${i}`,
                batchId: rowBatchId || activeBatchId,
                date: date,
                description: r.description || r.item || 'Piggery Expense',
                category: category,
                quantity: Number(r.quantity || r.qty || 1),
                unit: r.unit || 'sacks',
                amount: amountRaw,
                createdAt: new Date().toISOString(),
              };
              currentExpenses.push(newExpense);
              addedExpensesCount++;
            }
          }

          localStorage.setItem('piggery_tracker_batches_v1', JSON.stringify(currentBatches));
          localStorage.setItem('piggery_tracker_sales_v1', JSON.stringify(currentSales));
          localStorage.setItem('piggery_tracker_expenses_v1', JSON.stringify(currentExpenses));
          localStorage.setItem('piggery_tracker_active_batch_v1', activeBatchId);

          await saveSettingToFirestore('piggery_tracker_backup_state', {
            batches: currentBatches,
            sales: currentSales,
            expenses: currentExpenses,
            activeBatchId: activeBatchId,
          });

          window.dispatchEvent(new Event('piggery_data_updated'));

          if (callback) callback();
          alert(`Successfully imported CSV data into Piggery Monitoring! (${addedSalesCount} sales, ${addedExpensesCount} expenses, ${addedBatchesCount} batches)`);
          return;
        } else if (activeModule === 'os-factory') {
          await saveSettingToFirestore(`os_factory_csv_import_${Date.now()}`, {
            importedAt: new Date().toISOString(),
            fileName: file.name,
            rowsCount: rows.length,
            records: rows,
          });
        }

        if (callback) callback();
        alert(`Successfully imported ${rows.length} CSV records into Firebase Firestore!`);
        return;
      }

      // Handle JSON import
      const data = JSON.parse(content);

      let importedAny = false;

      // Check if it's piggery tracker data (either standalone module export, nested, or top-level keys)
      const piggeryPayload = data.piggeryTracker || (
        (data.batches || data.sales || data.expenses) ? data : null
      );

      if (piggeryPayload) {
        try {
          const mergeById = <T extends { id: string }>(existing: T[], incoming: T[]): T[] => {
            const map = new Map<string, T>();
            if (Array.isArray(existing)) existing.forEach((i) => i && i.id && map.set(i.id, i));
            if (Array.isArray(incoming)) incoming.forEach((i) => i && i.id && map.set(i.id, i));
            return Array.from(map.values());
          };

          if (Array.isArray(piggeryPayload.batches)) {
            const existing = JSON.parse(localStorage.getItem('piggery_tracker_batches_v1') || '[]');
            const merged = mergeById(existing, piggeryPayload.batches);
            localStorage.setItem('piggery_tracker_batches_v1', JSON.stringify(merged));
            importedAny = true;
          }
          if (Array.isArray(piggeryPayload.sales)) {
            const existing = JSON.parse(localStorage.getItem('piggery_tracker_sales_v1') || '[]');
            const merged = mergeById(existing, piggeryPayload.sales);
            localStorage.setItem('piggery_tracker_sales_v1', JSON.stringify(merged));
            importedAny = true;
          }
          if (Array.isArray(piggeryPayload.expenses)) {
            const existing = JSON.parse(localStorage.getItem('piggery_tracker_expenses_v1') || '[]');
            const merged = mergeById(existing, piggeryPayload.expenses);
            localStorage.setItem('piggery_tracker_expenses_v1', JSON.stringify(merged));
            importedAny = true;
          }
          if (piggeryPayload.activeBatchId) {
            localStorage.setItem('piggery_tracker_active_batch_v1', piggeryPayload.activeBatchId);
            importedAny = true;
          }

          const finalMergedPayload = {
            batches: JSON.parse(localStorage.getItem('piggery_tracker_batches_v1') || '[]'),
            sales: JSON.parse(localStorage.getItem('piggery_tracker_sales_v1') || '[]'),
            expenses: JSON.parse(localStorage.getItem('piggery_tracker_expenses_v1') || '[]'),
            activeBatchId: localStorage.getItem('piggery_tracker_active_batch_v1') || 'batch-01',
          };
          await saveSettingToFirestore('piggery_tracker_backup_state', finalMergedPayload);
          window.dispatchEvent(new Event('piggery_data_updated'));
        } catch (err) {
          console.error('Error saving piggery tracker import data:', err);
        }
      }

      // Check if it's a complete workspace payload or contains other modules
      if (data.publishingStudio) {
        if (Array.isArray(data.publishingStudio.products)) {
          for (const p of data.publishingStudio.products) await saveProductToFirestore(p);
          importedAny = true;
        }
        if (Array.isArray(data.publishingStudio.series)) {
          for (const s of data.publishingStudio.series) await saveSeriesToFirestore(s);
          importedAny = true;
        }
        if (Array.isArray(data.publishingStudio.themes)) {
          for (const t of data.publishingStudio.themes) await saveThemeToFirestore(t);
          importedAny = true;
        }
        if (Array.isArray(data.publishingStudio.bundles)) {
          for (const b of data.publishingStudio.bundles) await saveBundleToFirestore(b);
          importedAny = true;
        }
        if (Array.isArray(data.publishingStudio.assets)) {
          for (const a of data.publishingStudio.assets) await saveAssetToFirestore(a);
          importedAny = true;
        }
        if (Array.isArray(data.publishingStudio.prompts)) {
          for (const pr of data.publishingStudio.prompts) await savePromptToFirestore(pr);
          importedAny = true;
        }
      }

      if (data.digitalResources && Array.isArray(data.digitalResources.aiTools)) {
        for (const tool of data.digitalResources.aiTools) {
          await saveDigitalResourceToFirestore(tool);
          importedAny = true;
        }
      }

      if (data.osFactory && data.osFactory.settings && Array.isArray(data.osFactory.settings)) {
        for (const s of data.osFactory.settings) {
          if (s.id) await saveSettingToFirestore(s.id, s);
          importedAny = true;
        }
      }

      if (data.personalVault) {
        await saveSettingToFirestore('personal_vault_state', data.personalVault);
        importedAny = true;
      }

      // Check top-level keys
      if (Array.isArray(data.products)) {
        for (const p of data.products) await saveProductToFirestore(p);
        importedAny = true;
      }
      if (Array.isArray(data.series)) {
        for (const s of data.series) await saveSeriesToFirestore(s);
        importedAny = true;
      }
      if (Array.isArray(data.themes)) {
        for (const t of data.themes) await saveThemeToFirestore(t);
        importedAny = true;
      }
      if (Array.isArray(data.bundles)) {
        for (const b of data.bundles) await saveBundleToFirestore(b);
        importedAny = true;
      }
      if (Array.isArray(data.assets)) {
        for (const a of data.assets) await saveAssetToFirestore(a);
        importedAny = true;
      }
      if (Array.isArray(data.prompts)) {
        for (const pr of data.prompts) await savePromptToFirestore(pr);
        importedAny = true;
      }
      if (Array.isArray(data.aiTools)) {
        for (const tool of data.aiTools) await saveDigitalResourceToFirestore(tool);
        importedAny = true;
      }

      // If it's a raw array of items
      if (Array.isArray(data)) {
        if (activeModule === 'digital-resources') {
          for (const tool of data) await saveDigitalResourceToFirestore(tool);
          importedAny = true;
        } else if (activeModule === 'publishing-studio') {
          for (const prod of data) await saveProductToFirestore(prod);
          importedAny = true;
        } else {
          await saveSettingToFirestore(`os_factory_json_import_${Date.now()}`, data);
          importedAny = true;
        }
      }

      if (callback) callback();
      if (importedAny) {
        alert('Data successfully imported and synchronized!');
      } else {
        alert('Imported JSON did not match expected schema, but process completed.');
      }
      return;
    } catch (err) {
      alert('Failed to parse uploaded file. Please ensure it is a valid JSON or CSV file.');
      console.error('Import error:', err);
    }
  };

  reader.readAsText(file);
}

// Backwards-compatible legacy exports
export async function exportStudioBackup(data?: any): Promise<void> {
  await exportCurrentModuleData('publishing-studio');
}

export async function importStudioBackup(file: File, callback: () => void): Promise<void> {
  await importWorkspaceFile(file, 'publishing-studio', callback);
}

export async function resetToDefaults(): Promise<void> {
  await resetFirestoreToDefaults();
}
