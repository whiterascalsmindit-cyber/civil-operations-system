import { describe, it, expect, beforeEach } from 'vitest';
import { store } from '../src/lib/store';
import { drainOutbox } from '../src/lib/cloudSync';
import { queueOfflineMutation, clearAllLocalData } from '../src/lib/db';

describe('Production Readiness & Hardening Audit Tests', () => {
  beforeEach(async () => {
    await clearAllLocalData();
    await store.resetToDefaults();
  });

  it('1. Rejects zero or negative payment, expense, and advance disbursements defensively', () => {
    // Payment <= 0
    expect(() => {
      store.recordPayment({
        projectId: store.currentProjectId,
        supplierName: 'Test Vendor',
        amountPaise: 0,
        paymentMode: 'cash',
        paymentDate: '2026-11-28',
        disbursedBy: 'Site Accountant',
      });
    }).toThrow('Payment disbursement amount must be greater than zero.');

    expect(() => {
      store.recordPayment({
        projectId: store.currentProjectId,
        supplierName: 'Test Vendor',
        amountPaise: -5000,
        paymentMode: 'cash',
        paymentDate: '2026-11-28',
        disbursedBy: 'Site Accountant',
      });
    }).toThrow('Payment disbursement amount must be greater than zero.');

    // Expense <= 0
    expect(() => {
      store.recordExpense({
        projectId: store.currentProjectId,
        category: 'Equipment Rental',
        description: 'Test rental',
        amountPaise: 0,
        expenseDate: '2026-11-28',
        paymentStatus: 'unpaid',
        recordedBy: 'Site Engineer',
      });
    }).toThrow('Expense amount must be greater than zero.');

    // Advance <= 0
    expect(() => {
      store.recordWorkerAdvance({
        workerId: store.workers[0].id,
        projectId: store.currentProjectId,
        amountPaise: 0,
        date: '2026-11-28',
        reason: 'Zero advance',
        disbursedBy: 'Site Supervisor',
      });
    }).toThrow('Worker advance amount must be greater than zero.');
  });

  it('2. Preserves archived workers for historical DPR and wage reconciliation', () => {
    // 1. Get an active worker
    const worker = store.workers[0];
    const workerId = worker.id;

    // 2. Record attendance session for today
    store.checkInWorkers([workerId], '2026-11-28T08:00:00.000Z', 'Supervisor A');
    store.checkOutWorkers([workerId], '2026-11-28T16:00:00.000Z', 0, 'Supervisor A');

    // 3. Deactivate / Archive the worker
    store.deactivateWorker(workerId, 'Finished contract work');

    // 4. Verify worker is removed from active workers, but exists in allProjectWorkers & allWorkers
    const activeWorkers = store.getProjectWorkers(store.currentProjectId, false);
    const allProjectWorkers = store.getProjectWorkers(store.currentProjectId, true);

    expect(activeWorkers.some((w) => w.id === workerId)).toBe(false);
    expect(allProjectWorkers.some((w) => w.id === workerId)).toBe(true);

    // 5. Verify the historical session resolves the worker cleanly
    const session = store.attendanceSessions.find((s) => s.workerId === workerId);
    expect(session).toBeDefined();

    const resolvedWorker = allProjectWorkers.find((w) => w.id === session?.workerId);
    expect(resolvedWorker).toBeDefined();
    expect(resolvedWorker?.fullName).toBe(worker.fullName);
    expect(resolvedWorker?.workerCode).toBe(worker.workerCode);
  });

  it('3. Guarantees material stock calculation updates correctly on receipt and consumption', () => {
    const cement = store.materials.find((m) => m.name.includes('Cement'))!;
    const initialStock = cement.currentStock;

    // Receipt 50 bags
    store.recordMaterialReceipt({
      projectId: cement.projectId,
      supplierId: 'sup-1',
      supplierName: 'UltraTech Cement',
      materialId: cement.id,
      materialName: cement.name,
      quantity: 50,
      uom: cement.uom,
      unitPricePaise: 38000,
      totalAmountPaise: 1900000,
      receiptDate: '2026-11-28',
      receivedBy: 'Site Engineer',
    });

    const cementAfterReceipt = store.materials.find((m) => m.id === cement.id)!;
    expect(cementAfterReceipt.currentStock).toBe(initialStock + 50);

    // Consume 20 bags
    store.recordMaterialConsumption({
      projectId: cement.projectId,
      materialId: cement.id,
      materialName: cement.name,
      quantity: 20,
      uom: cement.uom,
      consumptionDate: '2026-11-28',
      recordedBy: 'Site Supervisor',
    });

    const cementAfterConsumption = store.materials.find((m) => m.id === cement.id)!;
    expect(cementAfterConsumption.currentStock).toBe(initialStock + 50 - 20);
  });

  it('4. Outbox engine successfully queues offline mutations and handles drainage gracefully', async () => {
    // Queue mutation
    const mutationId = await queueOfflineMutation('LOG_EXPENSE', {
      id: 'EXP-TEST-1',
      description: 'Site tea and water',
      amountPaise: 25000,
    });
    expect(mutationId).toBeDefined();
    expect(mutationId.startsWith('OUTBOX-')).toBe(true);

    // Drain outbox (handles offline/unconfigured cloud gracefully without throwing)
    const result = await drainOutbox();
    expect(result).toBeDefined();
    expect(typeof result.processed).toBe('number');
    expect(typeof result.failed).toBe('number');
  });
});
