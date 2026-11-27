/**
 * Attendance & Working Hours Calculation Engine
 * 
 * Rules:
 * - Event-based attendance tracking (Check-In & Check-Out events).
 * - Exact hour calculations rounded to 2 decimal places.
 * - Break durations deducted from total duration.
 * - Regular hours capped at worker's standard hours (default 8.0).
 * - Overtime hours = max(0, total_worked - standard_hours).
 * - Wage calculated with base hourly rate + overtime multiplier.
 * - Exact paise arithmetic.
 */

import { AttendanceSession, Worker } from '../types';

export interface WorkingHoursBreakdown {
  totalMinutes: number;
  grossHours: number;
  netHours: number;
  regularHours: number;
  overtimeHours: number;
  earnedWagePaise: number;
}

/**
 * Calculate hours and earned wage between two ISO timestamp strings
 */
export function calculateSessionHours(
  checkInISO: string,
  checkOutISO: string | null | undefined,
  breakMinutes: number = 0,
  worker: Pick<Worker, 'dailyWagePaise' | 'standardHoursPerDay' | 'overtimeMultiplier'>
): WorkingHoursBreakdown {
  if (!checkOutISO) {
    // Still working
    return {
      totalMinutes: 0,
      grossHours: 0,
      netHours: 0,
      regularHours: 0,
      overtimeHours: 0,
      earnedWagePaise: 0,
    };
  }

  const checkIn = new Date(checkInISO).getTime();
  const checkOut = new Date(checkOutISO).getTime();

  if (isNaN(checkIn) || isNaN(checkOut) || checkOut <= checkIn) {
    return {
      totalMinutes: 0,
      grossHours: 0,
      netHours: 0,
      regularHours: 0,
      overtimeHours: 0,
      earnedWagePaise: 0,
    };
  }

  const diffMs = checkOut - checkIn;
  const grossMinutes = Math.floor(diffMs / (1000 * 60));
  const netMinutes = Math.max(0, grossMinutes - breakMinutes);

  // Convert to hours with 2 decimal places precision
  const netHours = Math.round((netMinutes / 60) * 100) / 100;
  const standardHours = worker.standardHoursPerDay || 8.0;
  const regularHours = Math.min(netHours, standardHours);
  const overtimeHours = Math.max(0, Math.round((netHours - regularHours) * 100) / 100);

  // Hourly base rate in paise (dailyWage / standardHours)
  const hourlyBasePaise = worker.dailyWagePaise / standardHours;
  const overtimeHourlyPaise = hourlyBasePaise * (worker.overtimeMultiplier || 1.0);

  const regularWagePaise = Math.round(regularHours * hourlyBasePaise);
  const overtimeWagePaise = Math.round(overtimeHours * overtimeHourlyPaise);
  const earnedWagePaise = regularWagePaise + overtimeWagePaise;

  return {
    totalMinutes: netMinutes,
    grossHours: Math.round((grossMinutes / 60) * 100) / 100,
    netHours,
    regularHours,
    overtimeHours,
    earnedWagePaise,
  };
}

/**
 * Consolidate multiple sessions for a worker in a day
 */
export function aggregateWorkerDayAttendance(
  sessions: AttendanceSession[],
  worker: Worker
): {
  totalHours: number;
  regularHours: number;
  overtimeHours: number;
  earnedWagePaise: number;
} {
  let totalHours = 0;
  let regularHours = 0;
  let overtimeHours = 0;
  let earnedWagePaise = 0;

  for (const session of sessions) {
    if (session.checkOutTime) {
      const breakdown = calculateSessionHours(
        session.checkInTime,
        session.checkOutTime,
        session.breakMinutes || 0,
        worker
      );
      totalHours += breakdown.netHours;
      regularHours += breakdown.regularHours;
      overtimeHours += breakdown.overtimeHours;
      earnedWagePaise += breakdown.earnedWagePaise;
    }
  }

  return {
    totalHours: Math.round(totalHours * 100) / 100,
    regularHours: Math.round(regularHours * 100) / 100,
    overtimeHours: Math.round(overtimeHours * 100) / 100,
    earnedWagePaise,
  };
}
