import React from 'react';
import { formatINR, formatCompactINR } from '../../lib/currency';

interface CurrencyDisplayProps {
  paise: number;
  compact?: boolean;
  showDecimals?: boolean;
  className?: string;
  size?: 'sm' | 'base' | 'lg' | 'xl' | '2xl';
}

/**
 * CurrencyDisplay conforming to Design Knowledge Base:
 * "Numerals: tabular for all money, counts, times, quantities. Mandatory."
 * Includes whitespace-nowrap to prevent currency symbol wrapping across lines.
 */
export const CurrencyDisplay: React.FC<CurrencyDisplayProps> = ({
  paise,
  compact = false,
  showDecimals = false,
  className = '',
  size = 'base',
}) => {
  const formatted = compact ? formatCompactINR(paise) : formatINR(paise, showDecimals);

  const sizeClasses: Record<string, string> = {
    sm: 'text-sm font-medium',
    base: 'text-base font-semibold',
    lg: 'text-lg font-bold',
    xl: 'text-xl font-bold',
    '2xl': 'text-2xl font-extrabold',
  };

  return (
    <span
      className={`tabular-nums font-mono tracking-tight text-neutral-text whitespace-nowrap inline-block ${sizeClasses[size] || sizeClasses.base} ${className}`}
    >
      {formatted}
    </span>
  );
};
