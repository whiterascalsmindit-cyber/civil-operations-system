/**
 * Tactile Time Picker & Field Component
 * Production-ready, deterministic touch-first time selector.
 * Replaces unreliable scroll-snap wheels and eliminates phone OS-native drum pickers.
 */

import React, { useState, useEffect } from 'react';
import { ChevronUp, ChevronDown, Clock, Check } from 'lucide-react';

export interface TactileTimePickerProps {
  value: string; // "HH:mm" in 24h format, e.g. "08:30" or "17:00"
  onChange: (value24h: string) => void;
  mode?: 'start' | 'end';
  className?: string;
}

export function parse24hTo12h(time24: string): { hour: number; minute: number; period: 'AM' | 'PM' } {
  const [hStr = '08', mStr = '00'] = (time24 || '08:00').split(':');
  let h = parseInt(hStr, 10);
  if (isNaN(h)) h = 8;
  const m = parseInt(mStr, 10) || 0;
  const period: 'AM' | 'PM' = h >= 12 ? 'PM' : 'AM';
  let hour12 = h % 12;
  if (hour12 === 0) hour12 = 12;
  return { hour: hour12, minute: m, period };
}

export function format12hTo24h(hour12: number, minute: number, period: 'AM' | 'PM'): string {
  let h = hour12;
  if (period === 'PM' && h < 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;
  const hh = h.toString().padStart(2, '0');
  const mm = minute.toString().padStart(2, '0');
  return `${hh}:${mm}`;
}

export const TactileTimePicker: React.FC<TactileTimePickerProps> = ({
  value,
  onChange,
  mode = 'start',
  className = '',
}) => {
  const parsed = parse24hTo12h(value);
  const [hour, setHour] = useState(parsed.hour);
  const [minute, setMinute] = useState(parsed.minute);
  const [period, setPeriod] = useState<'AM' | 'PM'>(parsed.period);

  useEffect(() => {
    const p = parse24hTo12h(value);
    setHour(p.hour);
    setMinute(p.minute);
    setPeriod(p.period);
  }, [value]);

  const updateTime = (newH: number, newM: number, newP: 'AM' | 'PM') => {
    setHour(newH);
    setMinute(newM);
    setPeriod(newP);
    onChange(format12hTo24h(newH, newM, newP));
  };

  const stepHour = (delta: number) => {
    let nextH = hour + delta;
    if (nextH > 12) nextH = 1;
    if (nextH < 1) nextH = 12;
    updateTime(nextH, minute, period);
  };

  const stepMinute = (delta: number) => {
    let nextM = minute + delta;
    if (nextM >= 60) nextM = 0;
    if (nextM < 0) nextM = 55;
    updateTime(hour, nextM, period);
  };

  const togglePeriod = () => {
    const nextP = period === 'AM' ? 'PM' : 'AM';
    updateTime(hour, minute, nextP);
  };

  // Presets designed specifically for construction site shifts
  const startPresets = [
    { label: '08:00 AM', desc: 'Standard Start', h: 8, m: 0, p: 'AM' as const },
    { label: '08:30 AM', desc: '+30m Late', h: 8, m: 30, p: 'AM' as const },
    { label: '09:00 AM', desc: '+1h Late', h: 9, m: 0, p: 'AM' as const },
    { label: '09:30 AM', desc: '+1.5h Late', h: 9, m: 30, p: 'AM' as const },
    { label: '10:00 AM', desc: '+2h Late', h: 10, m: 0, p: 'AM' as const },
    { label: '01:00 PM', desc: 'Half-Day Shift', h: 1, m: 0, p: 'PM' as const },
  ];

  const endPresets = [
    { label: '05:00 PM', desc: 'Standard 8h Shift', h: 5, m: 0, p: 'PM' as const },
    { label: '01:00 PM', desc: 'Half-Day Close', h: 1, m: 0, p: 'PM' as const },
    { label: '03:00 PM', desc: 'Early Close (6h)', h: 3, m: 0, p: 'PM' as const },
    { label: '06:00 PM', desc: 'Overtime (+1h)', h: 6, m: 0, p: 'PM' as const },
    { label: '07:00 PM', desc: 'Overtime (+2h)', h: 7, m: 0, p: 'PM' as const },
    { label: '08:00 PM', desc: 'Night Shift (+3h)', h: 8, m: 0, p: 'PM' as const },
  ];

  const presets = mode === 'start' ? startPresets : endPresets;

  return (
    <div className={`space-y-4 ${className}`}>
      {/* 1. Tactile Digital Clock Face */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-cream-200 shadow-xs">
        <div className="flex items-center justify-center gap-3 sm:gap-4 select-none">
          {/* Hour Segment */}
          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={() => stepHour(1)}
              className="w-12 h-9 rounded-xl bg-neutral-100 hover:bg-neutral-200 active:scale-95 text-neutral-800 flex items-center justify-center transition-all shadow-3xs border border-black/[0.06]"
              aria-label="Increase Hour"
            >
              <ChevronUp className="w-5 h-5" />
            </button>
            <div className="my-1.5 w-16 h-14 rounded-2xl bg-neutral-50 border border-black/[0.06] flex items-center justify-center shadow-inner">
              <span className="font-sans text-3xl font-bold text-neutral-900 tabular-nums tracking-tight">
                {hour.toString().padStart(2, '0')}
              </span>
            </div>
            <button
              type="button"
              onClick={() => stepHour(-1)}
              className="w-12 h-9 rounded-xl bg-neutral-100 hover:bg-neutral-200 active:scale-95 text-neutral-800 flex items-center justify-center transition-all shadow-3xs border border-black/[0.06]"
              aria-label="Decrease Hour"
            >
              <ChevronDown className="w-5 h-5" />
            </button>
            <span className="text-3xs uppercase font-bold tracking-wider text-neutral-400 mt-1">Hours</span>
          </div>

          {/* Colon Divider */}
          <div className="font-sans text-3xl font-bold text-neutral-400 pb-6">:</div>

          {/* Minute Segment */}
          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={() => stepMinute(5)}
              className="w-12 h-9 rounded-xl bg-neutral-100 hover:bg-neutral-200 active:scale-95 text-neutral-800 flex items-center justify-center transition-all shadow-3xs border border-black/[0.06]"
              aria-label="Increase Minute"
            >
              <ChevronUp className="w-5 h-5" />
            </button>
            <div className="my-1.5 w-16 h-14 rounded-2xl bg-neutral-50 border border-black/[0.06] flex items-center justify-center shadow-inner">
              <span className="font-sans text-3xl font-bold text-neutral-900 tabular-nums tracking-tight">
                {minute.toString().padStart(2, '0')}
              </span>
            </div>
            <button
              type="button"
              onClick={() => stepMinute(-5)}
              className="w-12 h-9 rounded-xl bg-neutral-100 hover:bg-neutral-200 active:scale-95 text-neutral-800 flex items-center justify-center transition-all shadow-3xs border border-black/[0.06]"
              aria-label="Decrease Minute"
            >
              <ChevronDown className="w-5 h-5" />
            </button>
            <span className="text-3xs uppercase font-extrabold tracking-wider text-ink-muted mt-1">Mins</span>
          </div>

          {/* AM / PM Segment */}
          <div className="flex flex-col items-center pl-2">
            <div className="h-9" /> {/* Spacer aligning with chevron */}
            <div className="my-1.5 flex flex-col gap-1 w-14">
              <button
                type="button"
                onClick={() => {
                  if (period !== 'AM') togglePeriod();
                }}
                className={`h-6 rounded-lg text-2xs font-extrabold transition-all border ${
                  period === 'AM'
                    ? 'bg-brand-800 text-white border-brand-900 shadow-xs'
                    : 'bg-cream-100 text-ink-muted border-cream-200 hover:bg-cream-200'
                }`}
              >
                AM
              </button>
              <button
                type="button"
                onClick={() => {
                  if (period !== 'PM') togglePeriod();
                }}
                className={`h-6 rounded-lg text-2xs font-extrabold transition-all border ${
                  period === 'PM'
                    ? 'bg-brand-800 text-white border-brand-900 shadow-xs'
                    : 'bg-cream-100 text-ink-muted border-cream-200 hover:bg-cream-200'
                }`}
              >
                PM
              </button>
            </div>
            <div className="h-9" /> {/* Spacer */}
            <span className="text-3xs uppercase font-extrabold tracking-wider text-ink-muted mt-1">Meridiem</span>
          </div>
        </div>

        {/* Quick Minute Jump Chips */}
        <div className="mt-3 pt-2.5 border-t border-cream-200/80 flex items-center justify-center gap-1 sm:gap-1.5 flex-nowrap">
          <span className="text-3xs text-ink-muted font-bold mr-0.5 whitespace-nowrap">Minutes:</span>
          {[0, 15, 30, 45].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => updateTime(hour, m, period)}
              className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg text-xs font-mono font-bold transition-all whitespace-nowrap ${
                minute === m
                  ? 'bg-brand-100 text-brand-900 border border-brand-300 font-extrabold shadow-3xs'
                  : 'bg-cream-50 hover:bg-cream-100 text-ink-body border border-cream-200'
              }`}
            >
              :{m.toString().padStart(2, '0')}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Rapid 1-Tap Site Presets */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="eyebrow text-3xs text-ink-muted flex items-center gap-1">
            <Clock className="w-3 h-3 text-brand-600" /> Fast Shift Presets
          </span>
          <span className="text-3xs font-mono text-ink-muted">1-Tap Set</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {presets.map((p) => {
            const isMatch = hour === p.h && minute === p.m && period === p.p;
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => updateTime(p.h, p.m, p.p)}
                className={`p-2 sm:p-2.5 rounded-xl border text-left transition-all ${
                  isMatch
                    ? 'bg-brand-50 border-brand-500 ring-1 ring-brand-500/30 text-brand-900 shadow-xs font-bold'
                    : 'bg-cream-50 hover:bg-cream-100 border-cream-200 text-ink-muted hover:text-ink'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-ink">{p.label}</span>
                  {isMatch && <Check className="w-3.5 h-3.5 text-brand-700" />}
                </div>
                <span className="text-3xs text-ink-subtle block mt-0.5">{p.desc}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/**
 * Tactile Time Button Field
 * Displays the formatted time (e.g. "08:00 AM") in an interactive tactile button.
 * Stepper buttons directly on the bar for instant +/- 15m adjustments, plus
 * opens the full TactileTimePicker popover without opening any OS wheel.
 */
interface TactileTimeFieldProps {
  label: string;
  value: string; // "HH:mm" in 24h
  onChange: (value24h: string) => void;
  mode?: 'start' | 'end';
}

export const TactileTimeField: React.FC<TactileTimeFieldProps> = ({
  label,
  value,
  onChange,
  mode = 'start',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const p = parse24hTo12h(value);
  const displayLabel = `${p.hour.toString().padStart(2, '0')}:${p.minute.toString().padStart(2, '0')} ${p.period}`;

  const adjust15 = (deltaM: number) => {
    let [h, m] = (value || '08:00').split(':').map(Number);
    let totalMins = h * 60 + m + deltaM;
    if (totalMins < 0) totalMins += 24 * 60;
    if (totalMins >= 24 * 60) totalMins -= 24 * 60;
    const newH = Math.floor(totalMins / 60).toString().padStart(2, '0');
    const newM = (totalMins % 60).toString().padStart(2, '0');
    onChange(`${newH}:${newM}`);
  };

  return (
    <div className={`relative ${isOpen ? 'z-50' : 'z-10'}`}>
      <div className="flex items-center bg-cream-50/90 rounded-xl border border-cream-200/80 p-1 shadow-3xs">
        <button
          type="button"
          onClick={() => adjust15(-15)}
          className="w-7 h-7 rounded-lg bg-white/80 hover:bg-white text-ink font-bold text-xs flex items-center justify-center border border-cream-200 shadow-3xs active:scale-95"
          title="Minus 15 mins"
        >
          -
        </button>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="px-2.5 py-0.5 text-center min-w-[90px] focus:outline-none"
        >
          <span className="eyebrow block text-3xs text-ink-muted leading-tight">{label}</span>
          <span className="text-xs sm:text-sm font-bold font-mono text-ink tracking-tight">
            {displayLabel}
          </span>
        </button>

        <button
          type="button"
          onClick={() => adjust15(15)}
          className="w-7 h-7 rounded-lg bg-white/80 hover:bg-white text-ink font-bold text-xs flex items-center justify-center border border-cream-200 shadow-3xs active:scale-95"
          title="Plus 15 mins"
        >
          +
        </button>
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 z-[100] w-[310px] sm:w-[330px] max-w-[calc(100vw-32px)] p-3.5 bg-white rounded-2xl border border-cream-300 shadow-2xl ring-1 ring-black/10 animate-in fade-in zoom-in-95 duration-150">
          <div className="flex items-center justify-between pb-2 border-b border-cream-200 mb-2.5">
            <span className="eyebrow text-ink">{label} Time Selector</span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-xs font-bold text-brand-800 hover:underline px-2.5 py-1 rounded-lg bg-brand-50 border border-brand-200"
            >
              Done
            </button>
          </div>
          <TactileTimePicker value={value} onChange={onChange} mode={mode} />
        </div>
      )}
    </div>
  );
};
