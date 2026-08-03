import { SaleEntry, ExpenseEntry, BatchSettlementSummary } from '../types';

export interface LineCalculation {
  caretakerCommissionPerKg: number;
  totalLineCaretakerPrice: number;
  totalLineOwnerPrice: number;
  lineCaretakerCommissionTotal: number;
}

export function calculateLine(
  kilos: number,
  ownerPrice: number,
  caretakerPrice: number,
  paymentStatus: 'CASH' | 'DEBT' = 'CASH'
): LineCalculation {
  const k = Math.max(0, kilos || 0);
  const op = Math.max(0, ownerPrice || 0);

  if (paymentStatus === 'CASH') {
    return {
      caretakerCommissionPerKg: 0,
      totalLineCaretakerPrice: k * op,
      totalLineOwnerPrice: k * op,
      lineCaretakerCommissionTotal: 0,
    };
  } else {
    const cp = Math.max(op, caretakerPrice || op);
    const commPerKg = cp - op;
    return {
      caretakerCommissionPerKg: commPerKg,
      totalLineCaretakerPrice: k * cp,
      totalLineOwnerPrice: k * op,
      lineCaretakerCommissionTotal: k * commPerKg,
    };
  }
}

export function calculateBatchSettlement(
  batchIdOrSales: string | SaleEntry[],
  salesOrExpenses: SaleEntry[] | ExpenseEntry[],
  optionalExpenses?: ExpenseEntry[]
): BatchSettlementSummary {
  let sales: SaleEntry[] = [];
  let expenses: ExpenseEntry[] = [];

  if (typeof batchIdOrSales === 'string') {
    sales = (salesOrExpenses as SaleEntry[]) || [];
    expenses = optionalExpenses || [];
  } else {
    sales = batchIdOrSales || [];
    expenses = (salesOrExpenses as ExpenseEntry[]) || [];
  }

  let totalKilosSold = 0;
  let totalCashKilos = 0;
  let totalDebtKilos = 0;

  let totalCashCollected = 0;
  let totalDebtCollectibles = 0;
  let totalCollectionsReceived = 0;
  let totalDebtOutstanding = 0;

  let totalCaretakerCommission = 0;
  let totalCaretakerDebtCommission = 0;
  let totalOwnerBaseSales = 0;

  sales.forEach((sale) => {
    const k = sale.kilosSold || 0;
    const op = sale.ownerPricePerKg || 0;
    const isDebt = sale.paymentStatus === 'DEBT';
    const cp = isDebt ? Math.max(op, sale.caretakerPricePerKg || op) : op;
    const commPerKg = isDebt ? cp - op : 0;

    totalKilosSold += k;
    totalOwnerBaseSales += k * op;

    if (isDebt) {
      const lineTotal = k * cp;
      const initialPaid = sale.amountPaidToday || 0;
      const extraPaid = (sale.payments || []).reduce((sum, p) => sum + (p.amount || 0), 0);
      const totalPaid = initialPaid + extraPaid;
      const remaining = Math.max(0, lineTotal - totalPaid);

      totalDebtKilos += k;
      totalDebtCollectibles += lineTotal;
      totalCollectionsReceived += totalPaid;
      totalDebtOutstanding += remaining;

      totalCaretakerDebtCommission += k * commPerKg;
      totalCaretakerCommission += k * commPerKg;
    } else {
      totalCashKilos += k;
      totalCashCollected += k * op;
    }
  });

  const actualCashOnHand = totalCashCollected + totalCollectionsReceived;
  const totalCustomerGrossSales = totalCashCollected + totalDebtCollectibles;
  const totalExpenses = expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);
  const netProfitPool = totalOwnerBaseSales - totalExpenses;
  const profitSplit5050 = netProfitPool / 2;

  const caretakerTotalEarnings = profitSplit5050 + totalCaretakerDebtCommission;
  const ownerTotalNetEarnings = profitSplit5050;

  const calculatedSum = caretakerTotalEarnings + ownerTotalNetEarnings + totalExpenses;
  const isReconciled = Math.abs(calculatedSum - totalCustomerGrossSales) < 0.01;

  return {
    totalKilosSold,
    totalCashKilos,
    totalDebtKilos,
    totalCashCollected,
    totalDebtCollectibles,
    actualCashOnHand,
    totalDebtOutstanding,
    totalCollectionsReceived,
    totalCaretakerCommission,
    totalCaretakerDebtCommission,
    totalOwnerBaseSales,
    totalCustomerGrossSales,
    totalExpenses,
    netProfitPool,
    profitSplit5050,
    caretakerTotalEarnings,
    ownerTotalNetEarnings,
    isReconciled,
  };
}

