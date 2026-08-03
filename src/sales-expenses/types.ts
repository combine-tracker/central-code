export type TransactionType = 'sales' | 'expense';

export type SalesCategory = 'Cash In' | 'Cash Out' | 'Billing Payments' | 'Load';

export type ExpenseCategory = 'Load' | 'Food' | 'Online' | 'Family' | 'Others';

export type CategoryName = SalesCategory | ExpenseCategory | string;

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  type: TransactionType;
  category: CategoryName;
  amount: number;
  description: string;
  time: string; // e.g. "09:30 AM"
  createdAt: string; // ISO string
  updatedAt?: string;
}

export interface CategorySummary {
  category: CategoryName;
  type: TransactionType;
  total: number;
  count: number;
  items: Transaction[];
}

export interface DailySummaryData {
  date: string;
  totalSales: number;
  totalExpenses: number;
  netCashFlow: number;
  salesBreakdown: Record<string, number>;
  expenseBreakdown: Record<string, number>;
  transactions: Transaction[];
}

export type DateFilterPreset = 'today' | 'yesterday' | '7days' | '30days' | 'this_month' | 'last_month' | 'custom';

export interface DeepSearchFilter {
  datePreset: DateFilterPreset;
  startDate: string;
  endDate: string;
  selectedMonth: string; // YYYY-MM
  type: 'all' | 'sales' | 'expense';
  categories: CategoryName[];
  query: string;
  minAmount?: number;
  maxAmount?: number;
}

export interface EWalletBankBalances {
  gcash: number;
  maya: number;
  palawanPay: number;
  goTyme: number;
  seaBank: number;
  savings: number;
  cashOnHand: number;
  customAccounts?: Record<string, number>;
}

export interface CashMonitoringState {
  beginningCashThisYear: number;
  accumulatedSalesOverride?: number | null;
  accumulatedExpensesOverride?: number | null;
  balances: EWalletBankBalances;
  notes?: string;
  lastUpdated?: string;
}

export type LoanType = 'loan_out' | 'loan_in';
export type LoanStatus = 'active' | 'partially_paid' | 'fully_paid';

export interface LoanPayment {
  id: string;
  date: string; // YYYY-MM-DD
  amount: number;
  notes?: string;
  createdAt?: string;
}

export type LoanRepayment = LoanPayment;

export interface LoanRecord {
  id: string;
  borrowerName: string;
  contactNumber?: string;
  principalAmount: number;
  dateBorrowed: string;
  dueDate?: string;
  notes?: string;
  remainingBalance: number;
  totalRepaid: number;
  isPaid: boolean;
  repayments?: LoanRepayment[];

  type?: LoanType;
  counterparty?: string;
  originalAmount?: number;
  remainingAmount?: number;
  date?: string;
  status?: LoanStatus;
  description?: string;
  payments?: LoanPayment[];
  createdAt: string;
  updatedAt?: string;
}

export interface BackupSnapshot {
  id: string;
  timestamp: string;
  version: string;
  itemCount: number;
  data: Transaction[];
}

export interface BackupFileStructure {
  app: string;
  version: string;
  exportDate: string;
  totalTransactions: number;
  transactions: Transaction[];
}

export interface CreditAccount {
  id: string;
  name: string;
  category: 'Atome' | 'PayMaya' | 'CIMB' | 'GCash' | string;
  creditLimit: number;
  payableAmount: number;
  dueDate?: string;
  billingCycle?: string;
  notes?: string;
  color?: string;
  lastUpdated?: string;
}

export interface CreditMonitoringState {
  accounts: CreditAccount[];
  lastUpdated?: string;
}
