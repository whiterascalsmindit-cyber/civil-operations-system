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
      <div className="w-10 h-10 rounded-full bg-red-100 text-red-700 flex items-center justify-center flex-shrink-0">
        <AlertCircle className="w-5 h-5" />
      </div>
    ) : severity === 'warning' ? (
      <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center flex-shrink-0">
        <AlertTriangle className="w-5 h-5" />
      </div>
    ) : (
      <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center flex-shrink-0">
        <Info className="w-5 h-5" />
      </div>
    );

  const confirmBtnClass =
    severity === 'danger'
      ? 'bg-red-600 hover:bg-red-700 text-white'
      : severity === 'warning'
      ? 'bg-amber-600 hover:bg-amber-700 text-white'
      : 'bg-neutral-dark hover:bg-neutral-800 text-white';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="sm">
      <div className="space-y-4 text-xs">
        <div className="flex items-start gap-3">
          {icon}
          <div className="text-neutral-text leading-relaxed font-medium pt-1">
            {message}
          </div>
        </div>

        {children}

        <div className="pt-3 border-t border-neutral-border flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={isLoading}
            onClick={onClose}
            className="px-4 py-2 border border-neutral-border rounded-xl font-semibold text-neutral-muted hover:bg-neutral-sunk min-h-[40px] transition-colors"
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
            className={`px-5 py-2 rounded-xl font-bold shadow-raise min-h-[40px] transition-all active:scale-95 flex items-center gap-2 ${confirmBtnClass}`}
          >
            {isLoading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
};
