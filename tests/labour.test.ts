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
});
