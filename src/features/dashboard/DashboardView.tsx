import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import {
  Users,
  Package,
  TrendingUp,
  UserCheck,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  AlertTriangle,
  AlertCircle,
  Info,
  Activity,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { useOperations } from '../../hooks/useOperations';
import { CurrencyDisplay } from '../../components/shared/CurrencyDisplay';
import { StatusPill } from '../../components/shared/StatusPill';
import { EmptyState } from '../../components/shared/EmptyState';
import { generateProjectAlerts, ProjectAlert } from '../../lib/alerts';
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
  const totalLabourHours = sessions.reduce((sum, s) => sum + s.totalHours, 0);
  const totalLabourWagesPaise = sessions.reduce((sum, s) => sum + s.earnedWagePaise, 0);
  const absentCount = Math.max(0, workers.length - sessions.length);

  // === MATERIAL HEALTH ===
  const lowStockMaterials = materials.filter(
    (m) => m.currentStock > 0 && m.currentStock <= m.minStockLevel
  );
  const outOfStockMaterials = materials.filter((m) => m.currentStock <= 0);

  // === FINANCIAL HEALTH ===
  const totalIncurredPaise = expenses.reduce((sum, e) => sum + e.amountPaise, 0);
  const totalDisbursedPaise = payments.reduce((sum, p) => sum + p.amountPaise, 0);
  const outstandingPaise = Math.max(0, totalIncurredPaise - totalDisbursedPaise);
  const budgetPaise = currentProject?.budgetPaise || 4500000000;
  const budgetUtilPct = Math.min(100, Math.round((totalIncurredPaise / budgetPaise) * 100));
  const budgetRemainingPaise = Math.max(0, budgetPaise - totalIncurredPaise);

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

  const severityIcon = (severity: ProjectAlert['severity']) => {
    switch (severity) {
      case 'critical':
        return <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />;
      case 'info':
        return <Info className="w-4 h-4 text-blue-600 flex-shrink-0" />;
    }
  };

  const severityBg = (severity: ProjectAlert['severity']) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-50 border-red-200';
      case 'warning':
        return 'bg-amber-50 border-amber-200';
      case 'info':
        return 'bg-blue-50 border-blue-200';
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* === GREETING & PROJECT HEADER === */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-neutral-text">
            {getGreeting()}, Site Manager
          </h1>
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5 text-xs text-neutral-muted mt-1 font-medium">
            <span className="font-semibold text-neutral-text">{currentProject?.name}</span>
            <span>•</span>
            <span>{currentProject?.location}</span>
            <span>•</span>
            <span className="font-mono tabular-nums">{formatDateIN(selectedDate)}</span>
          </div>
        </div>
        <StatusPill tone="active" label="SITE ACTIVE" size="sm" />
      </div>

      {/* === QUICK ACTIONS BAR === */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5">
        {[
          { icon: UserCheck, label: 'Mark Attendance', sub: 'Check in workers', tab: 'labour', color: 'bg-blue-100 text-blue-800' },
          { icon: ArrowDownLeft, label: 'Receive Material', sub: 'Log delivery', tab: 'materials', color: 'bg-emerald-100 text-emerald-800' },
          { icon: ArrowUpRight, label: 'Record Usage', sub: 'Material consumed', tab: 'materials', color: 'bg-amber-100 text-amber-800' },
          { icon: Wallet, label: 'Log Expense', sub: 'Petty cash', tab: 'expenses', color: 'bg-purple-100 text-purple-800' },
        ].map((action) => (
          <button
            key={action.label}
            type="button"
            onClick={() => onNavigateTab(action.tab)}
            className="p-2.5 sm:p-3 bg-neutral-surface hover:bg-neutral-sunk border border-neutral-border rounded-xl flex items-center gap-2 sm:gap-2.5 text-left transition-all group min-w-0 min-h-[48px]"
          >
            <div className={`w-8 h-8 rounded-lg ${action.color} flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform`}>
              <action.icon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="block text-xs font-bold truncate text-neutral-text">{action.label}</span>
              <span className="block text-2xs text-neutral-muted truncate">{action.sub}</span>
            </div>
          </button>
        ))}
      </div>

      {/* === NEW PROJECT QUICK-START GUIDE === */}
      {workers.length === 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-4 sm:p-5 shadow-rest space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-sm sm:text-base text-blue-900">
                Welcome to {currentProject?.name}! Let's Get Site Operations Started
              </h3>
              <p className="text-xs text-blue-700/80 mt-0.5">
                Complete these 3 quick setup steps to begin tracking shifts, gate materials, and expenses.
              </p>
            </div>
            <span className="hidden sm:inline-block px-2.5 py-1 bg-blue-600 text-white font-bold text-3xs rounded-full uppercase tracking-wider">
              Site Setup
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigateTab('labour')}
              className="p-3 bg-white hover:bg-blue-50/50 border border-blue-200 rounded-xl text-left transition-all group"
            >
              <div className="flex items-center gap-2 font-bold text-xs text-blue-900">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-2xs font-extrabold">1</span>
                <span>Add Site Workers</span>
              </div>
              <p className="text-3xs text-neutral-muted mt-1">
                Register masons, helpers, bar-benders, and daily wage rates.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('materials')}
              className="p-3 bg-white hover:bg-blue-50/50 border border-blue-200 rounded-xl text-left transition-all group"
            >
              <div className="flex items-center gap-2 font-bold text-xs text-blue-900">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-2xs font-extrabold">2</span>
                <span>Verify Materials</span>
              </div>
              <p className="text-3xs text-neutral-muted mt-1">
                Cement, steel, sand, and blocks initialized with opening stock.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('labour')}
              className="p-3 bg-white hover:bg-blue-50/50 border border-blue-200 rounded-xl text-left transition-all group"
            >
              <div className="flex items-center gap-2 font-bold text-xs text-blue-900">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-2xs font-extrabold">3</span>
                <span>Start Shift Check-In</span>
              </div>
              <p className="text-3xs text-neutral-muted mt-1">
                1-tap morning check-in and evening check-out with instant paise ledger.
              </p>
            </button>
          </div>
        </div>
      )}

      {/* === ATTENTION REQUIRED (INTELLIGENT ALERTS) === */}
      {alerts.length > 0 && (
        <div className="bg-neutral-surface rounded-card border border-neutral-border shadow-rest overflow-hidden">
          <div className="p-3.5 sm:p-4 border-b border-neutral-border bg-neutral-sunk flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-neutral-dark" />
              <h3 className="font-extrabold text-xs uppercase tracking-wider text-neutral-text">
                Attention Required
              </h3>
            </div>
            <span className="text-2xs font-semibold text-neutral-muted tabular-nums">
              {alerts.length} item{alerts.length !== 1 ? 's' : ''}
            </span>
          </div>

          <div className="divide-y divide-neutral-border">
            {alerts.slice(0, 5).map((alert, idx) => (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04, duration: 0.2 }}
                className={`p-3 sm:p-3.5 flex items-start gap-3 ${severityBg(alert.severity)} border-l-2 ${
                  alert.severity === 'critical'
                    ? 'border-l-red-500'
                    : alert.severity === 'warning'
                    ? 'border-l-amber-500'
                    : 'border-l-blue-500'
                }`}
              >
                {severityIcon(alert.severity)}
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-neutral-text">{alert.title}</div>
                  <div className="text-2xs text-neutral-muted mt-0.5 leading-relaxed">
                    {alert.description}
                  </div>
                </div>
                {alert.actionLabel && alert.actionTab && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab(alert.actionTab!)}
                    className="flex-shrink-0 px-2.5 py-1 bg-white/80 hover:bg-white border border-neutral-border rounded-lg text-2xs font-bold text-neutral-text transition-colors flex items-center gap-1"
                  >
                    <span>{alert.actionLabel}</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* === TODAY'S SITE SNAPSHOT (3 PILLARS) === */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Pillar 1: Labour */}
        <div className="bg-neutral-surface p-4 sm:p-5 rounded-card border border-neutral-border shadow-rest flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-2xs font-extrabold uppercase tracking-wider text-neutral-muted">
                Labour & Attendance
              </span>
              <Users className="w-4 h-4 text-blue-600" />
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold tabular-nums text-neutral-text">
                {activeWorkersCount + checkedOutCount}
              </span>
              <span className="text-xs font-bold text-neutral-muted">
                present / {workers.length} on roster
              </span>
            </div>

            <div className="mt-3 space-y-1.5 text-xs">
              <div className="flex justify-between py-1 border-b border-neutral-border">
                <span className="text-neutral-muted">On site now</span>
                <span className="font-mono font-bold text-blue-700 tabular-nums">{activeWorkersCount}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-neutral-border">
                <span className="text-neutral-muted">Absent today</span>
                <span className="font-mono font-bold tabular-nums text-neutral-muted">{absentCount}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-neutral-border">
                <span className="text-neutral-muted">Hours logged</span>
                <span className="font-mono font-bold tabular-nums">{totalLabourHours.toFixed(1)} hrs</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-neutral-muted">Wage cost</span>
                <span className="font-mono font-bold text-emerald-700 tabular-nums">
                  <CurrencyDisplay paise={totalLabourWagesPaise} />
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('labour')}
            className="mt-4 w-full py-2 bg-neutral-sunk hover:bg-neutral-200 rounded-lg text-xs font-bold text-neutral-text text-center transition-colors min-h-[36px] flex items-center justify-center gap-1"
          >
            Open Attendance <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Pillar 2: Materials */}
        <div className="bg-neutral-surface p-4 sm:p-5 rounded-card border border-neutral-border shadow-rest flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-2xs font-extrabold uppercase tracking-wider text-neutral-muted">
                Materials & Stock
              </span>
              <Package className="w-4 h-4 text-emerald-600" />
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold tabular-nums text-neutral-text">
                {materials.length}
              </span>
              <span className="text-xs font-bold text-neutral-muted">tracked materials</span>
            </div>

            <div className="mt-3 space-y-1.5 text-xs">
              <div className="flex justify-between py-1 border-b border-neutral-border">
                <span className="text-neutral-muted">Healthy stock</span>
                <span className="font-mono font-bold tabular-nums text-emerald-700">
                  {materials.length - lowStockMaterials.length - outOfStockMaterials.length}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-neutral-border">
                <span className="text-neutral-muted">Low stock</span>
                <span className="font-mono font-bold tabular-nums text-amber-700">
                  {lowStockMaterials.length}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-neutral-border">
                <span className="text-neutral-muted">Out of stock</span>
                <span className="font-mono font-bold tabular-nums text-red-700">
                  {outOfStockMaterials.length}
                </span>
              </div>
              {lowStockMaterials.length > 0 && (
                <div className="pt-1 text-2xs text-amber-700 font-medium">
                  ⚠ {lowStockMaterials.map((m) => m.name).slice(0, 3).join(', ')}
                  {lowStockMaterials.length > 3 && ` +${lowStockMaterials.length - 3} more`}
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('materials')}
            className="mt-4 w-full py-2 bg-neutral-sunk hover:bg-neutral-200 rounded-lg text-xs font-bold text-neutral-text text-center transition-colors min-h-[36px] flex items-center justify-center gap-1"
          >
            Manage Stock <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Pillar 3: Finance */}
        <div className="bg-neutral-surface p-4 sm:p-5 rounded-card border border-neutral-border shadow-rest flex flex-col justify-between sm:col-span-2 lg:col-span-1">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-2xs font-extrabold uppercase tracking-wider text-neutral-muted">
                Project Finances
              </span>
              <TrendingUp className="w-4 h-4 text-neutral-dark" />
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <CurrencyDisplay paise={totalIncurredPaise} size="xl" compact />
              <span className="text-xs font-bold text-neutral-muted">
                spent ({budgetUtilPct}%)
              </span>
            </div>

            {/* Budget progress bar */}
            <div className="mt-2 w-full bg-neutral-sunk rounded-full h-1.5 overflow-hidden border border-neutral-border">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  budgetUtilPct >= 90 ? 'bg-red-600' : budgetUtilPct >= 75 ? 'bg-amber-500' : 'bg-emerald-600'
                }`}
                style={{ width: `${budgetUtilPct}%` }}
              />
            </div>

            <div className="mt-3 space-y-1.5 text-xs">
              <div className="flex justify-between py-1 border-b border-neutral-border">
                <span className="text-neutral-muted">Total budget</span>
                <span className="font-mono font-bold tabular-nums">
                  <CurrencyDisplay paise={budgetPaise} compact />
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-neutral-border">
                <span className="text-neutral-muted">Remaining</span>
                <span className="font-mono font-bold tabular-nums text-emerald-700">
                  <CurrencyDisplay paise={budgetRemainingPaise} compact />
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-neutral-border">
                <span className="text-neutral-muted">Paid out</span>
                <span className="font-mono font-bold tabular-nums">
                  <CurrencyDisplay paise={totalDisbursedPaise} compact />
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-neutral-muted">Outstanding</span>
                <span className="font-mono font-bold tabular-nums text-amber-700">
                  <CurrencyDisplay paise={outstandingPaise} compact />
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('expenses')}
            className="mt-4 w-full py-2 bg-neutral-sunk hover:bg-neutral-200 rounded-lg text-xs font-bold text-neutral-text text-center transition-colors min-h-[36px] flex items-center justify-center gap-1"
          >
            Review Finances <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* === ACTIVITY TIMELINE === */}
      <div className="bg-neutral-surface rounded-card border border-neutral-border shadow-rest overflow-hidden">
        <div className="p-3.5 sm:p-4 border-b border-neutral-border bg-neutral-sunk flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-neutral-dark" />
            <h3 className="font-extrabold text-xs uppercase tracking-wider text-neutral-text">
              Recent Activity
            </h3>
          </div>
          <span className="text-2xs font-semibold text-neutral-muted tabular-nums">
            {activityLogs.length} event{activityLogs.length !== 1 ? 's' : ''}
          </span>
        </div>

        <div className="divide-y divide-neutral-border max-h-72 overflow-y-auto">
          {activityLogs.length === 0 ? (
            <EmptyState
              icon={Activity}
              title="No activity yet"
              description="Start recording attendance, materials, or expenses to see your activity timeline here."
            />
          ) : (
            activityLogs.slice(0, 15).map((log, idx) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: idx * 0.03 }}
                className="p-3 sm:p-3.5 hover:bg-neutral-ground transition-colors flex items-start justify-between gap-3 text-xs"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-neutral-text font-mono uppercase text-2xs px-1.5 py-0.5 rounded bg-neutral-sunk border border-neutral-border flex-shrink-0">
                      {log.action.replace(/_/g, ' ')}
                    </span>
                    <span className="font-medium text-neutral-text truncate">{log.details}</span>
                  </div>
                  <div className="text-2xs text-neutral-muted">
                    {log.userName}
                  </div>
                </div>

                <div className="text-2xs font-mono text-neutral-muted whitespace-nowrap flex-shrink-0">
                  {formatTimeIN(log.createdAt)}
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
