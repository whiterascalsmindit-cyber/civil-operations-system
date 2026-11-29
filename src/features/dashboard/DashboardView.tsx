import React, { useMemo, useState } from 'react';
import {
  Info,
  FileSpreadsheet,
  Share2,
  ArrowUpRight,
  ShieldCheck,
  Sun,
  ChevronLeft,
  ChevronRight,
  Plus,
  ArrowRight,
} from 'lucide-react';
import { useOperations } from '../../hooks/useOperations';
import { generateProjectAlerts } from '../../lib/alerts';
import { formatDateIN, formatTimeIN } from '../../lib/dateFormat';
import { CurrencyDisplay } from '../../components/shared/CurrencyDisplay';

interface DashboardViewProps {
  onNavigateTab: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigateTab }) => {
  const {
    currentProject,
    selectedDate,
    setSelectedDate,
    workers,
    sessions,
    materials,
    expenses,
    payments,
    advances,
    activityLogs,
    addToast,
  } = useOperations();

  // Active board stage filter in Task Board (Planex style: All / On Site / Completed / Pending)
  const [activeBoardTab, setActiveBoardTab] = useState<'on_site' | 'completed' | 'pending'>('on_site');

  // Month state for interactive Calendar widget (defaults to selectedDate's month/year)
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const d = new Date(selectedDate);
    return isNaN(d.getTime()) ? new Date() : d;
  });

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

  // === WORK PACKAGES (Planex Projects Table) ===
  const workPackages = [
    { name: 'Excavation & Earthwork', contractor: 'Sri Balaji Earthmovers', pct: 100, status: 'Completed', priority: 'Low', deadline: 'Jan 25', color: 'emerald' },
    { name: 'Substructure & Foundation (PCC)', contractor: 'Direct Labour', pct: 100, status: 'Completed', priority: 'Medium', deadline: 'Feb 10', color: 'emerald' },
    { name: 'RCC Superstructure & Columns', contractor: 'Krishna Precast', pct: 65, status: 'In Progress', priority: 'Urgent', deadline: 'Apr 15', color: 'blue' },
    { name: 'Blockwork & Masonry', contractor: 'Murugan Masonry', pct: 40, status: 'In Progress', priority: 'High', deadline: 'May 10', color: 'blue' },
    { name: 'Internal & External Plastering', contractor: 'Murugan Masonry', pct: 15, status: 'In Review', priority: 'Medium', deadline: 'Jun 20', color: 'amber' },
  ];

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

  // Calendar calculations
  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();
  const monthName = calendarMonth.toLocaleString('default', { month: 'long', year: 'numeric' });
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const handlePrevMonth = () => {
    setCalendarMonth(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCalendarMonth(new Date(year, month + 1, 1));
  };

  const handleSelectDay = (day: number) => {
    const formatted = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setSelectedDate(formatted);
    addToast({
      type: 'info',
      title: 'Site Date Changed',
      message: `Switched operational context to ${formatDateIN(formatted)}`,
    });
  };

  const selectedDayNumber = useMemo(() => {
    const d = new Date(selectedDate);
    if (d.getFullYear() === year && d.getMonth() === month) {
      return d.getDate();
    }
    return null;
  }, [selectedDate, year, month]);

  return (
    <div className="space-y-5 max-w-7xl mx-auto pb-8">
      {/* =========================================================================
          PLANEX GREETING & COMMAND RIBBON
          ========================================================================= */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 flex items-center gap-2">
            <span>Welcome back, Srikanth</span>
            <span className="text-2xl">👋</span>
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 font-normal mt-1 flex items-center gap-2 flex-wrap">
            <span>Here's a quick overview of your site operations today.</span>
            <span className="hidden sm:inline text-neutral-300">•</span>
            <span className="font-semibold text-neutral-700">{formatDateIN(selectedDate)}</span>
          </p>
        </div>

        {/* Planex Right Badges / Status Pills */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-black/[0.08] shadow-xs text-xs font-semibold text-neutral-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Shift Active</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-black/[0.08] shadow-xs text-xs font-semibold text-emerald-800">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Zero Incidents</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-black/[0.08] shadow-xs text-xs font-semibold text-amber-900">
            <Sun className="w-3.5 h-3.5 text-amber-600" />
            <span>32°C Clear</span>
          </span>
        </div>
      </div>

      {/* Alert Banner if critical */}
      {alerts.length > 0 && alerts[0].severity === 'critical' && (
        <div className="bg-amber-50/90 rounded-2xl p-3.5 flex items-center justify-between gap-3 text-xs border border-amber-200/80 shadow-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <Info className="w-4 h-4 text-amber-700 flex-shrink-0" />
            <span className="text-amber-900 font-medium truncate">{alerts[0].title}</span>
          </div>
          {alerts[0].actionTab && (
            <button
              type="button"
              onClick={() => onNavigateTab(alerts[0].actionTab!)}
              className="text-xs font-bold text-amber-900 underline whitespace-nowrap flex-shrink-0 hover:text-black transition-colors"
            >
              {alerts[0].actionLabel || 'View'}
            </button>
          )}
        </div>
      )}

      {/* =========================================================================
          HERO 4-KPI ROW (FIELDWORK SIGNATURE NUMERALS + COLORED ACCENTS)
          ========================================================================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* Metric 1: Physical Progress */}
        <div
          onClick={() => onNavigateTab('projects')}
          className="bg-white rounded-3xl p-4 sm:p-5 border border-black/[0.06] shadow-xs hover:border-black/[0.12] transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-3xs uppercase font-bold tracking-wider text-neutral-400">Total Progress</span>
              <span className="w-2 h-2 rounded-full bg-blue-600" />
            </div>
            <div className="mt-2">
              <span className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900 tabular-nums">
                43%
              </span>
              {/* Fieldwork Colored Accent Underline */}
              <div className="w-12 h-[3px] bg-blue-600 rounded-full mt-2" />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-2xs text-neutral-500 font-medium pt-2 border-t border-black/[0.04]">
            <span>5 Active Packages</span>
            <span className="text-3xs font-mono text-neutral-400">SBB-01</span>
          </div>
        </div>

        {/* Metric 2: Workforce Attendance */}
        <div
          onClick={() => onNavigateTab('labour')}
          className="bg-white rounded-3xl p-4 sm:p-5 border border-black/[0.06] shadow-xs hover:border-black/[0.12] transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-3xs uppercase font-bold tracking-wider text-neutral-400">Muster Attendance</span>
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
            </div>
            <div className="mt-2">
              <span className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900 tabular-nums">
                {totalPresentToday} <span className="text-base sm:text-lg font-normal text-neutral-400">/ {totalRosterCount}</span>
              </span>
              {/* Fieldwork Colored Accent Underline */}
              <div className="w-12 h-[3px] bg-emerald-600 rounded-full mt-2" />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-2xs text-neutral-500 font-medium pt-2 border-t border-black/[0.04]">
            <span>{attendancePct}% on-site</span>
            <span className="text-3xs text-emerald-700 font-bold">{checkedOutCount} checked out</span>
          </div>
        </div>

        {/* Metric 3: Critical Material Stocks */}
        <div
          onClick={() => onNavigateTab('materials')}
          className="bg-white rounded-3xl p-4 sm:p-5 border border-black/[0.06] shadow-xs hover:border-black/[0.12] transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-3xs uppercase font-bold tracking-wider text-neutral-400">Materials Radar</span>
              <span className="w-2 h-2 rounded-full bg-amber-600" />
            </div>
            <div className="mt-2">
              <span className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900 tabular-nums">
                3 <span className="text-base sm:text-lg font-normal text-neutral-400">Items</span>
              </span>
              {/* Fieldwork Colored Accent Underline */}
              <div className="w-12 h-[3px] bg-amber-600 rounded-full mt-2" />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-2xs text-neutral-500 font-medium pt-2 border-t border-black/[0.04]">
            <span>Cement: {cementStock} Bags {isCementLow ? '(Low)' : ''}</span>
            <span className="text-3xs text-neutral-400 font-mono">Steel: {steelStock} MT · Sand: {sandStock} {sandUOM}</span>
          </div>
        </div>

        {/* Metric 4: Committed Expenditure */}
        <div
          onClick={() => onNavigateTab('expenses')}
          className="bg-white rounded-3xl p-4 sm:p-5 border border-black/[0.06] shadow-xs hover:border-black/[0.12] transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-3xs uppercase font-bold tracking-wider text-neutral-400">Committed Ledger</span>
              <span className="w-2 h-2 rounded-full bg-purple-600" />
            </div>
            <div className="mt-2">
              <span className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900 tabular-nums">
                <CurrencyDisplay paise={totalIncurredPaise} compact />
              </span>
              {/* Fieldwork Colored Accent Underline */}
              <div className="w-12 h-[3px] bg-purple-600 rounded-full mt-2" />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-2xs text-neutral-500 font-medium pt-2 border-t border-black/[0.04]">
            <span>Budget: ₹3.50 Cr</span>
            <span className="text-3xs text-purple-700 font-bold">
              {budgetSpentPct}% spent (<CurrencyDisplay paise={totalDisbursedPaise} compact /> paid)
            </span>
          </div>
        </div>
      </div>

      {/* =========================================================================
          PLANEX MASTER 2-COLUMN COMPOSITION
          Col 1 (7/12): Projects Table & Operations Task Board
          Col 2 (5/12): Interactive Calendar & Sprint Progress & DPR
          ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* =========================================================
            LEFT COLUMN (7 cols): Projects Table + Task Board
            ========================================================= */}
        <div className="lg:col-span-7 space-y-5">
          {/* CARD 1: Projects Table (Planex Projects View) */}
          <div className="bg-white rounded-3xl border border-black/[0.06] p-5 sm:p-6 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-black/[0.05]">
              <div>
                <h2 className="text-base font-bold text-neutral-900 tracking-tight">Projects</h2>
                <p className="text-2xs text-neutral-400 font-medium">Your active packages overview</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('projects')}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-neutral-900 hover:bg-black text-white text-xs font-semibold shadow-xs transition-all active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Package</span>
              </button>
            </div>

            {/* Table */}
            <div className="mt-3 overflow-x-auto no-scrollbar">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-3xs uppercase font-bold text-neutral-400 border-b border-black/[0.04]">
                    <th className="py-2.5 font-semibold">Project Name</th>
                    <th className="py-2.5 font-semibold">Status</th>
                    <th className="py-2.5 font-semibold">Progress</th>
                    <th className="py-2.5 font-semibold hidden sm:table-cell">Priority</th>
                    <th className="py-2.5 font-semibold hidden md:table-cell">Deadline</th>
                    <th className="py-2.5 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.04]">
                  {workPackages.map((pkg, idx) => (
                    <tr
                      key={idx}
                      onClick={() => onNavigateTab('projects')}
                      className="group hover:bg-neutral-50/80 transition-colors cursor-pointer"
                    >
                      <td className="py-3 pr-2">
                        <div className="font-semibold text-neutral-900 leading-snug truncate max-w-[170px]">
                          {pkg.name}
                        </div>
                        <div className="text-3xs text-neutral-400 truncate max-w-[150px]">
                          {pkg.contractor}
                        </div>
                      </td>
                      <td className="py-3 px-1">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-3xs font-semibold whitespace-nowrap ${
                            pkg.status === 'Completed'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/60'
                              : pkg.status === 'In Progress'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200/60'
                              : 'bg-amber-50 text-amber-800 border border-amber-200/60'
                          }`}
                        >
                          {pkg.status}
                        </span>
                      </td>
                      <td className="py-3 px-2 min-w-[110px]">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-neutral-100 rounded-full h-1.5 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                pkg.pct === 100 ? 'bg-emerald-500' : pkg.pct > 50 ? 'bg-blue-600' : 'bg-amber-500'
                              }`}
                              style={{ width: `${pkg.pct}%` }}
                            />
                          </div>
                          <span className="font-mono text-3xs font-bold text-neutral-600 tabular-nums">
                            {pkg.pct}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-1 hidden sm:table-cell">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-3xs font-semibold ${
                            pkg.priority === 'Urgent'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200/50'
                              : pkg.priority === 'High'
                              ? 'bg-amber-50 text-amber-800 border border-amber-200/50'
                              : 'bg-neutral-100 text-neutral-600 border border-black/[0.04]'
                          }`}
                        >
                          {pkg.priority}
                        </span>
                      </td>
                      <td className="py-3 px-1 text-2xs text-neutral-500 hidden md:table-cell whitespace-nowrap">
                        {pkg.deadline}
                      </td>
                      <td className="py-3 pl-2 text-right">
                        <span className="inline-flex items-center gap-0.5 text-2xs font-bold text-neutral-900 group-hover:text-blue-600 transition-colors">
                          <span>View</span>
                          <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* CARD 2: Task Board (Planex Task Board Layout) */}
          <div className="bg-white rounded-3xl border border-black/[0.06] p-5 sm:p-6 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-black/[0.05]">
              <div>
                <h2 className="text-base font-bold text-neutral-900 tracking-tight">Site Operations Board</h2>
                <p className="text-2xs text-neutral-400 font-medium">Manage trade assignments across shift stages</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('labour')}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-neutral-900 hover:bg-black text-white text-xs font-semibold shadow-xs transition-all active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Shift Check-In</span>
              </button>
            </div>

            {/* Board Column Switches */}
            <div className="mt-4 flex items-center gap-2 p-1 bg-neutral-100/80 rounded-2xl border border-black/[0.04]">
              <button
                type="button"
                onClick={() => setActiveBoardTab('on_site')}
                className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  activeBoardTab === 'on_site'
                    ? 'bg-white text-neutral-900 shadow-xs'
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                <span>On Site Now</span>
                <span className="text-3xs px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800">
                  {activeWorkersCount}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveBoardTab('completed')}
                className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  activeBoardTab === 'completed'
                    ? 'bg-white text-neutral-900 shadow-xs'
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                <span>Shift Done</span>
                <span className="text-3xs px-1.5 py-0.2 rounded-full bg-neutral-200 text-neutral-700">
                  {checkedOutCount}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveBoardTab('pending')}
                className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  activeBoardTab === 'pending'
                    ? 'bg-white text-neutral-900 shadow-xs'
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                <span>Yet to Check In</span>
                <span className="text-3xs px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800">
                  {absentCount}
                </span>
              </button>
            </div>

            {/* Worker Cards Inside Stage */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeBoardTab === 'on_site' && (
                <>
                  <div className="p-3.5 rounded-2xl bg-neutral-50/80 border border-black/[0.04] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-3xs font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200/60">
                        Mason
                      </span>
                      <span className="text-3xs font-mono text-emerald-700 font-bold">Checked in 8:00 AM</span>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-neutral-900">Ramesh Kumar</div>
                      <div className="text-3xs text-neutral-400 mt-0.5">Assigned to: RCC Superstructure</div>
                    </div>
                    <div className="pt-2 border-t border-black/[0.04] flex items-center justify-between text-2xs">
                      <span className="text-neutral-500">Wage: ₹900/day</span>
                      <span className="font-bold text-neutral-900">Active</span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-neutral-50/80 border border-black/[0.04] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-3xs font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-900 border border-blue-200/60">
                        Barbender
                      </span>
                      <span className="text-3xs font-mono text-emerald-700 font-bold">Checked in 8:15 AM</span>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-neutral-900">Suresh Verma</div>
                      <div className="text-3xs text-neutral-400 mt-0.5">Assigned to: Column Ring Fabrication</div>
                    </div>
                    <div className="pt-2 border-t border-black/[0.04] flex items-center justify-between text-2xs">
                      <span className="text-neutral-500">Wage: ₹850/day</span>
                      <span className="font-bold text-neutral-900">Active</span>
                    </div>
                  </div>
                </>
              )}

              {activeBoardTab === 'completed' && (
                <>
                  <div className="p-3.5 rounded-2xl bg-neutral-50/80 border border-black/[0.04] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-3xs font-bold px-2 py-0.5 rounded-full bg-teal-50 text-teal-900 border border-teal-200/60">
                        Helper
                      </span>
                      <span className="text-3xs font-mono text-neutral-500 font-bold">8.0 hrs completed</span>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-neutral-900">Anil Rao</div>
                      <div className="text-3xs text-neutral-400 mt-0.5">Checked out: 5:00 PM</div>
                    </div>
                    <div className="pt-2 border-t border-black/[0.04] flex items-center justify-between text-2xs">
                      <span className="text-neutral-500">Earned: ₹600</span>
                      <span className="font-bold text-emerald-700">Disbursed</span>
                    </div>
                  </div>
                </>
              )}

              {activeBoardTab === 'pending' && (
                <>
                  <div className="p-3.5 rounded-2xl bg-neutral-50/80 border border-black/[0.04] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-3xs font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200/60">
                        Carpenter
                      </span>
                      <span className="text-3xs font-mono text-amber-700 font-bold">Late Arrival</span>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-neutral-900">Venkat Reddy</div>
                      <div className="text-3xs text-neutral-400 mt-0.5">Shuttering work package</div>
                    </div>
                    <div className="pt-2 border-t border-black/[0.04] flex items-center justify-between text-2xs">
                      <button
                        type="button"
                        onClick={() => onNavigateTab('labour')}
                        className="text-xs font-bold text-blue-600 hover:text-blue-800"
                      >
                        Individual Check-In →
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-black/[0.05] flex items-center justify-between text-xs font-semibold text-neutral-900">
              <span className="text-neutral-500">Trade Breakdown:</span>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-3xs font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-900">
                  {masonsCount} Masons
                </span>
                <span className="text-3xs font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-900">
                  {barbendersCount} Barbenders
                </span>
                <span className="text-3xs font-bold px-2 py-0.5 rounded-full bg-orange-50 text-orange-900">
                  {carpentersCount} Carpenters
                </span>
                <span className="text-3xs font-bold px-2 py-0.5 rounded-full bg-teal-50 text-teal-900">
                  {helpersCount} Labour
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================
            RIGHT COLUMN (5 cols): Interactive Calendar + Sprint Progress + DPR
            ========================================================= */}
        <div className="lg:col-span-5 space-y-5">
          {/* CARD 1: Interactive Month Calendar (Planex Calendar) */}
          <div className="bg-white rounded-3xl border border-black/[0.06] p-5 sm:p-6 shadow-xs">
            <div className="flex items-center justify-between pb-3.5 border-b border-black/[0.05]">
              <div>
                <h2 className="text-base font-bold text-neutral-900 tracking-tight">Calendar</h2>
                <p className="text-2xs text-neutral-400 font-medium">View tasks and project deadlines</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  setCalendarMonth(now);
                  const formatted = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
                  setSelectedDate(formatted);
                }}
                className="px-3 py-1.5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-3xs font-bold transition-all active:scale-95"
              >
                Today
              </button>
            </div>

            {/* Calendar Controls */}
            <div className="mt-3.5 flex items-center justify-between">
              <span className="font-bold text-sm text-neutral-900">{monthName}</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  className="p-1 rounded-full hover:bg-neutral-100 text-neutral-500 transition-colors"
                  title="Previous Month"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  className="p-1 rounded-full hover:bg-neutral-100 text-neutral-500 transition-colors"
                  title="Next Month"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Calendar Weekday Names */}
            <div className="grid grid-cols-7 gap-1 mt-3 text-center text-3xs font-semibold text-neutral-400">
              <span>Sun</span>
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
            </div>

            {/* Calendar Days Grid */}
            <div className="grid grid-cols-7 gap-1 mt-1.5 text-center text-xs">
              {Array.from({ length: firstDay }).map((_, i) => (
                <div key={`empty-${i}`} className="h-8" />
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const dayNum = i + 1;
                const isSelected = dayNum === selectedDayNumber;
                return (
                  <button
                    key={dayNum}
                    type="button"
                    onClick={() => handleSelectDay(dayNum)}
                    className={`h-8 w-8 mx-auto rounded-full flex flex-col items-center justify-center transition-all ${
                      isSelected
                        ? 'bg-neutral-900 text-white font-bold shadow-xs scale-105'
                        : 'text-neutral-700 hover:bg-neutral-100 font-medium'
                    }`}
                  >
                    <span className="leading-none">{String(dayNum).padStart(2, '0')}</span>
                    {dayNum === 29 && (
                      <span className={`w-1 h-1 rounded-full mt-0.5 ${isSelected ? 'bg-white' : 'bg-emerald-500'}`} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* CARD 2: Sprint Progress & Subcontractors (Fieldwork Progress Segment) */}
          <div className="bg-white rounded-3xl border border-black/[0.06] p-5 sm:p-6 shadow-xs">
            <div className="flex items-center justify-between pb-3.5 border-b border-black/[0.05]">
              <div>
                <span className="text-3xs uppercase font-bold tracking-wider text-neutral-400 block">Milestone Delivery</span>
                <h3 className="font-bold text-sm text-neutral-900 mt-0.5">Sprint 11 Site Progress</h3>
              </div>
              <span className="text-3xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/60">
                86% Velocity
              </span>
            </div>

            {/* Fieldwork Segmented Progress Bar */}
            <div className="mt-4">
              <div className="w-full h-3 rounded-full overflow-hidden flex bg-neutral-100">
                <div className="bg-emerald-500 h-full" style={{ width: '45%' }} title="Completed: 45%" />
                <div className="bg-blue-600 h-full" style={{ width: '35%' }} title="In Progress: 35%" />
                <div className="bg-amber-500 h-full" style={{ width: '20%' }} title="Pending: 20%" />
              </div>
              <div className="flex items-center justify-between text-3xs font-bold mt-2">
                <span className="text-emerald-700 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  2 Done
                </span>
                <span className="text-blue-700 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-blue-600" />
                  3 In Progress
                </span>
                <span className="text-amber-700 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  1 Upcoming
                </span>
              </div>
            </div>

            {/* Subcontractor team members list (Fieldwork team cards) */}
            <div className="mt-4 pt-3.5 border-t border-black/[0.04] space-y-2.5">
              <span className="text-3xs uppercase font-bold tracking-wider text-neutral-400 block">Active Subcontractors</span>

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-800 font-bold text-3xs flex items-center justify-center">
                    KP
                  </div>
                  <div>
                    <div className="font-semibold text-neutral-900 leading-tight">Krishna Precast</div>
                    <div className="text-3xs text-neutral-400">RCC Superstructure</div>
                  </div>
                </div>
                <span className="font-mono text-3xs font-bold text-blue-700">65%</span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-amber-100 text-amber-900 font-bold text-3xs flex items-center justify-center">
                    MM
                  </div>
                  <div>
                    <div className="font-semibold text-neutral-900 leading-tight">Murugan Masonry</div>
                    <div className="text-3xs text-neutral-400">Blockwork & Masonry</div>
                  </div>
                </div>
                <span className="font-mono text-3xs font-bold text-amber-700">40%</span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 font-bold text-3xs flex items-center justify-center">
                    SB
                  </div>
                  <div>
                    <div className="font-semibold text-neutral-900 leading-tight">Sri Balaji Earthmovers</div>
                    <div className="text-3xs text-neutral-400">Excavation & Earthwork</div>
                  </div>
                </div>
                <span className="font-mono text-3xs font-bold text-emerald-700">100%</span>
              </div>
            </div>
          </div>

          {/* CARD 3: 1-Tap WhatsApp DPR Share */}
          <div
            onClick={handleShareDPR}
            className="bg-white rounded-3xl border border-black/[0.06] p-5 sm:p-6 shadow-xs hover:border-black/[0.12] transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 border border-teal-200/60 flex items-center justify-center">
                  <FileSpreadsheet className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-3xs uppercase font-bold tracking-wider text-teal-700 block">Instant Export</span>
                  <span className="font-bold text-sm text-neutral-900">WhatsApp Daily Progress Report</span>
                </div>
              </div>
              <Share2 className="w-4 h-4 text-neutral-400 group-hover:text-teal-700 transition-colors" />
            </div>
            <p className="text-2xs text-neutral-500 mt-2 leading-relaxed">
              1-tap collated summary of today's attendance, cement/steel inventory, and cash vouchers formatted for management WhatsApp groups.
            </p>
            <div className="mt-3.5 pt-3 border-t border-black/[0.04] flex items-center justify-between text-xs font-semibold text-teal-800">
              <span>Copy Formatted DPR</span>
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          FIELDWORK FULL-WIDTH HORIZONTAL ACTIVITY TIMELINE FEED
          ========================================================================= */}
      <div className="bg-white rounded-3xl border border-black/[0.06] p-5 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between pb-4 border-b border-black/[0.05]">
          <div>
            <span className="text-3xs uppercase font-bold tracking-wider text-neutral-400 block">Activity Feed</span>
            <h3 className="font-bold text-base text-neutral-900 mt-0.5">Site Operations Timeline</h3>
          </div>
          <span className="text-3xs font-mono font-semibold text-neutral-400">
            {activityLogs.length} events logged
          </span>
        </div>

        {/* Horizontal Timeline Connector with Nodes (Fieldwork Signature Activity Feed) */}
        <div className="mt-6 relative">
          {/* Continuous connector line */}
          <div className="absolute top-4 left-6 right-6 h-0.5 bg-neutral-200 hidden sm:block" />

          {/* Activity Cards along timeline */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 relative z-10">
            {activityLogs.length === 0 ? (
              <p className="text-2xs text-neutral-400">No actions logged today.</p>
            ) : (
              activityLogs.slice(0, 4).map((log) => (
                <div key={log.id} className="flex flex-col items-start space-y-2">
                  {/* Timeline Node dot */}
                  <div className="hidden sm:flex items-center justify-center w-8 h-8 rounded-full bg-white border-2 border-neutral-900 shadow-xs mb-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-neutral-900" />
                  </div>

                  {/* Activity Card */}
                  <div className="w-full p-3.5 rounded-2xl bg-neutral-50/80 border border-black/[0.04] space-y-1.5 hover:bg-neutral-100/60 transition-colors">
                    <div className="flex items-center justify-between">
                      <span className="text-3xs font-bold text-neutral-800 capitalize">
                        {log.action.replace(/_/g, ' ')}
                      </span>
                      <span className="text-3xs font-mono text-neutral-400">
                        {formatTimeIN(log.createdAt)}
                      </span>
                    </div>
                    <p className="text-2xs text-neutral-600 line-clamp-2 leading-relaxed">
                      {log.details}
                    </p>
                    <div className="pt-1 text-3xs font-medium text-neutral-400">
                      Site Supervisor
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
