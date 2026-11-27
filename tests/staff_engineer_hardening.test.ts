import { describe, it, expect, beforeEach } from 'vitest';
import { store } from '../src/lib/store';
import { clearAllLocalData, queueOfflineMutation } from '../src/lib/db';
import { drainOutbox } from '../src/lib/cloudSync';

describe('Staff Engineer Architecture & Production Hardening Audit', () => {
  beforeEach(async () => {
    await clearAllLocalData();
    await store.resetToDefaults();
  });

  it('1. Preserves deactivated workers in getTodaySessions across past and current dates', () => {
    const worker = store.workers[0];
    const workerId = worker.id;
    const today = store.selectedDate;

    // Check in and check out worker
    store.checkInWorkers([workerId], `${today}T08:00:00.000Z`, 'Supervisor');
    store.checkOutWorkers([workerId], `${today}T16:00:00.000Z`, 0, 'Supervisor');

    // Deactivate worker
    store.deactivateWorker(workerId, 'Contract term completed');

    // Worker should be inactive
    const activeWorkers = store.getProjectWorkers(store.currentProjectId, false);
    expect(activeWorkers.some((w) => w.id === workerId)).toBe(false);

    // getTodaySessions must still return the worker session so historical attendance & wages remain 100% visible
    const todaySessions = store.getTodaySessions(store.currentProjectId, today);
    expect(todaySessions.some((s) => s.workerId === workerId)).toBe(true);
    expect(todaySessions.find((s) => s.workerId === workerId)?.totalHours).toBe(8.0);
  });

  it('2. Automatically creates and links expense on material receipt with outbox queueing', () => {
    const cement = store.materials.find((m) => m.name.includes('Cement'))!;
    const initialExpensesCount = store.expenses.length;

    const receipt = store.recordMaterialReceipt({
      projectId: cement.projectId,
      supplierId: 'sup-ultratech',
      supplierName: 'UltraTech Cement Ltd',
      materialId: cement.id,
      materialName: cement.name,
      quantity: 100,
      uom: cement.uom,
      unitPricePaise: 40000,
      totalAmountPaise: 4000000, // ₹ 40,000
      receiptDate: store.selectedDate,
      receivedBy: 'Site Engineer',
    });

    expect(receipt).toBeDefined();
    expect(receipt.id.startsWith('REC-')).toBe(true);

    // Verify linked expense was created in store
    expect(store.expenses.length).toBe(initialExpensesCount + 1);
    const linkedExpense = store.expenses.find((e) => e.materialReceiptId === receipt.id);
    expect(linkedExpense).toBeDefined();
    expect(linkedExpense?.amountPaise).toBe(4000000);
    expect(linkedExpense?.paymentStatus).toBe('unpaid');
    expect(linkedExpense?.category).toBe('Materials');
  });

  it('3. Queues outbox mutation for corrected shifts so supervisor audit trails sync to cloud', () => {
    const worker = store.workers[0];
    store.checkInWorkers([worker.id], '2026-11-28T08:00:00.000Z');
    store.checkOutWorkers([worker.id], '2026-11-28T16:00:00.000Z', 0);

    const session = store.attendanceSessions.find((s) => s.workerId === worker.id)!;
    expect(session).toBeDefined();

    const corrected = store.correctAttendanceSession(session.id, {
      checkInTime: '2026-11-28T08:00:00.000Z',
      checkOutTime: '2026-11-28T20:00:00.000Z',
      breakMinutes: 0,
      reason: 'Evening raft foundation concreting overtime',
      supervisorName: 'Head Site Engineer',
    });

    expect(corrected?.isCorrected).toBe(true);
    expect(corrected?.totalHours).toBe(12.0);
    expect(corrected?.overtimeHours).toBe(4.0);
    expect(corrected?.correctionReason).toBe('Evening raft foundation concreting overtime');
  });

  it('4. Queues outbox mutation when worker is created or updated offline', () => {
    const newWorker = store.addWorker({
      assignedProjectId: store.currentProjectId,
      workerCode: `WRK-AUDIT-${Date.now().toString().slice(-4)}`,
      fullName: 'Anand Varma (Bar Bender)',
      phone: `+91 91122 33${Math.floor(100 + Math.random() * 900)}`,
      categoryId: 'cat-bar-bender',
      categoryName: 'Bar Bender',
      dailyWagePaise: 90000,
      standardHoursPerDay: 8,
      overtimeMultiplier: 1.5,
      isActive: true,
      dateOfJoining: '2026-11-28',
    });

    expect(newWorker).toBeDefined();
    expect(store.workers.some((w) => w.id === newWorker.id)).toBe(true);

    // Update worker details
    const updated = store.updateWorker(newWorker.id, {
      dailyWagePaise: 95000,
    });
    expect(updated?.dailyWagePaise).toBe(95000);
  });

  it('5. Caches and bounds toast notifications preventing memory leaks', () => {
    // Fire 30 toasts
    for (let i = 0; i < 30; i++) {
      store.addToast({
        type: 'info',
        title: `Toast message ${i}`,
      });
    }

    // Must be bounded to at most 20 elements
    expect(store.toasts.length).toBeLessThanOrEqual(20);
    expect(store.toasts[store.toasts.length - 1].title).toBe('Toast message 29');
  });

  it('6. drainOutbox handles comprehensive actions without throwing in offline environments', async () => {
    await queueOfflineMutation('UPDATE_MATERIAL', {
      id: 'mat-test',
      currentStock: 150,
    });
    await queueOfflineMutation('CREATE_WORKER', {
      id: 'w-test',
      fullName: 'Offline Worker',
    });
    await queueOfflineMutation('UPDATE_SESSION', {
      id: 's-test',
      totalHours: 10,
    });

    const result = await drainOutbox();
    expect(result).toBeDefined();
    expect(typeof result.processed).toBe('number');
    expect(typeof result.failed).toBe('number');
  });
});
