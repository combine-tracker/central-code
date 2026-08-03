export interface EmailAccount {
  id: string;
  email: string;
  primaryUsage: 'Personal' | 'Work' | 'Subscriptions' | 'Financial' | string;
  linkedSites: string[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BankAccount {
  id: string;
  bankName: string; // Preset: CIMB, Uno Bank, PayPal, GoTyme, MariBank, PalawanPay, Maya, GCash, or Custom
  accountNumber: string;
  accountType: 'Savings' | 'E-Wallet' | 'Checking' | 'Payroll' | string;
  associatedEmail: string;
  associatedSimNumber: string;
  currentBalance?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreditAccount {
  id: string;
  providerName: string; // Preset: CIMB Credit, Shopee/SLoan, Atome, Salmon, or Custom
  creditLimit: number;
  amountOwed: number;
  dueDate: string; // e.g. "15th of month" or "2026-08-15"
  associatedSimNumber: string;
  associatedEmail: string;
  status: 'Active' | 'Paid Off' | 'Overdue' | string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionItem {
  id: string;
  serviceName: string; // Preset: Netflix, Spotify, Canva, YouTube Premium, ChatGPT, iCloud, etc., or Custom
  cost: number;
  currency: string;
  billingCycle: 'Monthly' | 'Yearly' | 'Quarterly' | string;
  subscriptionDate: string;
  nextRenewalDate: string; // YYYY-MM-DD
  associatedEmail: string;
  associatedSimNumber: string;
  paymentMethod: string; // Preset: GCash, Maya, Credit Card, PayPal, or Custom
  status: 'Active' | 'Paused' | 'Cancelled';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BillingItem {
  id: string;
  providerName: string; // Preset: Meralco, Maynilad, PLDT Fiber, Condo Dues, or Custom
  accountNumber?: string;
  amountDue: number;
  dueDate: string; // YYYY-MM-DD
  status: 'Paid' | 'Pending';
  category: 'Utilities' | 'Internet/Telecom' | 'Rent/Dues' | 'Insurance' | string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SimCard {
  id: string;
  label: string; // e.g., "SIM 1 - Primary Globe"
  mobileNumber: string;
  primaryUsage: 'Financial' | 'Personal' | 'Subscriptions' | 'Work' | string;
  carrier: string; // e.g., 'Globe', 'Smart', 'DITO', 'GOMO', 'TM', 'TNT', or Custom
  lastTopUpDate: string; // YYYY-MM-DD
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  relationship: 'Spouse' | 'Child' | 'Parent' | 'Sibling' | 'Relative' | string;
  birthday: string; // YYYY-MM-DD
  contactNumber?: string;
  email?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentItem {
  id: string;
  docType: string; // Preset: Passport, Driver's License, UMID, PhilHealth, SSS, TIN, Voter ID, National ID, or Custom
  docNumber?: string;
  issueDate: string; // YYYY-MM-DD
  expirationDate: string; // YYYY-MM-DD
  storageLocation?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface VaultFile {
  id: string;
  title: string;
  category: string; // Financial, Legal, Receipts, IDs & Docs, Contracts, Personal, etc.
  fileName: string;
  fileType: string;
  fileSize?: string;
  fileData?: string; // base64 URL or string identifier
  url?: string;
  content?: string;
  sheetData?: string[][];
  tags?: string[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PersonalVaultState {
  _lastUpdated?: number;
  emailAccounts: EmailAccount[];
  bankAccounts: BankAccount[];
  creditAccounts: CreditAccount[];
  subscriptions: SubscriptionItem[];
  billingItems: BillingItem[];
  simCards: SimCard[];
  familyMembers: FamilyMember[];
  idDocuments: DocumentItem[];
  downloadedFiles?: VaultFile[];
  customPresets: {
    banks: string[];
    creditProviders: string[];
    subscriptionServices: string[];
    billingProviders: string[];
    docTypes: string[];
    carriers: string[];
    usages: string[];
    paymentMethods: string[];
    fileCategories?: string[];
  };
}

export type VaultTab =
  | 'emails'
  | 'banks'
  | 'credit'
  | 'subscriptions'
  | 'billing'
  | 'sims'
  | 'family'
  | 'documents'
  | 'files';
