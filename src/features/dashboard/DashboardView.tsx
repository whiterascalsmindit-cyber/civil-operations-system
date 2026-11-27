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
} from 'lucide-react';
import { useOperations } from '../../hooks/useOperations';
import { generateProjectAlerts } from '../../lib/alerts';
import { formatDateIN, formatTimeIN, getGreeting } from '../../lib/dateFormat';
import { StatCard } from '../../components/ui/StatCard';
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

  // === MATERIAL HEALTH ===
  const cementMaterial = materials.find((m) => m.name.toLowerCase().includes('cement'));
  const cementStock = cementMaterial ? cementMaterial.currentStock : 0;
  const cementUOM = cementMaterial ? cementMaterial.uom : 'Bags';
  const isCementLow = cementMaterial ? cementStock <= cementMaterial.minStockLevel : false;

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
    <div className="space-y-4 sm:space-y-6 max-w-4xl mx-auto pb-6">
      {/* Gentle Notice Bar (Only if noteworthy) */}
      {alerts.length > 0 && alerts[0].severity === 'critical' && (
        <div className="glass rounded-2xl p-3 sm:p-3.5 flex items-center justify-between gap-3 text-xs border border-signal/30 shadow-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <Info className="w-4 h-4 text-signal flex-shrink-0" />
            <span className="text-ink font-medium truncate">
              {alerts[0].title}
            </span>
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

      {/* === HERO: TODAY ON SITE SNAPSHOT === */}
      <div className="card spot p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-4 border-b border-cream-200/80">
          <div>
            <div className="eyebrow">
              {getGreeting()}, Site Engineer
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl text-ink tracking-tight mt-1">
              Today on Site • {formatDateIN(selectedDate)}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge tone="active" pulse>
              Shift Active
            </StatusBadge>
          </div>
        </div>

        {/* 3 Core Vitals Row using StatCard with illuminated ribbons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          {/* Labour Stat */}
          <StatCard
            label="LABOUR ON SITE"
            value={`${totalPresentToday} / ${workers.length}`}
            note={totalPresentToday > 0 ? `${activeWorkersCount} currently active` : 'No workers checked in yet'}
            tone={totalPresentToday > 0 ? 'active' : 'idle'}
            onClick={() => onNavigateTab('labour')}
          />

          {/* Cement Stock Stat */}
          <StatCard
            label="CEMENT STOCK"
            value={`${cementStock} ${cementUOM}`}
            note={isCementLow ? 'Stock low • Order required' : 'Adequate stock on site'}
            tone={isCementLow ? 'attention' : 'done'}
            onClick={() => onNavigateTab('materials')}
          />

          {/* Today's Disbursal Stat */}
          <StatCard
            label="DISBURSED TODAY"
            value={`₹ ${(totalDisbursedPaise / 100).toLocaleString('en-IN')}`}
            note="Petty cash & vendor vouchers"
            tone={totalDisbursedPaise > 0 ? 'active' : 'idle'}
            onClick={() => onNavigateTab('expenses')}
          />
        </div>
      </div>

      {/* === 3 PRIMARY DAILY ACTIONS (CALM & OBVIOUS) === */}
      <div className="space-y-3">
        <div className="eyebrow px-1">
          Daily Site Operations
        </div>

        {/* 1. Labour Attendance */}
        <button
          type="button"
          onClick={() => onNavigateTab('labour')}
          className="card spot w-full p-4 text-left transition duration-200 hover:-translate-y-0.5 active:scale-[0.99] flex items-center justify-between gap-3 group"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-700 border border-brand-200/80 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
              <Users className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-sm sm:text-base text-ink">
                Labour Attendance & Shifts
              </div>
              <div className="text-xs text-ink-muted mt-0.5 truncate">
                Check in workers, track trades & record daily tasks
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-2xs font-medium px-2.5 py-1 bg-cream-100 text-ink rounded-lg hidden sm:inline-block border border-cream-200">
              {totalPresentToday} / {workers.length} Present
            </span>
            <ChevronRight className="w-4 h-4 text-ink-subtle group-hover:text-ink group-hover:translate-x-0.5 transition-all" />
          </div>
        </button>

        {/* 2. Materials & Deliveries */}
        <button
          type="button"
          onClick={() => onNavigateTab('materials')}
          className="card spot w-full p-4 text-left transition duration-200 hover:-translate-y-0.5 active:scale-[0.99] flex items-center justify-between gap-3 group"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-good-soft text-good-text border border-good/20 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
              <Package className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-sm sm:text-base text-ink">
                Materials & Deliveries
              </div>
              <div className="text-xs text-ink-muted mt-0.5 truncate">
                Log truck receipts, attach delivery challans & record usage
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <StatusBadge tone={isCementLow ? 'attention' : 'done'} className="hidden sm:inline-flex">
              {isCementLow ? 'Stock Alert' : 'Stock Healthy'}
            </StatusBadge>
            <ChevronRight className="w-4 h-4 text-ink-subtle group-hover:text-ink group-hover:translate-x-0.5 transition-all" />
          </div>
        </button>

        {/* 3. Expenses & Advances */}
        <button
          type="button"
          onClick={() => onNavigateTab('expenses')}
          className="card spot w-full p-4 text-left transition duration-200 hover:-translate-y-0.5 active:scale-[0.99] flex items-center justify-between gap-3 group"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-700 border border-purple-200/80 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
              <Wallet className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-sm sm:text-base text-ink">
                Petty Cash & Advances
              </div>
              <div className="text-xs text-ink-muted mt-0.5 truncate">
                Disburse fuel, machine rent vouchers & worker kharcha
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-2xs font-medium px-2.5 py-1 bg-cream-100 text-ink rounded-lg hidden sm:inline-block border border-cream-200">
              Imprest Active
            </span>
            <ChevronRight className="w-4 h-4 text-ink-subtle group-hover:text-ink group-hover:translate-x-0.5 transition-all" />
          </div>
        </button>
      </div>

      {/* === WHATSAPP DAILY PROGRESS REPORT (DPR) === */}
      <div className="card spot p-5 bg-gradient-to-br from-cream-50 via-white/80 to-brand-50/40 border-brand-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="eyebrow text-brand-700 flex items-center gap-1.5">
              <FileSpreadsheet className="w-3.5 h-3.5 text-brand-600" />
              Daily Progress Report (DPR)
            </span>
          </div>
          <div className="font-serif text-xl sm:text-2xl text-ink">
            One-Click WhatsApp Site Summary
          </div>
          <p className="text-xs text-ink-muted leading-relaxed max-w-lg">
            Instantly collates today's muster roll, material deliveries, and cash disbursements into an executive WhatsApp message formatted for the Managing Director and Head Office.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab('reports')}
          className="btn-primary min-h-[44px] flex items-center justify-center gap-2 flex-shrink-0 whitespace-nowrap"
        >
          <Share2 className="w-4 h-4" />
          <span>Share DPR to WhatsApp</span>
        </button>
      </div>

      {/* === RECENT SITE ACTIVITY === */}
      <div className="card overflow-hidden">
        <div className="p-4 border-b border-cream-200/80 bg-cream-50/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-brand-700" />
            <h3 className="eyebrow">
              Recent Site Activity
            </h3>
          </div>
          <span className="text-2xs font-medium text-ink-muted tabular-nums">
            {activityLogs.length} events logged
          </span>
        </div>

        <div className="divide-y divide-cream-200/60 max-h-60 overflow-y-auto">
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
                    <span className="font-mono text-3xs font-semibold uppercase px-1.5 py-0.5 rounded bg-cream-100 text-ink border border-cream-200 flex-shrink-0">
                      {log.action.replace(/_/g, ' ')}
                    </span>
                    <span className="font-medium text-ink truncate">{log.details}</span>
                  </div>
                  <div className="text-3xs text-ink-muted">
                    {log.userName}
                  </div>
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
