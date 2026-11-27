import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard,
  Users,
  Package,
  Receipt,
  Briefcase,
  FileSpreadsheet,
  Building2,
  Menu,
  X,
  RotateCcw,
  Zap,
  Plus,
  Truck,
  Hammer,
  Banknote,
  Search,
} from 'lucide-react';
import { useOperations } from '../../hooks/useOperations';
import { OfflineBanner } from '../shared/OfflineBanner';
import { Select } from '../ui/Select';
import { DatePicker } from '../ui/DatePicker';
import { CommandBar } from '../shared/CommandBar';
import { ConfirmationModal } from '../ui/ConfirmationModal';

interface AppShellProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  currentTab,
  onTabChange,
  children,
}) => {
  const {
    projects,
    currentProjectId,
    setCurrentProject,
    selectedDate,
    setSelectedDate,
    isOnline,
    resetToDefaults,
  } = useOperations();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [speedDialOpen, setSpeedDialOpen] = useState(false);
  const [commandBarOpen, setCommandBarOpen] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandBarOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navItems = [
    { id: 'dashboard', label: 'Overview', sub: 'Site KPIs & Activity', icon: LayoutDashboard },
    { id: 'labour', label: 'Attendance & Shifts', sub: 'Worker Roster & Logs', icon: Users },
    { id: 'materials', label: 'Materials & Stock', sub: 'Receipts & Consumption', icon: Package },
    { id: 'expenses', label: 'Expenses & Advances', sub: 'Petty Cash & Ledger', icon: Receipt },
    { id: 'projects', label: 'Projects & Milestones', sub: 'Work Package Tracking', icon: Briefcase },
    { id: 'reports', label: 'Daily Progress Report', sub: 'Audit DPR & Exports', icon: FileSpreadsheet },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-neutral-ground text-neutral-text font-sans pb-16 md:pb-0">
      {/* Offline Status Top Alert */}
      <OfflineBanner isOnline={isOnline} />

      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-neutral-surface border-b border-neutral-border shadow-rest">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          {/* Brand & Mobile Hamburger */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-neutral-muted hover:text-neutral-text min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            <div className="flex items-center gap-3">
              <img
                src="/sbb-logo-tight.png"
                alt="SBB Constructions"
                className="h-9 sm:h-10 w-auto object-contain select-none transition-transform hover:scale-102"
              />
              <span className="hidden lg:inline-block text-3xs uppercase tracking-widest text-neutral-muted font-bold px-2 py-0.5 bg-neutral-sunk border border-neutral-border rounded-md">
                Operations Platform
              </span>
            </div>
          </div>

          {/* Project & Date Selectors */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Command Bar Quick Search Button */}
            <button
              type="button"
              onClick={() => setCommandBarOpen(true)}
              className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 bg-neutral-ground hover:bg-neutral-sunk border border-neutral-border rounded-xl text-xs text-neutral-muted transition-colors min-h-[36px]"
              title="Global search (Cmd+K)"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Search</span>
              <kbd className="font-mono text-3xs px-1 py-0.5 bg-white border border-neutral-border rounded text-neutral-muted">
                ⌘K
              </kbd>
            </button>

            {/* Custom Project Selector Dropdown */}
            <div className="w-40 sm:w-56">
              <Select
                value={currentProjectId}
                onChange={setCurrentProject}
                options={projects.map((p) => ({
                  value: p.id,
                  label: p.name,
                  sublabel: `${p.code} • ${p.location}`,
                  icon: <Building2 className="w-3.5 h-3.5 text-blue-600" />,
                }))}
                size="sm"
              />
            </div>

            {/* Custom Date Picker Popover */}
            <div className="w-auto">
              <DatePicker
                value={selectedDate}
                onChange={setSelectedDate}
                size="sm"
              />
            </div>

            {/* Reset Data Button */}
            <div className="hidden lg:flex items-center gap-1.5 border-l border-neutral-border pl-3">
              <button
                type="button"
                onClick={() => setShowResetConfirm(true)}
                className="p-1.5 text-neutral-muted hover:text-neutral-text rounded-lg hover:bg-neutral-sunk transition-colors"
                title="Reset local demonstration data"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col md:flex-row">
        {/* Desktop Sidebar Navigation */}
        <aside className="hidden md:block w-60 py-6 pr-6 border-r border-neutral-border flex-shrink-0">
          <nav className="space-y-1.5 sticky top-20">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-tile text-left transition-all min-h-[48px] ${
                    isActive
                      ? 'bg-neutral-text text-white shadow-rest'
                      : 'text-neutral-muted hover:text-neutral-text hover:bg-neutral-sunk'
                  }`}
                >
                  <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-white' : 'text-neutral-muted'}`} />
                  <div>
                    <div className="text-xs font-bold leading-tight">{item.label}</div>
                    <div className={`text-3xs font-medium ${isActive ? 'text-white/70' : 'text-neutral-muted'}`}>
                      {item.sub}
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Mobile Slide-down Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-neutral-surface border-b border-neutral-border p-4 space-y-2 animate-fadeIn">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onTabChange(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold min-h-[48px] ${
                    isActive
                      ? 'bg-neutral-text text-white'
                      : 'text-neutral-muted hover:bg-neutral-sunk'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Dynamic Content Pane */}
        <main className="flex-1 py-6 px-4 sm:px-6 overflow-y-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-neutral-surface border-t border-neutral-border flex items-center justify-around h-16 px-2 shadow-lift">
        <button
          onClick={() => onTabChange('dashboard')}
          className={`flex flex-col items-center justify-center flex-1 h-full min-h-[48px] ${
            currentTab === 'dashboard' ? 'text-blue-600 font-bold' : 'text-neutral-muted'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-2xs mt-1">Home</span>
        </button>

        <button
          onClick={() => onTabChange('labour')}
          className={`flex flex-col items-center justify-center flex-1 h-full min-h-[48px] ${
            currentTab === 'labour' ? 'text-blue-600 font-bold' : 'text-neutral-muted'
          }`}
        >
          <Users className="w-5 h-5" />
          <span className="text-2xs mt-1">Labour</span>
        </button>

        <button
          onClick={() => onTabChange('materials')}
          className={`flex flex-col items-center justify-center flex-1 h-full min-h-[48px] ${
            currentTab === 'materials' ? 'text-blue-600 font-bold' : 'text-neutral-muted'
          }`}
        >
          <Package className="w-5 h-5" />
          <span className="text-2xs mt-1">Materials</span>
        </button>

        <button
          onClick={() => onTabChange('reports')}
          className={`flex flex-col items-center justify-center flex-1 h-full min-h-[48px] ${
            currentTab === 'reports' ? 'text-blue-600 font-bold' : 'text-neutral-muted'
          }`}
        >
          <FileSpreadsheet className="w-5 h-5" />
          <span className="text-2xs mt-1">DPR</span>
        </button>
      </nav>

      {/* Floating Speed Dial Action Trigger (Supervisor Quick Mode) */}
      <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40 flex flex-col items-end">
        <AnimatePresence>
          {speedDialOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 15 }}
              transition={{ type: 'spring', stiffness: 450, damping: 28 }}
              className="mb-3 space-y-2 flex flex-col items-end"
            >
              <button
                type="button"
                onClick={() => {
                  onTabChange('labour');
                  setSpeedDialOpen(false);
                }}
                className="flex items-center gap-2.5 px-3.5 py-2.5 bg-neutral-dark text-white hover:bg-neutral-800 rounded-xl shadow-raise text-xs font-bold transition-all active:scale-95"
              >
                <span>Record Attendance</span>
                <Users className="w-4 h-4 text-emerald-400" />
              </button>

              <button
                type="button"
                onClick={() => {
                  onTabChange('materials');
                  setSpeedDialOpen(false);
                }}
                className="flex items-center gap-2.5 px-3.5 py-2.5 bg-neutral-dark text-white hover:bg-neutral-800 rounded-xl shadow-raise text-xs font-bold transition-all active:scale-95"
              >
                <span>Receive Materials</span>
                <Truck className="w-4 h-4 text-blue-400" />
              </button>

              <button
                type="button"
                onClick={() => {
                  onTabChange('materials');
                  setSpeedDialOpen(false);
                }}
                className="flex items-center gap-2.5 px-3.5 py-2.5 bg-neutral-dark text-white hover:bg-neutral-800 rounded-xl shadow-raise text-xs font-bold transition-all active:scale-95"
              >
                <span>Log Consumption</span>
                <Hammer className="w-4 h-4 text-amber-400" />
              </button>

              <button
                type="button"
                onClick={() => {
                  onTabChange('expenses');
                  setSpeedDialOpen(false);
                }}
                className="flex items-center gap-2.5 px-3.5 py-2.5 bg-neutral-dark text-white hover:bg-neutral-800 rounded-xl shadow-raise text-xs font-bold transition-all active:scale-95"
              >
                <span>Issue Cash Advance</span>
                <Banknote className="w-4 h-4 text-emerald-400" />
              </button>

              <button
                type="button"
                onClick={() => {
                  onTabChange('reports');
                  setSpeedDialOpen(false);
                }}
                className="flex items-center gap-2.5 px-3.5 py-2.5 bg-neutral-dark text-white hover:bg-neutral-800 rounded-xl shadow-raise text-xs font-bold transition-all active:scale-95"
              >
                <span>Generate Daily Report</span>
                <FileSpreadsheet className="w-4 h-4 text-purple-400" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          onClick={() => setSpeedDialOpen(!speedDialOpen)}
          className={`w-14 h-14 rounded-full flex items-center justify-center text-white shadow-lift transition-all ${
            speedDialOpen ? 'bg-neutral-dark rotate-45' : 'bg-blue-600 hover:bg-blue-700'
          }`}
          aria-label="Quick Actions"
          title="Supervisor 1-Tap Speed Dial"
        >
          {speedDialOpen ? <Plus className="w-6 h-6" /> : <Zap className="w-6 h-6 fill-white" />}
        </motion.button>
      </div>

      {/* Global Command Bar Dialog (Cmd+K) */}
      <CommandBar
        isOpen={commandBarOpen}
        onClose={() => setCommandBarOpen(false)}
        onNavigateTab={onTabChange}
      />

      {/* Reset Confirmation Modal */}
      <ConfirmationModal
        isOpen={showResetConfirm}
        onClose={() => setShowResetConfirm(false)}
        onConfirm={() => {
          resetToDefaults();
          setShowResetConfirm(false);
        }}
        title="Reset Local Operational Data"
        message="Are you sure you want to restore default seed data? All locally recorded shifts, material receipts, and cash advances will be reset to default site demonstration state."
        confirmLabel="Reset Site Data"
        cancelLabel="Keep Current Data"
        severity="danger"
      />
    </div>
  );
};
