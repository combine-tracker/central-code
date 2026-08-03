export type PiggyPart = 'Meat' | 'Head' | 'Liver' | 'Intestines' | 'Foot' | 'Others';

export const PIGGY_PARTS: PiggyPart[] = ['Meat', 'Head', 'Liver', 'Intestines', 'Foot', 'Others'];

export type ExpenseCategory = 
  | 'Piggy'
  | 'Feeds'
  | 'Labor (Butcher)'
  | 'Purga'
  | 'Others';

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Piggy',
  'Feeds',
  'Labor (Butcher)',
  'Purga',
  'Others'
];

export interface CollectionPayment {
  id: string;
  date: string; // YYYY-MM-DD
  amount: number;
  notes?: string;
  createdAt: string;
}

export interface SaleEntry {
  id: string;
  batchId: string;
  date: string; // YYYY-MM-DD
  buyerName: string;
  piggyPart: PiggyPart;
  kilosSold: number;
  ownerPricePerKg: number;
  caretakerPricePerKg: number;
  paymentStatus?: 'CASH' | 'DEBT';
  amountPaidToday?: number; // Downpayment or initial payment on sale day
  payments?: CollectionPayment[]; // Subsequent collection history
  notes?: string;
  createdAt: string;
}

export type ExpenseUnit = 'sacks' | 'kg' | 'half sack' | 'pack' | 'head' | 'pcs' | 'others';

export const EXPENSE_UNITS: ExpenseUnit[] = [
  'sacks',
  'kg',
  'half sack',
  'pack',
  'head',
  'pcs',
  'others'
];

export interface ExpenseEntry {
  id: string;
  batchId: string;
  date: string;
  description: string;
  category: ExpenseCategory;
  quantity?: number;
  unit?: ExpenseUnit | string;
  amount: number;
  createdAt: string;
}

export interface Batch {
  id: string;
  tag: string; // e.g. "Batch #01 - July 30, 2026"
  date: string;
  status: 'Active' | 'Settled' | 'Archived';
  notes?: string;
  defaultOwnerPrice?: number;
  defaultCaretakerPrice?: number;
  createdAt: string;
}

export interface BatchSettlementSummary {
  totalKilosSold: number;
  totalCashKilos: number;
  totalDebtKilos: number;
  totalCashCollected: number;
  totalDebtCollectibles: number;
  actualCashOnHand: number;
  totalDebtOutstanding: number;
  totalCollectionsReceived: number;
  totalCaretakerCommission: number;
  totalCaretakerDebtCommission: number;
  totalOwnerBaseSales: number;
  totalCustomerGrossSales: number;
  totalExpenses: number;
  netProfitPool: number;
  profitSplit5050: number;
  caretakerTotalEarnings: number;
  ownerTotalNetEarnings: number;
  isReconciled: boolean;
}
