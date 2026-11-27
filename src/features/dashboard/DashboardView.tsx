import React from 'react';
import {
  Users,
  Package,
  TrendingUp,
  PlayCircle,
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { useOperations } from '../../hooks/useOperations';
import { CurrencyDisplay } from '../../components/shared/CurrencyDisplay';
import { StatusPill } from '../../components/shared/StatusPill';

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
    activityLogs,
    runExact84HourScenario,
    runExactCementStockTest,
  } = useOperations();

  // Metrics
  const activeWorkersCount = sessions.filter((s) => s.status === 'checked_in').length;
  const checkedOutCount = sessions.filter((s) => s.status === 'checked_out').length;
  const totalLabourHours = sessions.reduce((sum, s) => sum + s.totalHours, 0);
  const totalLabourWagesPaise = sessions.reduce((sum, s) => sum + s.earnedWagePaise, 0);

  const lowStockMaterials = materials.filter(
    (m) => m.currentStock > 0 && m.currentStock <= m.minStockLevel
  );
  const outOfStockMaterials = materials.filter((m) => m.currentStock <= 0);

  const totalIncurredPaise = expenses.reduce((sum, e) => sum + e.amountPaise, 0);
  const totalDisbursedPaise = payments.reduce((sum, p) => sum + p.amountPaise, 0);
  const outstandingLiabilitiesPaise = Math.max(0, totalIncurredPaise - totalDisbursedPaise);

  const budgetPaise = currentProject?.budgetPaise || 4500000000;
  const budgetUtilizationPercent = Math.min(
    100,
    Math.round((totalIncurredPaise / budgetPaise) * 100)
  );

  return (
    <div className="space-y-6">
      {/* Site Header & Quick Verification Bar */}
      <div className="bg-neutral-surface p-5 rounded-card border border-neutral-border shadow-rest space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-neutral-text">
                {currentProject?.name}
              </h1>
              <StatusPill tone="active" label="SITE ACTIVE" size="sm" className="whitespace-nowrap" />
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-neutral-muted mt-1 font-medium">
              <span className="whitespace-nowrap">Client: {currentProject?.clientName}</span>
              <span className="hidden sm:inline">•</span>
              <span className="whitespace-nowrap">Location: {currentProject?.location}</span>
              <span className="hidden sm:inline">•</span>
              <span className="font-mono whitespace-nowrap">Date: {selectedDate}</span>
            </div>
          </div>

          {/* Rapid Scenario Run Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => runExact84HourScenario(selectedDate)}
              className="px-3.5 py-2 bg-blue-50 text-blue-800 hover:bg-blue-100 border border-blue-200 rounded-tile text-xs font-bold flex items-center gap-1.5 shadow-rest transition-all whitespace-nowrap"
            >
              <PlayCircle className="w-4 h-4 text-blue-600" />
              <span>Test 84h Shift</span>
            </button>

            <button
              type="button"
              onClick={runExactCementStockTest}
              className="px-3.5 py-2 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200 rounded-tile text-xs font-bold flex items-center gap-1.5 shadow-rest transition-all whitespace-nowrap"
            >
              <PlayCircle className="w-4 h-4 text-emerald-600" />
              <span>Test 100-35=65</span>
            </button>
          </div>
        </div>

        {/* 1-Tap Site Supervisor Quick Action Bar */}
        <div className="pt-3 border-t border-neutral-border grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={() => onNavigateTab('labour')}
            className="p-3 bg-neutral-ground hover:bg-neutral-sunk border border-neutral-border rounded-xl flex items-center gap-2.5 text-xs font-bold text-neutral-text transition-all group min-w-0"
          >
            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
              <UserCheck className="w-4 h-4" />
            </div>
            <div className="text-left min-w-0 truncate">
              <div className="text-2xs text-neutral-muted uppercase font-bold tracking-wider truncate">Attendance</div>
              <span className="truncate block">Mark Haazri</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('materials')}
            className="p-3 bg-neutral-ground hover:bg-neutral-sunk border border-neutral-border rounded-xl flex items-center gap-2.5 text-xs font-bold text-neutral-text transition-all group min-w-0"
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
            <div className="text-left min-w-0 truncate">
              <div className="text-2xs text-neutral-muted uppercase font-bold tracking-wider truncate">Truck In</div>
              <span className="truncate block">Receive Maal</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('materials')}
            className="p-3 bg-neutral-ground hover:bg-neutral-sunk border border-neutral-border rounded-xl flex items-center gap-2.5 text-xs font-bold text-neutral-text transition-all group min-w-0"
          >
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
              <ArrowUpRight className="w-4 h-4" />
            </div>
            <div className="text-left min-w-0 truncate">
              <div className="text-2xs text-neutral-muted uppercase font-bold tracking-wider truncate">Usage</div>
              <span className="truncate block">Maal Laga</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('expenses')}
            className="p-3 bg-neutral-ground hover:bg-neutral-sunk border border-neutral-border rounded-xl flex items-center gap-2.5 text-xs font-bold text-neutral-text transition-all group min-w-0"
          >
            <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-800 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
              <Wallet className="w-4 h-4" />
            </div>
            <div className="text-left min-w-0 truncate">
              <div className="text-2xs text-neutral-muted uppercase font-bold tracking-wider truncate">Kharcha</div>
              <span className="truncate block">Site Cash (Hisaab)</span>
            </div>
          </button>
        </div>
      </div>

      {/* 3 Core Operational Pillars: Labour, Materials, Finance */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {/* Pillar 1: Labour Attendance */}
        <div className="bg-neutral-surface p-5 rounded-card border border-neutral-border shadow-rest flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-2xs font-extrabold uppercase tracking-wider text-neutral-muted">
                1. Labour & Muster
              </span>
              <Users className="w-4 h-4 text-blue-600" />
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold tabular-nums text-neutral-text">
                {activeWorkersCount}
              </span>
              <span className="text-xs font-bold text-neutral-muted">
                on duty now / {workers.length} registered
              </span>
            </div>

            <div className="mt-3 space-y-1.5 text-xs">
              <div className="flex justify-between py-1 border-b border-neutral-border">
                <span className="text-neutral-muted">Checked Out Today:</span>
                <span className="font-mono font-bold">{checkedOutCount} workers</span>
              </div>
              <div className="flex justify-between py-1 border-b border-neutral-border">
                <span className="text-neutral-muted">Total Hours Logged:</span>
                <span className="font-mono font-bold text-blue-700">
                  {totalLabourHours.toFixed(1)} hrs
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-neutral-muted">Today's Wage Cost:</span>
                <span className="font-mono font-bold text-emerald-700">
                  <CurrencyDisplay paise={totalLabourWagesPaise} />
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('labour')}
            className="mt-4 w-full py-2 bg-neutral-sunk hover:bg-neutral-200 rounded-lg text-xs font-bold text-neutral-text text-center transition-colors min-h-[36px]"
          >
            Open Attendance Muster →
          </button>
        </div>

        {/* Pillar 2: Materials & Inventory */}
        <div className="bg-neutral-surface p-5 rounded-card border border-neutral-border shadow-rest flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-2xs font-extrabold uppercase tracking-wider text-neutral-muted">
                2. Material Stock
              </span>
              <Package className="w-4 h-4 text-emerald-600" />
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold tabular-nums text-neutral-text">
                {materials.length}
              </span>
              <span className="text-xs font-bold text-neutral-muted">materials in catalog</span>
            </div>

            <div className="mt-3 space-y-1.5 text-xs">
              <div className="flex justify-between py-1 border-b border-neutral-border">
                <span className="text-neutral-muted">Low Stock Warnings:</span>
                <span className="font-mono font-bold text-amber-700">
                  {lowStockMaterials.length} items
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-neutral-border">
                <span className="text-neutral-muted">Depleted / Stockout:</span>
                <span className="font-mono font-bold text-red-700">
                  {outOfStockMaterials.length} items
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-neutral-muted">Non-Negative Guard:</span>
                <span className="font-mono font-bold text-emerald-700">Active (Strict)</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('materials')}
            className="mt-4 w-full py-2 bg-neutral-sunk hover:bg-neutral-200 rounded-lg text-xs font-bold text-neutral-text text-center transition-colors min-h-[36px]"
          >
            Manage Stock & Receipts →
          </button>
        </div>

        {/* Pillar 3: Project Expenditure */}
        <div className="bg-neutral-surface p-5 rounded-card border border-neutral-border shadow-rest flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-2xs font-extrabold uppercase tracking-wider text-neutral-muted">
                3. Project Finances
              </span>
              <TrendingUp className="w-4 h-4 text-neutral-dark" />
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <CurrencyDisplay paise={totalIncurredPaise} size="xl" compact />
              <span className="text-xs font-bold text-neutral-muted">
                incurred ({budgetUtilizationPercent}% budget)
              </span>
            </div>

            <div className="mt-3 space-y-1.5 text-xs">
              <div className="flex justify-between py-1 border-b border-neutral-border">
                <span className="text-neutral-muted">Total Project Budget:</span>
                <span className="font-mono font-bold">
                  <CurrencyDisplay paise={budgetPaise} compact />
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-neutral-border">
                <span className="text-neutral-muted">Disbursed Cash/Bank:</span>
                <span className="font-mono font-bold text-emerald-700">
                  <CurrencyDisplay paise={totalDisbursedPaise} compact />
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-neutral-muted">Pending Liabilities:</span>
                <span className="font-mono font-bold text-amber-700">
                  <CurrencyDisplay paise={outstandingLiabilitiesPaise} compact />
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('expenses')}
            className="mt-4 w-full py-2 bg-neutral-sunk hover:bg-neutral-200 rounded-lg text-xs font-bold text-neutral-text text-center transition-colors min-h-[36px]"
          >
            Review Expenses & Payouts →
          </button>
        </div>
      </div>

      {/* Real-Time Operational Activity Timeline */}
      <div className="bg-neutral-surface rounded-card border border-neutral-border shadow-rest overflow-hidden">
        <div className="p-4 border-b border-neutral-border bg-neutral-sunk flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-neutral-dark" />
            <h3 className="font-extrabold text-xs uppercase tracking-wider text-neutral-text">
              Real-Time Operational Activity Stream
            </h3>
          </div>
          <span className="text-2xs font-semibold text-neutral-muted">
            Derived from transactional records
          </span>
        </div>

        <div className="divide-y divide-neutral-border max-h-80 overflow-y-auto">
          {activityLogs.length === 0 ? (
            <div className="p-6 text-center text-xs text-neutral-muted">
              No site operations recorded yet today.
            </div>
          ) : (
            activityLogs.map((log) => (
              <div
                key={log.id}
                className="p-3.5 hover:bg-neutral-ground transition-colors flex items-start justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-neutral-text font-mono uppercase text-2xs px-2 py-0.5 rounded bg-neutral-sunk border border-neutral-border">
                      {log.action.replace(/_/g, ' ')}
                    </span>
                    <span className="font-medium text-neutral-text">{log.details}</span>
                  </div>
                  <div className="text-2xs text-neutral-muted flex items-center gap-2">
                    <span>Recorded by: {log.userName}</span>
                  </div>
                </div>

                <div className="text-2xs font-mono text-neutral-muted whitespace-nowrap">
                  {new Date(log.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
