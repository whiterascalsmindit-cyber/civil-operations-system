import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'md',
}) => {
  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Prevent body scrolling when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const maxWClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          {/* Backdrop with frosted dark cream glass */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 glass-scrim"
          />

          {/* Modal / Native Bottom Sheet Card */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
            className={`relative glass-strong rounded-t-3xl sm:rounded-2xl border-t sm:border border-cream-200/90 shadow-lift w-full ${maxWClasses[maxWidth]} max-h-[92dvh] sm:max-h-[85vh] flex flex-col overflow-hidden z-10 pb-[env(safe-area-inset-bottom,12px)] sm:pb-0`}
          >
            {/* Mobile Grab Pill / Pull Indicator */}
            <div className="sm:hidden pt-3 pb-1 flex justify-center flex-shrink-0 cursor-grab">
              <div className="w-12 h-1 bg-ink/20 rounded-full" />
            </div>

            {/* Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-cream-200/80 bg-cream-50/50 flex items-start justify-between gap-4 flex-shrink-0">
              <div>
                <h3 id="modal-title" className="font-sans font-bold text-xl sm:text-2xl text-neutral-900 leading-tight tracking-tight">
                  {title}
                </h3>
                {subtitle && <p className="eyebrow mt-1">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="text-ink-subtle hover:text-ink p-2 -mr-1 rounded-xl hover:bg-cream-100 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-5 sm:p-6 overflow-y-auto overscroll-contain flex-1 text-ink-body">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
