import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard,
  Users,
  Package,
  Receipt,
  Briefcase,
  FileSpreadsheet,
  Building2,
  Calendar,
  Menu,
  X,
  PlayCircle,
  RotateCcw,
  Zap,
  Plus,
  Truck,
  Hammer,
  Banknote,
} from 'lucide-react';
import { useOperations } from '../../hooks/useOperations';
import { OfflineBanner } from '../shared/OfflineBanner';
import { ToastContainer } from '../shared/Toast';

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
    runExact84HourScenario,
    runExactCementStockTest,
    resetToDefaults,
    toasts,
    dismissToast,
  } = useOperations();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [speedDialOpen, setSpeedDialOpen] = useState(false);
  const [scenarioBanner, setScenarioBanner] = useState<string | null>(null);

  const navItems = [
    { id: 'dashboard', label: 'Overview', sub: 'Site Dashboard', icon: LayoutDashboard },
    { id: 'labour', label: 'Attendance (Haazri)', sub: 'Workers & Shifts', icon: Users },
    { id: 'materials', label: 'Materials (Maal)', sub: 'Stock In & Used', icon: Package },
    { id: 'expenses', label: 'Kharcha & Cash', sub: 'Expenses & Advances', icon: Receipt },
    { id: 'projects', label: 'Sites & Work', sub: 'Project Milestones', icon: Briefcase },
    { id: 'reports', label: 'Daily Diary & DPR', sub: 'WhatsApp & Print', icon: FileSpreadsheet },
  ];

  const handleRun84HourTest = () => {
    try {
      const res = runExact84HourScenario();
      setScenarioBanner(
        `SUCCESS: 84-Hour Labour Scenario Verified! (6 workers @ 6h = 36h, 4 workers @ 12h = 48h. Total = ${res.totalHours} hrs).`
      );
      setTimeout(() => setScenarioBanner(null), 8000);
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleRunCementTest = () => {
    try {
      const res = runExactCementStockTest();
      setScenarioBanner(
        `SUCCESS: Cement Inventory Test Passed! (Opening: 0 + Received: ${res.receivedQty} - Consumed: ${res.consumedQty} = Closing: ${res.closingStock} bags in Stock Ledger).`
      );
      setTimeout(() => setScenarioBanner(null), 8000);
    } catch (e: any) {
      alert(e.message);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-neutral-ground text-neutral-text font-sans pb-16 md:pb-0">
      {/* Offline Status Top Alert */}
      <OfflineBanner isOnline={isOnline} />

      {/* Test Scenario Quick Banner if triggered */}
      {scenarioBanner && (
        <div className="bg-emerald-600 text-white px-4 py-2.5 text-xs font-semibold flex items-center justify-between shadow-raise animate-fadeIn">
          <div className="flex items-center gap-2 max-w-7xl mx-auto w-full">
            <span className="bg-white/20 px-2 py-0.5 rounded text-2xs uppercase tracking-wider">
              Verification Engine
            </span>
            <span>{scenarioBanner}</span>
            <button
              onClick={() => setScenarioBanner(null)}
              className="ml-auto text-white hover:text-emerald-100 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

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

            <div className="flex items-center gap-2.5">
              <img
                src="/sbb-logo.png"
                alt="SBB Constructions"
                className="w-10 h-10 object-contain rounded-xl p-0.5 bg-white border border-neutral-border shadow-sm flex-shrink-0"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-base tracking-tight text-neutral-text">
                    SBB Constructions
                  </span>
                  <span className="hidden sm:inline-block text-2xs uppercase tracking-widest text-emerald-800 bg-emerald-50 border border-emerald-300 px-1.5 py-0.5 rounded-full font-bold">
                    Site Ops
                  </span>
                </div>
                <div className="text-2xs text-neutral-muted hidden sm:block font-medium">
                  Civil Project Operations System
                </div>
              </div>
            </div>
          </div>

          {/* Project & Date Selectors */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Global Project Dropdown */}
            <div className="flex items-center gap-1.5 bg-neutral-sunk px-3 py-1.5 rounded-xl border border-neutral-border">
              <Building2 className="w-4 h-4 text-neutral-muted hidden sm:block" />
              <select
                value={currentProjectId}
                onChange={(e) => setCurrentProject(e.target.value)}
                className="bg-transparent text-xs font-semibold text-neutral-text focus:outline-none cursor-pointer max-w-[150px] sm:max-w-[240px] truncate"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Picker */}
            <div className="flex items-center gap-1.5 bg-neutral-sunk px-3 py-1.5 rounded-xl border border-neutral-border">
              <Calendar className="w-4 h-4 text-neutral-muted hidden sm:block" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-transparent text-xs font-semibold text-neutral-text focus:outline-none cursor-pointer tabular-nums"
              />
            </div>

            {/* Verification Scenario Runner Menu */}
            <div className="hidden lg:flex items-center gap-1.5 border-l border-neutral-border pl-3">
              <button
                type="button"
                onClick={handleRun84HourTest}
                className="px-2.5 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all"
                title="Execute 84-Hour Labour Scenario (10 workers, 6 leave at 2 PM, 4 leave at 8 PM)"
              >
                <PlayCircle className="w-3.5 h-3.5" />
                Run 84h Test
              </button>

              <button
                type="button"
                onClick={handleRunCementTest}
                className="px-2.5 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all"
                title="Execute 100-35=65 Cement Stock Test"
              >
                <PlayCircle className="w-3.5 h-3.5" />
                Run 100-35=65 Test
              </button>

              <button
                type="button"
                onClick={resetToDefaults}
                className="p-1.5 text-neutral-muted hover:text-neutral-text rounded-lg hover:bg-neutral-sunk"
                title="Reset to default seed data"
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

            {/* Verification Tools Box */}
            <div className="mt-8 pt-4 border-t border-neutral-border text-xs text-neutral-muted">
              <div className="font-bold uppercase tracking-wider text-2xs mb-2 text-neutral-muted">
                Mandatory Verifications
              </div>
              <div className="space-y-1.5">
                <button
                  onClick={handleRun84HourTest}
                  className="w-full text-left px-2.5 py-2 rounded-lg bg-blue-50/60 hover:bg-blue-100 text-blue-900 font-medium text-2xs border border-blue-200/60 flex items-center justify-between"
                >
                  <span>1. Labour 84h Shift</span>
                  <span className="font-bold tabular-nums">84 hrs</span>
                </button>

                <button
                  onClick={handleRunCementTest}
                  className="w-full text-left px-2.5 py-2 rounded-lg bg-emerald-50/60 hover:bg-emerald-100 text-emerald-900 font-medium text-2xs border border-emerald-200/60 flex items-center justify-between"
                >
                  <span>2. Stock Reconciliation</span>
                  <span className="font-bold tabular-nums">65 bags</span>
                </button>
              </div>
            </div>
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

            <div className="pt-3 border-t border-neutral-border flex gap-2">
              <button
                onClick={() => {
                  handleRun84HourTest();
                  setMobileMenuOpen(false);
                }}
                className="flex-1 py-2.5 bg-blue-50 text-blue-700 rounded-lg text-xs font-semibold text-center"
              >
                Run 84h Test
              </button>
              <button
                onClick={() => {
                  handleRunCementTest();
                  setMobileMenuOpen(false);
                }}
                className="flex-1 py-2.5 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-semibold text-center"
              >
                Run 65 Bags Test
              </button>
            </div>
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
                <span>1-Tap Attendance (Haazri)</span>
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
                <span>Truck Arrived (Maal In)</span>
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
                <span>Material Used (Maal Laga)</span>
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
                <span>Give Kharcha (Cash Advance)</span>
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
                <span>WhatsApp DPR Report</span>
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

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};
