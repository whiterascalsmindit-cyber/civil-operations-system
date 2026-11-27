import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Users,
  Package,
  Receipt,
  ArrowRight,
  UserCheck,
  ArrowDownLeft,
  ArrowUpRight,
  X,
} from 'lucide-react';
import { useOperations } from '../../hooks/useOperations';
import { CurrencyDisplay } from './CurrencyDisplay';

interface CommandBarProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateTab: (tab: string) => void;
}

export const CommandBar: React.FC<CommandBarProps> = ({
  isOpen,
  onClose,
  onNavigateTab,
}) => {
  const { workers, materials, expenses } = useOperations();
  const [query, setQuery] = useState('');

  // Keyboard shortcut listener for Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        // Handled by parent or toggled
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Reset query on open
  useEffect(() => {
    if (isOpen) setQuery('');
  }, [isOpen]);

  // Search results
  const q = query.trim().toLowerCase();

  const matchedWorkers = useMemo(() => {
    if (!q) return [];
    return workers
      .filter(
        (w) =>
          w.fullName.toLowerCase().includes(q) ||
          w.workerCode.toLowerCase().includes(q) ||
          w.categoryName.toLowerCase().includes(q)
      )
      .slice(0, 4);
  }, [workers, q]);

  const matchedMaterials = useMemo(() => {
    if (!q) return [];
    return materials
      .filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.categoryName.toLowerCase().includes(q)
      )
      .slice(0, 4);
  }, [materials, q]);

  const matchedExpenses = useMemo(() => {
    if (!q) return [];
    return expenses
      .filter(
        (e) =>
          e.description.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q) ||
          (e.supplierName && e.supplierName.toLowerCase().includes(q))
      )
      .slice(0, 4);
  }, [expenses, q]);

  const quickActions = [
    { label: 'Mark Labour Attendance', icon: UserCheck, tab: 'labour' },
    { label: 'Receive Material (GRN)', icon: ArrowDownLeft, tab: 'materials' },
    { label: 'Record Material Consumption', icon: ArrowUpRight, tab: 'materials' },
    { label: 'Log Site Expense / Petty Cash', icon: Receipt, tab: 'expenses' },
  ];

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/40 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: -10 }}
          transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-xl bg-neutral-surface rounded-2xl border border-neutral-border shadow-lift overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Search Input Box */}
          <div className="p-3.5 border-b border-neutral-border flex items-center gap-3 bg-neutral-surface">
            <Search className="w-5 h-5 text-neutral-muted flex-shrink-0" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search workers, materials, expenses, or actions... (Esc to close)"
              enterKeyHint="search"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck="false"
              className="flex-1 bg-transparent border-none text-sm font-medium text-neutral-text focus:outline-none placeholder:text-neutral-muted"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="p-1 text-neutral-muted hover:text-neutral-text rounded-md"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-2xs font-mono text-neutral-muted bg-neutral-sunk border border-neutral-border rounded">
              ESC
            </kbd>
          </div>

          {/* Results List */}
          <div className="max-h-96 overflow-y-auto overscroll-contain divide-y divide-neutral-border p-2 text-xs">
            {/* Quick Actions (when query is empty) */}
            {!q && (
              <div className="py-2">
                <div className="px-3 py-1 text-2xs font-bold uppercase tracking-wider text-neutral-muted">
                  Quick Actions
                </div>
                <div className="space-y-1 mt-1">
                  {quickActions.map((action) => (
                    <button
                      key={action.label}
                      type="button"
                      onClick={() => {
                        onNavigateTab(action.tab);
                        onClose();
                      }}
                      className="w-full p-2.5 rounded-xl hover:bg-neutral-ground transition-colors flex items-center justify-between text-left group"
                    >
                      <div className="flex items-center gap-2.5">
                        <action.icon className="w-4 h-4 text-neutral-muted group-hover:text-neutral-text" />
                        <span className="font-semibold text-neutral-text">{action.label}</span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-neutral-muted group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Workers Matches */}
            {matchedWorkers.length > 0 && (
              <div className="py-2">
                <div className="px-3 py-1 text-2xs font-bold uppercase tracking-wider text-neutral-muted flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-blue-600" />
                  <span>Workers</span>
                </div>
                <div className="space-y-1 mt-1">
                  {matchedWorkers.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => {
                        onNavigateTab('labour');
                        onClose();
                      }}
                      className="w-full p-2.5 rounded-xl hover:bg-neutral-ground transition-colors flex items-center justify-between text-left"
                    >
                      <div>
                        <div className="font-bold text-neutral-text">{w.fullName}</div>
                        <div className="text-2xs text-neutral-muted">
                          {w.workerCode} • {w.categoryName} • ₹{(w.dailyWagePaise / 100).toLocaleString('en-IN')}/day
                        </div>
                      </div>
                      <span className="text-2xs font-bold text-blue-600">View Roster →</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Materials Matches */}
            {matchedMaterials.length > 0 && (
              <div className="py-2">
                <div className="px-3 py-1 text-2xs font-bold uppercase tracking-wider text-neutral-muted flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Materials</span>
                </div>
                <div className="space-y-1 mt-1">
                  {matchedMaterials.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        onNavigateTab('materials');
                        onClose();
                      }}
                      className="w-full p-2.5 rounded-xl hover:bg-neutral-ground transition-colors flex items-center justify-between text-left"
                    >
                      <div>
                        <div className="font-bold text-neutral-text">{m.name}</div>
                        <div className="text-2xs text-neutral-muted">
                          {m.categoryName} • Stock: {m.currentStock} {m.uom}
                        </div>
                      </div>
                      <span className="text-2xs font-bold text-emerald-600">Manage Stock →</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Expenses Matches */}
            {matchedExpenses.length > 0 && (
              <div className="py-2">
                <div className="px-3 py-1 text-2xs font-bold uppercase tracking-wider text-neutral-muted flex items-center gap-1.5">
                  <Receipt className="w-3.5 h-3.5 text-purple-600" />
                  <span>Expenses</span>
                </div>
                <div className="space-y-1 mt-1">
                  {matchedExpenses.map((exp) => (
                    <button
                      key={exp.id}
                      type="button"
                      onClick={() => {
                        onNavigateTab('expenses');
                        onClose();
                      }}
                      className="w-full p-2.5 rounded-xl hover:bg-neutral-ground transition-colors flex items-center justify-between text-left"
                    >
                      <div>
                        <div className="font-bold text-neutral-text truncate max-w-xs">{exp.description}</div>
                        <div className="text-2xs text-neutral-muted">
                          {exp.category} • {exp.supplierName || 'Direct'}
                        </div>
                      </div>
                      <div className="text-right font-mono font-bold">
                        <CurrencyDisplay paise={exp.amountPaise} size="sm" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* No matches */}
            {q && matchedWorkers.length === 0 && matchedMaterials.length === 0 && matchedExpenses.length === 0 && (
              <div className="p-8 text-center text-xs text-neutral-muted">
                No results found for &quot;{query}&quot;. Try searching with another name or code.
              </div>
            )}
          </div>

          {/* Footer note */}
          <div className="p-2.5 bg-neutral-sunk border-t border-neutral-border text-center text-3xs text-neutral-muted font-medium">
            Search shortcut: Press <kbd className="font-mono bg-white px-1 py-0.5 rounded border border-neutral-border">Cmd</kbd> + <kbd className="font-mono bg-white px-1 py-0.5 rounded border border-neutral-border">K</kbd> anywhere
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
