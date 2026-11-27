/**
 * Indian Rupee (INR) Exact Currency Utility
 * 
 * Rules:
 * - All currency internally stored as exact integer Paise (1 Rupee = 100 Paise).
 * - Never perform financial arithmetic with floating-point numbers.
 * - Formats numbers following the Indian Numbering System:
 *   e.g., ₹ 1,50,000 (1.5 Lakh), ₹ 1,00,00,000 (1 Crore).
 * - Always uses tabular numerals for UI alignment.
 */

export function rupeesToPaise(rupees: number | string): number {
  if (typeof rupees === 'string') {
    const cleaned = rupees.replace(/[^0-9.-]/g, '');
    rupees = parseFloat(cleaned) || 0;
  }
  return Math.round(rupees * 100);
}

export function paiseToRupees(paise: number): number {
  return paise / 100;
}

/**
 * Format integer paise into standard Indian Rupee string: e.g. "₹ 1,50,000" or "₹ 1,50,000.50"
 */
export function formatINR(paise: number, showDecimals: boolean = false): string {
  if (isNaN(paise) || paise === null || paise === undefined) {
    return '₹ 0';
  }

  const isNegative = paise < 0;
  const absPaise = Math.abs(paise);
  const rupeesPart = Math.floor(absPaise / 100);
  const paisePart = absPaise % 100;

  // Format integer part using Indian numbering system
  const rupeeString = rupeesPart.toString();
  let formattedRupees = '';

  if (rupeeString.length <= 3) {
    formattedRupees = rupeeString;
  } else {
    const lastThree = rupeeString.substring(rupeeString.length - 3);
    const otherNumbers = rupeeString.substring(0, rupeeString.length - 3);
    const formattedOthers = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    formattedRupees = `${formattedOthers},${lastThree}`;
  }

  let result = `₹ ${isNegative ? '-' : ''}${formattedRupees}`;
  if (showDecimals || paisePart > 0) {
    result += `.${paisePart.toString().padStart(2, '0')}`;
  }

  return result;
}

/**
 * Compact format for badges and mobile screens (e.g., ₹ 4.5 L, ₹ 2.1 Cr)
 */
export function formatCompactINR(paise: number): string {
  const rupees = paise / 100;
  const abs = Math.abs(rupees);
  const isNeg = rupees < 0;
  const sign = isNeg ? '-' : '';

  if (abs >= 10000000) {
    // Crores
    const cr = (abs / 10000000).toFixed(2);
    return `₹ ${sign}${cr} Cr`;
  } else if (abs >= 100000) {
    // Lakhs
    const lakh = (abs / 100000).toFixed(2);
    return `₹ ${sign}${lakh} L`;
  } else if (abs >= 1000) {
    const k = (abs / 1000).toFixed(1);
    return `₹ ${sign}${k} k`;
  }
  return formatINR(paise, false);
}
