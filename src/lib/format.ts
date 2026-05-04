// Localized formatting & parsing for sq-AL.
// Albanians use "." as thousands separator and "," as decimal — same as German.

export const fmtNumber = (n: number, decimals = 0) =>
  new Intl.NumberFormat('sq-AL', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(isFinite(n) ? n : 0);

export const fmtCurrency = (n: number, currency: string, decimals?: number) =>
  new Intl.NumberFormat('sq-AL', {
    style: 'currency',
    currency,
    minimumFractionDigits: decimals ?? (currency === 'ALL' ? 0 : 2),
    maximumFractionDigits: decimals ?? (currency === 'ALL' ? 0 : 2),
  }).format(isFinite(n) ? n : 0);

// Parse "80.000,50" or "80000.5" or "80,000.50" → 80000.5
export const parseLocaleNumber = (s: string | number): number => {
  if (typeof s === 'number') return s;
  if (!s) return 0;
  const cleaned = s.toString().replace(/\s/g, '').replace(/[^\d.,-]/g, '');
  if (!cleaned) return 0;
  // If both . and , present, the LAST one is the decimal.
  const lastDot = cleaned.lastIndexOf('.');
  const lastComma = cleaned.lastIndexOf(',');
  let normalized: string;
  if (lastDot === -1 && lastComma === -1) {
    normalized = cleaned;
  } else if (lastDot > lastComma) {
    // dot is decimal → strip commas
    normalized = cleaned.replace(/,/g, '');
  } else {
    // comma is decimal (sq-AL style) → strip dots, swap comma to dot
    normalized = cleaned.replace(/\./g, '').replace(',', '.');
  }
  // A lone '-', '.', ',' or empty means the user is mid-typing — treat as 0
  if (/^-?[.,]?$/.test(normalized)) return 0;
  const n = parseFloat(normalized);
  return isFinite(n) ? n : 0;
};
