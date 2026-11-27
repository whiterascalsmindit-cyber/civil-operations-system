import React from 'react';

export type StatusTone = 'idle' | 'active' | 'attention' | 'done' | 'alert';

interface StatusPillProps {
  tone: StatusTone;
  label: string;
  count?: number;
  className?: string;
  size?: 'sm' | 'md';
}

/**
 * StatusPill implementing Design Knowledge Base Part 1 Rule 3:
 * "Five status tones, one vocabulary: idle / active / attention / done / alert.
 * Lookups for status must never throw; unknown maps to idle."
 */
export const StatusPill: React.FC<StatusPillProps> = ({
  tone = 'idle',
  label,
  count,
  className = '',
  size = 'md',
}) => {
  const toneStyles: Record<StatusTone, string> = {
    idle: 'bg-tone-idle-bg text-tone-idle-text border-tone-idle-border',
    active: 'bg-tone-active-bg text-tone-active-text border-tone-active-border',
    attention: 'bg-tone-attention-bg text-tone-attention-text border-tone-attention-border',
    done: 'bg-tone-done-bg text-tone-done-text border-tone-done-border',
    alert: 'bg-tone-alert-bg text-tone-alert-text border-tone-alert-border',
  };

  const currentStyle = toneStyles[tone] || toneStyles.idle;
  const padding = size === 'sm' ? 'px-2 py-0.5 text-2xs' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider rounded-pill border ${padding} ${currentStyle} ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      <span>{label}</span>
      {count !== undefined && (
        <span className="font-bold tabular-nums ml-0.5">({count})</span>
      )}
    </span>
  );
};
