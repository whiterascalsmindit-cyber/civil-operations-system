/**
 * Individual Worker Attendance Time Modal
 * Real-world site scenario handler: Late arrivals, early departures, and overtime.
 * Ultra-tactile, deterministic touch stepper with instant site presets.
 */

import React, { useState, useMemo } from 'react';
import { UserCheck, UserX } from 'lucide-react';
import { Worker, AttendanceSession } from '../../types';
import { Modal } from '../ui/Modal';
import { TactileTimePicker, parse24hTo12h } from '../ui/TactileTimePicker';
import { CurrencyDisplay } from './CurrencyDisplay';

interface WorkerTimeModalProps {
  isOpen: boolean;
  onClose: () => void;
  worker: Worker | null;
  mode: 'check_in' | 'check_out';
  existingSession?: AttendanceSession | null;
  selectedDate: string;
  onConfirmCheckIn: (workerId: string, timeISO: string) => void;
  onConfirmCheckOut: (workerId: string, timeISO: string, breakMinutes: number) => void;
}

export const WorkerTimeModal: React.FC<WorkerTimeModalProps> = ({
  isOpen,
  onClose,
  worker,
  mode,
  existingSession,
  selectedDate,
  onConfirmCheckIn,
  onConfirmCheckOut,
}) => {
  if (!worker) return null;

  const isCheckIn = mode === 'check_in';
  const defaultTime = isCheckIn ? '08:00' : '17:00';
  const [time24h, setTime24h] = useState<string>(defaultTime);
  const [breakMinutes, setBreakMinutes] = useState<number>(0);

  // Hours calculation for shift preview
  const estimatedHours = useMemo(() => {
    if (isCheckIn) {
      // Assuming standard checkout at 17:00
      let [inH, inM] = time24h.split(':').map(Number);
      const totalInMins = inH * 60 + inM;
      const totalOutMins = 17 * 60; // 5:00 PM
      const durationHours = Math.max(0, (totalOutMins - totalInMins) / 60);
      return Math.min(8.0, durationHours);
    } else {
      // Using existing check-in time
      const inTimeStr = existingSession?.checkInTime;
      if (!inTimeStr) return 8.0;
      const inDate = new Date(inTimeStr);
      let [outH, outM] = time24h.split(':').map(Number);
      const totalInMins = inDate.getUTCHours() * 60 + inDate.getUTCMinutes();
      const totalOutMins = outH * 60 + outM;
      const netMins = Math.max(0, totalOutMins - totalInMins - breakMinutes);
      return Math.round((netMins / 60) * 10) / 10;
    }
  }, [isCheckIn, time24h, existingSession, breakMinutes]);

  const estimatedWagePaise = useMemo(() => {
    const ratePerHourPaise = Math.round(worker.dailyWagePaise / (worker.standardHoursPerDay || 8));
    return Math.round(estimatedHours * ratePerHourPaise);
  }, [worker, estimatedHours]);

  const handleConfirm = () => {
    const targetISO = `${selectedDate}T${time24h}:00.000Z`;
    if (isCheckIn) {
      onConfirmCheckIn(worker.id, targetISO);
    } else {
      onConfirmCheckOut(worker.id, targetISO, breakMinutes);
    }
    onClose();
  };

  const p = parse24hTo12h(time24h);
  const formattedDisplay = `${p.hour.toString().padStart(2, '0')}:${p.minute.toString().padStart(2, '0')} ${p.period}`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isCheckIn ? 'Individual Check-In (Late Arrival / Custom Time)' : 'Individual Check-Out (Early Out / Overtime)'}
    >
      <div className="space-y-3 sm:space-y-3.5">
        {/* Worker Badge */}
        <div className="flex items-center justify-between p-2.5 sm:p-3 rounded-xl bg-cream-100/80 border border-cream-200 gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-sans font-bold text-sm sm:text-base text-neutral-900 truncate">{worker.fullName}</span>
              <span className="text-3xs font-mono px-1.5 py-0.5 rounded-full bg-white border border-black/[0.06] text-neutral-500 whitespace-nowrap">
                {worker.workerCode}
              </span>
            </div>
            <span className="text-2xs sm:text-xs text-ink-muted mt-0.5 block truncate">
              {worker.categoryName} • Daily: <CurrencyDisplay paise={worker.dailyWagePaise} size="inherit" className="font-semibold text-ink" /> / 8h
            </span>
          </div>
          <div className="text-right flex-shrink-0">
            <span className="text-3xs text-ink-muted uppercase tracking-wider block font-bold leading-tight">Shift</span>
            <span className="text-2xs sm:text-xs font-mono font-bold text-ink whitespace-nowrap">08:00 AM–05:00 PM</span>
          </div>
        </div>

        {/* Tactile Time Selector */}
        <TactileTimePicker
          value={time24h}
          onChange={setTime24h}
          mode={isCheckIn ? 'start' : 'end'}
        />

        {/* Break Minutes (for Check Out) */}
        {!isCheckIn && (
          <div className="space-y-1 pt-0.5">
            <label className="eyebrow text-3xs text-ink-muted block">Lunch & Tea Break Deductions</label>
            <div className="grid grid-cols-3 gap-2">
              {[0, 30, 60].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setBreakMinutes(mins)}
                  className={`py-1.5 rounded-xl text-xs font-bold border transition-all ${
                    breakMinutes === mins
                      ? 'bg-ink text-white border-ink shadow-xs'
                      : 'bg-white/80 text-ink-body border-cream-200 hover:bg-white'
                  }`}
                >
                  {mins === 0 ? 'No Break' : `${mins} Mins`}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Calculated Shift Outcome Preview */}
        <div className="p-3.5 rounded-2xl bg-neutral-50/80 border border-black/[0.04] flex items-center justify-between">
          <div>
            <span className="text-3xs uppercase font-bold tracking-wider text-neutral-400 block">
              {isCheckIn ? 'Projected Shift Hours' : 'Final Shift Duration'}
            </span>
            <span className="font-sans font-bold text-base text-neutral-900">
              {estimatedHours.toFixed(1)} hrs {estimatedHours > 8 ? '(Includes Overtime)' : ''}
            </span>
          </div>
          <div className="text-right">
            <span className="text-3xs uppercase font-bold tracking-wider text-neutral-400 block">
              Calculated Wage
            </span>
            <span className="font-sans font-bold text-base text-emerald-700">
              <CurrencyDisplay paise={estimatedWagePaise} size="inherit" />
            </span>
          </div>
        </div>

        {/* Actions - Sticky Pinned Footer */}
        <div className="sticky bottom-0 bg-white/95 backdrop-blur-sm -mx-4 -mb-4 px-4 py-2.5 border-t border-cream-200 flex items-center gap-2 mt-2">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary flex-1 min-h-[40px] text-xs font-bold"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className={`flex-1 min-h-[40px] text-xs font-bold flex items-center justify-center gap-1.5 rounded-xl shadow-rest text-white ${
              isCheckIn ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-neutral-dark hover:bg-neutral-800'
            }`}
          >
            {isCheckIn ? <UserCheck className="w-4 h-4" /> : <UserX className="w-4 h-4" />}
            <span>Confirm {isCheckIn ? `Check-In (${formattedDisplay})` : `Check-Out (${formattedDisplay})`}</span>
          </button>
        </div>
      </div>
    </Modal>
  );
};
