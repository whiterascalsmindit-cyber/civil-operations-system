import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Users,
  Package,
  Receipt,
  Briefcase,
  FileSpreadsheet,
  Building2,
  ChevronDown,
  RotateCcw,
  Plus,
  Search,
} from 'lucide-react';
import { useOperations } from '../../hooks/useOperations';
import { OfflineBanner } from '../shared/OfflineBanner';
import { Select } from '../ui/Select';
import { DatePicker } from '../ui/DatePicker';
import { CommandBar } from '../shared/CommandBar';
import { ConfirmationModal } from '../ui/ConfirmationModal';
import { CreateProjectModal } from '../shared/CreateProjectModal';
import { Modal } from '../ui/Modal';
import { Atmosphere } from '../ui/Atmosphere';
import { StatusBadge } from '../ui/StatusBadge';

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
    currentProject,
    currentProjectId,
    setCurrentProject,
    selectedDate,
    setSelectedDate,
    isOnline,
    isSyncing,
    resetToDefaults,
  } = useOperations();

  const [commandBarOpen, setCommandBarOpen] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showCreateProjectModal, setShowCreateProjectModal] = useState(false);
  const [showProjectSwitcher, setShowProjectSwitcher] = useState(false);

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
    { id: 'dashboard', label: 'Overview', sub: 'Site Pulse & DPR', icon: LayoutDashboard },
    { id: 'labour', label: 'Labour', sub: 'Attendance & Wages', icon: Users },
    { id: 'materials', label: 'Materials', sub: 'Stock & Deliveries', icon: Package },
    { id: 'expenses', label: 'Expenses', sub: 'Petty Cash Ledger', icon: Receipt },
    { id: 'reports', label: 'DPR', sub: 'WhatsApp & Exports', icon: FileSpreadsheet },
    { id: 'projects', label: 'Projects', sub: 'Work Packages & Plan', icon: Briefcase },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col font-sans pb-20 md:pb-0 relative selection:bg-brand-100 selection:text-brand-800">
      {/* SBB Calm Cream Atmosphere Ambient Wash */}
      <Atmosphere />

      {/* Offline Status Top Alert */}
      <OfflineBanner isOnline={isOnline} />

      {/* Glass Top Header - Enhanced Mobile & Desktop Command Presence */}
      <header className="sticky top-0 z-30 glass-header border-b border-cream-200/80 shadow-xs pt-safe">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-[82px] sm:h-20 py-2.5 sm:py-0 flex items-center justify-between gap-3">
          {/* Mobile Header: Prominent SBB Emblem + Commanding Project Title */}
          <div className="flex md:hidden items-center gap-3 min-w-0 flex-1 mr-1">
            <div className="w-13 h-13 rounded-2xl bg-white/95 border border-cream-200 shadow-soft flex items-center justify-center p-1.5 flex-shrink-0 ring-1 ring-black/[0.03]">
              <img
                src="/sbb-icon-mark.png"
                alt="SBB"
                className="h-10 w-10 object-contain select-none"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowProjectSwitcher(true)}
              className="flex flex-col text-left min-w-0 group py-0.5"
              title="Tap to switch or manage project site"
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="font-serif font-bold text-lg sm:text-xl text-ink truncate leading-tight tracking-tight group-hover:text-brand-700 transition-colors">
                  {currentProject?.name || 'SBB Balaji Residency'}
                </span>
                <ChevronDown className="w-4 h-4 text-ink-muted flex-shrink-0 group-hover:text-brand-700 transition-colors" />
              </div>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="relative flex h-2 w-2 flex-shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-2xs text-ink-muted font-semibold tracking-wide truncate">
                  {currentProject?.location || 'Tirupati, AP'}
                </span>
                <span className="text-3xs px-1.5 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200/60 rounded font-bold uppercase tracking-wider flex-shrink-0">
                  Live Site
                </span>
              </div>
            </button>
          </div>

          {/* Desktop Left: SBB Brand Logo & Editorial Typography */}
          <div className="hidden md:flex items-center gap-3.5 flex-shrink-0">
            <img
              src="/sbb-logo-tight.png"
              alt="SBB Constructions"
              className="h-10 w-auto object-contain select-none transition-transform hover:scale-102 flex-shrink-0"
            />
            <span className="text-3xs uppercase tracking-widest text-brand-800 font-extrabold px-2.5 py-1 bg-brand-50 border border-brand-200/60 rounded-full">
              Operations Platform
            </span>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            {/* Desktop Command Bar Quick Search */}
            <button
              type="button"
              onClick={() => setCommandBarOpen(true)}
              className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/80 hover:bg-white text-xs font-medium text-ink-body border border-cream-200 shadow-xs transition duration-150 active:scale-[0.98] min-h-[38px]"
              title="Global search (Cmd+K)"
            >
              <Search className="w-3.5 h-3.5 text-ink-muted" />
              <span>Search</span>
              <kbd className="font-mono text-3xs px-1.5 py-0.5 bg-cream-50 border border-cream-200 rounded text-ink-muted">
                ⌘K
              </kbd>
            </button>

            {/* Desktop Cloud Status Badge */}
            <div className="hidden lg:block">
              {isSyncing ? (
                <StatusBadge tone="active" pulse>
                  Syncing Cloud
                </StatusBadge>
              ) : isOnline ? (
                <StatusBadge tone="done">
                  Cloud Live
                </StatusBadge>
              ) : (
                <StatusBadge tone="attention">
                  Offline Mode
                </StatusBadge>
              )}
            </div>

            {/* Desktop Create Project Button */}
            <button
              type="button"
              onClick={() => setShowCreateProjectModal(true)}
              className="btn-primary !min-h-[38px] !px-3.5 !py-1.5 !text-xs hidden md:inline-flex"
              title="Create New Project Site"
            >
              <Plus className="w-4 h-4" />
              <span>New Site</span>
            </button>

            {/* Desktop Project Selector Dropdown */}
            <div className="hidden md:block w-56 flex-shrink-0">
              <Select
                value={currentProjectId}
                onChange={setCurrentProject}
                options={projects.map((p) => ({
                  value: p.id,
                  label: p.name,
                  sublabel: `${p.code} • ${p.location}`,
                  icon: <Building2 className="w-3.5 h-3.5 text-brand-700" />,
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

            {/* Desktop Reset Data Button */}
            <div className="hidden lg:flex items-center gap-1.5 border-l border-cream-200 pl-3">
              <button
                type="button"
                onClick={() => setShowResetConfirm(true)}
                className="p-1.5 text-ink-muted hover:text-ink rounded-xl hover:bg-white/80 transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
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
        <aside className="hidden md:block w-64 py-6 pr-6 flex-shrink-0">
          <nav className="space-y-1.5 sticky top-20">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-left transition-all duration-150 min-h-[48px] active:scale-[0.98] ${
                    isActive
                      ? 'bg-ink text-white shadow-lift'
                      : 'text-ink-body hover:text-ink hover:bg-white/80 border border-transparent hover:border-cream-200'
                  }`}
                >
                  <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-brand-400' : 'text-ink-muted'}`} />
                  <div>
                    <div className="text-xs font-bold leading-tight tracking-tight">{item.label}</div>
                    <div className={`text-3xs font-medium ${isActive ? 'text-white/70' : 'text-ink-muted'}`}>
                      {item.sub}
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Dynamic Content Pane */}
        <main className="flex-1 py-4 sm:py-6 px-3.5 sm:px-6 overflow-y-auto pb-safe-nav md:pb-8">
          {children}
        </main>
      </div>

      {/* Floating Mobile Navigation Dock (design-system_2.md Section 5.6) */}
      <nav className="md:hidden fixed bottom-2.5 left-0 right-0 z-40 pb-[env(safe-area-inset-bottom)] pointer-events-none">
        <div className="mx-auto flex max-w-md justify-center px-2">
          <div className="pointer-events-auto flex items-center gap-0.5 sm:gap-1 rounded-2xl border border-cream-200/90 bg-white/95 p-1 shadow-lift backdrop-blur-md">
            {navItems.map((item) => {
              const active = currentTab === item.id;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`flex min-w-[50px] sm:min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 px-1 text-[9px] sm:text-[10px] font-semibold transition-all duration-150 active:scale-95 ${
                    active
                      ? 'bg-ink text-white shadow-sm font-bold'
                      : 'text-ink-muted hover:text-ink hover:bg-cream-50/70'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${active ? 'stroke-[2.5] text-brand-400' : 'stroke-2'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Mobile Project Switcher Bottom Sheet */}
      <Modal
        isOpen={showProjectSwitcher}
        onClose={() => setShowProjectSwitcher(false)}
        title="Project Sites"
        maxWidth="md"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <span className="eyebrow">
              Active Construction Site
            </span>
            <div className="space-y-2">
              {projects.map((p) => {
                const isActive = p.id === currentProjectId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setCurrentProject(p.id);
                      setShowProjectSwitcher(false);
                    }}
                    className={`w-full p-4 rounded-2xl border text-left transition-all flex items-center justify-between ${
                      isActive
                        ? 'bg-brand-50 border-brand-500 shadow-rest'
                        : 'bg-white border-cream-200 hover:bg-cream-50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Building2 className={`w-4 h-4 ${isActive ? 'text-brand-700' : 'text-ink-muted'}`} />
                        <span className="font-serif font-bold text-base text-ink truncate">{p.name}</span>
                      </div>
                      <div className="text-xs text-ink-muted mt-0.5 truncate">
                        {p.code} • {p.location}
                      </div>
                    </div>
                    {isActive && (
                      <span className="text-2xs font-bold px-2.5 py-0.5 rounded-full bg-brand-700 text-white flex-shrink-0">
                        Active
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 border-t border-cream-200 space-y-2">
            <button
              type="button"
              onClick={() => {
                setShowProjectSwitcher(false);
                onTabChange('projects');
              }}
              className="btn-secondary w-full !py-2.5 !text-xs font-bold flex items-center justify-center gap-2 min-h-[42px]"
            >
              <Briefcase className="w-4 h-4 text-brand-600" />
              <span>Manage Work Packages & Project Plan</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowProjectSwitcher(false);
                setShowCreateProjectModal(true);
              }}
              className="btn-primary w-full !py-3 !text-xs font-bold flex items-center justify-center gap-2 min-h-[44px]"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Project Site</span>
            </button>
          </div>
        </div>
      </Modal>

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
        onConfirm={async () => {
          await resetToDefaults();
          setShowResetConfirm(false);
          window.location.reload();
        }}
        title="Reset Demo Data"
        message="This will reset all labour attendance, stock movements, and expenses back to initial defaults. All local state will be refreshed."
        confirmLabel="Reset Data"
        cancelLabel="Cancel"
      />

      {/* Create New Project Modal */}
      <CreateProjectModal
        isOpen={showCreateProjectModal}
        onClose={() => setShowCreateProjectModal(false)}
      />
    </div>
  );
};
