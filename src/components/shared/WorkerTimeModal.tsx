/**
 * Individual Worker Attendance Time Modal
 * Real-world site scenario handler: Late arrivals, early departures, and overtime.
 * Powered by Kokonut UI Wheel Picker and rapid presets.
 */

import React, { useState, useMemo } from 'react';
import { Clock, CheckCircle2, UserCheck, UserX, Sparkles } from 'lucide-react';
import { Worker, AttendanceSession } from '../../types';
import { Modal } from '../ui/Modal';
import { WheelPicker } from '../ui/WheelPicker';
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

  // Initial time setup
  const isCheckIn = mode === 'check_in';

  // Default hour, minute, period
  const [hour, setHour] = useState<string>(isCheckIn ? '08' : '05');
  const [minute, setMinute] = useState<string>('00');
  const [period, setPeriod] = useState<'AM' | 'PM'>(isCheckIn ? 'AM' : 'PM');
  const [breakMinutes, setBreakMinutes] = useState<number>(0);

  // Convert 12h format to 24h ISO string
  const current24hTime = useMemo(() => {
    let h = parseInt(hour, 10);
    if (period === 'PM' && h < 12) h += 12;
    if (period === 'AM' && h === 12) h = 0;
    const hh = h.toString().padStart(2, '0');
    return `${hh}:${minute}`;
  }, [hour, minute, period]);

  // Fast presets
  const checkInPresets = [
    { label: '08:00 AM', desc: 'Standard Start', h: '08', m: '00', p: 'AM' as const, lateMins: 0 },
    { label: '08:30 AM', desc: '30m Late', h: '08', m: '30', p: 'AM' as const, lateMins: 30 },
    { label: '09:00 AM', desc: '1h Late', h: '09', m: '00', p: 'AM' as const, lateMins: 60 },
    { label: '09:30 AM', desc: '1.5h Late', h: '09', m: '30', p: 'AM' as const, lateMins: 90 },
    { label: '10:00 AM', desc: '2h Late Entry', h: '10', m: '00', p: 'AM' as const, lateMins: 120 },
    { label: '01:00 PM', desc: 'Half-Day Shift', h: '01', m: '00', p: 'PM' as const, lateMins: 300 },
  ];

  const checkOutPresets = [
    { label: '05:00 PM', desc: 'Standard 8h Shift', h: '05', m: '00', p: 'PM' as const },
    { label: '01:00 PM', desc: 'Half-Day (4.0h)', h: '01', m: '00', p: 'PM' as const },
    { label: '03:00 PM', desc: 'Early Out (6.0h)', h: '03', m: '00', p: 'PM' as const },
    { label: '07:00 PM', desc: 'Overtime (+2.0h)', h: '07', m: '00', p: 'PM' as const },
    { label: '08:00 PM', desc: 'Overtime (+3.0h)', h: '08', m: '00', p: 'PM' as const },
  ];

  // Hours calculation for checkout preview
  const estimatedHours = useMemo(() => {
    if (isCheckIn) {
      // Assuming standard checkout at 17:00
      let [inH, inM] = current24hTime.split(':').map(Number);
      const totalInMins = inH * 60 + inM;
      const totalOutMins = 17 * 60; // 5:00 PM
      const durationHours = Math.max(0, (totalOutMins - totalInMins) / 60);
      return Math.min(8.0, durationHours);
    } else {
      // Using existing check-in time
      const inTimeStr = existingSession?.checkInTime;
      if (!inTimeStr) return 8.0;
      const inDate = new Date(inTimeStr);
      let [outH, outM] = current24hTime.split(':').map(Number);
      const totalInMins = inDate.getUTCHours() * 60 + inDate.getUTCMinutes();
      const totalOutMins = outH * 60 + outM;
      const netMins = Math.max(0, totalOutMins - totalInMins - breakMinutes);
      return Math.round((netMins / 60) * 10) / 10;
    }
  }, [isCheckIn, current24hTime, existingSession, breakMinutes]);

  const estimatedWagePaise = useMemo(() => {
    const ratePerHourPaise = Math.round(worker.dailyWagePaise / (worker.standardHoursPerDay || 8));
    return Math.round(estimatedHours * ratePerHourPaise);
  }, [worker, estimatedHours]);

  const handleApplyPreset = (h: string, m: string, p: 'AM' | 'PM') => {
    setHour(h);
    setMinute(m);
    setPeriod(p);
  };

  const handleConfirm = () => {
    const targetISO = `${selectedDate}T${current24hTime}:00.000Z`;
    if (isCheckIn) {
      onConfirmCheckIn(worker.id, targetISO);
    } else {
      onConfirmCheckOut(worker.id, targetISO, breakMinutes);
    }
    onClose();
  };

  // Wheel Picker Column Definitions
  const hoursList = Array.from({ length: 12 }, (_, i) => {
    const v = (i + 1).toString().padStart(2, '0');
    return { label: v, value: v };
  });

  const minutesList = ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'].map((m) => ({
    label: m,
    value: m,
  }));

  const periodsList = [
    { label: 'AM', value: 'AM' as const },
    { label: 'PM', value: 'PM' as const },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isCheckIn ? 'Individual Check-In (Late Arrival / Custom Time)' : 'Individual Check-Out (Early Out / Overtime)'}
    >
      <div className="space-y-4 sm:space-y-5">
        {/* Worker Badge */}
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-cream-100/80 border border-cream-200">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif font-bold text-base text-ink">{worker.fullName}</span>
              <span className="text-3xs font-mono px-2 py-0.5 rounded bg-white border border-cream-200 text-ink-muted">
                {worker.workerCode}
              </span>
            </div>
            <span className="text-xs text-ink-muted mt-0.5 block">
              {worker.categoryName} • Daily Wage: <CurrencyDisplay paise={worker.dailyWagePaise} size="inherit" className="font-semibold text-ink" /> / 8h
            </span>
          </div>
          <div className="text-right">
            <span className="text-3xs text-ink-muted uppercase tracking-wider block font-bold">Standard Shift</span>
            <span className="text-xs font-mono font-bold text-ink">08:00 AM — 05:00 PM</span>
          </div>
        </div>

        {/* Quick 1-Tap Presets */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="eyebrow text-3xs text-ink-muted flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-brand-600" /> Fast Site Presets
            </span>
            <span className="text-3xs font-mono text-ink-muted">Tap to apply</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {(isCheckIn ? checkInPresets : checkOutPresets).map((p) => {
              const isActive = hour === p.h && minute === p.m && period === p.p;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => handleApplyPreset(p.h, p.m, p.p)}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    isActive
                      ? 'bg-brand-50 border-brand-500 ring-1 ring-brand-500/30 font-semibold text-brand-900 shadow-xs'
                      : 'bg-white/80 border-cream-200 text-ink-muted hover:bg-white hover:text-ink'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold leading-tight text-ink">{p.label}</span>
                    {isActive && <CheckCircle2 className="w-3.5 h-3.5 text-brand-700" />}
                  </div>
                  <span className="text-3xs text-ink-subtle block mt-0.5">{p.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Kokonut UI Wheel Picker (Precise Selection) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="eyebrow text-3xs text-ink-muted flex items-center gap-1">
              <Clock className="w-3 h-3 text-ink-muted" /> Kokonut UI Clock Wheel
            </span>
            <span className="text-xs font-mono font-bold text-ink bg-white px-2 py-0.5 rounded-md border border-cream-200 shadow-3xs">
              Selected: {hour}:{minute} {period}
            </span>
          </div>

          <WheelPicker
            columns={[
              { id: 'hour', options: hoursList, value: hour, onChange: setHour, width: 'w-24' },
              { id: 'minute', options: minutesList, value: minute, onChange: setMinute, width: 'w-24' },
              { id: 'period', options: periodsList, value: period, onChange: setPeriod, width: 'w-20' },
            ]}
            itemHeight={44}
            visibleItems={5}
          />
        </div>

        {/* Break Minutes (for Check Out) */}
        {!isCheckIn && (
          <div className="space-y-1.5 pt-1">
            <label className="eyebrow text-3xs text-ink-muted block">Lunch & Tea Break Deductions</label>
            <div className="grid grid-cols-3 gap-2">
              {[0, 30, 60].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setBreakMinutes(mins)}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all ${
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
        <div className="p-3.5 rounded-2xl bg-white/90 border border-cream-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-3xs uppercase font-extrabold tracking-wider text-ink-muted block">
              {isCheckIn ? 'Projected Shift Hours' : 'Final Shift Duration'}
            </span>
            <span className="font-serif font-bold text-lg text-ink">
              {estimatedHours.toFixed(1)} hrs {estimatedHours > 8 ? '(Includes Overtime)' : ''}
            </span>
          </div>
          <div className="text-right">
            <span className="text-3xs uppercase font-extrabold tracking-wider text-ink-muted block">
              Calculated Wage
            </span>
            <span className="font-serif font-bold text-lg text-emerald-700">
              <CurrencyDisplay paise={estimatedWagePaise} size="inherit" />
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-2 border-t border-cream-200">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary flex-1 min-h-[44px] text-xs font-bold"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className={`flex-1 min-h-[44px] text-xs font-bold flex items-center justify-center gap-1.5 rounded-xl shadow-rest text-white ${
              isCheckIn ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-neutral-dark hover:bg-neutral-800'
            }`}
          >
            {isCheckIn ? <UserCheck className="w-4 h-4" /> : <UserX className="w-4 h-4" />}
            <span>Confirm {isCheckIn ? `Check-In (${hour}:${minute} ${period})` : `Check-Out (${hour}:${minute} ${period})`}</span>
          </button>
        </div>
      </div>
    </Modal>
  );
};
