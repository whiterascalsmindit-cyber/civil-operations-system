import React, { useMemo } from 'react';
import {
  Users,
  Package,
  Wallet,
  Info,
  Activity,
  FileSpreadsheet,
  Share2,
  ArrowUpRight,
  ShieldCheck,
  Sun,
  Layers,
  CheckCircle2,
} from 'lucide-react';
import { useOperations } from '../../hooks/useOperations';
import { generateProjectAlerts } from '../../lib/alerts';
import { formatDateIN, formatTimeIN } from '../../lib/dateFormat';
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
    addToast,
  } = useOperations();

  // === TODAY'S SITE MANPOWER METRICS ===
  const activeWorkersCount = sessions.filter((s) => s.status === 'checked_in').length;
  const checkedOutCount = sessions.filter((s) => s.status === 'checked_out').length;
  const totalPresentToday = activeWorkersCount + checkedOutCount;
  const totalRosterCount = workers.length;
  const absentCount = Math.max(0, totalRosterCount - totalPresentToday);
  const attendancePct = totalRosterCount > 0 ? Math.round((totalPresentToday / totalRosterCount) * 100) : 0;

  // Trade breakdown
  const workerCategoryMap = useMemo(() => new Map(workers.map((w) => [w.id, w.categoryName])), [workers]);
  const masonsCount = sessions.filter((s) => (workerCategoryMap.get(s.workerId) || '').toLowerCase().includes('mason')).length;
  const barbendersCount = sessions.filter((s) => (workerCategoryMap.get(s.workerId) || '').toLowerCase().includes('bar')).length;
  const carpentersCount = sessions.filter((s) => (workerCategoryMap.get(s.workerId) || '').toLowerCase().includes('carpenter')).length;
  const helpersCount = sessions.filter((s) => (workerCategoryMap.get(s.workerId) || '').toLowerCase().includes('help') || (workerCategoryMap.get(s.workerId) || '').toLowerCase().includes('labour')).length;

  // === MATERIAL INVENTORY METRICS ===
  const cementMaterial = materials.find((m) => m.name.toLowerCase().includes('cement'));
  const cementStock = cementMaterial ? cementMaterial.currentStock : 450;
  const cementUOM = cementMaterial ? cementMaterial.uom : 'Bags';
  const isCementLow = cementMaterial ? cementStock <= cementMaterial.minStockLevel : false;

  const steelMaterial = materials.find((m) => m.name.toLowerCase().includes('steel') || m.name.toLowerCase().includes('rebar'));
  const steelStock = steelMaterial ? steelMaterial.currentStock : 12.5;
  const steelUOM = steelMaterial ? steelMaterial.uom : 'MT';

  const sandMaterial = materials.find((m) => m.name.toLowerCase().includes('sand') || m.name.toLowerCase().includes('aggregate'));
  const sandStock = sandMaterial ? sandMaterial.currentStock : 18;
  const sandUOM = sandMaterial ? sandMaterial.uom : 'Brass';

  // === FINANCIAL LEDGER & RUNWAY METRICS ===
  const totalIncurredPaise = expenses.reduce((sum, e) => sum + e.amountPaise, 0);
  const totalDisbursedPaise = payments.reduce((sum, p) => sum + p.amountPaise, 0);
  const totalOutstandingPaise = expenses.reduce((sum, e) => sum + Math.max(0, e.amountPaise - (e.paidAmountPaise || 0)), 0);
  const totalWageLiabilityToday = sessions.reduce((sum, s) => sum + s.earnedWagePaise, 0);
  const budgetPaise = currentProject?.budgetPaise || 3500000000;
  const budgetSpentPct = budgetPaise > 0 ? Math.min(100, Math.round((totalIncurredPaise / budgetPaise) * 100)) : 0;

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

  const handleShareDPR = (e: React.MouseEvent) => {
    e.stopPropagation();
    const text = `*CIVIL OPERATIONS DPR - ${currentProject?.name || 'Site'}*\nDate: ${formatDateIN(selectedDate)}\n\n*MANPOWER*\n- Present: ${totalPresentToday}/${totalRosterCount} (${attendancePct}%)\n- On Site Now: ${activeWorkersCount}\n- Masons: ${masonsCount} | Bar Benders: ${barbendersCount} | Helpers: ${helpersCount}\n\n*MATERIALS*\n- Cement: ${cementStock} ${cementUOM}\n- Steel Rebar: ${steelStock} ${steelUOM}\n\n*FINANCE*\n- Incurred: ₹${(totalIncurredPaise / 100).toLocaleString('en-IN')}\n- Pending Liabilities: ₹${(totalOutstandingPaise / 100).toLocaleString('en-IN')}\n- Today's Wage Accrual: ₹${(totalWageLiabilityToday / 100).toLocaleString('en-IN')}`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      addToast({
        type: 'success',
        title: 'DPR Copied to Clipboard',
        message: 'WhatsApp DPR formatted and ready to paste into management groups.',
      });
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <div className="space-y-4 max-w-7xl mx-auto pb-6">
      {/* Alert Banner if critical */}
      {alerts.length > 0 && alerts[0].severity === 'critical' && (
        <div className="glass rounded-2xl p-3 flex items-center justify-between gap-3 text-xs border border-signal/30 shadow-xs">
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

      {/* =========================================================================
          HIGH-DENSITY BENTO GRID (Kokonut UI + Apple Design Hierarchy)
          ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* =========================================================
            BENTO CELL 1: SITE COMMAND RIBBON (Full Row, Col Span 4)
            ========================================================= */}
        <div
          onPointerMove={handlePointerMove}
          className="glass card spot lg:col-span-4 p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-white/80 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-brand-50 border border-brand-200/80 flex items-center justify-center text-brand-800 flex-shrink-0">
              <span className="font-serif font-bold text-lg">{currentProject?.code?.slice(0, 3) || 'SBB'}</span>
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-serif text-xl sm:text-2xl text-ink font-bold tracking-tight">
                  {currentProject?.name || 'SBB Balaji Residency'}
                </h1>
                <span className="text-3xs font-mono font-bold px-2 py-0.5 rounded-md bg-white/90 border border-cream-200 text-brand-800">
                  {currentProject?.code || 'SBB-01'}
                </span>
                <StatusBadge tone="active" pulse>
                  Shift Active
                </StatusBadge>
              </div>
              <p className="text-xs text-ink-muted mt-0.5 flex items-center gap-2">
                <span>{currentProject?.location || 'Alipiri Road, Tirupati, AP'}</span>
                <span>•</span>
                <span className="font-medium text-ink">{formatDateIN(selectedDate)}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-center text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200/80 font-bold text-2xs">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Zero Incidents</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200/80 font-bold text-2xs">
              <Sun className="w-3.5 h-3.5 text-amber-600" />
              <span>32°C Clear</span>
            </span>
          </div>
        </div>

        {/* =========================================================
            BENTO CELL 2: TODAY'S MANPOWER & SHIFT MUSTER (Span 2)
            ========================================================= */}
        <div
          onPointerMove={handlePointerMove}
          onClick={() => onNavigateTab('labour')}
          className="glass card spot md:col-span-2 p-5 rounded-2xl sm:rounded-3xl border border-white/80 shadow-card flex flex-col justify-between cursor-pointer group hover:-translate-y-0.5 transition-all"
        >
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-cream-200/70">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-brand-50 text-brand-700 border border-brand-200/60 flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <span className="eyebrow text-3xs text-ink-muted block leading-none">Workforce Muster</span>
                  <span className="font-bold text-xs text-ink">Today's Manpower & Attendance</span>
                </div>
              </div>
              <span className="text-xs font-mono font-bold text-brand-800 bg-brand-50 px-2.5 py-1 rounded-lg border border-brand-200/80 whitespace-nowrap flex-shrink-0">
                {attendancePct}% Muster
              </span>
            </div>

            {/* High-Impact Stat Display */}
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-2xl bg-white/70 border border-cream-200/70">
                <span className="text-3xs uppercase font-extrabold text-emerald-700 tracking-wider block">On Site Now</span>
                <span className="font-serif text-2xl sm:text-3xl font-bold text-ink tabular-nums block mt-0.5">
                  {activeWorkersCount}
                </span>
                <span className="text-3xs text-ink-muted font-medium">Checked In</span>
              </div>
              <div className="p-3 rounded-2xl bg-white/70 border border-cream-200/70">
                <span className="text-3xs uppercase font-extrabold text-ink-muted tracking-wider block">Shift Done</span>
                <span className="font-serif text-2xl sm:text-3xl font-bold text-ink tabular-nums block mt-0.5">
                  {checkedOutCount}
                </span>
                <span className="text-3xs text-ink-muted font-medium">Checked Out</span>
              </div>
              <div className="p-3 rounded-2xl bg-white/70 border border-cream-200/70">
                <span className="text-3xs uppercase font-extrabold text-amber-700 tracking-wider block">Yet to Check In</span>
                <span className="font-serif text-2xl sm:text-3xl font-bold text-ink tabular-nums block mt-0.5">
                  {absentCount}
                </span>
                <span className="text-3xs text-ink-muted font-medium">of {totalRosterCount} Total</span>
              </div>
            </div>

            {/* Trade Categories Strip */}
            <div className="mt-4 flex items-center gap-1.5 flex-wrap">
              <span className="text-3xs font-bold px-2.5 py-1 rounded-lg bg-amber-100 text-amber-950 border border-amber-300">
                {masonsCount} Masons
              </span>
              <span className="text-3xs font-bold px-2.5 py-1 rounded-lg bg-indigo-100 text-indigo-950 border border-indigo-300">
                {barbendersCount} Barbenders
              </span>
              <span className="text-3xs font-bold px-2.5 py-1 rounded-lg bg-orange-100 text-orange-950 border border-orange-300">
                {carpentersCount} Carpenters
              </span>
              <span className="text-3xs font-bold px-2.5 py-1 rounded-lg bg-teal-100 text-teal-950 border border-teal-300">
                {helpersCount} Helpers & Labour
              </span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-cream-200/70 flex items-center justify-between text-xs font-bold text-brand-800">
            <span>Manage Shifts & Check-Ins</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>

        {/* =========================================================
            BENTO CELL 3: MATERIALS INVENTORY YARD (Span 1)
            ========================================================= */}
        <div
          onPointerMove={handlePointerMove}
          onClick={() => onNavigateTab('materials')}
          className="glass card spot p-5 rounded-2xl sm:rounded-3xl border border-white/80 shadow-card flex flex-col justify-between cursor-pointer group hover:-translate-y-0.5 transition-all"
        >
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-cream-200/70">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-good-soft text-good-text border border-good/20 flex items-center justify-center">
                  <Package className="w-4 h-4" />
                </div>
                <div>
                  <span className="eyebrow text-3xs text-ink-muted block leading-none">Stock Radar</span>
                  <span className="font-bold text-xs text-ink">Materials Yard</span>
                </div>
              </div>
              <span className={`text-3xs font-bold px-2 py-0.5 rounded-full ${
                isCementLow ? 'bg-signal-soft text-signal-text border border-signal/30' : 'bg-good-soft text-good-text border border-good/30'
              }`}>
                {isCementLow ? 'Low Stock' : 'Optimal'}
              </span>
            </div>

            <div className="mt-3.5 space-y-2.5">
              <div className="p-2.5 rounded-xl bg-white/70 border border-cream-200/70 flex items-center justify-between">
                <div>
                  <span className="text-3xs uppercase font-extrabold text-ink-muted block">OPC 53 Cement</span>
                  <span className="font-serif font-bold text-lg text-ink">
                    {cementStock} <span className="text-xs font-normal text-ink-muted">{cementUOM}</span>
                  </span>
                </div>
                <div className="w-16 bg-cream-200 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${isCementLow ? 'bg-signal' : 'bg-emerald-600'}`}
                    style={{ width: `${Math.min(100, (cementStock / 600) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-white/70 border border-cream-200/70 flex items-center justify-between">
                <div>
                  <span className="text-3xs uppercase font-extrabold text-ink-muted block">TMT Fe550 Steel</span>
                  <span className="font-serif font-bold text-lg text-ink">
                    {steelStock} <span className="text-xs font-normal text-ink-muted">{steelUOM}</span>
                  </span>
                </div>
                <span className="text-3xs font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Ready
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-white/70 border border-cream-200/70 flex items-center justify-between">
                <div>
                  <span className="text-3xs uppercase font-extrabold text-ink-muted block">River Sand</span>
                  <span className="font-serif font-bold text-lg text-ink">
                    {sandStock} <span className="text-xs font-normal text-ink-muted">{sandUOM}</span>
                  </span>
                </div>
                <span className="text-3xs font-mono font-bold text-ink-muted bg-cream-100 px-2 py-0.5 rounded border border-cream-200">
                  Tracked
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-cream-200/70 flex items-center justify-between text-xs font-bold text-brand-800">
            <span>Log Receipt (GRN)</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>

        {/* =========================================================
            BENTO CELL 4: FINANCIAL HEALTH & OUTSTANDING (Span 1)
            ========================================================= */}
        <div
          onPointerMove={handlePointerMove}
          onClick={() => onNavigateTab('expenses')}
          className="glass card spot p-5 rounded-2xl sm:rounded-3xl border border-white/80 shadow-card flex flex-col justify-between cursor-pointer group hover:-translate-y-0.5 transition-all"
        >
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-cream-200/70">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-700 border border-purple-200/60 flex items-center justify-center">
                  <Wallet className="w-4 h-4" />
                </div>
                <div>
                  <span className="eyebrow text-3xs text-ink-muted block leading-none">Site Ledger</span>
                  <span className="font-bold text-xs text-ink">Financials</span>
                </div>
              </div>
              <span className="text-3xs font-mono font-bold text-purple-800 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                {budgetSpentPct}% Spent
              </span>
            </div>

            <div className="mt-3.5 space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="text-2xs font-extrabold uppercase text-ink-muted">Incurred Bills</span>
                <span className="font-serif font-bold text-base text-ink">
                  <CurrencyDisplay paise={totalIncurredPaise} compact />
                </span>
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-2xs font-extrabold uppercase text-emerald-700">Disbursed Cash</span>
                <span className="font-serif font-bold text-base text-emerald-800">
                  <CurrencyDisplay paise={totalDisbursedPaise} compact />
                </span>
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-2xs font-extrabold uppercase text-bad-text">Liabilities Due</span>
                <span className="font-serif font-bold text-base text-bad-text">
                  <CurrencyDisplay paise={totalOutstandingPaise} compact />
                </span>
              </div>

              {/* Spend Bar */}
              <div className="pt-1">
                <div className="w-full h-2 rounded-full overflow-hidden bg-cream-200 flex">
                  <div
                    style={{ width: `${totalIncurredPaise > 0 ? (totalDisbursedPaise / totalIncurredPaise) * 100 : 50}%` }}
                    className="bg-emerald-600 h-full"
                    title="Disbursed"
                  />
                  <div
                    style={{ width: `${totalIncurredPaise > 0 ? (totalOutstandingPaise / totalIncurredPaise) * 100 : 50}%` }}
                    className="bg-bad h-full"
                    title="Pending Liabilities"
                  />
                </div>
                <div className="flex items-center justify-between text-3xs text-ink-muted mt-1 font-mono">
                  <span>Today's Wages: <CurrencyDisplay paise={totalWageLiabilityToday} compact className="font-bold text-ink" /></span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-cream-200/70 flex items-center justify-between text-xs font-bold text-brand-800">
            <span>Expenses & Vouchers</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>

        {/* =========================================================
            BENTO CELL 5: WORK PACKAGES PHYSICAL MILESTONES (Span 2)
            ========================================================= */}
        <div
          onPointerMove={handlePointerMove}
          onClick={() => onNavigateTab('projects')}
          className="glass card spot md:col-span-2 p-5 rounded-2xl sm:rounded-3xl border border-white/80 shadow-card flex flex-col justify-between cursor-pointer group hover:-translate-y-0.5 transition-all"
        >
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-cream-200/70">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 border border-blue-200/60 flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <span className="eyebrow text-3xs text-ink-muted block leading-none">Milestones</span>
                  <span className="font-bold text-xs text-ink">Work Packages & Progress</span>
                </div>
              </div>
              <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                62% Physical
              </span>
            </div>

            <div className="mt-3.5 space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-ink">RCC Superstructure & Columns</span>
                  <span className="font-mono text-blue-700">65%</span>
                </div>
                <div className="w-full bg-cream-200 rounded-full h-2 mt-1.5 overflow-hidden">
                  <div className="h-full bg-blue-600 rounded-full" style={{ width: '65%' }} />
                </div>
                <span className="text-3xs text-ink-muted mt-1 block">Contractor: Krishna Precast</span>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-ink">Blockwork & Masonry</span>
                  <span className="font-mono text-amber-700">40%</span>
                </div>
                <div className="w-full bg-cream-200 rounded-full h-2 mt-1.5 overflow-hidden">
                  <div className="h-full bg-amber-600 rounded-full" style={{ width: '40%' }} />
                </div>
                <span className="text-3xs text-ink-muted mt-1 block">Contractor: Murugan Masonry</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-cream-200/70 flex items-center justify-between text-xs font-bold text-brand-800">
            <span>View All Packages</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>

        {/* =========================================================
            BENTO CELL 6: 1-TAP WHATSAPP DPR (Span 1)
            ========================================================= */}
        <div
          onPointerMove={handlePointerMove}
          onClick={handleShareDPR}
          className="glass card spot p-5 rounded-2xl sm:rounded-3xl border border-brand-300 shadow-card bg-gradient-to-br from-white/95 via-white/85 to-teal-50/70 flex flex-col justify-between cursor-pointer group hover:-translate-y-0.5 transition-all"
        >
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-cream-200/70">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-brand-50 text-brand-700 border border-brand-200/60 flex items-center justify-center">
                  <FileSpreadsheet className="w-4 h-4" />
                </div>
                <div>
                  <span className="eyebrow text-3xs text-brand-800 block leading-none">Instant Report</span>
                  <span className="font-bold text-xs text-ink">WhatsApp DPR</span>
                </div>
              </div>
              <Share2 className="w-4 h-4 text-brand-700" />
            </div>

            <div className="mt-3.5 space-y-1.5">
              <span className="font-serif text-lg font-bold text-ink block leading-tight">
                Daily Progress Report
              </span>
              <p className="text-2xs text-ink-muted leading-relaxed">
                Click to copy collated manpower, material consumption, and expense figures formatted for management WhatsApp groups.
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-brand-200/70 flex items-center justify-between text-xs font-bold text-brand-800">
            <span>Copy WhatsApp DPR</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>

        {/* =========================================================
            BENTO CELL 7: LIVE OPERATIONAL AUDIT FEED (Span 1)
            ========================================================= */}
        <div
          onPointerMove={handlePointerMove}
          className="glass card spot p-5 rounded-2xl sm:rounded-3xl border border-white/80 shadow-card flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-cream-200/70">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-cream-100 text-ink border border-cream-200 flex items-center justify-center">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <span className="eyebrow text-3xs text-ink-muted block leading-none">Audit Trail</span>
                  <span className="font-bold text-xs text-ink">Activity Feed</span>
                </div>
              </div>
              <span className="text-3xs font-mono text-ink-muted">{activityLogs.length} events</span>
            </div>

            <div className="mt-3 space-y-2 max-h-40 overflow-y-auto no-scrollbar">
              {activityLogs.length === 0 ? (
                <p className="text-2xs text-ink-muted">No actions recorded yet.</p>
              ) : (
                activityLogs.slice(0, 3).map((log) => (
                  <div key={log.id} className="text-2xs pb-1.5 border-b border-cream-200/50 last:border-none">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-ink truncate max-w-[130px]">{log.action.replace(/_/g, ' ')}</span>
                      <span className="text-3xs font-mono text-ink-muted">{formatTimeIN(log.createdAt)}</span>
                    </div>
                    <p className="text-3xs text-ink-muted truncate mt-0.5">{log.details}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-cream-200/70 flex items-center justify-between text-2xs font-semibold text-ink-muted">
            <span>Real-time Audit Log</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-brand-700" />
          </div>
        </div>
      </div>
    </div>
  );
};
