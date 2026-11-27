import React from 'react';
import { AlertTriangle, AlertCircle, Info } from 'lucide-react';
import { Modal } from './Modal';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  severity?: 'danger' | 'warning' | 'info';
  isLoading?: boolean;
  children?: React.ReactNode;
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm Action',
  cancelLabel = 'Cancel',
  severity = 'warning',
  isLoading = false,
  children,
}) => {
  const icon =
    severity === 'danger' ? (
      <div className="w-10 h-10 rounded-xl bg-bad-soft text-bad-text border border-bad/20 flex items-center justify-center flex-shrink-0">
        <AlertCircle className="w-5 h-5" />
      </div>
    ) : severity === 'warning' ? (
      <div className="w-10 h-10 rounded-xl bg-signal-soft text-signal-text border border-signal/20 flex items-center justify-center flex-shrink-0">
        <AlertTriangle className="w-5 h-5" />
      </div>
    ) : (
      <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-700 border border-brand-200/60 flex items-center justify-center flex-shrink-0">
        <Info className="w-5 h-5" />
      </div>
    );

  const confirmBtnClass =
    severity === 'danger'
      ? 'btn-danger'
      : severity === 'warning'
      ? 'bg-signal hover:opacity-95 text-ink-DEFAULT font-bold'
      : 'btn-primary';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="sm">
      <div className="space-y-4 text-xs">
        <div className="flex items-start gap-3.5">
          {icon}
          <div className="text-ink-body leading-relaxed font-medium pt-1">
            {message}
          </div>
        </div>

        {children}

        <div className="pt-4 border-t border-cream-200/80 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={isLoading}
            onClick={onClose}
            className="btn-secondary min-h-[40px]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`px-5 py-2 rounded-btn font-semibold shadow-raise min-h-[40px] transition duration-150 active:scale-95 flex items-center gap-2 ${confirmBtnClass}`}
          >
            {isLoading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
};
