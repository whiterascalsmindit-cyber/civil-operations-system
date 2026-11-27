/**
 * IndexedDB Local Database & Outbox Sync Queue using Dexie
 * 
 * Provides offline-first persistence for all core domain entities:
 * projects, workers, materials, attendanceSessions, stockLedger,
 * materialReceipts, materialConsumptions, expenses, payments, advances,
 * activityLogs, and outbox mutations.
 */

import Dexie, { Table } from 'dexie';
import {
  Project,
  Worker,
  Material,
  AttendanceSession,
  StockLedgerEntry,
  MaterialReceipt,
  MaterialConsumption,
  Expense,
  Payment,
  WorkerAdvance,
  ActivityLog,
  OutboxMutation,
} from '../types';

export class CivilOperationsDB extends Dexie {
  outbox!: Table<OutboxMutation, string>;
  projects!: Table<Project, string>;
  workers!: Table<Worker, string>;
  materials!: Table<Material, string>;
  attendanceSessions!: Table<AttendanceSession, string>;
  stockLedger!: Table<StockLedgerEntry, string>;
  materialReceipts!: Table<MaterialReceipt, string>;
  materialConsumptions!: Table<MaterialConsumption, string>;
  expenses!: Table<Expense, string>;
  payments!: Table<Payment, string>;
  advances!: Table<WorkerAdvance, string>;
  activityLogs!: Table<ActivityLog, string>;

  constructor() {
    super('CivilOperationsOfflineDB');
    this.version(2).stores({
      outbox: 'id, action, status, createdAt',
      projects: 'id, code, status',
      workers: 'id, assignedProjectId, workerCode, categoryName, isActive',
      materials: 'id, projectId, categoryName, name, isActive',
      attendanceSessions: 'id, attendanceDayId, workerId, status',
      stockLedger: 'id, projectId, materialId, transactionDate',
      materialReceipts: 'id, projectId, receiptDate, materialId',
      materialConsumptions: 'id, projectId, consumptionDate, materialId',
      expenses: 'id, projectId, expenseDate, category, paymentStatus',
      payments: 'id, projectId, paymentDate, paymentMode',
      advances: 'id, projectId, workerId, date, isFullySettled',
      activityLogs: 'id, projectId, createdAt',
    });
  }
}

export const localDB = typeof indexedDB !== 'undefined' ? new CivilOperationsDB() : (null as any);

export async function queueOfflineMutation(
  action: OutboxMutation['action'],
  payload: any
): Promise<string> {
  const id = `OUTBOX-${Date.now()}-${Math.random().toString(36).substr(2, 8)}`;
  if (!localDB || typeof indexedDB === 'undefined') {
    return id;
  }

  const mutation: OutboxMutation = {
    id,
    action,
    payload,
    createdAt: new Date().toISOString(),
    status: 'pending',
  };

  try {
    await localDB.outbox.add(mutation);
  } catch (err) {
    console.warn('Offline storage write skipped:', err);
  }
  return id;
}

export async function getPendingOutboxCount(): Promise<number> {
  if (!localDB || typeof indexedDB === 'undefined') {
    return 0;
  }
  try {
    return await localDB.outbox.where('status').equals('pending').count();
  } catch {
    return 0;
  }
}

export async function getPendingOutboxMutations(): Promise<OutboxMutation[]> {
  if (!localDB || typeof indexedDB === 'undefined') {
    return [];
  }
  try {
    return await localDB.outbox.where('status').equals('pending').toArray();
  } catch {
    return [];
  }
}

export async function markMutationSynced(id: string): Promise<void> {
  if (!localDB || typeof indexedDB === 'undefined') return;
  try {
    await localDB.outbox.update(id, { status: 'synced' });
  } catch {}
}

export async function markMutationFailed(id: string, errorMessage: string): Promise<void> {
  if (!localDB || typeof indexedDB === 'undefined') return;
  try {
    const existing = await localDB.outbox.get(id);
    const retries = (existing?.retryCount || 0) + 1;
    await localDB.outbox.update(id, {
      status: retries >= 5 ? 'failed' : 'pending',
      retryCount: retries,
      errorMessage,
    });
  } catch {}
}

