import React, { useState, useEffect, useMemo } from 'react';
import { DownloadableFilesView } from '../components/DownloadableFilesView';
import { DownloadableFileItem, DownloadableFileType } from '../types';
import {
  ShieldCheck,
  Mail,
  Landmark,
  CreditCard,
  Tv,
  Receipt,
  Smartphone,
  Users,
  FileCheck,
  Plus,
  Search,
  Edit2,
  Trash2,
  AlertTriangle,
  Clock,
  CheckCircle,
  XCircle,
  Copy,
  Eye,
  EyeOff,
  Filter,
  ArrowUpRight,
  Sparkles,
  Calendar,
  AlertCircle,
  Gift,
  Phone,
  Lock,
  Download,
  Upload,
  Check,
  Info,
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
  FileText,
  Printer,
  X,
} from 'lucide-react';
import { DocumentViewerModal } from './DocumentViewerModal';
import {
  PersonalVaultState,
  VaultTab,
  EmailAccount,
  BankAccount,
  CreditAccount,
  SubscriptionItem,
  BillingItem,
  SimCard,
  FamilyMember,
  DocumentItem,
  VaultFile,
} from './types';
import {
  loadVaultDataFromLocal,
  saveVaultDataToLocal,
  syncVaultDataFromFirestore,
  subscribeVaultDataFromFirestore,
} from './vaultStorage';

interface PersonalVaultModuleProps {
  searchQuery?: string;
}

