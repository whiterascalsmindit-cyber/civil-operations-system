import React, { useMemo } from 'react';
import {
  Users,
  Package,
  Wallet,
  ChevronRight,
  Info,
  Activity,
  FileSpreadsheet,
} from 'lucide-react';
import { useOperations } from '../../hooks/useOperations';
import { CurrencyDisplay } from '../../components/shared/CurrencyDisplay';
import { generateProjectAlerts } from '../../lib/alerts';
import { formatDateIN, formatTimeIN, getGreeting } from '../../lib/dateFormat';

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

  // === MATERIAL HEALTH ===
  const cementMaterial = materials.find((m) => m.name.toLowerCase().includes('cement'));
  const cementStock = cementMaterial ? cementMaterial.currentStock : 0;
  const cementUOM = cementMaterial ? cementMaterial.uom : 'Bags';

  // === FINANCIAL HEALTH ===
  const totalDisbursedPaise = payments.reduce((sum, p) => sum + p.amountPaise, 0);
  const budgetPaise = currentProject?.budgetPaise || 3500000000;

  // === INTELLIGENT ALERTS (GENTLE, NON-ALARMING) ===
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

  return (
    <div className="space-y-4 sm:space-y-6 max-w-4xl mx-auto">
      {/* Gentle Notice Bar (Only if genuinely noteworthy, never overwhelming) */}
      {alerts.length > 0 && alerts[0].severity === 'critical' && (
        <div className="bg-amber-50/80 border border-amber-200/90 rounded-2xl p-3 sm:p-3.5 flex items-center justify-between gap-3 text-xs shadow-rest">
          <div className="flex items-center gap-2.5 min-w-0">
            <Info className="w-4 h-4 text-amber-700 flex-shrink-0" />
            <span className="text-neutral-text font-medium truncate">
              {alerts[0].title}
            </span>
          </div>
          {alerts[0].actionTab && (
            <button
              type="button"
              onClick={() => onNavigateTab(alerts[0].actionTab!)}
              className="text-xs font-bold text-amber-800 underline whitespace-nowrap flex-shrink-0 hover:text-amber-900"
            >
              {alerts[0].actionLabel || 'View'}
            </button>
          )}
        </div>
      )}

      {/* === HERO: TODAY ON SITE === */}
      <div className="bg-neutral-surface border border-neutral-border rounded-2xl p-4 sm:p-5 shadow-rest">
        <div className="flex items-center justify-between pb-3 border-b border-neutral-border/60">
          <div>
            <div className="text-2xs font-extrabold uppercase tracking-wider text-neutral-muted">
              {getGreeting()}, Site Engineer
            </div>
            <h1 className="text-base sm:text-lg font-extrabold text-neutral-text mt-0.5">
              Today on Site • {formatDateIN(selectedDate)}
            </h1>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 text-3xs font-extrabold rounded-full border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Shift Active
          </span>
        </div>

        {/* 3 Core Vitals Row */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-3.5">
          {/* Labour */}
          <button
            type="button"
            onClick={() => onNavigateTab('labour')}
            className="p-2 sm:p-3 rounded-xl hover:bg-neutral-ground transition-colors text-left group"
          >
            <div className="text-3xs sm:text-2xs font-bold text-neutral-muted uppercase tracking-wider flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-blue-600" />
              <span>Labour</span>
            </div>
            <div className="text-lg sm:text-2xl font-extrabold text-neutral-text tabular-nums mt-0.5">
              {activeWorkersCount + checkedOutCount}
              <span className="text-xs font-bold text-neutral-muted"> / {workers.length}</span>
            </div>
            <div className="text-3xs text-neutral-muted mt-0.5 font-medium truncate">
              {activeWorkersCount > 0 ? `${activeWorkersCount} on site now` : 'Ready for check-in'}
            </div>
          </button>

          {/* Cement */}
          <button
            type="button"
            onClick={() => onNavigateTab('materials')}
            className="p-2 sm:p-3 rounded-xl hover:bg-neutral-ground transition-colors text-left border-x border-neutral-border/60 group"
          >
            <div className="text-3xs sm:text-2xs font-bold text-neutral-muted uppercase tracking-wider flex items-center gap-1">
              <Package className="w-3.5 h-3.5 text-emerald-600" />
              <span>Cement</span>
            </div>
            <div className="text-lg sm:text-2xl font-extrabold text-neutral-text tabular-nums mt-0.5">
              {cementStock}
              <span className="text-xs font-bold text-neutral-muted"> {cementUOM}</span>
            </div>
            <div className="text-3xs text-neutral-muted mt-0.5 font-medium truncate">
              {materials.length} materials tracked
            </div>
          </button>

          {/* Expenses */}
          <button
            type="button"
            onClick={() => onNavigateTab('expenses')}
            className="p-2 sm:p-3 rounded-xl hover:bg-neutral-ground transition-colors text-left group"
          >
            <div className="text-3xs sm:text-2xs font-bold text-neutral-muted uppercase tracking-wider flex items-center gap-1">
              <Wallet className="w-3.5 h-3.5 text-purple-600" />
              <span>Expenses</span>
            </div>
            <div className="text-lg sm:text-2xl font-extrabold text-neutral-text tabular-nums mt-0.5">
              <CurrencyDisplay paise={totalDisbursedPaise > 0 ? totalDisbursedPaise : 0} compact />
            </div>
            <div className="text-3xs text-neutral-muted mt-0.5 font-medium truncate">
              Petty cash disbursed
            </div>
          </button>
        </div>
      </div>

      {/* === 3 PRIMARY DAILY ACTIONS (CALM & OBVIOUS) === */}
      <div className="space-y-2.5 sm:space-y-3">
        <div className="text-2xs font-extrabold uppercase tracking-wider text-neutral-muted px-1">
          Daily Site Operations
        </div>

        {/* 1. Labour Attendance */}
        <button
          type="button"
          onClick={() => onNavigateTab('labour')}
          className="w-full p-4 bg-neutral-surface hover:bg-neutral-ground active:scale-[0.99] border border-neutral-border rounded-2xl shadow-rest text-left transition-all flex items-center justify-between gap-3 group"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 border border-blue-200/60 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
              <Users className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-extrabold text-sm text-neutral-text">
                Labour Attendance & Shifts
              </div>
              <div className="text-xs text-neutral-muted mt-0.5 truncate">
                Check in masons, helpers & bar benders for today's work
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-2xs font-bold px-2 py-1 bg-neutral-sunk text-neutral-text rounded-lg hidden xs:inline-block">
              {activeWorkersCount + checkedOutCount} / {workers.length} Present
            </span>
            <ChevronRight className="w-4 h-4 text-neutral-muted group-hover:text-neutral-text group-hover:translate-x-0.5 transition-all" />
          </div>
        </button>

        {/* 2. Materials & Stock */}
        <button
          type="button"
          onClick={() => onNavigateTab('materials')}
          className="w-full p-4 bg-neutral-surface hover:bg-neutral-ground active:scale-[0.99] border border-neutral-border rounded-2xl shadow-rest text-left transition-all flex items-center justify-between gap-3 group"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200/60 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
              <Package className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-extrabold text-sm text-neutral-text">
                Materials & Deliveries
              </div>
              <div className="text-xs text-neutral-muted mt-0.5 truncate">
                Log incoming cement/steel trucks or record bags consumed
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-2xs font-bold px-2 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg hidden xs:inline-block">
              Stock Healthy
            </span>
            <ChevronRight className="w-4 h-4 text-neutral-muted group-hover:text-neutral-text group-hover:translate-x-0.5 transition-all" />
          </div>
        </button>

        {/* 3. Expenses & Advances */}
        <button
          type="button"
          onClick={() => onNavigateTab('expenses')}
          className="w-full p-4 bg-neutral-surface hover:bg-neutral-ground active:scale-[0.99] border border-neutral-border rounded-2xl shadow-rest text-left transition-all flex items-center justify-between gap-3 group"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 border border-purple-200/60 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
              <Wallet className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-extrabold text-sm text-neutral-text">
                Petty Cash & Advances
              </div>
              <div className="text-xs text-neutral-muted mt-0.5 truncate">
                Record diesel, machinery rent, or worker cash advances
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-2xs font-bold px-2 py-1 bg-neutral-sunk text-neutral-text rounded-lg hidden xs:inline-block">
              Ledger Active
            </span>
            <ChevronRight className="w-4 h-4 text-neutral-muted group-hover:text-neutral-text group-hover:translate-x-0.5 transition-all" />
          </div>
        </button>
      </div>

      {/* === WHATSAPP DAILY PROGRESS REPORT (DPR) === */}
      <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200/90 rounded-2xl p-4 sm:p-5 shadow-rest flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-2xs font-extrabold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Daily Progress Report (DPR)
            </span>
          </div>
          <div className="font-extrabold text-sm sm:text-base text-emerald-950">
            Send Today's Site Update on WhatsApp
          </div>
          <p className="text-xs text-emerald-800/80 leading-relaxed max-w-md">
            Formats today's labour attendance, material movements, and expenses into a 1-click WhatsApp message for clients and Head Office.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab('reports')}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs rounded-xl shadow-raise flex items-center justify-center gap-2 min-h-[44px] transition-all flex-shrink-0"
        >
          <span>Share DPR to WhatsApp</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* === RECENT SITE ACTIVITY (CLEAN LIST) === */}
      <div className="bg-neutral-surface rounded-2xl border border-neutral-border shadow-rest overflow-hidden">
        <div className="p-3.5 sm:p-4 border-b border-neutral-border bg-neutral-sunk flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-neutral-dark" />
            <h3 className="font-extrabold text-xs uppercase tracking-wider text-neutral-text">
              Recent Site Activity
            </h3>
          </div>
          <span className="text-2xs font-semibold text-neutral-muted tabular-nums">
            {activityLogs.length} events
          </span>
        </div>

        <div className="divide-y divide-neutral-border max-h-60 overflow-y-auto">
          {activityLogs.length === 0 ? (
            <div className="p-4 text-center text-xs text-neutral-muted">
              No recent activity recorded yet today.
            </div>
          ) : (
            activityLogs.slice(0, 8).map((log) => (
              <div
                key={log.id}
                className="p-3 sm:p-3.5 hover:bg-neutral-ground transition-colors flex items-start justify-between gap-3 text-xs"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-neutral-text font-mono uppercase text-3xs px-1.5 py-0.5 rounded bg-neutral-sunk border border-neutral-border flex-shrink-0">
                      {log.action.replace(/_/g, ' ')}
                    </span>
                    <span className="font-medium text-neutral-text truncate">{log.details}</span>
                  </div>
                  <div className="text-3xs text-neutral-muted">
                    {log.userName}
                  </div>
                </div>

                <div className="text-3xs font-mono text-neutral-muted whitespace-nowrap flex-shrink-0">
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