/**
 * Persist an entire state snapshot to IndexedDB
 */
export async function saveDatabaseSnapshot(data: {
  projects?: Project[];
  workers?: Worker[];
  materials?: Material[];
  attendanceSessions?: AttendanceSession[];
  stockLedger?: StockLedgerEntry[];
  materialReceipts?: MaterialReceipt[];
  materialConsumptions?: MaterialConsumption[];
  expenses?: Expense[];
  payments?: Payment[];
  advances?: WorkerAdvance[];
  activityLogs?: ActivityLog[];
}): Promise<void> {
  if (!localDB || typeof indexedDB === 'undefined') return;
  try {
    await localDB.transaction('rw', [
      localDB.projects,
      localDB.workers,
      localDB.materials,
      localDB.attendanceSessions,
      localDB.stockLedger,
      localDB.materialReceipts,
      localDB.materialConsumptions,
      localDB.expenses,
      localDB.payments,
      localDB.advances,
      localDB.activityLogs,
    ], async () => {
      if (data.projects) await localDB.projects.bulkPut(data.projects);
      if (data.workers) await localDB.workers.bulkPut(data.workers);
      if (data.materials) await localDB.materials.bulkPut(data.materials);
      if (data.attendanceSessions) await localDB.attendanceSessions.bulkPut(data.attendanceSessions);
      if (data.stockLedger) await localDB.stockLedger.bulkPut(data.stockLedger);
      if (data.materialReceipts) await localDB.materialReceipts.bulkPut(data.materialReceipts);
      if (data.materialConsumptions) await localDB.materialConsumptions.bulkPut(data.materialConsumptions);
      if (data.expenses) await localDB.expenses.bulkPut(data.expenses);
      if (data.payments) await localDB.payments.bulkPut(data.payments);
      if (data.advances) await localDB.advances.bulkPut(data.advances);
      if (data.activityLogs) await localDB.activityLogs.bulkPut(data.activityLogs);
    });
  } catch (err) {
    console.warn('Failed to persist snapshot to IndexedDB:', err);
  }
}

/**
 * Load database snapshot from IndexedDB
 */
export async function loadDatabaseSnapshot() {
  if (!localDB || typeof indexedDB === 'undefined') return null;
  try {
    const projectsCount = await localDB.projects.count();
    if (projectsCount === 0) return null; // Empty, needs seeding

    const [
      projects,
      workers,
      materials,
      attendanceSessions,
      stockLedger,
      materialReceipts,
      materialConsumptions,
      expenses,
      payments,
      advances,
      activityLogs,
    ] = await Promise.all([
      localDB.projects.toArray(),
      localDB.workers.toArray(),
      localDB.materials.toArray(),
      localDB.attendanceSessions.toArray(),
      localDB.stockLedger.toArray(),
      localDB.materialReceipts.toArray(),
      localDB.materialConsumptions.toArray(),
      localDB.expenses.toArray(),
      localDB.payments.toArray(),
      localDB.advances.toArray(),
      localDB.activityLogs.toArray(),
    ]);

    return {
      projects,
      workers,
      materials,
      attendanceSessions,
      stockLedger,
      materialReceipts,
      materialConsumptions,
      expenses,
      payments,
      advances,
      activityLogs,
    };
  } catch (err) {
    console.warn('Failed to load snapshot from IndexedDB:', err);
    return null;
  }
}

/**
 * Clear all tables in IndexedDB
 */
export async function clearAllLocalData(): Promise<void> {
  if (!localDB || typeof indexedDB === 'undefined') return;
  try {
    await Promise.all([
      localDB.projects.clear(),
      localDB.workers.clear(),
      localDB.materials.clear(),
      localDB.attendanceSessions.clear(),
      localDB.stockLedger.clear(),
      localDB.materialReceipts.clear(),
      localDB.materialConsumptions.clear(),
      localDB.expenses.clear(),
      localDB.payments.clear(),
      localDB.advances.clear(),
      localDB.activityLogs.clear(),
      localDB.outbox.clear(),
    ]);
  } catch (err) {
    console.warn('Failed to clear local database:', err);
  }
}
