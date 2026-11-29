import React from 'react';
import { ArrowUpRight } from 'lucide-react';

export type Tone = 'idle' | 'active' | 'attention' | 'done' | 'alert';

const accentBar: Record<Tone, string> = {
  idle: 'bg-ink/20',
  active: 'bg-brand-500',
  attention: 'bg-signal',
  done: 'bg-good',
  alert: 'bg-bad',
};

interface StatCardProps {
  label: string;
  value: React.ReactNode;
  note?: string;
  tone?: Tone;
  onClick?: () => void;
  className?: string;
}

export function StatCard({
  label,
  value,
  note,
  tone = 'idle',
  onClick,
  className = '',
}: StatCardProps) {
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onClick={onClick}
      className={`card spot relative flex flex-col justify-between overflow-hidden p-4 sm:p-5 transition duration-200 hover:-translate-y-0.5 ${
        onClick ? 'cursor-pointer active:scale-[0.98]' : ''
      } ${className}`}
    >
      {/* Semantic Left Accent Ribbon */}
      <span
        className={`absolute inset-y-4 sm:inset-y-5 left-0 w-1.5 rounded-r-full ${accentBar[tone]}`}
        aria-hidden="true"
      />

      <div className="flex items-start justify-between">
        <span className="eyebrow">{label}</span>
        {onClick && (
          <ArrowUpRight className="h-4 w-4 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
        )}
      </div>

      <div className="mt-2.5 sm:mt-3 font-sans font-bold text-2xl sm:text-3xl lg:text-4xl leading-tight text-neutral-900 tracking-tight tabular-nums break-words">
        {value}
      </div>

      {note && <p className="mt-2 text-2xs sm:text-xs text-neutral-500 font-medium">{note}</p>}
    </div>
  );
}
