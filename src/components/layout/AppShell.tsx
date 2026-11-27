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
    { id: 'dashboard', label: 'Overview', sub: 'Site KPIs & Daily Pulse', icon: LayoutDashboard },
    { id: 'labour', label: 'Labour & Shifts', sub: 'Attendance & Overtime', icon: Users },
    { id: 'materials', label: 'Materials & Stock', sub: 'Deliveries & Inventory', icon: Package },
    { id: 'expenses', label: 'Expenses & Cash', sub: 'Petty Cash & Advances', icon: Receipt },
    { id: 'projects', label: 'Projects & Work', sub: 'Milestones & Packages', icon: Briefcase },
    { id: 'reports', label: 'Daily Report (DPR)', sub: 'WhatsApp & Exports', icon: FileSpreadsheet },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-neutral-ground text-neutral-text font-sans pb-16 md:pb-0">
      {/* Offline Status Top Alert */}
      <OfflineBanner isOnline={isOnline} />

      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-neutral-surface border-b border-neutral-border shadow-rest pt-safe">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
          {/* Mobile Header: Crisp SBB Emblem + Active Site Name (Touchable) */}
          <div className="flex md:hidden items-center gap-2.5 min-w-0 flex-1 mr-2">
            <img
              src="/sbb-icon-mark.png"
              alt="SBB"
              className="h-8 w-8 object-contain flex-shrink-0 select-none"
            />
            <button
              type="button"
              onClick={() => setShowProjectSwitcher(true)}
              className="flex flex-col text-left min-w-0 group"
              title="Tap to switch or manage project site"
            >
              <div className="flex items-center gap-1 min-w-0">
                <span className="font-extrabold text-xs sm:text-sm text-neutral-text truncate">
                  {currentProject?.name || 'SBB Balaji Residency'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-neutral-muted flex-shrink-0 group-hover:text-neutral-text transition-colors" />
              </div>
              <span className="text-3xs text-neutral-muted font-medium truncate">
                {currentProject?.location || 'Tirupati, AP'}
              </span>
            </button>
          </div>

          {/* Desktop Left: SBB Brand Logo & App Badge */}
          <div className="hidden md:flex items-center gap-3 flex-shrink-0">
            <img
              src="/sbb-logo-tight.png"
              alt="SBB Constructions"
              className="h-9 sm:h-10 w-auto object-contain select-none transition-transform hover:scale-102 flex-shrink-0"
            />
            <span className="hidden lg:inline-block text-3xs uppercase tracking-widest text-neutral-muted font-bold px-2 py-0.5 bg-neutral-sunk border border-neutral-border rounded-md">
              Operations Platform
            </span>
          </div>

          {/* Right Controls: Desktop full controls, Mobile clean datepicker */}
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            {/* Desktop Command Bar Quick Search */}
            <button
              type="button"
              onClick={() => setCommandBarOpen(true)}
              className="hidden md:flex px-2.5 py-1.5 bg-neutral-ground hover:bg-neutral-sunk border border-neutral-border rounded-xl text-xs text-neutral-muted transition-colors min-h-[36px] items-center justify-center gap-2"
              title="Global search (Cmd+K)"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search</span>
              <kbd className="font-mono text-3xs px-1 py-0.5 bg-white border border-neutral-border rounded text-neutral-muted">
                ⌘K
              </kbd>
            </button>

            {/* Desktop Live Cloud Status */}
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

            {/* Desktop Create Project Button */}
            <button
              type="button"
              onClick={() => setShowCreateProjectModal(true)}
              className="hidden md:flex px-2.5 py-1.5 bg-neutral-ground hover:bg-neutral-sunk border border-neutral-border rounded-xl text-xs font-bold text-neutral-text transition-colors min-h-[36px] items-center justify-center gap-1.5"
              title="Create New Project Site"
            >
              <Plus className="w-4 h-4 text-blue-600 flex-shrink-0" />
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

            {/* Desktop Reset Data Button */}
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

      {/* Mobile Project Switcher Bottom Sheet */}
      <Modal
        isOpen={showProjectSwitcher}
        onClose={() => setShowProjectSwitcher(false)}
        title="Project Sites"
        maxWidth="md"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <span className="text-2xs font-bold uppercase tracking-wider text-neutral-muted">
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
                    className={`w-full p-3.5 rounded-xl border text-left transition-all flex items-center justify-between ${
                      isActive
                        ? 'bg-blue-50/70 border-blue-500 shadow-rest'
                        : 'bg-white border-neutral-border hover:bg-neutral-ground'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Building2 className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-neutral-muted'}`} />
                        <span className="font-extrabold text-sm text-neutral-text truncate">{p.name}</span>
                      </div>
                      <div className="text-xs text-neutral-muted mt-0.5 truncate">
                        {p.code} • {p.location}
                      </div>
                    </div>
                    {isActive && (
                      <span className="text-2xs font-extrabold px-2 py-0.5 rounded-full bg-blue-600 text-white flex-shrink-0">
                        Active
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 border-t border-neutral-border">
            <button
              type="button"
              onClick={() => {
                setShowProjectSwitcher(false);
                setShowCreateProjectModal(true);
              }}
              className="w-full py-2.5 px-4 bg-neutral-dark text-white hover:bg-neutral-800 rounded-xl text-xs font-bold shadow-raise flex items-center justify-center gap-2 min-h-[44px] transition-all"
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
