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
import { CreateProjectModal } from '../shared/CreateProjectModal';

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
    isSyncing,
    resetToDefaults,
  } = useOperations();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [speedDialOpen, setSpeedDialOpen] = useState(false);
  const [commandBarOpen, setCommandBarOpen] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showCreateProjectModal, setShowCreateProjectModal] = useState(false);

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
    <div className="min-h-[100dvh] flex flex-col bg-neutral-ground text-neutral-text font-sans pb-16 md:pb-0">
      {/* Offline Status Top Alert */}
      <OfflineBanner isOnline={isOnline} />

      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-neutral-surface border-b border-neutral-border shadow-rest pt-safe">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand & Mobile Hamburger */}
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1.5 text-neutral-muted hover:text-neutral-text min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg flex-shrink-0"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
            </button>

            <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
              {/* Mobile SBB Emblem Icon */}
              <img
                src="/sbb-icon-mark.png"
                alt="SBB"
                className="h-8 w-8 sm:hidden object-contain flex-shrink-0 select-none"
              />
              {/* Desktop SBB Logo */}
              <img
                src="/sbb-logo-tight.png"
                alt="SBB Constructions"
                className="hidden sm:block h-9 sm:h-10 w-auto object-contain select-none transition-transform hover:scale-102 flex-shrink-0"
              />
              <span className="hidden lg:inline-block text-3xs uppercase tracking-widest text-neutral-muted font-bold px-2 py-0.5 bg-neutral-sunk border border-neutral-border rounded-md">
                Operations Platform
              </span>
            </div>
          </div>

          {/* Project & Date Selectors */}
          <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink min-w-0">
            {/* Command Bar Quick Search Button */}
            <button
              type="button"
              onClick={() => setCommandBarOpen(true)}
              className="hidden sm:flex px-2.5 py-1.5 bg-neutral-ground hover:bg-neutral-sunk border border-neutral-border rounded-xl text-xs text-neutral-muted transition-colors min-h-[36px] items-center justify-center gap-2"
              title="Global search (Cmd+K)"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Search</span>
              <kbd className="hidden sm:inline font-mono text-3xs px-1 py-0.5 bg-white border border-neutral-border rounded text-neutral-muted">
                ⌘K
              </kbd>
            </button>

            {/* Live Cloud Status */}
            {isSyncing ? (
              <span className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 text-blue-700 text-3xs font-bold rounded-lg border border-blue-200 animate-pulse">
                <RotateCcw className="w-3 h-3 animate-spin" />
                <span>Syncing Cloud</span>
              </span>
            ) : isOnline ? (
              <span className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 text-3xs font-bold rounded-lg border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Cloud Live</span>
              </span>
            ) : null}

            {/* Create Project Button */}
            <button
              type="button"
              onClick={() => setShowCreateProjectModal(true)}
              className="p-1.5 sm:px-2.5 sm:py-1.5 bg-neutral-ground hover:bg-neutral-sunk border border-neutral-border rounded-lg sm:rounded-xl text-xs font-bold text-neutral-text transition-colors min-h-[34px] min-w-[34px] sm:min-h-[36px] flex items-center justify-center gap-1.5 flex-shrink-0"
              title="Create New Project Site"
            >
              <Plus className="w-4 h-4 text-blue-600 flex-shrink-0" />
              <span className="hidden lg:inline">New Site</span>
            </button>

            {/* Custom Project Selector Dropdown */}
            <div className="w-28 sm:w-56 flex-shrink min-w-0">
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
            <div className="w-auto flex-shrink-0">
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
                className="p-1.5 text-neutral-muted hover:text-neutral-text rounded-lg hover:bg-neutral-sunk transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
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
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setCommandBarOpen(true);
              }}
              className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-semibold bg-neutral-sunk text-neutral-muted mb-2 min-h-[44px]"
            >
              <div className="flex items-center gap-2.5">
                <Search className="w-4 h-4 text-neutral-muted" />
                <span>Quick Search...</span>
              </div>
              <span className="text-2xs font-mono bg-white px-2 py-0.5 rounded border border-neutral-border">Cmd+K</span>
            </button>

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
        <main className="flex-1 py-4 sm:py-6 px-3.5 sm:px-6 overflow-y-auto pb-safe-nav md:pb-6">
          {children}
        </main>
      </div>

      {/* Native Mobile Bottom Navigation (5 core tabs with Safe Area inset) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-neutral-border flex items-center justify-around h-[calc(3.75rem+env(safe-area-inset-bottom,0px))] pb-[env(safe-area-inset-bottom,0px)] px-1 shadow-lift">
        <button
          type="button"
          onClick={() => onTabChange('dashboard')}
          className={`flex flex-col items-center justify-center flex-1 h-full min-h-[48px] active:scale-95 transition-transform ${
            currentTab === 'dashboard' ? 'text-blue-600 font-extrabold' : 'text-neutral-muted'
          }`}
        >
          <LayoutDashboard className={`w-5 h-5 ${currentTab === 'dashboard' ? 'stroke-[2.5px]' : 'stroke-2'}`} />
          <span className="text-3xs mt-1 font-semibold tracking-tight">Overview</span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('labour')}
          className={`flex flex-col items-center justify-center flex-1 h-full min-h-[48px] active:scale-95 transition-transform ${
            currentTab === 'labour' ? 'text-blue-600 font-extrabold' : 'text-neutral-muted'
          }`}
        >
          <Users className={`w-5 h-5 ${currentTab === 'labour' ? 'stroke-[2.5px]' : 'stroke-2'}`} />
          <span className="text-3xs mt-1 font-semibold tracking-tight">Labour</span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('materials')}
          className={`flex flex-col items-center justify-center flex-1 h-full min-h-[48px] active:scale-95 transition-transform ${
            currentTab === 'materials' ? 'text-blue-600 font-extrabold' : 'text-neutral-muted'
          }`}
        >
          <Package className={`w-5 h-5 ${currentTab === 'materials' ? 'stroke-[2.5px]' : 'stroke-2'}`} />
          <span className="text-3xs mt-1 font-semibold tracking-tight">Materials</span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('expenses')}
          className={`flex flex-col items-center justify-center flex-1 h-full min-h-[48px] active:scale-95 transition-transform ${
            currentTab === 'expenses' ? 'text-blue-600 font-extrabold' : 'text-neutral-muted'
          }`}
        >
          <Receipt className={`w-5 h-5 ${currentTab === 'expenses' ? 'stroke-[2.5px]' : 'stroke-2'}`} />
          <span className="text-3xs mt-1 font-semibold tracking-tight">Expenses</span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('reports')}
          className={`flex flex-col items-center justify-center flex-1 h-full min-h-[48px] active:scale-95 transition-transform ${
            currentTab === 'reports' ? 'text-blue-600 font-extrabold' : 'text-neutral-muted'
          }`}
        >
          <FileSpreadsheet className={`w-5 h-5 ${currentTab === 'reports' ? 'stroke-[2.5px]' : 'stroke-2'}`} />
          <span className="text-3xs mt-1 font-semibold tracking-tight">DPR</span>
        </button>
      </nav>

      {/* Floating Speed Dial Action Trigger (Positioned cleanly above safe bottom nav) */}
      <div className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] md:bottom-6 right-4 md:right-6 z-40 flex flex-col items-end">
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

      {/* Quick Create Project Modal */}
      <CreateProjectModal
        isOpen={showCreateProjectModal}
        onClose={() => setShowCreateProjectModal(false)}
      />
    </div>
  );
};
