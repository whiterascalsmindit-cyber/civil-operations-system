import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Circle } from 'lucide-react';

export type Tone = 'idle' | 'active' | 'attention' | 'done' | 'alert';

const tones: Record<Tone, string> = {
  idle: 'bg-ink/5 text-ink-muted border border-ink/10',
  active: 'bg-brand-50 text-brand-800 border border-brand-200/60',
  attention: 'bg-signal-soft text-signal-text border border-signal/20',
  done: 'bg-good-soft text-good-text border border-good/20',
  alert: 'bg-bad-soft text-bad-text border border-bad/20',
};

const icons = {
  idle: Circle,
  active: Circle,
  attention: AlertTriangle,
  done: CheckCircle2,
  alert: XCircle,
};

export function StatusBadge({
  tone = 'idle',
  children,
  pulse = false,
  className = '',
}: {
  tone?: Tone;
  children: React.ReactNode;
  pulse?: boolean;
  className?: string;
}) {
  const Icon = icons[tone] || icons.idle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-2xs sm:text-xs font-semibold ${tones[tone]} ${className}`}
    >
      {tone === 'active' ? (
        <span className="relative flex h-2 w-2">
          {pulse && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-60" />
          )}
          <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
        </span>
      ) : (
        <Icon className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" aria-hidden="true" />
      )}
      {children}
    </span>
  );
}
