import React from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}) => {
  return (
    <div className={`flex flex-col items-center justify-center py-12 px-6 text-center ${className}`}>
      <div className="w-14 h-14 rounded-2xl bg-neutral-sunk border border-neutral-border flex items-center justify-center mb-4">
        <Icon className="w-6 h-6 text-neutral-muted" />
      </div>
      <h3 className="text-sm font-bold text-neutral-text mb-1">{title}</h3>
      <p className="text-xs text-neutral-muted max-w-xs leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 px-4 py-2 bg-neutral-dark text-white rounded-xl text-xs font-bold shadow-raise hover:bg-neutral-800 transition-all min-h-[40px]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
