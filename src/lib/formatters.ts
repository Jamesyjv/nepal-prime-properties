/**
 * Nepali / South Asian numbering system formatter.
 * Groups last 3 digits, then groups by 2s (e.g., 1,00,000 or 50,00,000).
 */
export function formatNPR(amount: number | null | undefined, showPrefix = true): string {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return showPrefix ? "NPR 0" : "0";
  }

  const isNegative = amount < 0;
  const absAmount = Math.abs(Math.round(amount));

  const str = absAmount.toString();
  let result = "";

  if (str.length <= 3) {
    result = str;
  } else {
    // Last 3 digits
    const lastThree = str.substring(str.length - 3);
    const remaining = str.substring(0, str.length - 3);

    // Group remaining by 2 digits from right to left
    const formattedRemaining = remaining.replace(/\B(?=(\d{2})+(?!\d))/g, ",");
    result = `${formattedRemaining},${lastThree}`;
  }

  const prefix = showPrefix ? "NPR " : "";
  return `${isNegative ? "-" : ""}${prefix}${result}`;
}

/**
 * Human readable Lakh / Crore format (e.g. 50 Lakh, 1.2 Crore)
 */
export function formatNPRShort(amount: number | null | undefined): string {
  if (!amount || isNaN(amount)) return "NPR 0";
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";

  if (abs >= 10000000) {
    const crores = abs / 10000000;
    return `${sign}NPR ${crores % 1 === 0 ? crores : crores.toFixed(2)} Cr`;
  }
  if (abs >= 100000) {
    const lakhs = abs / 100000;
    return `${sign}NPR ${lakhs % 1 === 0 ? lakhs : lakhs.toFixed(2)} Lakh`;
  }
  if (abs >= 1000) {
    const k = abs / 1000;
    return `${sign}NPR ${k % 1 === 0 ? k : k.toFixed(1)}k`;
  }
  return `${sign}NPR ${abs}`;
}

/**
 * Ropani-Aana-Paisa-Daam (RAPD) conversion constants:
 * 1 Ropani = 16 Aana = 5476 sq ft
 * 1 Aana = 4 Paisa = 342.25 sq ft
 * 1 Paisa = 4 Daam = 85.5625 sq ft
 * 1 Daam = 21.390625 sq ft
 */
export const SQFT_PER_ROPANI = 5476;
export const SQFT_PER_AANA = 342.25;
export const SQFT_PER_PAISA = 85.5625;
export const SQFT_PER_DAAM = 21.390625;

export function rapdToSqft(
  ropani = 0,
  aana = 0,
  paisa = 0,
  daam = 0
): number {
  const sqft =
    (Number(ropani) || 0) * SQFT_PER_ROPANI +
    (Number(aana) || 0) * SQFT_PER_AANA +
    (Number(paisa) || 0) * SQFT_PER_PAISA +
    (Number(daam) || 0) * SQFT_PER_DAAM;
  return Math.round(sqft * 100) / 100;
}

export function sqftToRapd(sqft: number): {
  ropani: number;
  aana: number;
  paisa: number;
  daam: number;
} {
  if (!sqft || sqft <= 0) {
    return { ropani: 0, aana: 0, paisa: 0, daam: 0 };
  }

  let rem = sqft;
  const ropani = Math.floor(rem / SQFT_PER_ROPANI);
  rem %= SQFT_PER_ROPANI;

  const aana = Math.floor(rem / SQFT_PER_AANA);
  rem %= SQFT_PER_AANA;

  const paisa = Math.floor(rem / SQFT_PER_PAISA);
  rem %= SQFT_PER_PAISA;

  const daam = Math.round((rem / SQFT_PER_DAAM) * 10) / 10;

  return { ropani, aana, paisa, daam };
}

export function formatAreaDisplay(
  unit: 'rapd' | 'sqft',
  r = 0,
  a = 0,
  p = 0,
  d = 0,
  sqft = 0
): string {
  if (unit === 'sqft') {
    const totalSqft = sqft || rapdToSqft(r, a, p, d);
    return `${Math.round(totalSqft).toLocaleString()} sq ft`;
  }
  // Standard Nepali shorthand: R-A-P-D
  return `${r}-${a}-${p}-${d} (${Math.round(sqft || rapdToSqft(r, a, p, d)).toLocaleString()} sq ft)`;
}

export function formatDate(dateString?: string): string {
  if (!dateString) return "—";
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return dateString;
  }
}

export function formatDateTime(dateString?: string): string {
  if (!dateString) return "—";
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return dateString;
  }
}

export function isOverdue(dateString?: string): boolean {
  if (!dateString) return false;
  const target = new Date(dateString);
  if (isNaN(target.getTime())) return false;
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);

  return target.getTime() < today.getTime();
}

export function isToday(dateString?: string): boolean {
  if (!dateString) return false;
  const target = new Date(dateString);
  if (isNaN(target.getTime())) return false;
  
  const today = new Date();
  return (
    target.getFullYear() === today.getFullYear() &&
    target.getMonth() === today.getMonth() &&
    target.getDate() === today.getDate()
  );
}

/**
 * Returns today's date in local YYYY-MM-DD format for date pickers.
 */
export function getTodayDateString(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
