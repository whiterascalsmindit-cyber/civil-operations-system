/**
 * Proactive Alert Intelligence Engine
 * 
 * Scans operational data and generates actionable alerts.
 * Alerts are prioritized by severity: critical > warning > info.
 * 
 * This engine runs client-side on each render cycle (memoized).
 * It never modifies data — it only reads and surfaces insights.
 */

import { Worker, AttendanceSession, Material, Expense, Payment, WorkerAdvance } from '../types';
import { formatINR } from './currency';

export type AlertSeverity = 'critical' | 'warning' | 'info';
export type AlertCategory = 'attendance' | 'materials' | 'finance' | 'progress';

export interface ProjectAlert {
  id: string;
  severity: AlertSeverity;
  category: AlertCategory;
  title: string;
  description: string;
  actionLabel?: string;
  actionTab?: string;
}

interface AlertEngineInput {
  workers: Worker[];
  sessions: AttendanceSession[];
  materials: Material[];
  expenses: Expense[];
  payments: Payment[];
  advances: WorkerAdvance[];
  selectedDate: string;
  budgetPaise: number;
}

export function generateProjectAlerts(input: AlertEngineInput): ProjectAlert[] {
  const alerts: ProjectAlert[] = [];
  const {
    workers,
    sessions,
    materials,
    expenses,
    advances,
    budgetPaise,
  } = input;

  // 1. ATTENDANCE ALERTS
  // No attendance recorded today
  if (sessions.length === 0 && workers.length > 0) {
    alerts.push({
      id: 'alert-no-attendance',
      severity: 'warning',
      category: 'attendance',
      title: 'No attendance recorded today',
      description: `${workers.length} workers on roster but none checked in. Mark attendance to track labour costs.`,
      actionLabel: 'Mark Attendance',
      actionTab: 'labour',
    });
  }

  // Workers still checked in (not checked out) — potential shift close reminder
  const stillCheckedIn = sessions.filter((s) => s.status === 'checked_in');
  if (stillCheckedIn.length > 0) {
    const hour = new Date().getHours();
    if (hour >= 17) {
      alerts.push({
        id: 'alert-open-shifts',
        severity: 'warning',
        category: 'attendance',
        title: `${stillCheckedIn.length} worker(s) still on site`,
        description: `It's past 5 PM and ${stillCheckedIn.length} workers haven't been checked out. Close their shifts to calculate wages accurately.`,
        actionLabel: 'View Attendance',
        actionTab: 'labour',
      });
    }
  }

  // 2. MATERIAL ALERTS
  // Out of stock — critical
  const outOfStock = materials.filter((m) => m.currentStock <= 0 && m.isActive);
  if (outOfStock.length > 0) {
    alerts.push({
      id: 'alert-out-of-stock',
      severity: 'critical',
      category: 'materials',
      title: `${outOfStock.length} material(s) completely out of stock`,
      description: `${outOfStock.map((m) => m.name).join(', ')} — order immediately to avoid work stoppage.`,
      actionLabel: 'View Materials',
      actionTab: 'materials',
    });
  }

  // Low stock — warning
  const lowStock = materials.filter(
    (m) => m.currentStock > 0 && m.currentStock <= m.minStockLevel && m.isActive
  );
  if (lowStock.length > 0) {
    alerts.push({
      id: 'alert-low-stock',
      severity: 'warning',
      category: 'materials',
      title: `${lowStock.length} material(s) below safety stock level`,
      description: `${lowStock.map((m) => `${m.name} (${m.currentStock} ${m.uom})`).join(', ')} — place orders soon.`,
      actionLabel: 'Check Stock',
      actionTab: 'materials',
    });
  }

  // 3. FINANCE ALERTS
  // Unpaid expenses — overdue
  const unpaidExpenses = expenses.filter((e) => e.paymentStatus === 'unpaid');
  if (unpaidExpenses.length > 0) {
    const totalUnpaidPaise = unpaidExpenses.reduce((sum, e) => sum + e.amountPaise, 0);
    alerts.push({
      id: 'alert-unpaid-expenses',
      severity: unpaidExpenses.length >= 3 ? 'warning' : 'info',
      category: 'finance',
      title: `${unpaidExpenses.length} unpaid expense(s) pending`,
      description: `Total outstanding: ${formatINR(totalUnpaidPaise)}. Settle vendor bills to maintain good relationships.`,
      actionLabel: 'Review Expenses',
      actionTab: 'expenses',
    });
  }

  // Budget overrun warning
  const totalIncurredPaise = expenses.reduce((sum, e) => sum + e.amountPaise, 0);
  if (budgetPaise > 0) {
    const utilization = (totalIncurredPaise / budgetPaise) * 100;
    if (utilization >= 90) {
      alerts.push({
        id: 'alert-budget-overrun',
        severity: 'critical',
        category: 'finance',
        title: `Budget utilization at ${Math.round(utilization)}%`,
        description: `Incurred ${formatINR(totalIncurredPaise)} of ${formatINR(budgetPaise)} budget. Review and control spending immediately.`,
        actionLabel: 'View Finances',
        actionTab: 'expenses',
      });
    } else if (utilization >= 75) {
      alerts.push({
        id: 'alert-budget-warning',
        severity: 'warning',
        category: 'finance',
        title: `Budget ${Math.round(utilization)}% utilized`,
        description: `${formatINR(totalIncurredPaise)} spent of ${formatINR(budgetPaise)}. Monitor closely.`,
        actionLabel: 'View Finances',
        actionTab: 'expenses',
      });
    }
  }

  // Unsettled worker advances
  const unsettledAdvances = advances.filter((a) => !a.isFullySettled);
  if (unsettledAdvances.length > 0) {
    const totalUnsettledPaise = unsettledAdvances.reduce(
      (sum, a) => sum + (a.amountPaise - a.settledAmountPaise),
      0
    );
    alerts.push({
      id: 'alert-unsettled-advances',
      severity: 'info',
      category: 'finance',
      title: `${unsettledAdvances.length} worker advance(s) unsettled`,
      description: `${formatINR(totalUnsettledPaise)} in outstanding cash advances to be deducted from wage bills.`,
      actionLabel: 'View Advances',
      actionTab: 'expenses',
    });
  }

  // Sort by severity: critical first, then warning, then info
  const severityOrder: Record<AlertSeverity, number> = {
    critical: 0,
    warning: 1,
    info: 2,
  };
  alerts.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

  return alerts;
}
