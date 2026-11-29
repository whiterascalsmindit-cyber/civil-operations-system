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
          className="card spot lg:col-span-4 p-4 sm:p-6 rounded-3xl border border-black/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-neutral-900 text-white flex items-center justify-center font-bold text-base shadow-xs flex-shrink-0">
              <span>{currentProject?.code?.slice(0, 3) || 'SBB'}</span>
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-bold text-xl sm:text-2xl text-neutral-900 tracking-tight">
                  {currentProject?.name || 'SBB Balaji Residency'}
                </h1>
                <span className="text-3xs font-mono font-semibold px-2 py-0.5 rounded-full bg-neutral-100 border border-black/[0.05] text-neutral-600">
                  {currentProject?.code || 'SBB-01'}
                </span>
                <StatusBadge tone="active" pulse>
                  Shift Active
                </StatusBadge>
              </div>
              <p className="text-xs text-neutral-500 mt-1 flex items-center gap-2">
                <span>{currentProject?.location || 'Alipiri Road, Tirupati, AP'}</span>
                <span>•</span>
                <span className="font-semibold text-neutral-800">{formatDateIN(selectedDate)}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/60 font-semibold text-xs">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Zero Incidents</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200/60 font-semibold text-xs">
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
          className="card spot md:col-span-2 p-5 sm:p-6 rounded-3xl border border-black/[0.06] flex flex-col justify-between cursor-pointer group active:scale-[0.99] transition-all"
        >
          <div>
            <div className="flex items-center justify-between pb-3.5 border-b border-black/[0.05]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 border border-blue-200/60 flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-3xs uppercase font-semibold tracking-wider text-neutral-400 block leading-none">Workforce Muster</span>
                  <span className="font-bold text-sm text-neutral-900">Today's Manpower & Attendance</span>
                </div>
              </div>
              <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200/60 whitespace-nowrap flex-shrink-0">
                {attendancePct}% Muster
              </span>
            </div>

            {/* High-Impact Apple Stat Display - Big Bold Numerals */}
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="p-3.5 rounded-2xl bg-neutral-50/80 border border-black/[0.04]">
                <span className="text-3xs uppercase font-bold text-emerald-700 tracking-wider block">On Site Now</span>
                <span className="text-3xl sm:text-4xl font-bold text-neutral-900 tracking-tight tabular-nums block mt-1">
                  {activeWorkersCount}
                </span>
                <span className="text-2xs text-neutral-500 font-medium">Checked In</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-neutral-50/80 border border-black/[0.04]">
                <span className="text-3xs uppercase font-bold text-neutral-500 tracking-wider block">Shift Done</span>
                <span className="text-3xl sm:text-4xl font-bold text-neutral-900 tracking-tight tabular-nums block mt-1">
                  {checkedOutCount}
                </span>
                <span className="text-2xs text-neutral-500 font-medium">Checked Out</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-neutral-50/80 border border-black/[0.04]">
                <span className="text-3xs uppercase font-bold text-amber-700 tracking-wider block">Yet to Check In</span>
                <span className="text-3xl sm:text-4xl font-bold text-neutral-900 tracking-tight tabular-nums block mt-1">
                  {absentCount}
                </span>
                <span className="text-2xs text-neutral-500 font-medium">of {totalRosterCount} Total</span>
              </div>
            </div>

            {/* Trade Categories Strip */}
            <div className="mt-4 flex items-center gap-1.5 flex-wrap">
              <span className="text-3xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200/70">
                {masonsCount} Masons
              </span>
              <span className="text-3xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-900 border border-blue-200/70">
                {barbendersCount} Barbenders
              </span>
              <span className="text-3xs font-semibold px-2.5 py-1 rounded-full bg-orange-50 text-orange-900 border border-orange-200/70">
                {carpentersCount} Carpenters
              </span>
              <span className="text-3xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-teal-900 border border-teal-200/70">
                {helpersCount} Helpers & Labour
              </span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-black/[0.05] flex items-center justify-between text-xs font-semibold text-neutral-900 group-hover:text-blue-600 transition-colors">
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
          className="card spot p-5 sm:p-6 rounded-3xl border border-black/[0.06] flex flex-col justify-between cursor-pointer group active:scale-[0.99] transition-all"
        >
          <div>
            <div className="flex items-center justify-between pb-3.5 border-b border-black/[0.05]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center justify-center">
                  <Package className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-3xs uppercase font-semibold tracking-wider text-neutral-400 block leading-none">Stock Radar</span>
                  <span className="font-bold text-sm text-neutral-900">Materials Yard</span>
                </div>
              </div>
              <span className={`text-3xs font-semibold px-2.5 py-0.5 rounded-full ${
                isCementLow ? 'bg-amber-50 text-amber-900 border border-amber-200/80' : 'bg-emerald-50 text-emerald-800 border border-emerald-200/80'
              }`}>
                {isCementLow ? 'Low Stock' : 'Optimal'}
              </span>
            </div>

            <div className="mt-3.5 space-y-3">
              <div className="p-3 rounded-2xl bg-neutral-50/80 border border-black/[0.04] flex items-center justify-between">
                <div>
                  <span className="text-3xs uppercase font-bold text-neutral-400 block">OPC 53 Cement</span>
                  <span className="font-bold text-2xl text-neutral-900 tracking-tight">
                    {cementStock} <span className="text-xs font-medium text-neutral-500">{cementUOM}</span>
                  </span>
                </div>
                <div className="w-16 bg-neutral-200 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${isCementLow ? 'bg-amber-500' : 'bg-emerald-500'}`}
                    style={{ width: `${Math.min(100, (cementStock / 600) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-neutral-50/80 border border-black/[0.04] flex items-center justify-between">
                <div>
                  <span className="text-3xs uppercase font-bold text-neutral-400 block">TMT Fe550 Steel</span>
                  <span className="font-bold text-2xl text-neutral-900 tracking-tight">
                    {steelStock} <span className="text-xs font-medium text-neutral-500">{steelUOM}</span>
                  </span>
                </div>
                <span className="text-3xs font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60">
                  Ready
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-neutral-50/80 border border-black/[0.04] flex items-center justify-between">
                <div>
                  <span className="text-3xs uppercase font-bold text-neutral-400 block">River Sand</span>
                  <span className="font-bold text-2xl text-neutral-900 tracking-tight">
                    {sandStock} <span className="text-xs font-medium text-neutral-500">{sandUOM}</span>
                  </span>
                </div>
                <span className="text-3xs font-semibold text-neutral-600 bg-neutral-100 px-2 py-0.5 rounded-full border border-black/[0.05]">
                  Tracked
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-black/[0.05] flex items-center justify-between text-xs font-semibold text-neutral-900 group-hover:text-blue-600 transition-colors">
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
          className="card spot p-5 sm:p-6 rounded-3xl border border-black/[0.06] flex flex-col justify-between cursor-pointer group active:scale-[0.99] transition-all"
        >
          <div>
            <div className="flex items-center justify-between pb-3.5 border-b border-black/[0.05]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-700 border border-purple-200/60 flex items-center justify-center">
                  <Wallet className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-3xs uppercase font-semibold tracking-wider text-neutral-400 block leading-none">Site Ledger</span>
                  <span className="font-bold text-sm text-neutral-900">Financials</span>
                </div>
              </div>
              <span className="text-3xs font-semibold text-purple-800 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200/60">
                {budgetSpentPct}% Spent
              </span>
            </div>

            <div className="mt-3.5 space-y-2.5">
              <div className="flex items-baseline justify-between">
                <span className="text-2xs font-semibold uppercase text-neutral-400">Incurred Bills</span>
                <span className="font-bold text-xl text-neutral-900 tracking-tight">
                  <CurrencyDisplay paise={totalIncurredPaise} compact />
                </span>
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-2xs font-semibold uppercase text-emerald-700">Disbursed Cash</span>
                <span className="font-bold text-xl text-emerald-800 tracking-tight">
                  <CurrencyDisplay paise={totalDisbursedPaise} compact />
                </span>
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-2xs font-semibold uppercase text-red-600">Liabilities Due</span>
                <span className="font-bold text-xl text-red-600 tracking-tight">
                  <CurrencyDisplay paise={totalOutstandingPaise} compact />
                </span>
              </div>

              {/* Spend Bar */}
              <div className="pt-1.5">
                <div className="w-full h-2 rounded-full overflow-hidden bg-neutral-100 flex">
                  <div
                    style={{ width: `${totalIncurredPaise > 0 ? (totalDisbursedPaise / totalIncurredPaise) * 100 : 50}%` }}
                    className="bg-emerald-500 h-full"
                    title="Disbursed"
                  />
                  <div
                    style={{ width: `${totalIncurredPaise > 0 ? (totalOutstandingPaise / totalIncurredPaise) * 100 : 50}%` }}
                    className="bg-red-500 h-full"
                    title="Pending Liabilities"
                  />
                </div>
                <div className="flex items-center justify-between text-3xs text-neutral-400 mt-1.5 font-medium">
                  <span>Today's Wages: <CurrencyDisplay paise={totalWageLiabilityToday} compact className="font-bold text-neutral-800" /></span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-black/[0.05] flex items-center justify-between text-xs font-semibold text-neutral-900 group-hover:text-blue-600 transition-colors">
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
          className="card spot md:col-span-2 p-5 sm:p-6 rounded-3xl border border-black/[0.06] flex flex-col justify-between cursor-pointer group active:scale-[0.99] transition-all"
        >
          <div>
            <div className="flex items-center justify-between pb-3.5 border-b border-black/[0.05]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 border border-blue-200/60 flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-3xs uppercase font-semibold tracking-wider text-neutral-400 block leading-none">Milestones</span>
                  <span className="font-bold text-sm text-neutral-900">Work Packages & Progress</span>
                </div>
              </div>
              <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200/60">
                62% Physical
              </span>
            </div>

            <div className="mt-4 space-y-3.5">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-neutral-900">RCC Superstructure & Columns</span>
                  <span className="font-mono text-blue-700 font-bold">65%</span>
                </div>
                <div className="w-full bg-neutral-100 rounded-full h-2 mt-1.5 overflow-hidden">
                  <div className="h-full bg-blue-600 rounded-full" style={{ width: '65%' }} />
                </div>
                <span className="text-3xs text-neutral-400 mt-1 block">Contractor: Krishna Precast</span>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-neutral-900">Blockwork & Masonry</span>
                  <span className="font-mono text-amber-700 font-bold">40%</span>
                </div>
                <div className="w-full bg-neutral-100 rounded-full h-2 mt-1.5 overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: '40%' }} />
                </div>
                <span className="text-3xs text-neutral-400 mt-1 block">Contractor: Murugan Masonry</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-black/[0.05] flex items-center justify-between text-xs font-semibold text-neutral-900 group-hover:text-blue-600 transition-colors">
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
          className="card spot p-5 sm:p-6 rounded-3xl border border-teal-200/80 bg-gradient-to-br from-white via-white to-teal-50/50 flex flex-col justify-between cursor-pointer group active:scale-[0.99] transition-all"
        >
          <div>
            <div className="flex items-center justify-between pb-3.5 border-b border-black/[0.05]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 border border-teal-200/60 flex items-center justify-center">
                  <FileSpreadsheet className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-3xs uppercase font-semibold tracking-wider text-teal-700 block leading-none">Instant Report</span>
                  <span className="font-bold text-sm text-neutral-900">WhatsApp DPR</span>
                </div>
              </div>
              <Share2 className="w-4 h-4 text-teal-700" />
            </div>

            <div className="mt-3.5 space-y-1.5">
              <span className="text-base font-bold text-neutral-900 block leading-tight">
                Daily Progress Report
              </span>
              <p className="text-2xs text-neutral-500 leading-relaxed">
                1-tap copy of collated manpower, material consumption, and expense figures formatted for management WhatsApp groups.
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-teal-200/60 flex items-center justify-between text-xs font-semibold text-teal-800">
            <span>Copy WhatsApp DPR</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>

        {/* =========================================================
            BENTO CELL 7: LIVE OPERATIONAL AUDIT FEED (Span 1)
            ========================================================= */}
        <div
          onPointerMove={handlePointerMove}
          className="card spot p-5 sm:p-6 rounded-3xl border border-black/[0.06] flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between pb-3.5 border-b border-black/[0.05]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-neutral-100 text-neutral-800 border border-black/[0.05] flex items-center justify-center">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-3xs uppercase font-semibold tracking-wider text-neutral-400 block leading-none">Audit Trail</span>
                  <span className="font-bold text-sm text-neutral-900">Activity Feed</span>
                </div>
              </div>
              <span className="text-3xs font-mono font-semibold text-neutral-500">{activityLogs.length} events</span>
            </div>

            <div className="mt-3 space-y-2 max-h-40 overflow-y-auto no-scrollbar">
              {activityLogs.length === 0 ? (
                <p className="text-2xs text-neutral-400">No actions recorded yet.</p>
              ) : (
                activityLogs.slice(0, 3).map((log) => (
                  <div key={log.id} className="text-2xs pb-2 border-b border-black/[0.04] last:border-none">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-neutral-900 truncate max-w-[130px]">{log.action.replace(/_/g, ' ')}</span>
                      <span className="text-3xs font-mono text-neutral-400">{formatTimeIN(log.createdAt)}</span>
                    </div>
                    <p className="text-3xs text-neutral-500 truncate mt-0.5">{log.details}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-black/[0.05] flex items-center justify-between text-2xs font-semibold text-neutral-400">
            <span>Real-time Audit Log</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          </div>
        </div>
      </div>
    </div>
  );
};