export interface BatchPartSummary {
  part: string;
  totalKilos: number;
}

export interface BatchSummaryBreakdown {
  batchId: string;
  tag: string;
  date: string;
  grossSales: number;
  expenses: number;
  netProfit: number;
  caretakerCommission: number;
  totalKilos: number;
  parts: BatchPartSummary[];
}

export interface CumulativeSettlementSummary {
  totalKilos: number;
  cumulativeGrossSales: number;
  cumulativeExpenses: number;
  cumulativeNetProfitPool: number;
  profitSplit5050: number;
  ownerCash50Percent: number;
  caretakerCash50Percent: number;
  totalCaretakerCommissions: number;
  caretakerTakeHomeCash: number;
  batchBreakdowns: BatchSummaryBreakdown[];
}

export function calculateCumulativeSettlement(
  batches: { id: string; tag: string; date: string }[],
  sales: SaleEntry[],
  expenses: ExpenseEntry[]
): CumulativeSettlementSummary {
  let cumulativeGrossSales = 0;
  let cumulativeExpenses = 0;
  let totalCaretakerCommissions = 0;

  const batchBreakdowns: BatchSummaryBreakdown[] = (batches || []).map((b) => {
    const bSales = sales.filter((s) => s.batchId === b.id);
    const bExpenses = expenses.filter((e) => e.batchId === b.id);

    let bGrossSales = 0;
    let bComm = 0;
    let bKilos = 0;
    const partsMap: Record<string, number> = {};

    bSales.forEach((s) => {
      const k = s.kilosSold || 0;
      const op = s.ownerPricePerKg || 0;
      const isDebt = s.paymentStatus === 'DEBT';
      const cp = isDebt ? Math.max(op, s.caretakerPricePerKg || op) : op;
      const commPerKg = isDebt ? Math.max(0, cp - op) : 0;

      bGrossSales += k * cp;
      bComm += k * commPerKg;
      bKilos += k;

      const part = s.piggyPart || 'Other';
      partsMap[part] = (partsMap[part] || 0) + k;
    });

    const bExpSum = bExpenses.reduce((acc, e) => acc + (e.amount || 0), 0);
    const bNet = bGrossSales - bExpSum;

    cumulativeGrossSales += bGrossSales;
    cumulativeExpenses += bExpSum;
    totalCaretakerCommissions += bComm;

    const parts: BatchPartSummary[] = Object.entries(partsMap).map(([part, totalKilos]) => ({
      part,
      totalKilos,
    }));

    return {
      batchId: b.id,
      tag: b.tag,
      date: b.date,
      grossSales: bGrossSales,
      expenses: bExpSum,
      netProfit: bNet,
      caretakerCommission: bComm,
      totalKilos: bKilos,
      parts,
    };
  });

  // Handle sales without assigned batch
  const unassignedSales = sales.filter((s) => !batches.some((b) => b.id === s.batchId));
  if (unassignedSales.length > 0) {
    unassignedSales.forEach((s) => {
      const k = s.kilosSold || 0;
      const op = s.ownerPricePerKg || 0;
      const isDebt = s.paymentStatus === 'DEBT';
      const cp = isDebt ? Math.max(op, s.caretakerPricePerKg || op) : op;
      const commPerKg = isDebt ? Math.max(0, cp - op) : 0;

      cumulativeGrossSales += k * cp;
      totalCaretakerCommissions += k * commPerKg;
    });
  }

  // Handle expenses without assigned batch
  const unassignedExpenses = expenses.filter((e) => !batches.some((b) => b.id === e.batchId));
  if (unassignedExpenses.length > 0) {
    unassignedExpenses.forEach((e) => {
      cumulativeExpenses += e.amount || 0;
    });
  }

  const totalKilos = sales.reduce((sum, s) => sum + (s.kilosSold || 0), 0);
  const cumulativeNetProfitPool = Math.max(0, cumulativeGrossSales - cumulativeExpenses);
  const profitSplit5050 = cumulativeNetProfitPool / 2;
  const ownerCash50Percent = profitSplit5050;
  const caretakerCash50Percent = profitSplit5050;
  const caretakerTakeHomeCash = caretakerCash50Percent + totalCaretakerCommissions;

  return {
    totalKilos,
    cumulativeGrossSales,
    cumulativeExpenses,
    cumulativeNetProfitPool,
    profitSplit5050,
    ownerCash50Percent,
    caretakerCash50Percent,
    totalCaretakerCommissions,
    caretakerTakeHomeCash,
    batchBreakdowns,
  };
}
