// Utility for USD to PHP (Philippine Peso ₱) conversions

export const DEFAULT_USD_TO_PHP_RATE = 58.0;

export function usdToPhp(usdAmount: number, rate: number = DEFAULT_USD_TO_PHP_RATE): number {
  return (usdAmount || 0) * rate;
}

export function formatPHP(usdAmount: number, rate: number = DEFAULT_USD_TO_PHP_RATE): string {
  const phpVal = usdToPhp(usdAmount, rate);
  return `₱${phpVal.toLocaleString('en-PH', {
    minimumFractionDigits: phpVal % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatUSD(usdAmount: number): string {
  return `$${(usdAmount || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDualCurrency(usdAmount: number, rate: number = DEFAULT_USD_TO_PHP_RATE): string {
  const usdStr = formatUSD(usdAmount);
  const phpStr = formatPHP(usdAmount, rate);
  return `${usdStr} (${phpStr})`;
}
