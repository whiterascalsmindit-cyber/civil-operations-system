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
  Bell,
  Languages,
} from 'lucide-react';
import { useOperations } from '../../hooks/useOperations';
import { useI18n, SupportedLocale } from '../../lib/i18n';
import {
  requestNotificationPermission,
  sendOperationalNotification,
  setupDailyShiftCloseReminder,
} from '../../lib/notifications';
import { OfflineBanner } from '../shared/OfflineBanner';
import { Select } from '../ui/Select';
import { DatePicker } from '../ui/DatePicker';
import { CommandBar } from '../shared/CommandBar';
import { ConfirmationModal } from '../ui/ConfirmationModal';
import { CreateProjectModal } from '../shared/CreateProjectModal';
import { Modal } from '../ui/Modal';
import { Atmosphere } from '../ui/Atmosphere';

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
    addToast,
  } = useOperations();

  const { locale, setLocale, t } = useI18n();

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

  useEffect(() => {
    const cleanup = setupDailyShiftCloseReminder(() => {
      addToast({
        type: 'info',
        title: '5:00 PM Shift Close Alert',
        message: 'Daily shift conclusion: Please finalize attendance and generate DPR.',
      });
    });
    return cleanup;
  }, [addToast]);

  const navItems = [
    { id: 'dashboard', label: t.navOverview, sub: t.navOverviewSub, icon: LayoutDashboard },
    { id: 'labour', label: t.navLabour, sub: t.navLabourSub, icon: Users },
    { id: 'materials', label: t.navMaterials, sub: t.navMaterialsSub, icon: Package },
    { id: 'expenses', label: t.navExpenses, sub: t.navExpensesSub, icon: Receipt },
    { id: 'reports', label: t.navDPR, sub: t.navDPRSub, icon: FileSpreadsheet },
    { id: 'projects', label: t.navProjects, sub: t.navProjectsSub, icon: Briefcase },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col font-sans pb-20 md:pb-0 relative selection:bg-brand-100 selection:text-brand-800">
      {/* SBB Calm Cream Atmosphere Ambient Wash */}
      <Atmosphere />

      {/* Offline Status Top Alert */}
      <OfflineBanner isOnline={isOnline} />

      {/* Glass Top Header - Planex & Apple Design Floating Command Architecture */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-2xl border-b border-black/[0.06] shadow-xs pt-safe">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-[72px] sm:h-20 py-2 sm:py-0 flex items-center justify-between gap-3">
          {/* Mobile Header: Prominent SBB Emblem + Commanding Project Title */}
          <div className="flex md:hidden items-center gap-3 min-w-0 flex-1 mr-1">
            <div className="w-11 h-11 rounded-2xl bg-white border border-black/[0.08] shadow-xs flex items-center justify-center p-1.5 flex-shrink-0">
              <img
                src="/sbb-icon-mark.png"
                alt="SBB"
                className="h-7 w-7 object-contain select-none"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowProjectSwitcher(true)}
              className="flex flex-col text-left min-w-0 group py-0.5"
              title="Tap to switch or manage project site"
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="font-sans font-bold text-sm sm:text-base text-neutral-900 truncate leading-tight tracking-tight group-hover:text-neutral-700 transition-colors">
                  {currentProject?.name || 'SBB Balaji Residency'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0" />
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="relative flex h-2 w-2 flex-shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-3xs px-1.5 py-0.2 bg-emerald-50 text-emerald-800 border border-emerald-200/60 rounded-full font-semibold uppercase tracking-wider flex-shrink-0">
                  Live Site
                </span>
                <span className="text-2xs text-neutral-500 font-medium truncate">
                  {currentProject?.code || 'SBB-01'}
                </span>
              </div>
            </button>
          </div>

          {/* Desktop Left: SBB Brand Logo & Integrated Pill Search Bar */}
          <div className="hidden md:flex items-center gap-4 flex-shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-white border border-black/[0.08] shadow-xs flex items-center justify-center p-1.5">
                <img
                  src="/sbb-icon-mark.png"
                  alt="SBB"
                  className="h-6 w-6 object-contain select-none"
                />
              </div>
              <div>
                <span className="font-bold text-base text-neutral-900 tracking-tight block leading-none">
                  SBB CivilOS
                </span>
                <span className="text-3xs font-medium text-neutral-400 tracking-wider uppercase mt-0.5 block">
                  Enterprise Ops
                </span>
              </div>
            </div>

            {/* Planex Pill Search Input */}
            <button
              type="button"
              onClick={() => setCommandBarOpen(true)}
              className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-neutral-100/80 hover:bg-white text-xs font-medium text-neutral-500 border border-black/[0.05] shadow-xs hover:border-black/[0.12] transition-all duration-150 active:scale-[0.98] w-64 lg:w-72"
              title="Global search (Cmd+K)"
            >
              <Search className="w-3.5 h-3.5 text-neutral-400" />
              <span className="truncate">Search projects, tasks, muster...</span>
              <kbd className="font-mono text-3xs px-1.5 py-0.5 bg-white border border-black/[0.08] rounded-md text-neutral-400 shadow-2xs ml-auto">
                ⌘K
              </kbd>
            </button>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-2.5 flex-shrink-0">
            {/* Mobile Language Quick Switcher */}
            <button
              type="button"
              onClick={() => {
                const nextLocale: SupportedLocale = locale === 'en' ? 'te' : locale === 'te' ? 'hi' : 'en';
                setLocale(nextLocale);
                addToast({
                  type: 'info',
                  title: 'Language Switched',
                  message: nextLocale === 'en' ? 'Switched to English' : nextLocale === 'te' ? 'తెలుగు లోకి మార్చబడింది' : 'हिन्दी में बदला गया',
                });
              }}
              className="md:hidden px-2.5 py-1 rounded-full bg-white border border-black/[0.08] text-3xs font-bold text-neutral-900 shadow-xs flex items-center gap-1 min-h-[34px] active:scale-95"
              title="Toggle Language (EN / తెలుగు / हिन्दी)"
            >
              <Languages className="w-3.5 h-3.5 text-brand-700" />
              <span>{locale === 'en' ? 'EN' : locale === 'te' ? 'తెలుగు' : 'हिन्दी'}</span>
            </button>

            {/* Desktop Project Selector Dropdown */}
            <div className="hidden md:block w-52 flex-shrink-0">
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

            {/* Multi-Language Segmented Switcher */}
            <div className="hidden lg:flex items-center rounded-full bg-neutral-100/90 p-0.5 border border-black/[0.06] shadow-2xs">
              {(['en', 'te', 'hi'] as SupportedLocale[]).map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setLocale(loc)}
                  className={`px-2.5 py-1 text-3xs font-bold rounded-full transition-all ${
                    locale === loc
                      ? 'bg-neutral-900 text-white shadow-xs'
                      : 'text-neutral-500 hover:text-neutral-900'
                  }`}
                  title={`Switch interface to ${loc === 'en' ? 'English' : loc === 'te' ? 'తెలుగు (Telugu)' : 'हिन्दी (Hindi)'}`}
                >
                  {loc === 'en' ? 'EN' : loc === 'te' ? 'తెలుగు' : 'हिन्दी'}
                </button>
              ))}
            </div>

            {/* Daily 5:00 PM Shift Close Reminder Bell */}
            <button
              type="button"
              onClick={async () => {
                const granted = await requestNotificationPermission();
                if (granted) {
                  await sendOperationalNotification('SBB CivilOS: Shift Reminders Active', {
                    body: 'Daily 5:00 PM reminder scheduled for site close.',
                  });
                  addToast({
                    type: 'success',
                    title: 'Shift Reminders Active',
                    message: '5:00 PM notifications enabled for daily shift close and DPR generation.',
                  });
                } else {
                  addToast({
                    type: 'info',
                    title: 'Notification Access Needed',
                    message: 'Please enable notifications in your browser settings to receive shift reminders.',
                  });
                }
              }}
              className="p-2 text-neutral-500 hover:text-neutral-900 rounded-full hover:bg-white bg-neutral-100/80 border border-black/[0.06] transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center relative shadow-xs active:scale-95"
              title="Daily 5:00 PM Shift Close Reminder"
            >
              <Bell className="w-3.5 h-3.5" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500 ring-1 ring-white" />
            </button>

            {/* Desktop User Profile Capsule (Planex Style) */}
            <div className="hidden xl:flex items-center gap-2 pl-1 pr-3 py-1 rounded-full bg-white border border-black/[0.08] shadow-xs">
              <div className="w-7 h-7 rounded-full bg-neutral-900 text-white flex items-center justify-center font-bold text-2xs">
                SR
              </div>
              <div className="flex flex-col text-left">
                <span className="text-xs font-bold text-neutral-900 leading-none">Srikanth Reddy</span>
                <span className="text-3xs text-neutral-400 font-medium mt-0.5">Project Director</span>
              </div>
            </div>

            {/* Desktop Create Project Black Pill Button (Planex Primary Action) */}
            <button
              type="button"
              onClick={() => setShowCreateProjectModal(true)}
              className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-neutral-900 hover:bg-black text-white text-xs font-semibold shadow-xs transition-all duration-150 active:scale-95"
              title="Create New Project Site"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Project</span>
            </button>

            {/* Desktop Reset Data Button */}
            <div className="hidden lg:flex items-center gap-1 border-l border-black/[0.08] pl-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(true)}
                className="p-1.5 text-neutral-400 hover:text-neutral-900 rounded-full hover:bg-white transition-colors min-h-[34px] min-w-[34px] flex items-center justify-center"
                title="Reset local demonstration data"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col md:flex-row">
        {/* Desktop Floating Sidebar Navigation (Planex Floating Container Architecture) */}
        <aside className="hidden md:block w-64 py-6 pr-5 flex-shrink-0">
          <div className="sticky top-24 space-y-4">
            <div className="bg-white/90 backdrop-blur-2xl border border-black/[0.06] rounded-3xl p-2.5 shadow-xs space-y-1">
              <div className="px-3 py-2">
                <span className="text-3xs font-bold uppercase tracking-wider text-neutral-400">
                  Workspace
                </span>
              </div>
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onTabChange(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-left transition-all duration-150 active:scale-[0.98] cursor-pointer ${
                      isActive
                        ? 'bg-neutral-900 text-white shadow-xs font-semibold'
                        : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100/70 font-medium'
                    }`}
                  >
                    <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-white' : 'text-neutral-400'}`} />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs leading-tight tracking-tight truncate">{item.label}</div>
                      <div className={`text-3xs truncate mt-0.5 ${isActive ? 'text-neutral-300' : 'text-neutral-400'}`}>
                        {item.sub}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Planex Supporting Site Status Pill Box */}
            <div className="bg-white/80 backdrop-blur-xl border border-black/[0.06] rounded-3xl p-3.5 shadow-2xs space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-3xs font-bold uppercase tracking-wider text-neutral-400">System Link</span>
                <span className="flex items-center gap-1.5 text-3xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {isSyncing ? 'Syncing...' : isOnline ? 'Cloud Synced' : 'Offline Buffer'}
                </span>
              </div>
              <div className="text-2xs text-neutral-500 leading-relaxed">
                Site database verified with Dexie offline storage & auto-sync.
              </div>
            </div>
          </div>
        </aside>

        {/* Dynamic Content Pane */}
        <main className="flex-1 py-4 sm:py-6 px-3.5 sm:px-6 overflow-y-auto pb-safe-nav md:pb-8">
          {children}
        </main>
      </div>

      {/* Floating Mobile Navigation Dock (Apple Translucent Layer) */}
      <nav className="md:hidden fixed bottom-3 left-0 right-0 z-40 pb-[env(safe-area-inset-bottom)] pointer-events-none px-3">
        <div className="mx-auto flex max-w-sm justify-center">
          <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-black/[0.08] bg-white/85 p-1.5 shadow-[0_8px_32px_rgba(0,0,0,0.12)] backdrop-blur-2xl">
            {navItems.map((item) => {
              const active = currentTab === item.id;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`flex min-w-[50px] flex-col items-center justify-center gap-0.5 rounded-full py-1.5 px-2 text-[9px] font-semibold transition-all duration-150 active:scale-95 ${
                    active
                      ? 'bg-neutral-900 text-white shadow-xs font-bold'
                      : 'text-neutral-500 hover:text-neutral-900 hover:bg-black/[0.04]'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? 'stroke-[2.5] text-white' : 'stroke-2 text-neutral-500'}`} />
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
                        <span className="font-sans font-bold text-base text-neutral-900 truncate">{p.name}</span>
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

          {/* Multi-Language Selection for Mobile */}
          <div className="pt-2 border-t border-cream-200 space-y-1.5">
            <span className="text-3xs font-extrabold uppercase tracking-widest text-ink-muted">
              Language / భాష / भाषा
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['en', 'te', 'hi'] as SupportedLocale[]).map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setLocale(loc)}
                  className={`py-2 px-1 text-center rounded-xl text-xs font-bold border transition-all ${
                    locale === loc
                      ? 'bg-ink text-white border-ink shadow-xs'
                      : 'bg-white/80 text-ink-body border-cream-200 hover:bg-white'
                  }`}
                >
                  {loc === 'en' ? 'English' : loc === 'te' ? 'తెలుగు' : 'हिन्दी'}
                </button>
              ))}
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
