import React, { useMemo } from 'react';
import {
  Users,
  Package,
  Wallet,
  ChevronRight,
  Info,
  Activity,
  FileSpreadsheet,
  Share2,
  ArrowUpRight,
  ShieldCheck,
  Sun,
  Briefcase,
} from 'lucide-react';
import { useOperations } from '../../hooks/useOperations';
import { generateProjectAlerts } from '../../lib/alerts';
import { formatDateIN, formatTimeIN, getGreeting } from '../../lib/dateFormat';
import { CurrencyDisplay } from '../../components/shared/CurrencyDisplay';
import { StatusBadge } from '../../components/ui/StatusBadge';

interface DashboardViewProps {
  onNavigateTab: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigateTab }) => {
  const {
    currentProject,
    selectedDate,
    workers,
    sessions,
    materials,
    expenses,
    payments,
    advances,
    activityLogs,
  } = useOperations();

  // === TODAY'S SITE SNAPSHOT ===
  const activeWorkersCount = sessions.filter((s) => s.status === 'checked_in').length;
  const checkedOutCount = sessions.filter((s) => s.status === 'checked_out').length;
  const totalPresentToday = activeWorkersCount + checkedOutCount;
  const attendancePct = workers.length > 0 ? Math.round((totalPresentToday / workers.length) * 100) : 0;

  // Trade breakdown
  const workerCategoryMap = useMemo(() => new Map(workers.map((w) => [w.id, w.categoryName])), [workers]);
  const masonsCount = sessions.filter((s) => (workerCategoryMap.get(s.workerId) || '').toLowerCase().includes('mason')).length;
  const barbendersCount = sessions.filter((s) => (workerCategoryMap.get(s.workerId) || '').toLowerCase().includes('bar')).length;
  const helpersCount = sessions.filter((s) => (workerCategoryMap.get(s.workerId) || '').toLowerCase().includes('help')).length;

  // === MATERIAL HEALTH ===
  const cementMaterial = materials.find((m) => m.name.toLowerCase().includes('cement'));
  const cementStock = cementMaterial ? cementMaterial.currentStock : 0;
  const cementUOM = cementMaterial ? cementMaterial.uom : 'Bags';
  const isCementLow = cementMaterial ? cementStock <= cementMaterial.minStockLevel : false;

  const steelMaterial = materials.find((m) => m.name.toLowerCase().includes('steel') || m.name.toLowerCase().includes('rebar'));
  const steelStock = steelMaterial ? steelMaterial.currentStock : 0;
  const steelUOM = steelMaterial ? steelMaterial.uom : 'MT';

  // === FINANCIAL HEALTH ===
  const totalIncurredPaise = expenses.reduce((sum, e) => sum + e.amountPaise, 0);
  const totalDisbursedPaise = payments.reduce((sum, p) => sum + p.amountPaise, 0);
  const totalOutstandingPaise = expenses.reduce((sum, e) => sum + Math.max(0, e.amountPaise - (e.paidAmountPaise || 0)), 0);
  const totalWageLiabilityToday = sessions.reduce((sum, s) => sum + s.earnedWagePaise, 0);
  const budgetPaise = currentProject?.budgetPaise || 3500000000;

  // === INTELLIGENT ALERTS ===
  const alerts = useMemo(
    () =>
      generateProjectAlerts({
        workers,
        sessions,
        materials,
        expenses,
        payments,
        advances,
        selectedDate,
        budgetPaise,
      }),
    [workers, sessions, materials, expenses, payments, advances, selectedDate, budgetPaise]
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <div className="space-y-4 sm:space-y-5 max-w-7xl mx-auto pb-6">
      {/* Alert Banner if critical */}
      {alerts.length > 0 && alerts[0].severity === 'critical' && (
        <div className="glass rounded-2xl p-3 sm:p-3.5 flex items-center justify-between gap-3 text-xs border border-signal/30 shadow-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <Info className="w-4 h-4 text-signal flex-shrink-0" />
            <span className="text-ink font-medium truncate">{alerts[0].title}</span>
          </div>
          {alerts[0].actionTab && (
            <button
              type="button"
              onClick={() => onNavigateTab(alerts[0].actionTab!)}
              className="text-xs font-semibold text-signal underline whitespace-nowrap flex-shrink-0 hover:text-ink transition-colors"
            >
              {alerts[0].actionLabel || 'View'}
            </button>
          )}
        </div>
      )}

      {/* Kokonut UI Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* =========================================================
            BENTO CELL 1 (Col Span 2): COMMAND PULSE & SITE HERO
            ========================================================= */}
        <div
          onPointerMove={handlePointerMove}
          className="glass card spot md:col-span-2 relative overflow-hidden p-6 rounded-3xl border border-white/80 shadow-card flex flex-col justify-between"
        >
          <span className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-brand-600 via-teal-400 to-indigo-500" />
          <div>
            <div className="flex items-center justify-between gap-2 flex-wrap pb-3 border-b border-cream-200/80">
              <div className="flex items-center gap-2">
                <span className="eyebrow">{getGreeting()}, Site Engineer</span>
                <span className="text-3xs font-mono font-bold px-2 py-0.5 rounded bg-white/90 border border-cream-200 text-brand-800">
                  {currentProject?.code || 'PRJ'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge tone="active" pulse>
                  Shift Active
                </StatusBadge>
              </div>
            </div>

            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="font-serif text-2xl sm:text-3xl text-ink font-bold tracking-tight">
                  {currentProject?.name || 'SBB Balaji Residency'}
                </h1>
                <p className="text-xs sm:text-sm text-ink-muted mt-1 flex items-center gap-2">
                  <span>{currentProject?.location || 'Tirupati, AP'}</span>
                  <span>•</span>
                  <span>{formatDateIN(selectedDate)}</span>
                </p>
              </div>

              {/* Radial Attendance Stat Badge */}
              <div className="flex items-center gap-3 bg-white/80 p-3 rounded-2xl border border-cream-200 shadow-xs flex-shrink-0">
                <div className="w-12 h-12 rounded-xl bg-brand-50 border border-brand-200 flex flex-col items-center justify-center text-brand-800">
                  <span className="text-base font-serif font-bold leading-none">{attendancePct}%</span>
                  <span className="text-3xs font-extrabold uppercase mt-0.5">Muster</span>
                </div>
                <div>
                  <span className="text-2xs text-ink-muted block font-semibold">Today's Manpower</span>
                  <span className="font-serif font-bold text-lg text-ink">
                    {totalPresentToday} <span className="text-xs font-normal text-ink-muted">/ {workers.length} Present</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-cream-200/80 flex items-center justify-between text-2xs flex-wrap gap-2">
            <div className="flex items-center gap-3 text-ink-muted">
              <span className="flex items-center gap-1 font-semibold text-emerald-700">
                <ShieldCheck className="w-3.5 h-3.5" /> Zero Incidents
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 font-semibold text-amber-700">
                <Sun className="w-3.5 h-3.5" /> Sunny / Clear
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('labour')}
              className="text-brand-800 font-bold flex items-center gap-1 hover:underline group"
            >
              <span>Manage Shifts</span>
              <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

        {/* =========================================================
            BENTO CELL 2: LABOUR FORCE BREAKDOWN
            ========================================================= */}
        <div
          onPointerMove={handlePointerMove}
          onClick={() => onNavigateTab('labour')}
          className="glass card spot p-5 sm:p-6 rounded-3xl border border-white/80 shadow-card flex flex-col justify-between cursor-pointer group hover:-translate-y-0.5 transition-all"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-3xs uppercase font-extrabold tracking-widest text-ink-muted">Labour Attendance</span>
              <div className="w-8 h-8 rounded-xl bg-brand-50 text-brand-700 border border-brand-200/60 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>

            <div className="mt-3">
              <span className="font-serif text-3xl font-bold text-ink tracking-tight block">
                {activeWorkersCount} <span className="text-xs font-normal text-ink-muted">on site now</span>
              </span>
              <span className="text-2xs text-ink-muted block mt-0.5">
                {checkedOutCount} completed • {totalPresentToday} total today
              </span>
            </div>

            {/* Trade Micro Pills */}
            <div className="mt-4 flex items-center gap-1.5 flex-wrap">
              <span className="text-3xs px-2 py-0.5 rounded-md bg-amber-50 text-amber-900 border border-amber-200 font-bold">
                {masonsCount} Masons
              </span>
              <span className="text-3xs px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-900 border border-indigo-200 font-bold">
                {barbendersCount} Barbenders
              </span>
              <span className="text-3xs px-2 py-0.5 rounded-md bg-teal-50 text-teal-900 border border-teal-200 font-bold">
                {helpersCount} Helpers
              </span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-cream-200/80 flex items-center justify-between text-2xs font-semibold text-brand-800">
            <span>Check In / Late Arrival</span>
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>

        {/* =========================================================
            BENTO CELL 3: MATERIALS RADAR
            ========================================================= */}
        <div
          onPointerMove={handlePointerMove}
          onClick={() => onNavigateTab('materials')}
          className="glass card spot p-5 sm:p-6 rounded-3xl border border-white/80 shadow-card flex flex-col justify-between cursor-pointer group hover:-translate-y-0.5 transition-all"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-3xs uppercase font-extrabold tracking-widest text-ink-muted">Materials Inventory</span>
              <div className="w-8 h-8 rounded-xl bg-good-soft text-good-text border border-good/20 flex items-center justify-center">
                <Package className="w-4 h-4" />
              </div>
            </div>

            <div className="mt-3">
              <span className="font-serif text-3xl font-bold text-ink tracking-tight block">
                {cementStock} <span className="text-xs font-normal text-ink-muted">{cementUOM} Cement</span>
              </span>
              <span className="text-2xs text-ink-muted block mt-0.5">
                {steelStock} {steelUOM} Steel Rebar in yard
              </span>
            </div>

            <div className="mt-4">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-3xs font-bold ${
                isCementLow ? 'bg-signal-soft text-signal-text border border-signal/30' : 'bg-good-soft text-good-text border border-good/30'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${isCementLow ? 'bg-signal' : 'bg-good'}`} />
                <span>{isCementLow ? 'Low Cement Alert' : 'Stock Optimal'}</span>
              </span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-cream-200/80 flex items-center justify-between text-2xs font-semibold text-brand-800">
            <span>Log Receipt (GRN)</span>
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>

        {/* =========================================================
            BENTO CELL 4 (Col Span 2): FINANCIAL HEALTH & RUNWAY
            ========================================================= */}
        <div
          onPointerMove={handlePointerMove}
          onClick={() => onNavigateTab('expenses')}
          className="glass card spot md:col-span-2 p-5 sm:p-6 rounded-3xl border border-white/80 shadow-card flex flex-col justify-between cursor-pointer group hover:-translate-y-0.5 transition-all"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-3xs uppercase font-extrabold tracking-widest text-ink-muted">Financial Ledger</span>
              <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-700 border border-purple-200/60 flex items-center justify-center">
                <Wallet className="w-4 h-4" />
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
              <div className="p-2.5 sm:p-0 rounded-xl bg-white/60 sm:bg-transparent border border-cream-200/60 sm:border-none">
                <span className="text-3xs text-ink-muted font-bold block uppercase">Incurred</span>
                <span className="font-serif font-bold text-xl sm:text-2xl text-ink tracking-tight block">
                  <CurrencyDisplay paise={totalIncurredPaise} compact />
                </span>
                <span className="text-3xs text-ink-subtle font-mono block">Bills logged</span>
              </div>
              <div className="p-2.5 sm:p-0 rounded-xl bg-white/60 sm:bg-transparent border border-cream-200/60 sm:border-none">
                <span className="text-3xs text-good-text font-bold block uppercase">Disbursed</span>
                <span className="font-serif font-bold text-xl sm:text-2xl text-good-text tracking-tight block">
                  <CurrencyDisplay paise={totalDisbursedPaise} compact />
                </span>
                <span className="text-3xs text-ink-subtle font-mono block">Paid out</span>
              </div>
              <div className="p-2.5 sm:p-0 rounded-xl bg-white/60 sm:bg-transparent border border-cream-200/60 sm:border-none">
                <span className="text-3xs text-bad-text font-bold block uppercase">Liabilities</span>
                <span className="font-serif font-bold text-xl sm:text-2xl text-bad-text tracking-tight block">
                  <CurrencyDisplay paise={totalOutstandingPaise} compact />
                </span>
                <span className="text-3xs text-ink-subtle font-mono block">Unsettled</span>
              </div>
            </div>

            {/* Proportional Spend Bar */}
            <div className="mt-4 w-full h-2 rounded-full overflow-hidden bg-cream-200 flex">
              <div
                style={{ width: `${totalIncurredPaise > 0 ? (totalDisbursedPaise / totalIncurredPaise) * 100 : 50}%` }}
                className="bg-emerald-500 h-full"
                title="Disbursed"
              />
              <div
                style={{ width: `${totalIncurredPaise > 0 ? (totalOutstandingPaise / totalIncurredPaise) * 100 : 50}%` }}
                className="bg-bad h-full"
                title="Pending Liabilities"
              />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-cream-200/80 flex items-center justify-between text-2xs font-semibold text-brand-800">
            <span>
              Petty Cash & Vouchers • Today's Wage Accrual: <CurrencyDisplay paise={totalWageLiabilityToday} compact className="font-serif font-bold text-ink" />
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>

        {/* =========================================================
            BENTO CELL 5: ONE-CLICK WHATSAPP DPR
            ========================================================= */}
        <div
          onPointerMove={handlePointerMove}
          onClick={() => onNavigateTab('reports')}
          className="glass card spot p-5 sm:p-6 rounded-3xl border border-brand-200/80 shadow-card bg-gradient-to-br from-white/90 via-white/80 to-teal-50/50 flex flex-col justify-between cursor-pointer group hover:-translate-y-0.5 transition-all"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-3xs uppercase font-extrabold tracking-widest text-brand-800">Daily Report</span>
              <div className="w-8 h-8 rounded-xl bg-brand-50 text-brand-700 border border-brand-200/60 flex items-center justify-center">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
            </div>

            <div className="mt-3">
              <span className="font-serif text-xl sm:text-2xl font-bold text-ink leading-tight block">
                WhatsApp DPR
              </span>
              <p className="text-2xs text-ink-muted mt-1 leading-relaxed">
                One-tap collated summary ready for MD and Head Office WhatsApp group.
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-cream-200/80 flex items-center justify-between text-2xs font-bold text-brand-800">
            <span className="flex items-center gap-1.5">
              <Share2 className="w-3.5 h-3.5 text-brand-600" />
              <span>Share WhatsApp DPR</span>
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>

        {/* =========================================================
            BENTO CELL 6: WORK PACKAGES & PLAN
            ========================================================= */}
        <div
          onPointerMove={handlePointerMove}
          onClick={() => onNavigateTab('projects')}
          className="glass card spot p-5 sm:p-6 rounded-3xl border border-white/80 shadow-card flex flex-col justify-between cursor-pointer group hover:-translate-y-0.5 transition-all"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-3xs uppercase font-extrabold tracking-widest text-ink-muted">Project Milestones</span>
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200/60 flex items-center justify-center">
                <Briefcase className="w-4 h-4" />
              </div>
            </div>

            <div className="mt-3">
              <span className="font-serif text-xl sm:text-2xl font-bold text-ink leading-tight block">
                Work Packages
              </span>
              <p className="text-2xs text-ink-muted mt-1 leading-relaxed">
                Structure, masonry, electrical, plumbing & handover plan.
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-cream-200/80 flex items-center justify-between text-2xs font-semibold text-brand-800">
            <span>View Project Plan</span>
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>
      </div>

      {/* =========================================================
          RECENT OPERATIONAL ACTIVITY STREAM
          ========================================================= */}
      <div className="glass card spot overflow-hidden rounded-3xl border border-white/80 shadow-card">
        <div className="p-4 sm:p-5 border-b border-cream-200/80 bg-white/70 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-brand-700" />
            <h3 className="eyebrow text-ink">Recent Operational Audit Stream</h3>
          </div>
          <span className="text-2xs font-mono font-medium text-ink-muted tabular-nums">
            {activityLogs.length} events logged
          </span>
        </div>

        <div className="divide-y divide-cream-200/60 max-h-64 overflow-y-auto">
          {activityLogs.length === 0 ? (
            <div className="p-6 text-center text-xs text-ink-muted">
              No recent activity recorded yet today.
            </div>
          ) : (
            activityLogs.slice(0, 8).map((log) => (
              <div
                key={log.id}
                className="p-3 sm:p-3.5 hover:bg-cream-50/50 transition-colors flex items-start justify-between gap-3 text-xs"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-3xs font-semibold uppercase px-2 py-0.5 rounded-md bg-cream-100 text-ink border border-cream-200 flex-shrink-0">
                      {log.action.replace(/_/g, ' ')}
                    </span>
                    <span className="font-medium text-ink truncate">{log.details}</span>
                  </div>
                  <div className="text-3xs text-ink-muted">Logged by: {log.userName}</div>
                </div>

                <div className="text-3xs font-mono text-ink-subtle whitespace-nowrap flex-shrink-0 tabular-nums">
                  {formatTimeIN(log.createdAt)}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
