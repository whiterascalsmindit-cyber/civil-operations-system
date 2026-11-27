import React from 'react';
import { formatINR, formatCompactINR } from '../../lib/currency';

export interface CurrencyDisplayProps {
  paise: number;
  compact?: boolean;
  showDecimals?: boolean;
  className?: string;
  size?: 'inherit' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl';
}

/**
 * CurrencyDisplay conforming to Design Knowledge Base:
 * "Numerals: tabular for all money, counts, times, quantities. Mandatory."
 * When size="inherit", inherits font-size from parent container (e.g. StatCard or hero heading).
 * Includes whitespace-nowrap to prevent currency symbol wrapping across lines.
 */
export const CurrencyDisplay: React.FC<CurrencyDisplayProps> = ({
  paise,
  compact = false,
  showDecimals = false,
  className = '',
  size = 'inherit',
}) => {
  const formatted = compact ? formatCompactINR(paise) : formatINR(paise, showDecimals);

  const sizeClasses: Record<string, string> = {
    inherit: '',
    sm: 'text-sm font-medium',
    base: 'text-base font-semibold',
    lg: 'text-lg font-bold',
    xl: 'text-xl font-bold',
    '2xl': 'text-2xl font-extrabold',
    '3xl': 'text-3xl sm:text-4xl font-bold tracking-tight',
    '4xl': 'text-4xl sm:text-5xl font-bold tracking-tight',
    '5xl': 'text-5xl sm:text-6xl font-bold tracking-tight',
  };

  const fontClass = className.includes('font-serif')
    ? ''
    : className.includes('font-sans')
    ? ''
    : 'font-mono';

  const colorClass = className.includes('text-') ? '' : 'text-neutral-text';

  return (
    <span
      className={`tabular-nums tracking-tight whitespace-nowrap inline-block ${fontClass} ${colorClass} ${sizeClasses[size] || ''} ${className}`.trim().replace(/\s+/g, ' ')}
    >
      {formatted}
    </span>
  );
};
