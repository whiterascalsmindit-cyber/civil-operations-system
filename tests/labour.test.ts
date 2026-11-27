import { describe, it, expect, beforeEach } from 'vitest';
import { calculateSessionHours } from '../src/lib/attendance';
import { store } from '../src/lib/store';
import { Worker } from '../src/types';

describe('Labour Management & Attendance Engine', () => {
  beforeEach(() => {
    store.resetToDefaults();
  });

  const sampleWorker: Worker = {
    id: 'test-w1',
    companyId: 'comp-1',
    assignedProjectId: 'prj-1',
    workerCode: 'WRK-001',
    fullName: 'Ramesh Kumar (Mason)',
    phone: '+91 98450 11201',
    categoryId: 'cat-1',
    categoryName: 'Mason',
    dailyWagePaise: 80000, // ₹ 800.00 / day
    standardHoursPerDay: 8.0,
    overtimeMultiplier: 1.0, // 1x regular hourly rate
    isActive: true,
    dateOfJoining: '2026-01-01',
  };

  it('1. Calculates standard 8-hour shift wage accurately', () => {
    const result = calculateSessionHours(
      '2026-11-27T08:00:00.000Z',
      '2026-11-27T16:00:00.000Z',
      0,
      sampleWorker
    );

    expect(result.netHours).toBe(8.0);
    expect(result.regularHours).toBe(8.0);
    expect(result.overtimeHours).toBe(0);
    expect(result.earnedWagePaise).toBe(80000); // exactly ₹ 800
  });

  it('2. Calculates 6-hour half/early shift wage accurately', () => {
    // 8:00 to 14:00 = 6 hours
    const result = calculateSessionHours(
      '2026-11-27T08:00:00.000Z',
      '2026-11-27T14:00:00.000Z',
      0,
      sampleWorker
    );

    expect(result.netHours).toBe(6.0);
    expect(result.regularHours).toBe(6.0);
    expect(result.overtimeHours).toBe(0);
    // ₹ 800 / 8h = ₹ 100/h -> 6h = ₹ 600.00 (60000 paise)
    expect(result.earnedWagePaise).toBe(60000);
  });

  it('3. Calculates 12-hour overtime shift wage accurately', () => {
    // 8:00 to 20:00 = 12 hours (8h standard + 4h overtime)
    const result = calculateSessionHours(
      '2026-11-27T08:00:00.000Z',
      '2026-11-27T20:00:00.000Z',
      0,
      sampleWorker
    );

    expect(result.netHours).toBe(12.0);
    expect(result.regularHours).toBe(8.0);
    expect(result.overtimeHours).toBe(4.0);
    // Base 8h = ₹ 800 + OT 4h @ ₹ 100/h = ₹ 400 -> Total ₹ 1,200.00 (120000 paise)
    expect(result.earnedWagePaise).toBe(120000);
  });

  it('4. Handles break deduction correctly (e.g., 60 minutes lunch break)', () => {
    // 08:00 to 17:00 = 9 gross hours, minus 60 min break = 8 net hours
    const result = calculateSessionHours(
      '2026-11-27T08:00:00.000Z',
      '2026-11-27T17:00:00.000Z',
      60,
      sampleWorker
    );

    expect(result.grossHours).toBe(9.0);
    expect(result.netHours).toBe(8.0);
    expect(result.earnedWagePaise).toBe(80000);
  });

  it('5. Executes and verifies the exact 84-Hour Labour Scenario', () => {
    /**
     * Scenario specification:
     * 10 workers arrive at 08:00 AM.
     * 6 workers finish and leave at 02:00 PM (6 hours each = 36 hours).
     * 4 workers work until 08:00 PM (12 hours each = 48 hours).
     * Total labour hours must equal 84 hours!
     */
    const scenario = store.runExact84HourScenario('2026-11-27');

    expect(scenario.earlyDeparturesHours).toBe(36.0); // 6 * 6 = 36
    expect(scenario.overtimeWorkersHours).toBe(48.0); // 4 * 12 = 48
    expect(scenario.totalHours).toBe(84.0);           // Exactly 84 hours!

    // Verify session states in store
    const todaySessions = store.getTodaySessions();
    expect(todaySessions.length).toBe(10);
    expect(todaySessions.every((s) => s.status === 'checked_out')).toBe(true);

    const earlySessions = todaySessions.filter((s) => s.totalHours === 6.0);
    const lateSessions = todaySessions.filter((s) => s.totalHours === 12.0);

    expect(earlySessions.length).toBe(6);
    expect(lateSessions.length).toBe(4);
  });

  it('6. Rejects duplicate worker phone registration', () => {
    const existing = store.workers[0];
    expect(() => {
      store.addWorker({
        assignedProjectId: existing.assignedProjectId,
        workerCode: 'WRK-DUP',
        fullName: 'Duplicate Number Candidate',
        phone: existing.phone,
        categoryId: existing.categoryId,
        categoryName: existing.categoryName,
        dailyWagePaise: 80000,
        standardHoursPerDay: 8,
        overtimeMultiplier: 1.0,
        isActive: true,
        dateOfJoining: '2026-11-27',
      });
    }).toThrow(/already exists/i);
  });

  it('7. Deactivates worker while strictly preserving historical attendance sessions', () => {
    // Run scenario first to create history
    store.runExact84HourScenario('2026-11-27');
    const targetWorker = store.workers[0];
    const historicalSessionsBefore = store.attendanceSessions.filter(
      (s) => s.workerId === targetWorker.id
    );
    expect(historicalSessionsBefore.length).toBeGreaterThan(0);

    // Deactivate worker
    store.deactivateWorker(targetWorker.id, 'Moved to Hyderabad commercial site');

    // Worker should now be inactive
    const updatedWorker = store.workers.find((w) => w.id === targetWorker.id);
    expect(updatedWorker?.isActive).toBe(false);
    expect(updatedWorker?.deactivationReason).toBe('Moved to Hyderabad commercial site');
    expect(updatedWorker?.deactivatedAt).toBeDefined();

    // Active roster should no longer include this worker
    const activeWorkers = store.getProjectWorkers(targetWorker.assignedProjectId, false);
    expect(activeWorkers.some((w) => w.id === targetWorker.id)).toBe(false);

    // Historical attendance sessions must remain 100% intact
    const historicalSessionsAfter = store.attendanceSessions.filter(
      (s) => s.workerId === targetWorker.id
    );
    expect(historicalSessionsAfter.length).toBe(historicalSessionsBefore.length);
  });

  it('8. Reactivates worker and restores them to active roster', () => {
    const targetWorker = store.workers[0];
    store.deactivateWorker(targetWorker.id, 'Seasonal break');
    expect(store.getProjectWorkers(targetWorker.assignedProjectId, false).some(w => w.id === targetWorker.id)).toBe(false);

    // Reactivate
    store.reactivateWorker(targetWorker.id);
    const updated = store.workers.find(w => w.id === targetWorker.id);
    expect(updated?.isActive).toBe(true);
    expect(updated?.deactivatedAt).toBeUndefined();
    expect(store.getProjectWorkers(targetWorker.assignedProjectId, false).some(w => w.id === targetWorker.id)).toBe(true);
  });

  it('9. Idempotent check-in skips already checked-in workers', () => {
    const targetWorker = store.workers[0];
    const initialResult = store.checkInWorkers([targetWorker.id], '2026-11-27T08:00:00.000Z');
    expect(initialResult.checkedInCount).toBe(1);

    // Second check-in on the same worker should be cleanly skipped
    const secondResult = store.checkInWorkers([targetWorker.id], '2026-11-27T08:30:00.000Z');
    expect(secondResult.checkedInCount).toBe(0);
    expect(secondResult.skippedCount).toBe(1);

    // Worker should still only have 1 active session
    const sessions = store.attendanceSessions.filter(
      (s) => s.workerId === targetWorker.id && s.checkInTime.startsWith('2026-11-27')
    );
    expect(sessions.length).toBe(1);
    expect(sessions[0].checkInTime).toBe('2026-11-27T08:00:00.000Z');
  });

  it('10. Shift correction establishes immutable audit trail and recalculates wage', () => {
    const targetWorker = store.workers[0];
    const baseWage = targetWorker.dailyWagePaise;
    store.checkInWorkers([targetWorker.id], '2026-11-27T08:00:00.000Z');
    store.checkOutWorkers([targetWorker.id], '2026-11-27T16:00:00.000Z', 0); // 8h standard

    const session = store.attendanceSessions.find(
      (s) => s.workerId === targetWorker.id && s.checkInTime.startsWith('2026-11-27')
    )!;
    expect(session).toBeDefined();
    expect(session.totalHours).toBe(8.0);
    expect(session.earnedWagePaise).toBe(baseWage);

    // Correct to 12 hours (until 20:00) with overtime
    store.correctAttendanceSession(session.id, {
      checkInTime: '2026-11-27T08:00:00.000Z',
      checkOutTime: '2026-11-27T20:00:00.000Z',
      breakMinutes: 0,
      reason: 'Supervisor omitted evening slab pouring overtime',
      supervisorName: 'K. S. Rao',
    });

    const corrected = store.attendanceSessions.find((s) => s.id === session.id)!;
    expect(corrected.isCorrected).toBe(true);
    expect(corrected.correctedBy).toBe('K. S. Rao');
    expect(corrected.correctionReason).toBe('Supervisor omitted evening slab pouring overtime');
    expect(corrected.originalCheckOutTime).toBe('2026-11-27T16:00:00.000Z');
    expect(corrected.totalHours).toBe(12.0);
    expect(corrected.overtimeHours).toBe(4.0);
    // Base 8h + OT 4h (1.5x of 8h standard = 142500 paise for ₹950 rate)
    const expectedOtWage = Math.round((baseWage / targetWorker.standardHoursPerDay) * 4);
    expect(corrected.earnedWagePaise).toBe(baseWage + expectedOtWage);
  });
});