export const PersonalVaultModule: React.FC<PersonalVaultModuleProps> = ({
  searchQuery = '',
}) => {
  const [vaultState, setVaultState] = useState<PersonalVaultState>(() => loadVaultDataFromLocal());
  const [activeTab, setActiveTab] = useState<VaultTab>('emails');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [showMaskedData, setShowMaskedData] = useState<Record<string, boolean>>({});

  // Collapsible cards state
  const [collapsedItems, setCollapsedItems] = useState<Record<string, boolean>>({});
  const [isMasterCollapsed, setIsMasterCollapsed] = useState<boolean>(false);

  const toggleCollapse = (id: string) => {
    setCollapsedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleToggleMasterCollapse = (currentList: { id: string }[]) => {
    const nextState = !isMasterCollapsed;
    setIsMasterCollapsed(nextState);
    const updated: Record<string, boolean> = { ...collapsedItems };
    currentList.forEach((item) => {
      updated[item.id] = nextState;
    });
    setCollapsedItems(updated);
  };

  // Modal & Preview State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [previewFile, setPreviewFile] = useState<VaultFile | null>(null);
  const [selectedFileDataUrl, setSelectedFileDataUrl] = useState<string | null>(null);

  // Toast & Delete Confirmation State
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [itemToDelete, setItemToDelete] = useState<{ id: string; name?: string } | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  // Sync with Firestore on mount and setup real-time listener for multi-device sync
  useEffect(() => {
    syncVaultDataFromFirestore().then((synced) => {
      if (synced) setVaultState(synced);
    });
    const unsubscribe = subscribeVaultDataFromFirestore((syncedState) => {
      setVaultState(syncedState);
    });
    return () => {
      unsubscribe();
    };
  }, []);

  // Save changes locally and sync
  const updateVaultState = (updater: (prev: PersonalVaultState) => PersonalVaultState) => {
    setVaultState((prev) => {
      const next = updater(prev);
      saveVaultDataToLocal(next);
      return next;
    });
  };

  // Helper to toggle mask/unmask
  const toggleMask = (id: string) => {
    setShowMaskedData((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Copy helper
  const copyToClipboard = (text: string, label: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
    }
    showToast(`Copied ${label} to clipboard!`);
  };

  // Helper for dates calculations
  const getDaysDifference = (targetDateStr: string) => {
    if (!targetDateStr) return 9999;
    const target = new Date(targetDateStr);
    const now = new Date();
    const diffTime = target.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getDaysSince = (pastDateStr: string) => {
    if (!pastDateStr) return 0;
    const past = new Date(pastDateStr);
    const now = new Date();
    const diffTime = now.getTime() - past.getTime();
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  };

  // Filtered Items based on searchQuery
  const query = searchQuery.trim().toLowerCase();

  const filteredEmails = useMemo(() => {
    return vaultState.emailAccounts.filter((e) => {
      const matchesSearch =
        !query ||
        e.email.toLowerCase().includes(query) ||
        e.primaryUsage.toLowerCase().includes(query) ||
        e.linkedSites.some((s) => s.toLowerCase().includes(query));
      const matchesFilter = filterCategory === 'all' || e.primaryUsage === filterCategory;
      return matchesSearch && matchesFilter;
    });
  }, [vaultState.emailAccounts, query, filterCategory]);

  const filteredCredit = useMemo(() => {
    return vaultState.creditAccounts.filter((c) => {
      const matchesSearch =
        !query ||
        c.providerName.toLowerCase().includes(query) ||
        c.associatedEmail.toLowerCase().includes(query) ||
        c.associatedSimNumber.toLowerCase().includes(query);
      const matchesFilter = filterCategory === 'all' || c.status === filterCategory;
      return matchesSearch && matchesFilter;
    });
  }, [vaultState.creditAccounts, query, filterCategory]);

  const filteredSubs = useMemo(() => {
    return vaultState.subscriptions.filter((s) => {
      const matchesSearch =
        !query ||
        s.serviceName.toLowerCase().includes(query) ||
        s.associatedEmail.toLowerCase().includes(query) ||
        s.paymentMethod.toLowerCase().includes(query);
      const matchesFilter = filterCategory === 'all' || s.status === filterCategory;
      return matchesSearch && matchesFilter;
    });
  }, [vaultState.subscriptions, query, filterCategory]);

  const filteredBilling = useMemo(() => {
    return vaultState.billingItems.filter((b) => {
      const matchesSearch =
        !query ||
        b.providerName.toLowerCase().includes(query) ||
        (b.accountNumber && b.accountNumber.toLowerCase().includes(query)) ||
        b.category.toLowerCase().includes(query);
      const matchesFilter = filterCategory === 'all' || b.status === filterCategory;
      return matchesSearch && matchesFilter;
    });
  }, [vaultState.billingItems, query, filterCategory]);

  const filteredSims = useMemo(() => {
    return vaultState.simCards.filter((s) => {
      const matchesSearch =
        !query ||
        s.label.toLowerCase().includes(query) ||
        s.mobileNumber.toLowerCase().includes(query) ||
        s.carrier.toLowerCase().includes(query);
      const matchesFilter = filterCategory === 'all' || s.primaryUsage === filterCategory;
      return matchesSearch && matchesFilter;
    });
  }, [vaultState.simCards, query, filterCategory]);

  const filteredFamily = useMemo(() => {
    return vaultState.familyMembers.filter((f) => {
      const matchesSearch =
        !query ||
        f.name.toLowerCase().includes(query) ||
        f.relationship.toLowerCase().includes(query);
      const matchesFilter = filterCategory === 'all' || f.relationship === filterCategory;
      return matchesSearch && matchesFilter;
    });
  }, [vaultState.familyMembers, query, filterCategory]);

  const filteredDocs = useMemo(() => {
    return vaultState.idDocuments.filter((d) => {
      const matchesSearch =
        !query ||
        d.docType.toLowerCase().includes(query) ||
        (d.docNumber && d.docNumber.toLowerCase().includes(query)) ||
        (d.storageLocation && d.storageLocation.toLowerCase().includes(query));
      return matchesSearch;
    });
  }, [vaultState.idDocuments, query]);

  const filteredFiles = useMemo(() => {
    const list = vaultState.downloadedFiles || [];
    return list.filter((f) => {
      const matchesSearch =
        !query ||
        f.title.toLowerCase().includes(query) ||
        f.fileName.toLowerCase().includes(query) ||
        f.category.toLowerCase().includes(query);
      const matchesFilter = filterCategory === 'all' || f.category === filterCategory;
      return matchesSearch && matchesFilter;
    });
  }, [vaultState.downloadedFiles, query, filterCategory]);

  const vaultDownloadableFiles: DownloadableFileItem[] = useMemo(() => {
    return (vaultState.downloadedFiles || []).map((f) => {
      let fileType: DownloadableFileType = 'gdoc';
      const ft = (f.fileType || '').toLowerCase();
      if (ft.includes('sheet') || ft.includes('csv') || ft.includes('xls') || ft === 'gsheet') {
        fileType = 'gsheet';
      } else if (ft.includes('pdf')) {
        fileType = 'pdf';
      } else {
        fileType = 'gdoc';
      }

      return {
        id: f.id,
        title: f.title || f.fileName || 'Document',
        category: f.category || 'Financial',
        fileType,
        fileSize: f.fileSize || '32 KB',
        url: f.url || f.fileData,
        content: f.content || f.notes,
        sheetData: f.sheetData,
        tags: f.tags || ['Vault', f.category || 'Document'],
        notes: f.notes,
        createdAt: f.createdAt,
        updatedAt: f.updatedAt,
      };
    });
  }, [vaultState.downloadedFiles]);

  const handleSaveVaultFile = (fileItem: DownloadableFileItem) => {
    const now = new Date().toISOString();
    const fileToSave: VaultFile = {
      id: fileItem.id,
      title: fileItem.title,
      category: fileItem.category,
      fileName: fileItem.title.toLowerCase().replace(/[^a-z0-9]/g, '_') + '.' + (fileItem.fileType === 'pdf' ? 'pdf' : fileItem.fileType === 'gsheet' ? 'csv' : 'txt'),
      fileType: fileItem.fileType,
      fileSize: fileItem.fileSize || '32 KB',
      fileData: fileItem.url,
      url: fileItem.url,
      content: fileItem.content,
      sheetData: fileItem.sheetData,
      tags: fileItem.tags,
      notes: fileItem.notes,
      createdAt: fileItem.createdAt || now,
      updatedAt: now,
    };

    updateVaultState((prev) => {
      const list = prev.downloadedFiles || [];
      const index = list.findIndex((f) => f.id === fileItem.id);
      let updatedList: VaultFile[];
      if (index >= 0) {
        updatedList = [...list];
        updatedList[index] = fileToSave;
      } else {
        updatedList = [fileToSave, ...list];
      }
      return {
        ...prev,
        downloadedFiles: updatedList,
      };
    });
  };

  const handleDeleteVaultFile = (id: string) => {
    updateVaultState((prev) => ({
      ...prev,
      downloadedFiles: (prev.downloadedFiles || []).filter((f) => f.id !== id),
    }));
  };

  // Form State for Modals
  const [formEmail, setFormEmail] = useState<Partial<EmailAccount>>({});
  const [formBank, setFormBank] = useState<Partial<BankAccount>>({});
  const [formCredit, setFormCredit] = useState<Partial<CreditAccount>>({});
  const [formSub, setFormSub] = useState<Partial<SubscriptionItem>>({});
  const [formBilling, setFormBilling] = useState<Partial<BillingItem>>({});
  const [formSim, setFormSim] = useState<Partial<SimCard>>({});
  const [formFamily, setFormFamily] = useState<Partial<FamilyMember>>({});
  const [formDoc, setFormDoc] = useState<Partial<DocumentItem>>({});
  const [formFile, setFormFile] = useState<Partial<VaultFile>>({});

  // Custom Input Handlers
  const [customBankInput, setCustomBankInput] = useState('');
  const [customCreditInput, setCustomCreditInput] = useState('');
  const [customSubInput, setCustomSubInput] = useState('');
  const [customBillInput, setCustomBillInput] = useState('');
  const [customDocInput, setCustomDocInput] = useState('');
  const [customUsageInput, setCustomUsageInput] = useState('');
  const [customCarrierInput, setCustomCarrierInput] = useState('');
  const [customRelInput, setCustomRelInput] = useState('');
  const [customFileCatInput, setCustomFileCatInput] = useState('');
  const [customPayMethodInput, setCustomPayMethodInput] = useState('');
  const [selectedFileObj, setSelectedFileObj] = useState<File | null>(null);

  // Open Modal Handler
  const openAddModal = () => {
    setModalMode('add');
    setEditingId(null);
    setCustomBankInput('');
    setCustomCreditInput('');
    setCustomSubInput('');
    setCustomBillInput('');
    setCustomDocInput('');
    setCustomUsageInput('');
    setCustomCarrierInput('');
    setCustomRelInput('');
    setCustomFileCatInput('');
    setCustomPayMethodInput('');
    setSelectedFileObj(null);
    setSelectedFileDataUrl(null);

    if (activeTab === 'emails') {
      setFormEmail({
        primaryUsage: 'Personal',
        linkedSites: [],
        notes: '',
      });
    } else if (activeTab === 'credit') {
      setFormCredit({
        providerName: vaultState.customPresets.creditProviders[0] || 'CIMB Credit',
        creditLimit: 10000,
        amountOwed: 0,
        dueDate: new Date().toISOString().slice(0, 10),
        associatedSimNumber: vaultState.simCards[0]?.mobileNumber || '',
        associatedEmail: vaultState.emailAccounts[0]?.email || '',
        status: 'Active',
      });
    } else if (activeTab === 'subscriptions') {
      setFormSub({
        serviceName: vaultState.customPresets.subscriptionServices[0] || 'Netflix',
        cost: 299,
        currency: 'PHP',
        billingCycle: 'Monthly',
        subscriptionDate: new Date().toISOString().slice(0, 10),
        nextRenewalDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
        associatedEmail: vaultState.emailAccounts[0]?.email || '',
        associatedSimNumber: vaultState.simCards[0]?.mobileNumber || '',
        paymentMethod: 'GCash',
        status: 'Active',
      });
    } else if (activeTab === 'billing') {
      setFormBilling({
        providerName: vaultState.customPresets.billingProviders[0] || 'Meralco',
        amountDue: 1500,
        dueDate: new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10),
        status: 'Pending',
        category: 'Utilities',
      });
    } else if (activeTab === 'sims') {
      setFormSim({
        label: 'SIM ' + (vaultState.simCards.length + 1),
        carrier: 'Globe',
        primaryUsage: 'Personal',
        lastTopUpDate: new Date().toISOString().slice(0, 10),
      });
    } else if (activeTab === 'family') {
      setFormFamily({
        relationship: 'Spouse',
        birthday: '1995-01-01',
      });
    } else if (activeTab === 'documents') {
      setFormDoc({
        docType: vaultState.customPresets.docTypes[0] || 'Passport',
        issueDate: new Date().toISOString().slice(0, 10),
        expirationDate: new Date(Date.now() + 365 * 5 * 86400000).toISOString().slice(0, 10),
      });
    } else if (activeTab === 'files') {
      setFormFile({
        category: 'Financial',
        title: '',
        notes: '',
      });
    }
    setIsModalOpen(true);
  };

  const openEditModal = (item: any) => {
    setModalMode('edit');
    setEditingId(item.id);
    setCustomBankInput('');
    setCustomCreditInput('');
    setCustomSubInput('');
    setCustomBillInput('');
    setCustomDocInput('');
    setCustomUsageInput('');
    setCustomCarrierInput('');
    setCustomRelInput('');
    setCustomFileCatInput('');
    setCustomPayMethodInput('');
    setSelectedFileObj(null);
    setSelectedFileDataUrl(null);

    if (activeTab === 'emails') setFormEmail({ ...item });
    if (activeTab === 'credit') setFormCredit({ ...item });
    if (activeTab === 'subscriptions') setFormSub({ ...item });
    if (activeTab === 'billing') setFormBilling({ ...item });
    if (activeTab === 'sims') setFormSim({ ...item });
    if (activeTab === 'family') setFormFamily({ ...item });
    if (activeTab === 'documents') setFormDoc({ ...item });
    if (activeTab === 'files') setFormFile({ ...item });

    setIsModalOpen(true);
  };

  // Save Item Handler
  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toISOString();

    if (activeTab === 'emails') {
      const usage = formEmail.primaryUsage === 'CUSTOM' ? customUsageInput : formEmail.primaryUsage || 'Personal';
      const sites = typeof formEmail.linkedSites === 'string'
        ? (formEmail.linkedSites as string).split(',').map((s) => s.trim()).filter(Boolean)
        : formEmail.linkedSites || [];

      if (modalMode === 'add') {
        const newEmail: EmailAccount = {
          id: `em-${Date.now()}`,
          email: formEmail.email || '',
          primaryUsage: usage,
          linkedSites: sites,
          notes: formEmail.notes || '',
          createdAt: now,
          updatedAt: now,
        };
        updateVaultState((prev) => ({ ...prev, emailAccounts: [newEmail, ...prev.emailAccounts] }));
      } else {
        updateVaultState((prev) => ({
          ...prev,
          emailAccounts: prev.emailAccounts.map((e) =>
            e.id === editingId ? { ...e, ...formEmail, primaryUsage: usage, linkedSites: sites, updatedAt: now } : e
          ),
        }));
      }
    } else if (activeTab === 'credit') {
      const providerName = formCredit.providerName === 'CUSTOM' ? customCreditInput : formCredit.providerName || 'CIMB Credit';
      if (modalMode === 'add') {
        const newCredit: CreditAccount = {
          id: `cr-${Date.now()}`,
          providerName,
          creditLimit: Number(formCredit.creditLimit) || 0,
          amountOwed: Number(formCredit.amountOwed) || 0,
          dueDate: formCredit.dueDate || '',
          associatedSimNumber: formCredit.associatedSimNumber || '',
          associatedEmail: formCredit.associatedEmail || '',
          status: formCredit.status || 'Active',
          notes: formCredit.notes || '',
          createdAt: now,
          updatedAt: now,
        };
        updateVaultState((prev) => ({ ...prev, creditAccounts: [newCredit, ...prev.creditAccounts] }));
      } else {
        updateVaultState((prev) => ({
          ...prev,
          creditAccounts: prev.creditAccounts.map((c) =>
            c.id === editingId ? { ...c, ...formCredit, providerName, updatedAt: now } : c
          ),
        }));
      }
    } else if (activeTab === 'subscriptions') {
      const serviceName = formSub.serviceName === 'CUSTOM' ? customSubInput : formSub.serviceName || 'Netflix';
      const paymentMethod = formSub.paymentMethod === 'CUSTOM' ? customPayMethodInput : formSub.paymentMethod || 'GCash';
      if (modalMode === 'add') {
        const newSub: SubscriptionItem = {
          id: `sub-${Date.now()}`,
          serviceName,
          cost: Number(formSub.cost) || 0,
          currency: formSub.currency || 'PHP',
          billingCycle: formSub.billingCycle || 'Monthly',
          subscriptionDate: formSub.subscriptionDate || '',
          nextRenewalDate: formSub.nextRenewalDate || '',
          associatedEmail: formSub.associatedEmail || '',
          associatedSimNumber: formSub.associatedSimNumber || '',
          paymentMethod,
          status: (formSub.status as any) || 'Active',
          notes: formSub.notes || '',
          createdAt: now,
          updatedAt: now,
        };
        updateVaultState((prev) => ({ ...prev, subscriptions: [newSub, ...prev.subscriptions] }));
      } else {
        updateVaultState((prev) => ({
          ...prev,
          subscriptions: prev.subscriptions.map((s) =>
            s.id === editingId ? { ...s, ...formSub, serviceName, paymentMethod, updatedAt: now } : s
          ),
        }));
      }
    } else if (activeTab === 'billing') {
      const providerName = formBilling.providerName === 'CUSTOM' ? customBillInput : formBilling.providerName || 'Meralco';
      if (modalMode === 'add') {
        const newBill: BillingItem = {
          id: `bill-${Date.now()}`,
          providerName,
          accountNumber: formBilling.accountNumber || '',
          amountDue: Number(formBilling.amountDue) || 0,
          dueDate: formBilling.dueDate || '',
          status: (formBilling.status as any) || 'Pending',
          category: formBilling.category || 'Utilities',
          notes: formBilling.notes || '',
          createdAt: now,
          updatedAt: now,
        };
        updateVaultState((prev) => ({ ...prev, billingItems: [newBill, ...prev.billingItems] }));
      } else {
        updateVaultState((prev) => ({
          ...prev,
          billingItems: prev.billingItems.map((b) =>
            b.id === editingId ? { ...b, ...formBilling, providerName, updatedAt: now } : b
          ),
        }));
      }
    } else if (activeTab === 'sims') {
      const carrier = formSim.carrier === 'CUSTOM' ? customCarrierInput : formSim.carrier || 'Globe';
      if (modalMode === 'add') {
        const newSim: SimCard = {
          id: `sim-${Date.now()}`,
          label: formSim.label || 'SIM Card',
          mobileNumber: formSim.mobileNumber || '',
          primaryUsage: formSim.primaryUsage || 'Personal',
          carrier,
          lastTopUpDate: formSim.lastTopUpDate || new Date().toISOString().slice(0, 10),
          notes: formSim.notes || '',
          createdAt: now,
          updatedAt: now,
        };
        updateVaultState((prev) => ({ ...prev, simCards: [newSim, ...prev.simCards] }));
      } else {
        updateVaultState((prev) => ({
          ...prev,
          simCards: prev.simCards.map((s) =>
            s.id === editingId ? { ...s, ...formSim, carrier, updatedAt: now } : s
          ),
        }));
      }
    } else if (activeTab === 'family') {
      const relationship = formFamily.relationship === 'CUSTOM' ? customRelInput : formFamily.relationship || 'Spouse';
      if (modalMode === 'add') {
        const newFam: FamilyMember = {
          id: `fam-${Date.now()}`,
          name: formFamily.name || '',
          relationship,
          birthday: formFamily.birthday || '',
          contactNumber: formFamily.contactNumber || '',
          email: formFamily.email || '',
          notes: formFamily.notes || '',
          createdAt: now,
          updatedAt: now,
        };
        updateVaultState((prev) => ({ ...prev, familyMembers: [newFam, ...prev.familyMembers] }));
      } else {
        updateVaultState((prev) => ({
          ...prev,
          familyMembers: prev.familyMembers.map((f) =>
            f.id === editingId ? { ...f, ...formFamily, relationship, updatedAt: now } : f
          ),
        }));
      }
    } else if (activeTab === 'documents') {
      const docType = formDoc.docType === 'CUSTOM' ? customDocInput : formDoc.docType || 'Passport';
      if (modalMode === 'add') {
        const newDoc: DocumentItem = {
          id: `doc-${Date.now()}`,
          docType,
          docNumber: formDoc.docNumber || '',
          issueDate: formDoc.issueDate || '',
          expirationDate: formDoc.expirationDate || '',
          storageLocation: formDoc.storageLocation || '',
          notes: formDoc.notes || '',
          createdAt: now,
          updatedAt: now,
        };
        updateVaultState((prev) => ({ ...prev, idDocuments: [newDoc, ...prev.idDocuments] }));
      } else {
        updateVaultState((prev) => ({
          ...prev,
          idDocuments: prev.idDocuments.map((d) =>
            d.id === editingId ? { ...d, ...formDoc, docType, updatedAt: now } : d
          ),
        }));
      }
    } else if (activeTab === 'files') {
      const category = formFile.category === 'CUSTOM' ? customFileCatInput : formFile.category || 'Financial';
      let fileName = formFile.fileName || 'document.pdf';
      let fileType = formFile.fileType || 'application/pdf';
      let fileSize = formFile.fileSize || '1.0 MB';
      const fileData = selectedFileDataUrl || formFile.fileData;

      if (selectedFileObj) {
        fileName = selectedFileObj.name;
        fileType = selectedFileObj.type || 'application/octet-stream';
        const sizeInMB = (selectedFileObj.size / (1024 * 1024)).toFixed(1);
        fileSize = sizeInMB === '0.0' ? `${(selectedFileObj.size / 1024).toFixed(0)} KB` : `${sizeInMB} MB`;
      }

      if (modalMode === 'add') {
        const newFile: VaultFile = {
          id: `file-${Date.now()}`,
          title: formFile.title || selectedFileObj?.name || 'Uploaded Document',
          category,
          fileName,
          fileType,
          fileSize,
          fileData,
          notes: formFile.notes || '',
          createdAt: now,
          updatedAt: now,
        };
        updateVaultState((prev) => ({
          ...prev,
          downloadedFiles: [newFile, ...(prev.downloadedFiles || [])],
        }));
      } else {
        updateVaultState((prev) => ({
          ...prev,
          downloadedFiles: (prev.downloadedFiles || []).map((f) =>
            f.id === editingId
              ? {
                  ...f,
                  ...formFile,
                  title: formFile.title || f.title,
                  category,
                  fileName,
                  fileType,
                  fileSize,
                  fileData,
                  updatedAt: now,
                }
              : f
          ),
        }));
      }
    }

    setIsModalOpen(false);
  };

  // Delete Item Handler - opens confirmation modal
  const handleDeleteItem = (id: string, name?: string) => {
    setItemToDelete({ id, name });
  };

  // Perform actual deletion when user confirms in custom modal
  const confirmDelete = (id: string) => {
    updateVaultState((prev) => ({
      ...prev,
      emailAccounts: prev.emailAccounts.filter((i) => String(i.id) !== String(id)),
      bankAccounts: prev.bankAccounts.filter((i) => String(i.id) !== String(id)),
      creditAccounts: prev.creditAccounts.filter((i) => String(i.id) !== String(id)),
      subscriptions: prev.subscriptions.filter((i) => String(i.id) !== String(id)),
      billingItems: prev.billingItems.filter((i) => String(i.id) !== String(id)),
      simCards: prev.simCards.filter((i) => String(i.id) !== String(id)),
      familyMembers: prev.familyMembers.filter((i) => String(i.id) !== String(id)),
      idDocuments: prev.idDocuments.filter((i) => String(i.id) !== String(id)),
      downloadedFiles: (prev.downloadedFiles || []).filter((i) => String(i.id) !== String(id)),
    }));
    if (previewFile && String(previewFile.id) === String(id)) {
      setPreviewFile(null);
    }
    if (editingId && String(editingId) === String(id)) {
      setIsModalOpen(false);
      setEditingId(null);
    }
    setItemToDelete(null);
    showToast('Vault entry deleted successfully.');
  };

  // Update file handler for Document Canvas Editor
  const handleUpdateFile = (updatedFile: VaultFile) => {
    updateVaultState((prev) => ({
      ...prev,
      downloadedFiles: (prev.downloadedFiles || []).map((f) =>
        f.id === updatedFile.id ? updatedFile : f
      ),
    }));
    setPreviewFile(updatedFile);
  };

  // PDF Export Handler
  const handlePdfExport = (file: VaultFile) => {
    if (file.fileData && file.fileData.startsWith('data:application/pdf')) {
      const link = document.createElement('a');
      link.href = file.fileData;
      link.download = file.fileName.endsWith('.pdf') ? file.fileName : `${file.title}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${file.title} - PDF Export</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; color: #1e293b; background: #fff; }
            .header { border-bottom: 2px solid #e2e8f0; padding-bottom: 15px; margin-bottom: 20px; }
            .title { font-size: 24px; font-weight: bold; color: #0f172a; margin: 0 0 5px 0; }
            .category { display: inline-block; background: #ffe4e6; color: #9f1239; font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 6px; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; background: #f8fafc; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0; margin-bottom: 20px; }
            .label { font-size: 11px; font-weight: uppercase; color: #64748b; margin-bottom: 2px; }
            .value { font-size: 14px; font-weight: 600; color: #334155; }
            .notes-box { background: #f1f5f9; padding: 15px; border-radius: 8px; border-left: 4px solid #f43f5e; margin-top: 20px; }
            .footer { margin-top: 40px; font-size: 11px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 10px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 class="title">${file.title}</h1>
            <span class="category">${file.category}</span>
          </div>
          <div class="grid">
            <div><div class="label">File Name</div><div class="value">${file.fileName}</div></div>
            <div><div class="label">File Size</div><div class="value">${file.fileSize || 'N/A'}</div></div>
            <div><div class="label">File Type</div><div class="value">${file.fileType}</div></div>
            <div><div class="label">Date Added</div><div class="value">${file.createdAt ? new Date(file.createdAt).toLocaleDateString() : 'N/A'}</div></div>
          </div>
          ${file.notes ? `<div class="notes-box"><div class="label">Notes / Contents</div><div class="value">${file.notes}</div></div>` : ''}
          <div class="footer">Exported from Personal Vault & Monitor • ${new Date().toLocaleString()}</div>
        </body>
      </html>
    `;
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${file.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_document.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Print Document Handler
  const handlePrintFile = (file: VaultFile) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Please allow popups to print document');
      return;
    }
    const content = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Print - ${file.title}</title>
          <style>
            body { font-family: sans-serif; padding: 30px; color: #1e293b; }
            .header { border-bottom: 2px solid #e2e8f0; padding-bottom: 15px; margin-bottom: 20px; }
            .title { font-size: 22px; font-weight: bold; margin: 0; }
            .meta { font-size: 13px; color: #64748b; margin-top: 5px; }
            .details { margin: 20px 0; padding: 15px; background: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0; }
            .field { margin-bottom: 10px; }
            .field-label { font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: bold; }
            .field-value { font-size: 14px; font-weight: 600; color: #0f172a; }
            .img-preview { max-width: 100%; height: auto; border-radius: 8px; border: 1px solid #cbd5e1; margin-top: 15px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 class="title">${file.title}</h1>
            <div class="meta">Category: ${file.category} | File: ${file.fileName} (${file.fileSize || 'N/A'})</div>
          </div>
          <div class="details">
            <div class="field"><div class="field-label">File Type</div><div class="field-value">${file.fileType}</div></div>
            <div class="field"><div class="field-label">Created Date</div><div class="field-value">${file.createdAt ? new Date(file.createdAt).toLocaleString() : 'N/A'}</div></div>
            ${file.notes ? `<div class="field"><div class="field-label">Notes & Details</div><div class="field-value">${file.notes}</div></div>` : ''}
          </div>
          ${file.fileData && file.fileData.startsWith('data:image/') ? `<img src="${file.fileData}" class="img-preview" />` : ''}
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `;
    printWindow.document.write(content);
    printWindow.document.close();
  };

  // Toggle Bill Paid status
  const toggleBillStatus = (id: string) => {
    updateVaultState((prev) => ({
      ...prev,
      billingItems: prev.billingItems.map((b) =>
        b.id === id ? { ...b, status: b.status === 'Paid' ? 'Pending' : 'Paid' } : b
      ),
    }));
  };

  // Compute Stats for Header Overview
  const totalCreditOwed = useMemo(() => {
    return vaultState.creditAccounts.reduce((acc, curr) => acc + (curr.amountOwed || 0), 0);
  }, [vaultState.creditAccounts]);

  const totalMonthlySubs = useMemo(() => {
    return vaultState.subscriptions.reduce((acc, curr) => {
      if (curr.status !== 'Active') return acc;
      return acc + (curr.billingCycle === 'Yearly' ? curr.cost / 12 : curr.cost);
    }, 0);
  }, [vaultState.subscriptions]);

  const pendingBillsCount = useMemo(() => {
    return vaultState.billingItems.filter((b) => b.status === 'Pending').length;
  }, [vaultState.billingItems]);

  const simWarningsCount = useMemo(() => {
    return vaultState.simCards.filter((s) => getDaysSince(s.lastTopUpDate) > 300).length;
  }, [vaultState.simCards]);

  const expiringDocsCount = useMemo(() => {
    return vaultState.idDocuments.filter((d) => getDaysDifference(d.expirationDate) <= 180).length;
  }, [vaultState.idDocuments]);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-indigo-50/90 via-purple-50/50 to-amber-50/70 dark:from-slate-950 dark:via-indigo-950/60 dark:to-slate-900 text-slate-900 dark:text-slate-100 flex flex-col font-sans pb-16 transition-colors duration-300">
      {/* ================= MODULE SUB-HEADER & WIDGET SUMMARY ================= */}
      <section className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-5 shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-rose-500 to-amber-600 flex items-center justify-center text-white shadow-md shadow-rose-950/30">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                  Personal Vault & Monitor
                  <span className="text-[10px] bg-rose-500/10 text-rose-600 dark:text-rose-400 font-bold px-2 py-0.5 rounded-full border border-rose-500/30 uppercase tracking-widest">
                    Isolated Vault
                  </span>
                </h1>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Secure offline-first personal ledger, credentials, SIM deactivation monitor & bill tracker.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
            {/* Metric 1: Credit Owed */}
            <div className="bg-slate-100/80 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 min-w-[120px]">
              <div className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <CreditCard className="w-3 h-3 text-rose-500" /> Total Owed
              </div>
              <div className="text-sm font-black text-rose-600 dark:text-rose-400 mt-0.5">
                ₱{(totalCreditOwed || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
            </div>

            {/* Metric 2: Monthly Subs */}
            <div className="bg-slate-100/80 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 min-w-[120px]">
              <div className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Tv className="w-3 h-3 text-amber-500" /> Monthly Subs
              </div>
              <div className="text-sm font-black text-amber-600 dark:text-amber-400 mt-0.5">
                ₱{(totalMonthlySubs || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
            </div>

            {/* Metric 3: Pending Bills */}
            <div className="bg-slate-100/80 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 min-w-[120px]">
              <div className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Receipt className="w-3 h-3 text-indigo-500" /> Pending Bills
              </div>
              <div className="text-sm font-black text-indigo-600 dark:text-indigo-400 mt-0.5">
                {pendingBillsCount} Bills
              </div>
            </div>

            {/* Metric 4: Vault Alerts */}
            <div className="bg-slate-100/80 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 min-w-[120px]">
              <div className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3 text-amber-500" /> Active Alerts
              </div>
              <div className="text-sm font-black text-amber-600 dark:text-amber-400 mt-0.5">
                {simWarningsCount + expiringDocsCount} Warnings
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= MAIN TWO-COLUMN LAYOUT WITH VERTICAL SIDEBAR ================= */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* VERTICAL LEFT SIDEBAR NAVIGATION */}
        <aside className="lg:col-span-4 xl:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 space-y-3 shadow-xs lg:sticky lg:top-20">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5 px-1">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-rose-500" />
              <h2 className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Vault Categories
              </h2>
            </div>
            <span className="text-[10px] bg-rose-500/10 text-rose-600 dark:text-rose-400 font-bold px-2 py-0.5 rounded-full border border-rose-500/20">
              9 Modules
            </span>
          </div>

          <nav className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5">
            {/* Tab 1: Emails */}
            <button
              type="button"
              id="vault-tab-emails"
              onClick={() => {
                setActiveTab('emails');
                setFilterCategory('all');
              }}
              className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                activeTab === 'emails'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-950/20'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 shrink-0" />
                <span>Email Accounts</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                activeTab === 'emails' ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}>
                {vaultState.emailAccounts.length}
              </span>
            </button>


            {/* Tab 3: Credit */}
            <button
              type="button"
              id="vault-tab-credit"
              onClick={() => {
                setActiveTab('credit');
                setFilterCategory('all');
              }}
              className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                activeTab === 'credit'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-950/20'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <CreditCard className="w-4 h-4 shrink-0" />
                <span>Credit & Loans</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                activeTab === 'credit' ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}>
                {vaultState.creditAccounts.length}
              </span>
            </button>

            {/* Tab 4: Subscriptions */}
            <button
              type="button"
              id="vault-tab-subscriptions"
              onClick={() => {
                setActiveTab('subscriptions');
                setFilterCategory('all');
              }}
              className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                activeTab === 'subscriptions'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-950/20'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Tv className="w-4 h-4 shrink-0" />
                <span>Subscriptions</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                activeTab === 'subscriptions' ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}>
                {vaultState.subscriptions.length}
              </span>
            </button>

            {/* Tab 5: Billing */}
            <button
              type="button"
              id="vault-tab-billing"
              onClick={() => {
                setActiveTab('billing');
                setFilterCategory('all');
              }}
              className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                activeTab === 'billing'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-950/20'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Receipt className="w-4 h-4 shrink-0" />
                <span>General Billing</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                activeTab === 'billing' ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}>
                {vaultState.billingItems.length}
              </span>
            </button>

            {/* Tab 6: SIMs */}
            <button
              type="button"
              id="vault-tab-sims"
              onClick={() => {
                setActiveTab('sims');
                setFilterCategory('all');
              }}
              className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer relative ${
                activeTab === 'sims'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-950/20'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Smartphone className="w-4 h-4 shrink-0" />
                <span>SIM Cards & Numbers</span>
              </div>
              <div className="flex items-center gap-1">
                {simWarningsCount > 0 && (
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                )}
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                  activeTab === 'sims' ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}>
                  {vaultState.simCards.length}
                </span>
              </div>
            </button>

            {/* Tab 7: Family */}
            <button
              type="button"
              id="vault-tab-family"
              onClick={() => {
                setActiveTab('family');
                setFilterCategory('all');
              }}
              className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                activeTab === 'family'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-950/20'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4 shrink-0" />
                <span>Family Directory</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                activeTab === 'family' ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}>
                {vaultState.familyMembers.length}
              </span>
            </button>

            {/* Tab 8: Documents */}
            <button
              type="button"
              id="vault-tab-documents"
              onClick={() => {
                setActiveTab('documents');
                setFilterCategory('all');
              }}
              className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer relative ${
                activeTab === 'documents'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-950/20'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <FileCheck className="w-4 h-4 shrink-0" />
                <span>IDs & Documents</span>
              </div>
              <div className="flex items-center gap-1">
                {expiringDocsCount > 0 && (
                  <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping" />
                )}
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                  activeTab === 'documents' ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}>
                  {vaultState.idDocuments.length}
                </span>
              </div>
            </button>

            {/* Tab 9: Downloaded Files */}
            <button
              type="button"
              id="vault-tab-files"
              onClick={() => {
                setActiveTab('files');
                setFilterCategory('all');
              }}
              className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                activeTab === 'files'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-950/20'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Download className="w-4 h-4 shrink-0" />
                <span>Downloaded Files</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                activeTab === 'files' ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}>
                {(vaultState.downloadedFiles || []).length}
              </span>
            </button>
          </nav>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              id="vault-add-new-entry-btn"
              onClick={openAddModal}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white py-2.5 rounded-xl text-xs font-bold shadow-md shadow-rose-950/20 active:scale-95 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Entry</span>
            </button>
          </div>
        </aside>

        {/* RIGHT MAIN VIEW CONTENT */}
        <section className="lg:col-span-8 xl:col-span-9 space-y-4">
          {/* Search / Filter & Master Expand/Collapse Action Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <Filter className="w-4 h-4 text-rose-500" />
              <span className="capitalize text-sm font-black">{activeTab} Records</span>
              {query && (
                <span className="text-[11px] bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 px-2 py-0.5 rounded-md border border-indigo-200 dark:border-indigo-800">
                  "{query}"
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 text-xs">
              {/* Category Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setFilterCategory('all')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    filterCategory === 'all'
                      ? 'bg-slate-800 text-white dark:bg-slate-700'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800/80 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  All
                </button>
                {activeTab === 'emails' &&
                  ['Personal', 'Work', 'Subscriptions', 'Financial'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFilterCategory(cat)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        filterCategory === cat
                          ? 'bg-slate-800 text-white dark:bg-slate-700'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800/80 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                {activeTab === 'billing' &&
                  ['Pending', 'Paid'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setFilterCategory(st)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        filterCategory === st
                          ? 'bg-slate-800 text-white dark:bg-slate-700'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800/80 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                {activeTab === 'files' &&
                  ['Financial', 'Legal', 'Receipts', 'IDs & Docs', 'Contracts', 'Personal'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFilterCategory(cat)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        filterCategory === cat
                          ? 'bg-slate-800 text-white dark:bg-slate-700'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800/80 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
              </div>

              {/* Master Collapse / Expand Button */}
              <button
                type="button"
                onClick={() => {
                  let listToCollapse: { id: string }[] = [];
                  if (activeTab === 'emails') listToCollapse = filteredEmails;
                  else if (activeTab === 'credit') listToCollapse = filteredCredit;
                  else if (activeTab === 'subscriptions') listToCollapse = filteredSubs;
                  else if (activeTab === 'billing') listToCollapse = filteredBilling;
                  else if (activeTab === 'sims') listToCollapse = filteredSims;
                  else if (activeTab === 'family') listToCollapse = filteredFamily;
                  else if (activeTab === 'documents') listToCollapse = filteredDocs;
                  else if (activeTab === 'files') listToCollapse = filteredFiles;
                  handleToggleMasterCollapse(listToCollapse);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 cursor-pointer shadow-xs shrink-0"
              >
                {isMasterCollapsed ? (
                  <>
                    <ChevronDown className="w-3.5 h-3.5 text-rose-500" />
                    <span>Expand All</span>
                  </>
                ) : (
                  <>
                    <ChevronUp className="w-3.5 h-3.5 text-rose-500" />
                    <span>Collapse All</span>
                  </>
                )}
              </button>
            </div>
          </div>

        {/* TAB 1: EMAIL ACCOUNTS */}
        {activeTab === 'emails' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredEmails.map((item) => {
              const isCollapsed = !!collapsedItems[item.id];
              return (
                <div
                  key={item.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 relative hover:border-slate-300 dark:hover:border-slate-700 transition-all group shadow-xs text-slate-900 dark:text-slate-100"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0 cursor-pointer" onClick={() => toggleCollapse(item.id)}>
                      <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-500 dark:text-indigo-400 shrink-0">
                        <Mail className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate flex items-center gap-1.5">
                          {item.email}
                        </h3>
                        <span className="text-[10px] bg-indigo-50 dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 font-semibold px-2 py-0.5 rounded-md border border-indigo-200 dark:border-slate-700 inline-block mt-0.5">
                          {item.primaryUsage}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                        title="Edit Email"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.id, item.email)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleCollapse(item.id)}
                        className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                        title={isCollapsed ? "Expand ▲" : "Collapse ▼"}
                      >
                        {isCollapsed ? <ChevronDown className="w-4 h-4 text-rose-500" /> : <ChevronUp className="w-4 h-4 text-rose-500" />}
                      </button>
                    </div>
                  </div>

                  {!isCollapsed && (
                    <>
                      {/* Linked Logins / Sites */}
                      <div>
                        <div className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 mb-1">
                          Linked Logins & Services
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {item.linkedSites.map((site, idx) => (
                            <span
                              key={idx}
                              className="text-[11px] bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-800 font-medium"
                            >
                              {site}
                            </span>
                          ))}
                          {item.linkedSites.length === 0 && (
                            <span className="text-[11px] text-slate-400 italic">No linked logins added</span>
                          )}
                        </div>
                      </div>

                      {item.notes && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/60 p-2 rounded-xl border border-slate-200 dark:border-slate-800/60 leading-relaxed">
                          {item.notes}
                        </p>
                      )}

                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px]">
                        <button
                          type="button"
                          onClick={() => copyToClipboard(item.email, 'Email Address')}
                          className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Copy className="w-3 h-3" /> Copy Email
                        </button>
                        <span className="text-slate-400 text-[10px]">
                          Updated {item.updatedAt ? new Date(item.updatedAt).toLocaleDateString() : 'N/A'}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              );
            })}

            {filteredEmails.length === 0 && (
              <div className="col-span-full py-12 text-center bg-white dark:bg-slate-900/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-6">
                <Mail className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No email account records found</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Click "Add Entry" to log a new email account.</p>
              </div>
            )}
          </div>
        )}



        {/* TAB 3: CREDIT & LOANS */}
        {activeTab === 'credit' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCredit.map((item) => {
              const dueDays = getDaysDifference(item.dueDate);
              const isUrgent = dueDays <= 5 && dueDays >= 0 && item.amountOwed > 0;
              const isCollapsed = !!collapsedItems[item.id];

              return (
                <div
                  key={item.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 relative hover:border-slate-300 dark:hover:border-slate-700 transition-all group shadow-xs text-slate-900 dark:text-slate-100"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0 cursor-pointer" onClick={() => toggleCollapse(item.id)}>
                      <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-600 dark:text-rose-400 font-bold shrink-0">
                        <CreditCard className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">
                          {item.providerName}
                        </h3>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md border inline-block mt-0.5 ${
                            item.status === 'Paid Off'
                              ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                              : 'bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800'
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                        title="Edit Credit Line"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.id, item.providerName)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleCollapse(item.id)}
                        className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                        title={isCollapsed ? "Expand ▲" : "Collapse ▼"}
                      >
                        {isCollapsed ? <ChevronDown className="w-4 h-4 text-rose-500" /> : <ChevronUp className="w-4 h-4 text-rose-500" />}
                      </button>
                    </div>
                  </div>

                  {!isCollapsed && (
                    <>
                      {/* Financial Breakdown */}
                      <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500 dark:text-slate-400 font-medium">Credit Limit:</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">
                            ₱{(item.creditLimit ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500 dark:text-slate-400 font-medium">Amount Owed:</span>
                          <span className="font-black text-rose-600 dark:text-rose-400 text-sm">
                            ₱{(item.amountOwed ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </span>
                        </div>

                        {/* Progress Bar */}
                        <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="bg-rose-500 h-full rounded-full transition-all"
                            style={{
                              width: `${Math.min(100, Math.max(0, (item.amountOwed / (item.creditLimit || 1)) * 100))}%`,
                            }}
                          />
                        </div>
                      </div>

                      {/* Due Date & Alerts */}
                      <div className="text-[11px] space-y-1.5">
                        <div className="flex items-center justify-between text-slate-700 dark:text-slate-300 font-medium">
                          <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                            <Calendar className="w-3 h-3 text-amber-500 dark:text-amber-400" /> Due Date:
                          </span>
                          <span>{item.dueDate || 'N/A'}</span>
                        </div>

                        {isUrgent && (
                          <div className="bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/80 text-amber-800 dark:text-amber-300 p-2 rounded-xl text-[11px] font-bold flex items-center gap-1.5 animate-pulse">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400 shrink-0" />
                            <span>Payment Due in {dueDays} days!</span>
                          </div>
                        )}
                      </div>

                      {item.notes && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/40 p-2 rounded-xl border border-slate-200 dark:border-slate-800/60 leading-relaxed">
                          {item.notes}
                        </p>
                      )}
                    </>
                  )}
                </div>
              );
            })}

            {filteredCredit.length === 0 && (
              <div className="col-span-full py-12 text-center bg-white dark:bg-slate-900/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-6">
                <CreditCard className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No credit or loan records found</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Click "Add Entry" to log a credit line or loan.</p>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: SUBSCRIPTIONS */}
        {activeTab === 'subscriptions' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSubs.map((item) => {
              const daysToRenewal = getDaysDifference(item.nextRenewalDate);
              const isNearRenewal = daysToRenewal <= 7 && daysToRenewal >= 0 && item.status === 'Active';
              const isCollapsed = !!collapsedItems[item.id];

              return (
                <div
                  key={item.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 relative hover:border-slate-300 dark:hover:border-slate-700 transition-all group shadow-xs text-slate-900 dark:text-slate-100"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0 cursor-pointer" onClick={() => toggleCollapse(item.id)}>
                      <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400 font-bold shrink-0">
                        <Tv className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">
                          {item.serviceName}
                        </h3>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[10px] bg-purple-50 dark:bg-slate-800 text-purple-700 dark:text-purple-300 font-semibold px-2 py-0.5 rounded-md border border-purple-200 dark:border-slate-700">
                            {item.billingCycle}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                              item.status === 'Active'
                                ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                        title="Edit Subscription"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.id, item.serviceName)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleCollapse(item.id)}
                        className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                        title={isCollapsed ? "Expand ▲" : "Collapse ▼"}
                      >
                        {isCollapsed ? <ChevronDown className="w-4 h-4 text-rose-500" /> : <ChevronUp className="w-4 h-4 text-rose-500" />}
                      </button>
                    </div>
                  </div>

                  {!isCollapsed && (
                    <>
                      {/* Cost & Renewal */}
                      <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500 dark:text-slate-400 font-medium">Cost:</span>
                          <span className="font-black text-amber-600 dark:text-amber-400 text-sm">
                            ₱{(item.cost ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })} / {(item.billingCycle || '').toLowerCase()}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200 dark:border-slate-800/80">
                          <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1">
                            <Clock className="w-3 h-3 text-indigo-500 dark:text-indigo-400" /> Next Renewal:
                          </span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">{item.nextRenewalDate || 'N/A'}</span>
                        </div>
                      </div>

                      {isNearRenewal && (
                        <div className="bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/80 text-amber-800 dark:text-amber-300 p-2 rounded-xl text-[11px] font-bold flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400 shrink-0" />
                          <span>Upcoming Renewal Badge: In {daysToRenewal} days!</span>
                        </div>
                      )}

                      {/* Payment Details */}
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 space-y-1">
                        <div className="flex items-center justify-between">
                          <span>Payment Method:</span>
                          <span className="text-slate-800 dark:text-slate-200 font-semibold">{item.paymentMethod}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span>Associated Email:</span>
                          <span className="text-slate-800 dark:text-slate-200 font-medium truncate max-w-[170px]">
                            {item.associatedEmail || 'None'}
                          </span>
                        </div>
                      </div>

                      {item.notes && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/40 p-2 rounded-xl border border-slate-200 dark:border-slate-800/60 leading-relaxed">
                          {item.notes}
                        </p>
                      )}
                    </>
                  )}
                </div>
              );
            })}

            {filteredSubs.length === 0 && (
              <div className="col-span-full py-12 text-center bg-white dark:bg-slate-900/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-6">
                <Tv className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No subscription records found</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Click "Add Entry" to log a recurring service or subscription.</p>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: GENERAL BILLING */}
        {activeTab === 'billing' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBilling.map((item) => {
              const daysLeft = getDaysDifference(item.dueDate);
              const isOverdue = daysLeft < 0 && item.status === 'Pending';
              const isCollapsed = !!collapsedItems[item.id];

              return (
                <div
                  key={item.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 relative hover:border-slate-300 dark:hover:border-slate-700 transition-all group shadow-xs text-slate-900 dark:text-slate-100"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0 cursor-pointer" onClick={() => toggleCollapse(item.id)}>
                      <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold shrink-0">
                        <Receipt className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">
                          {item.providerName}
                        </h3>
                        <span className="text-[10px] bg-indigo-50 dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 font-semibold px-2 py-0.5 rounded-md border border-indigo-200 dark:border-slate-700 inline-block mt-0.5">
                          {item.category}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                        title="Edit Bill"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.id, item.providerName)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleCollapse(item.id)}
                        className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                        title={isCollapsed ? "Expand ▲" : "Collapse ▼"}
                      >
                        {isCollapsed ? <ChevronDown className="w-4 h-4 text-rose-500" /> : <ChevronUp className="w-4 h-4 text-rose-500" />}
                      </button>
                    </div>
                  </div>

                  {!isCollapsed && (
                    <>
                      {/* Bill Details */}
                      <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                        {item.accountNumber && (
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between font-mono">
                            <span>Account / Ref #:</span>
                            <span className="text-slate-800 dark:text-slate-200 font-bold">{item.accountNumber}</span>
                          </div>
                        )}
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500 dark:text-slate-400 font-medium">Amount Due:</span>
                          <span className="font-black text-rose-600 dark:text-rose-400 text-base">
                            ₱{(item.amountDue ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-xs pt-1.5 border-t border-slate-200 dark:border-slate-800">
                          <span className="text-slate-500 dark:text-slate-400 font-medium">Due Date:</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">{item.dueDate || 'N/A'}</span>
                        </div>
                      </div>

                      {/* Status Toggle Button */}
                      <div className="flex items-center justify-between pt-1">
                        <button
                          type="button"
                          onClick={() => toggleBillStatus(item.id)}
                          className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer border ${
                            item.status === 'Paid'
                              ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900'
                              : 'bg-rose-50 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900'
                          }`}
                        >
                          {item.status === 'Paid' ? (
                            <>
                              <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                              <span>Status: PAID (Click to toggle)</span>
                            </>
                          ) : (
                            <>
                              <Clock className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                              <span>Status: PENDING (Click to mark Paid)</span>
                            </>
                          )}
                        </button>
                      </div>

                      {isOverdue && (
                        <div className="bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 p-2 rounded-xl text-[11px] font-bold flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
                          <span>⚠️ Bill Past Due Date!</span>
                        </div>
                      )}

                      {item.notes && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/40 p-2 rounded-xl border border-slate-200 dark:border-slate-800/60 leading-relaxed">
                          {item.notes}
                        </p>
                      )}
                    </>
                  )}
                </div>
              );
            })}

            {filteredBilling.length === 0 && (
              <div className="col-span-full py-12 text-center bg-white dark:bg-slate-900/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-6">
                <Receipt className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No recurring bill records found</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Click "Add Entry" to log utility bills or dues.</p>
              </div>
            )}
          </div>
        )}

        {/* TAB 6: SIM & MOBILE NUMBERS */}
        {activeTab === 'sims' && (
          <div className="space-y-4">
            <div className="bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 rounded-2xl p-4 text-xs text-indigo-900 dark:text-indigo-200 flex items-start gap-3">
              <Info className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm text-indigo-900 dark:text-indigo-100">SIM Deactivation Safety Monitor</h4>
                <p className="mt-0.5 text-slate-700 dark:text-slate-300 leading-relaxed">
                  Prepaid and GOMO SIM cards in the Philippines auto-deactivate if they remain without a load top-up for 365 days (1 year).
                  The monitor below calculates exact days since your last top-up to prevent losing your number!
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {filteredSims.map((item) => {
                const daysSinceTopUp = getDaysSince(item.lastTopUpDate);
                const daysRemaining = 365 - daysSinceTopUp;
                const isDeactivationRisk = daysRemaining <= 60;
                const isCollapsed = !!collapsedItems[item.id];

                return (
                  <div
                    key={item.id}
                    className={`bg-white dark:bg-slate-900 border rounded-2xl p-4 space-y-3 relative transition-all group shadow-xs text-slate-900 dark:text-slate-100 ${
                      isDeactivationRisk
                        ? 'border-rose-300 dark:border-rose-500/80 shadow-rose-950/30'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0 cursor-pointer" onClick={() => toggleCollapse(item.id)}>
                        <div className="w-9 h-9 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-600 dark:text-teal-400 font-bold shrink-0">
                          <Smartphone className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">
                            {item.label}
                          </h3>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-[10px] bg-teal-50 dark:bg-slate-800 text-teal-700 dark:text-teal-300 font-semibold px-2 py-0.5 rounded-md border border-teal-200 dark:border-slate-700">
                              {item.carrier}
                            </span>
                            <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold px-1.5 py-0.5 rounded-md">
                              {item.primaryUsage}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                          title="Edit SIM"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.id, item.mobileNumber || item.label)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                        title="Delete"
                      >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleCollapse(item.id)}
                          className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                          title={isCollapsed ? "Expand ▲" : "Collapse ▼"}
                        >
                          {isCollapsed ? <ChevronDown className="w-4 h-4 text-rose-500" /> : <ChevronUp className="w-4 h-4 text-rose-500" />}
                        </button>
                      </div>
                    </div>

                    {!isCollapsed && (
                      <>
                        {/* Mobile Number Display */}
                        <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                          <div className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">Mobile Number</div>
                          <div className="font-bold text-sm text-slate-900 dark:text-slate-100 tracking-wider flex items-center justify-between">
                            <span>{item.mobileNumber}</span>
                            <button
                              type="button"
                              onClick={() => copyToClipboard(item.mobileNumber, 'Mobile Number')}
                              className="text-teal-600 dark:text-teal-400 hover:text-teal-500 p-1 cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Deactivation Monitor Widget */}
                        <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-500 dark:text-slate-400 font-medium">Last Top-up Date:</span>
                            <span className="font-bold text-slate-800 dark:text-slate-200">{item.lastTopUpDate}</span>
                          </div>
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-500 dark:text-slate-400 font-medium">Days Since Top-up:</span>
                            <span className="font-bold text-slate-700 dark:text-slate-300">{daysSinceTopUp} days</span>
                          </div>

                          {/* Warning Status Bar */}
                          {isDeactivationRisk ? (
                            <div className="bg-rose-50 dark:bg-rose-950/80 border border-rose-200 dark:border-rose-700 text-rose-800 dark:text-rose-200 p-2.5 rounded-xl text-xs font-bold flex items-center gap-2 animate-pulse">
                              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                              <div>
                                <div>⚠️ Auto-Deactivation Warning!</div>
                                <div className="text-[10px] text-rose-700 dark:text-rose-300 font-normal">
                                  Only {Math.max(0, daysRemaining)} days remaining before 1-year deactivation limit!
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 p-2 rounded-xl text-xs font-semibold flex items-center gap-1.5">
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                              <span>Status Safe: {daysRemaining} days remaining</span>
                            </div>
                          )}
                        </div>

                        {item.notes && (
                          <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/40 p-2 rounded-xl border border-slate-200 dark:border-slate-800/60 leading-relaxed">
                            {item.notes}
                          </p>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 7: FAMILY DIRECTORY */}
        {activeTab === 'family' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredFamily.map((item) => {
              // Calculate upcoming birthday in days
              const today = new Date();
              const bdate = new Date(item.birthday);
              const thisYearBday = new Date(today.getFullYear(), bdate.getMonth(), bdate.getDate());
              if (thisYearBday < today) {
                thisYearBday.setFullYear(today.getFullYear() + 1);
              }
              const daysUntilBday = Math.ceil((thisYearBday.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
              const isUpcomingBday = daysUntilBday <= 30;
              const isCollapsed = !!collapsedItems[item.id];

              return (
                <div
                  key={item.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 relative hover:border-slate-300 dark:hover:border-slate-700 transition-all group shadow-xs text-slate-900 dark:text-slate-100"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0 cursor-pointer" onClick={() => toggleCollapse(item.id)}>
                      <div className="w-9 h-9 rounded-xl bg-pink-500/10 border border-pink-500/30 flex items-center justify-center text-pink-600 dark:text-pink-400 font-bold shrink-0">
                        <Users className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">
                          {item.name}
                        </h3>
                        <span className="text-[10px] bg-pink-50 dark:bg-slate-800 text-pink-700 dark:text-pink-300 font-semibold px-2 py-0.5 rounded-md border border-pink-200 dark:border-slate-700 inline-block mt-0.5">
                          {item.relationship}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                        title="Edit Member"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.id, item.name)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleCollapse(item.id)}
                        className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                        title={isCollapsed ? "Expand ▲" : "Collapse ▼"}
                      >
                        {isCollapsed ? <ChevronDown className="w-4 h-4 text-rose-500" /> : <ChevronUp className="w-4 h-4 text-rose-500" />}
                      </button>
                    </div>
                  </div>

                  {!isCollapsed && (
                    <>
                      {/* Birthday Card */}
                      <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1">
                            <Gift className="w-3.5 h-3.5 text-pink-500 dark:text-pink-400" /> Birthday:
                          </span>
                          <span className="font-bold text-slate-800 dark:text-slate-100">{item.birthday}</span>
                        </div>

                        {isUpcomingBday && (
                          <div className="bg-pink-50 dark:bg-pink-950/60 border border-pink-200 dark:border-pink-800 text-pink-800 dark:text-pink-300 p-2 rounded-xl text-xs font-bold flex items-center gap-1.5 animate-bounce">
                            <Gift className="w-4 h-4 text-pink-500 dark:text-pink-400 shrink-0" />
                            <span>🎂 Upcoming Birthday Alert! In {daysUntilBday} days!</span>
                          </div>
                        )}
                      </div>

                      {/* Contacts */}
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 space-y-1">
                        {item.contactNumber && (
                          <div className="flex items-center justify-between">
                            <span>Contact:</span>
                            <span className="text-slate-800 dark:text-slate-200 font-medium">{item.contactNumber}</span>
                          </div>
                        )}
                        {item.email && (
                          <div className="flex items-center justify-between">
                            <span>Email:</span>
                            <span className="text-slate-800 dark:text-slate-200 font-medium truncate max-w-[170px]">{item.email}</span>
                          </div>
                        )}
                      </div>

                      {item.notes && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/40 p-2 rounded-xl border border-slate-200 dark:border-slate-800/60 leading-relaxed">
                          {item.notes}
                        </p>
                      )}
                    </>
                  )}
                </div>
              );
            })}

            {filteredFamily.length === 0 && (
              <div className="col-span-full py-12 text-center bg-white dark:bg-slate-900/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-6">
                <Users className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No family members found</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Click "Add Entry" to log a family member.</p>
              </div>
            )}
          </div>
        )}

        {/* TAB 8: IDS & DOCUMENTS */}
        {activeTab === 'documents' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDocs.map((item) => {
              const daysUntilExp = getDaysDifference(item.expirationDate);
              const isCollapsed = !!collapsedItems[item.id];

              let badgeStyle = 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800';
              let badgeText = 'Valid';

              if (daysUntilExp < 0) {
                badgeStyle = 'bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800';
                badgeText = 'EXPIRED!';
              } else if (daysUntilExp <= 30) {
                badgeStyle = 'bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-700 animate-pulse';
                badgeText = `Urgent: Expiring in ${daysUntilExp} days!`;
              } else if (daysUntilExp <= 180) {
                badgeStyle = 'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-700';
                badgeText = `Expiring Soon (${Math.round(daysUntilExp / 30)} mos)`;
              }

              return (
                <div
                  key={item.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 relative hover:border-slate-300 dark:hover:border-slate-700 transition-all group shadow-xs text-slate-900 dark:text-slate-100"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0 cursor-pointer" onClick={() => toggleCollapse(item.id)}>
                      <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold shrink-0">
                        <FileCheck className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">
                          {item.docType}
                        </h3>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border inline-block mt-0.5 ${badgeStyle}`}>
                          {badgeText}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                        title="Edit Document"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.id, item.docType)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleCollapse(item.id)}
                        className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                        title={isCollapsed ? "Expand ▲" : "Collapse ▼"}
                      >
                        {isCollapsed ? <ChevronDown className="w-4 h-4 text-rose-500" /> : <ChevronUp className="w-4 h-4 text-rose-500" />}
                      </button>
                    </div>
                  </div>

                  {!isCollapsed && (
                    <>
                      {/* Dates Display */}
                      <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500 dark:text-slate-400">Issue Date:</span>
                          <span className="text-slate-800 dark:text-slate-300 font-medium">{item.issueDate || 'N/A'}</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500 dark:text-slate-400">Expiration Date:</span>
                          <span className="text-slate-900 dark:text-slate-100 font-bold">{item.expirationDate || 'N/A'}</span>
                        </div>
                      </div>

                      {item.storageLocation && (
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between bg-slate-50 dark:bg-slate-950/50 p-2 rounded-xl border border-slate-200 dark:border-slate-800">
                          <span>Storage Location:</span>
                          <span className="text-slate-800 dark:text-slate-200 font-semibold">{item.storageLocation}</span>
                        </div>
                      )}

                      {item.notes && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/40 p-2 rounded-xl border border-slate-200 dark:border-slate-800/60 leading-relaxed">
                          {item.notes}
                        </p>
                      )}
                    </>
                  )}
                </div>
              );
            })}

            {filteredDocs.length === 0 && (
              <div className="col-span-full py-12 text-center bg-white dark:bg-slate-900/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-6">
                <FileCheck className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No document records found</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Click "Add Entry" to log passports or government IDs.</p>
              </div>
            )}
          </div>
        )}

        {/* TAB 9: DOWNLOADED FILES */}
        {activeTab === 'files' && (
          <DownloadableFilesView
            files={vaultDownloadableFiles}
            onSaveFile={handleSaveVaultFile}
            onDeleteFile={handleDeleteVaultFile}
            headerBadge="🛡️ Personal Vault File Hub"
            headerTitle="Tax Returns, Contracts, Receipts & Personal Documents"
            headerSubtitle="Store, view, edit, and organize financial records, legal agreements, receipts, and spreadsheets with full integrated viewers, drag & drop file uploads, and auto-sync."
            categories={vaultState.customPresets.fileCategories || ['Financial', 'Legal', 'Receipts', 'IDs & Docs', 'Contracts', 'Personal', 'Others']}
          />
        )}
        </section>
      </main>

      {/* ================= UNIVERSAL DYNAMIC ADD / EDIT MODAL ================= */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 animate-fadeIn"
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                <span>
                  {modalMode === 'add' ? 'Add New Entry' : 'Edit Entry'}
                </span>
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 rounded-full cursor-pointer text-lg leading-none"
              >
                ✕
              </button>
            </div>

            {/* Category Selector Dropdown inside Modal */}
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                Category / Module Type
              </label>
              <select
                value={activeTab}
                onChange={(e) => {
                  const newTab = e.target.value as VaultTab;
                  setActiveTab(newTab);
                  // Initialize target form fields
                  if (newTab === 'emails' && !formEmail.email) setFormEmail({ primaryUsage: 'Personal', linkedSites: [], notes: '' });
                  if (newTab === 'banks' && !formBank.bankName) setFormBank({ bankName: vaultState.customPresets.banks[0] || 'GCash', accountType: 'Savings', currentBalance: 0 });
                  if (newTab === 'credit' && !formCredit.providerName) setFormCredit({ providerName: vaultState.customPresets.creditProviders[0] || 'CIMB Credit', creditLimit: 10000, amountOwed: 0, dueDate: new Date().toISOString().slice(0, 10), status: 'Active' });
                  if (newTab === 'subscriptions' && !formSub.serviceName) setFormSub({ serviceName: vaultState.customPresets.subscriptionServices[0] || 'Netflix', cost: 299, currency: 'PHP', billingCycle: 'Monthly', nextRenewalDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10), paymentMethod: 'GCash', status: 'Active' });
                  if (newTab === 'billing' && !formBilling.providerName) setFormBilling({ providerName: vaultState.customPresets.billingProviders[0] || 'Meralco', amountDue: 1500, dueDate: new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10), status: 'Pending', category: 'Utilities' });
                  if (newTab === 'sims' && !formSim.label) setFormSim({ label: 'SIM ' + (vaultState.simCards.length + 1), carrier: 'Globe', primaryUsage: 'Personal', lastTopUpDate: new Date().toISOString().slice(0, 10) });
                  if (newTab === 'family' && !formFamily.name) setFormFamily({ relationship: 'Spouse', birthday: '1995-01-01' });
                  if (newTab === 'documents' && !formDoc.docType) setFormDoc({ docType: vaultState.customPresets.docTypes[0] || 'Passport', issueDate: new Date().toISOString().slice(0, 10), expirationDate: new Date(Date.now() + 365 * 5 * 86400000).toISOString().slice(0, 10) });
                  if (newTab === 'files' && !formFile.title) setFormFile({ category: 'Financial', title: '', notes: '' });
                }}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 font-semibold focus:outline-hidden focus:border-rose-500"
              >
                <option value="emails">Email Accounts</option>
                <option value="banks">Banks & E-Wallets</option>
                <option value="credit">Credit & Loans</option>
                <option value="subscriptions">Subscriptions</option>
                <option value="billing">General Billing</option>
                <option value="sims">SIM & Mobile Numbers</option>
                <option value="family">Family Directory</option>
                <option value="documents">IDs & Documents</option>
                <option value="files">Downloaded Files</option>
              </select>
            </div>

            <form onSubmit={handleSaveModal} className="space-y-4 text-xs">
              {/* CATEGORY 1: EMAIL ACCOUNTS */}
              {activeTab === 'emails' && (
                <>
                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={formEmail.email || ''}
                      onChange={(e) => setFormEmail({ ...formEmail, email: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-rose-500"
                      placeholder="e.g. name@domain.com"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Primary Usage</label>
                    <select
                      value={formEmail.primaryUsage || 'Personal'}
                      onChange={(e) => setFormEmail({ ...formEmail, primaryUsage: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-rose-500"
                    >
                      <option value="Personal">Personal</option>
                      <option value="Work">Work</option>
                      <option value="Subscriptions">Subscriptions</option>
                      <option value="Financial">Financial</option>
                      <option value="CUSTOM">+ Other (Type Custom Usage)</option>
                    </select>

                    {formEmail.primaryUsage === 'CUSTOM' && (
                      <input
                        type="text"
                        required
                        value={customUsageInput}
                        onChange={(e) => setCustomUsageInput(e.target.value)}
                        placeholder="Type custom usage category..."
                        className="w-full px-3 py-2 mt-2 bg-slate-50 dark:bg-slate-950 border border-rose-500 rounded-xl text-slate-900 dark:text-slate-100"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">
                      Linked Sites / Logins (comma separated)
                    </label>
                    <input
                      type="text"
                      value={
                        typeof formEmail.linkedSites === 'string'
                          ? formEmail.linkedSites
                          : (formEmail.linkedSites || []).join(', ')
                      }
                      onChange={(e) => setFormEmail({ ...formEmail, linkedSites: e.target.value as any })}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                      placeholder="e.g. Netflix, GCash, Google Workspace"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Notes</label>
                    <textarea
                      rows={2}
                      value={formEmail.notes || ''}
                      onChange={(e) => setFormEmail({ ...formEmail, notes: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                      placeholder="Recovery info or remarks..."
                    />
                  </div>
                </>
              )}

              {/* CATEGORY 2: BANKS & E-WALLETS */}
              {activeTab === 'banks' && (
                <>
                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Account / Bank Name *</label>
                    <select
                      value={formBank.bankName || 'GCash'}
                      onChange={(e) => setFormBank({ ...formBank, bankName: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                    >
                      {vaultState.customPresets.banks.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                      <option value="CUSTOM">+ Add Other Bank/Wallet (Custom)</option>
                    </select>

                    {formBank.bankName === 'CUSTOM' && (
                      <input
                        type="text"
                        required
                        value={customBankInput}
                        onChange={(e) => setCustomBankInput(e.target.value)}
                        placeholder="Type new custom bank or e-wallet name..."
                        className="w-full px-3 py-2 mt-2 bg-slate-50 dark:bg-slate-950 border border-rose-500 rounded-xl text-slate-900 dark:text-slate-100"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Account Number / ID *</label>
                    <input
                      type="text"
                      required
                      value={formBank.accountNumber || ''}
                      onChange={(e) => setFormBank({ ...formBank, accountNumber: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 font-mono"
                      placeholder="Account number or mobile ID"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Account Type</label>
                      <select
                        value={formBank.accountType || 'Savings'}
                        onChange={(e) => setFormBank({ ...formBank, accountType: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                      >
                        <option value="Savings">Savings</option>
                        <option value="E-Wallet">E-Wallet</option>
                        <option value="Checking">Checking</option>
                        <option value="Payroll">Payroll</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Current Balance (₱)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={formBank.currentBalance || 0}
                        onChange={(e) => setFormBank({ ...formBank, currentBalance: parseFloat(e.target.value) })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Linked Email</label>
                      <input
                        type="text"
                        list="bank-emails-list"
                        value={formBank.associatedEmail || ''}
                        onChange={(e) => setFormBank({ ...formBank, associatedEmail: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                        placeholder="Select or type email..."
                      />
                      <datalist id="bank-emails-list">
                        {vaultState.emailAccounts.map((e) => (
                          <option key={e.id} value={e.email} />
                        ))}
                      </datalist>
                    </div>

                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Linked SIM Number</label>
                      <input
                        type="text"
                        list="bank-sims-list"
                        value={formBank.associatedSimNumber || ''}
                        onChange={(e) => setFormBank({ ...formBank, associatedSimNumber: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                        placeholder="Select or type mobile #..."
                      />
                      <datalist id="bank-sims-list">
                        {vaultState.simCards.map((s) => (
                          <option key={s.id} value={s.mobileNumber} />
                        ))}
                      </datalist>
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Notes</label>
                    <textarea
                      rows={2}
                      value={formBank.notes || ''}
                      onChange={(e) => setFormBank({ ...formBank, notes: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                      placeholder="Branch, account details, or remarks..."
                    />
                  </div>
                </>
              )}

              {/* CATEGORY 3: CREDIT & LOANS */}
              {activeTab === 'credit' && (
                <>
                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Provider *</label>
                    <select
                      value={formCredit.providerName || 'CIMB Credit'}
                      onChange={(e) => setFormCredit({ ...formCredit, providerName: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                    >
                      {vaultState.customPresets.creditProviders.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                      <option value="CUSTOM">+ Add Other Credit Provider (Custom)</option>
                    </select>

                    {formCredit.providerName === 'CUSTOM' && (
                      <input
                        type="text"
                        required
                        value={customCreditInput}
                        onChange={(e) => setCustomCreditInput(e.target.value)}
                        placeholder="Type new custom credit provider..."
                        className="w-full px-3 py-2 mt-2 bg-slate-50 dark:bg-slate-950 border border-rose-500 rounded-xl text-slate-900 dark:text-slate-100"
                      />
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Credit Limit (₱)</label>
                      <input
                        type="number"
                        required
                        value={formCredit.creditLimit || 0}
                        onChange={(e) => setFormCredit({ ...formCredit, creditLimit: parseFloat(e.target.value) })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Amount Owed (₱)</label>
                      <input
                        type="number"
                        required
                        value={formCredit.amountOwed || 0}
                        onChange={(e) => setFormCredit({ ...formCredit, amountOwed: parseFloat(e.target.value) })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Due Date *</label>
                      <input
                        type="date"
                        required
                        value={formCredit.dueDate || ''}
                        onChange={(e) => setFormCredit({ ...formCredit, dueDate: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Status</label>
                      <select
                        value={formCredit.status || 'Active'}
                        onChange={(e) => setFormCredit({ ...formCredit, status: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                      >
                        <option value="Active">Active</option>
                        <option value="Paid Off">Paid Off</option>
                        <option value="Overdue">Overdue</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Linked SIM Number</label>
                      <input
                        type="text"
                        list="credit-sims-list"
                        value={formCredit.associatedSimNumber || ''}
                        onChange={(e) => setFormCredit({ ...formCredit, associatedSimNumber: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                        placeholder="Select or type mobile #..."
                      />
                      <datalist id="credit-sims-list">
                        {vaultState.simCards.map((s) => (
                          <option key={s.id} value={s.mobileNumber} />
                        ))}
                      </datalist>
                    </div>

                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Linked Email</label>
                      <input
                        type="text"
                        list="credit-emails-list"
                        value={formCredit.associatedEmail || ''}
                        onChange={(e) => setFormCredit({ ...formCredit, associatedEmail: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                        placeholder="Select or type email..."
                      />
                      <datalist id="credit-emails-list">
                        {vaultState.emailAccounts.map((e) => (
                          <option key={e.id} value={e.email} />
                        ))}
                      </datalist>
                    </div>
                  </div>
                </>
              )}

              {/* CATEGORY 4: SUBSCRIPTIONS */}
              {activeTab === 'subscriptions' && (
                <>
                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Service Name *</label>
                    <select
                      value={formSub.serviceName || 'Netflix'}
                      onChange={(e) => setFormSub({ ...formSub, serviceName: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                    >
                      {vaultState.customPresets.subscriptionServices.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                      <option value="CUSTOM">+ Add Custom Service</option>
                    </select>

                    {formSub.serviceName === 'CUSTOM' && (
                      <input
                        type="text"
                        required
                        value={customSubInput}
                        onChange={(e) => setCustomSubInput(e.target.value)}
                        placeholder="Type custom service name..."
                        className="w-full px-3 py-2 mt-2 bg-slate-50 dark:bg-slate-950 border border-rose-500 rounded-xl text-slate-900 dark:text-slate-100"
                      />
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Cost (₱) *</label>
                      <input
                        type="number"
                        required
                        value={formSub.cost || 0}
                        onChange={(e) => setFormSub({ ...formSub, cost: parseFloat(e.target.value) })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Billing Cycle</label>
                      <select
                        value={formSub.billingCycle || 'Monthly'}
                        onChange={(e) => setFormSub({ ...formSub, billingCycle: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                      >
                        <option value="Monthly">Monthly</option>
                        <option value="Yearly">Yearly</option>
                        <option value="Quarterly">Quarterly</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Next Renewal Date *</label>
                      <input
                        type="date"
                        required
                        value={formSub.nextRenewalDate || ''}
                        onChange={(e) => setFormSub({ ...formSub, nextRenewalDate: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Payment Method / Card</label>
                      <select
                        value={formSub.paymentMethod || 'GCash'}
                        onChange={(e) => setFormSub({ ...formSub, paymentMethod: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                      >
                        {vaultState.customPresets.paymentMethods.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                        <option value="CUSTOM">+ Custom Payment Method</option>
                      </select>

                      {formSub.paymentMethod === 'CUSTOM' && (
                        <input
                          type="text"
                          required
                          value={customPayMethodInput}
                          onChange={(e) => setCustomPayMethodInput(e.target.value)}
                          placeholder="Type payment method/card..."
                          className="w-full px-3 py-2 mt-2 bg-slate-50 dark:bg-slate-950 border border-rose-500 rounded-xl text-slate-900 dark:text-slate-100"
                        />
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Linked Email</label>
                      <input
                        type="text"
                        list="sub-emails-list"
                        value={formSub.associatedEmail || ''}
                        onChange={(e) => setFormSub({ ...formSub, associatedEmail: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                        placeholder="Select or type email..."
                      />
                      <datalist id="sub-emails-list">
                        {vaultState.emailAccounts.map((e) => (
                          <option key={e.id} value={e.email} />
                        ))}
                      </datalist>
                    </div>

                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Linked SIM Number</label>
                      <input
                        type="text"
                        list="sub-sims-list"
                        value={formSub.associatedSimNumber || ''}
                        onChange={(e) => setFormSub({ ...formSub, associatedSimNumber: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                        placeholder="Select or type mobile #..."
                      />
                      <datalist id="sub-sims-list">
                        {vaultState.simCards.map((s) => (
                          <option key={s.id} value={s.mobileNumber} />
                        ))}
                      </datalist>
                    </div>
                  </div>
                </>
              )}

              {/* CATEGORY 5: GENERAL BILLING */}
              {activeTab === 'billing' && (
                <>
                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Biller / Utility Name *</label>
                    <select
                      value={formBilling.providerName || 'Meralco'}
                      onChange={(e) => setFormBilling({ ...formBilling, providerName: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                    >
                      {vaultState.customPresets.billingProviders.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                      <option value="CUSTOM">+ Add Custom Provider</option>
                    </select>

                    {formBilling.providerName === 'CUSTOM' && (
                      <input
                        type="text"
                        required
                        value={customBillInput}
                        onChange={(e) => setCustomBillInput(e.target.value)}
                        placeholder="Type custom provider name..."
                        className="w-full px-3 py-2 mt-2 bg-slate-50 dark:bg-slate-950 border border-rose-500 rounded-xl text-slate-900 dark:text-slate-100"
                      />
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Amount Due (₱) *</label>
                      <input
                        type="number"
                        required
                        value={formBilling.amountDue || 0}
                        onChange={(e) => setFormBilling({ ...formBilling, amountDue: parseFloat(e.target.value) })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Due Date *</label>
                      <input
                        type="date"
                        required
                        value={formBilling.dueDate || ''}
                        onChange={(e) => setFormBilling({ ...formBilling, dueDate: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Account / Account No.</label>
                      <input
                        type="text"
                        value={formBilling.accountNumber || ''}
                        onChange={(e) => setFormBilling({ ...formBilling, accountNumber: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 font-mono"
                        placeholder="Account number"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Payment Status</label>
                      <select
                        value={formBilling.status || 'Pending'}
                        onChange={(e) => setFormBilling({ ...formBilling, status: e.target.value as any })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                      >
                        <option value="Pending">Pending (Unpaid)</option>
                        <option value="Paid">Paid</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              {/* CATEGORY 6: SIM & MOBILE NUMBERS */}
              {activeTab === 'sims' && (
                <>
                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">SIM Label *</label>
                    <input
                      type="text"
                      required
                      value={formSim.label || ''}
                      onChange={(e) => setFormSim({ ...formSim, label: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                      placeholder="e.g. SIM 1 - Primary Globe"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Mobile Number *</label>
                    <input
                      type="text"
                      required
                      value={formSim.mobileNumber || ''}
                      onChange={(e) => setFormSim({ ...formSim, mobileNumber: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 font-mono"
                      placeholder="+63 917 123 4567"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Carrier / Provider</label>
                      <select
                        value={formSim.carrier || 'Globe'}
                        onChange={(e) => setFormSim({ ...formSim, carrier: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                      >
                        {vaultState.customPresets.carriers.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                        <option value="CUSTOM">+ Custom Provider</option>
                      </select>

                      {formSim.carrier === 'CUSTOM' && (
                        <input
                          type="text"
                          required
                          value={customCarrierInput}
                          onChange={(e) => setCustomCarrierInput(e.target.value)}
                          placeholder="Type provider name..."
                          className="w-full px-3 py-2 mt-2 bg-slate-50 dark:bg-slate-950 border border-rose-500 rounded-xl text-slate-900 dark:text-slate-100"
                        />
                      )}
                    </div>

                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Last Top-up Date *</label>
                      <input
                        type="date"
                        required
                        value={formSim.lastTopUpDate || ''}
                        onChange={(e) => setFormSim({ ...formSim, lastTopUpDate: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* CATEGORY 7: FAMILY DIRECTORY */}
              {activeTab === 'family' && (
                <>
                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Member Name *</label>
                    <input
                      type="text"
                      required
                      value={formFamily.name || ''}
                      onChange={(e) => setFormFamily({ ...formFamily, name: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                      placeholder="Full name of family member"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Relationship</label>
                      <select
                        value={formFamily.relationship || 'Spouse'}
                        onChange={(e) => setFormFamily({ ...formFamily, relationship: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                      >
                        <option value="Spouse">Spouse</option>
                        <option value="Child">Child</option>
                        <option value="Parent">Parent</option>
                        <option value="Sibling">Sibling</option>
                        <option value="Relative">Relative</option>
                        <option value="CUSTOM">+ Custom Relationship</option>
                      </select>

                      {formFamily.relationship === 'CUSTOM' && (
                        <input
                          type="text"
                          required
                          value={customRelInput}
                          onChange={(e) => setCustomRelInput(e.target.value)}
                          placeholder="Type relationship..."
                          className="w-full px-3 py-2 mt-2 bg-slate-50 dark:bg-slate-950 border border-rose-500 rounded-xl text-slate-900 dark:text-slate-100"
                        />
                      )}
                    </div>

                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Birthday *</label>
                      <input
                        type="date"
                        required
                        value={formFamily.birthday || ''}
                        onChange={(e) => setFormFamily({ ...formFamily, birthday: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Notes & Remarks</label>
                    <textarea
                      rows={2}
                      value={formFamily.notes || ''}
                      onChange={(e) => setFormFamily({ ...formFamily, notes: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                      placeholder="Emergency contact or remarks..."
                    />
                  </div>
                </>
              )}

              {/* CATEGORY 8: IDS & DOCUMENTS */}
              {activeTab === 'documents' && (
                <>
                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Document / ID Type *</label>
                    <select
                      value={formDoc.docType || 'Passport'}
                      onChange={(e) => setFormDoc({ ...formDoc, docType: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                    >
                      {vaultState.customPresets.docTypes.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                      <option value="CUSTOM">+ Add Custom Document Type</option>
                    </select>

                    {formDoc.docType === 'CUSTOM' && (
                      <input
                        type="text"
                        required
                        value={customDocInput}
                        onChange={(e) => setCustomDocInput(e.target.value)}
                        placeholder="Type custom document name..."
                        className="w-full px-3 py-2 mt-2 bg-slate-50 dark:bg-slate-950 border border-rose-500 rounded-xl text-slate-900 dark:text-slate-100"
                      />
                    )}
                  </div>


                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Issue Date</label>
                      <input
                        type="date"
                        value={formDoc.issueDate || ''}
                        onChange={(e) => setFormDoc({ ...formDoc, issueDate: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Expiration Date *</label>
                      <input
                        type="date"
                        required
                        value={formDoc.expirationDate || ''}
                        onChange={(e) => setFormDoc({ ...formDoc, expirationDate: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* CATEGORY 9: DOWNLOADED FILES */}
              {activeTab === 'files' && (
                <>
                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">File Title / Description *</label>
                    <input
                      type="text"
                      required
                      value={formFile.title || ''}
                      onChange={(e) => setFormFile({ ...formFile, title: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                      placeholder="e.g. Income Tax Return 2025"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">File Category / Tag</label>
                    <select
                      value={formFile.category || 'Financial'}
                      onChange={(e) => setFormFile({ ...formFile, category: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                    >
                      {(vaultState.customPresets.fileCategories || ['Financial', 'Legal', 'Receipts', 'IDs & Docs', 'Contracts', 'Personal']).map((fc) => (
                        <option key={fc} value={fc}>
                          {fc}
                        </option>
                      ))}
                      <option value="CUSTOM">+ Custom File Category</option>
                    </select>

                    {formFile.category === 'CUSTOM' && (
                      <input
                        type="text"
                        required
                        value={customFileCatInput}
                        onChange={(e) => setCustomFileCatInput(e.target.value)}
                        placeholder="Type file category..."
                        className="w-full px-3 py-2 mt-2 bg-slate-50 dark:bg-slate-950 border border-rose-500 rounded-xl text-slate-900 dark:text-slate-100"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">File Upload Attachment</label>
                    <input
                      type="file"
                      accept=".pdf,.docx,.xlsx,.doc,.xls,.csv,image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setSelectedFileObj(file);
                          if (!formFile.title) {
                            setFormFile((prev) => ({ ...prev, title: file.name.replace(/\.[^/.]+$/, '') }));
                          }
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            if (event.target?.result) {
                              setSelectedFileDataUrl(event.target.result as string);
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 text-xs cursor-pointer file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-rose-500 file:text-white hover:file:bg-rose-600"
                    />
                    {selectedFileObj && (
                      <div className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-mono flex items-center gap-1">
                        ✓ Selected: {selectedFileObj.name} ({(selectedFileObj.size / 1024).toFixed(0)} KB)
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Notes</label>
                    <textarea
                      rows={2}
                      value={formFile.notes || ''}
                      onChange={(e) => setFormFile({ ...formFile, notes: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                      placeholder="Remarks or file contents overview..."
                    />
                  </div>
                </>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
                {modalMode === 'edit' && editingId && (
                  <button
                    type="button"
                    onClick={() => handleDeleteItem(editingId)}
                    className="px-3.5 py-2 rounded-xl font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/80 border border-rose-200 dark:border-rose-800 text-xs transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Entry</span>
                  </button>
                )}
                <div className="flex items-center gap-3 ml-auto">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-xl font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl font-bold text-white bg-rose-600 hover:bg-rose-500 shadow-md shadow-rose-950/40 transition-all cursor-pointer"
                  >
                    Save Entry
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DOCUMENT PREVIEW MODAL OVERLAY */}
      {previewFile && (
        <DocumentViewerModal
          file={previewFile}
          onClose={() => setPreviewFile(null)}
          onUpdateFile={handleUpdateFile}
          onDeleteFile={(id, title) => handleDeleteItem(id, title)}
          showToast={showToast}
        />
      )}
      {/* DELETE CONFIRMATION MODAL OVERLAY */}
      {itemToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn"
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0 font-bold">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">Delete Vault Entry</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">This action cannot be undone.</p>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-950 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800">
              Are you sure you want to permanently delete{' '}
              <span className="font-bold text-slate-900 dark:text-white">
                {itemToDelete.name ? `"${itemToDelete.name}"` : 'this record'}
              </span>{' '}
              from your personal vault?
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                className="px-4 py-2 rounded-xl font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => confirmDelete(itemToDelete.id)}
                className="px-5 py-2 rounded-xl font-bold text-white bg-rose-600 hover:bg-rose-500 shadow-md shadow-rose-950/40 transition-all cursor-pointer text-xs flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Confirm Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST FEEDBACK NOTIFICATION */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 text-xs font-semibold animate-bounce border border-slate-700 dark:border-slate-300">
          <CheckCircle className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
