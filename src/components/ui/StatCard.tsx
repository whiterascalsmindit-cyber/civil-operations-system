import React from 'react';
import { ArrowUpRight } from 'lucide-react';

export type Tone = 'idle' | 'active' | 'attention' | 'done' | 'alert';

const accentBar: Record<Tone, string> = {
  idle: 'bg-neutral-300',
  active: 'bg-blue-600',
  attention: 'bg-amber-500',
  done: 'bg-emerald-600',
  alert: 'bg-rose-500',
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
      className={`bg-white rounded-3xl border border-black/[0.06] shadow-xs p-4 sm:p-5 flex flex-col justify-between transition-all duration-200 hover:border-black/[0.12] ${
        onClick ? 'cursor-pointer active:scale-[0.98]' : ''
      } ${className}`}
    >
      <div className="flex items-start justify-between">
        <span className="text-3xs uppercase font-bold tracking-wider text-neutral-400">{label}</span>
        {onClick ? (
          <ArrowUpRight className="h-4 w-4 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
        ) : (
          <span className={`w-2 h-2 rounded-full ${accentBar[tone]}`} />
        )}
      </div>

      <div className="mt-2.5">
        <div className="font-sans font-bold text-2xl sm:text-3xl lg:text-4xl leading-tight text-neutral-900 tracking-tight tabular-nums break-words">
          {value}
        </div>
        {/* Fieldwork Signature Colored Underline Accent */}
        <div className={`w-12 h-[3px] rounded-full mt-2 ${accentBar[tone]}`} />
      </div>

      {note && <p className="mt-3 text-2xs text-neutral-500 font-medium pt-2 border-t border-black/[0.04]">{note}</p>}
    </div>
  );
}
