import React, { useState, useRef, useEffect } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DatePickerProps {
  value: string; // ISO date 'YYYY-MM-DD'
  onChange: (date: string) => void;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export const DatePicker: React.FC<DatePickerProps> = ({
  value,
  onChange,
  className = '',
  size = 'md',
  label,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Parse current date value
  const initialDate = value ? new Date(value + 'T00:00:00') : new Date();
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth()); // 0-indexed

  useEffect(() => {
    if (value) {
      const d = new Date(value + 'T00:00:00');
      if (!isNaN(d.getTime())) {
        setViewYear(d.getFullYear());
        setViewMonth(d.getMonth());
      }
    }
  }, [value]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  // Build grid of days
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayIndex = new Date(viewYear, viewMonth, 1).getDay(); // 0 is Sun
  // Convert so Monday is 0: (day + 6) % 7
  const startDayOffset = (firstDayIndex + 6) % 7;

  const todayStr = new Date().toISOString().split('T')[0];

  const handleSelectDay = (day: number) => {
    const m = (viewMonth + 1).toString().padStart(2, '0');
    const d = day.toString().padStart(2, '0');
    const dateStr = `${viewYear}-${m}-${d}`;
    onChange(dateStr);
    setIsOpen(false);
  };

  const handleQuickPreset = (preset: 'today' | 'yesterday' | 'tomorrow') => {
    const d = new Date();
    if (preset === 'yesterday') d.setDate(d.getDate() - 1);
    if (preset === 'tomorrow') d.setDate(d.getDate() + 1);
    const dateStr = d.toISOString().split('T')[0];
    onChange(dateStr);
    setIsOpen(false);
  };

  // Formatted display date (e.g. "Thu, 27 Nov 2026")
  const formatDisplay = (isoStr: string) => {
    if (!isoStr) return 'Select date';
    const d = new Date(isoStr + 'T00:00:00');
    if (isNaN(d.getTime())) return isoStr;
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  // Compact display for small phone screens (e.g. "27 Nov")
  const formatShortDisplay = (isoStr: string) => {
    if (!isoStr) return 'Date';
    const d = new Date(isoStr + 'T00:00:00');
    if (isNaN(d.getTime())) return isoStr;
    return d.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
    });
  };

  const sizeClasses = {
    sm: 'text-2xs py-1.5 px-2 sm:px-2.5 min-h-[34px] rounded-lg',
    md: 'text-xs py-2 px-3 min-h-[38px] rounded-xl',
    lg: 'text-sm py-2.5 px-3.5 min-h-[44px] rounded-xl',
  };

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      {label && (
        <span className="block text-2xs font-bold text-neutral-muted uppercase tracking-wider mb-1">
          {label}
        </span>
      )}

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full bg-neutral-surface border border-neutral-border hover:border-neutral-muted transition-colors flex items-center gap-1.5 sm:gap-2.5 font-medium text-neutral-text shadow-rest focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer ${sizeClasses[size]}`}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        <CalendarIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 flex-shrink-0" />
        <span className="font-semibold text-neutral-text tabular-nums whitespace-nowrap">
          <span className="inline sm:hidden">{formatShortDisplay(value)}</span>
          <span className="hidden sm:inline">{formatDisplay(value)}</span>
        </span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -4 }}
            transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
            className="absolute right-0 sm:right-auto sm:left-0 z-50 mt-1.5 p-3.5 bg-white border border-neutral-border rounded-2xl shadow-lift w-72 max-w-[calc(100vw-2rem)] text-neutral-text"
          >
            {/* Quick Presets */}
            <div className="flex items-center gap-1.5 pb-3 border-b border-neutral-border text-2xs">
              <button
                type="button"
                onClick={() => handleQuickPreset('today')}
                className="flex-1 py-1.5 px-2 rounded-lg bg-neutral-sunk hover:bg-neutral-200 text-neutral-text font-bold text-center transition-colors min-h-[36px]"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => handleQuickPreset('yesterday')}
                className="flex-1 py-1.5 px-2 rounded-lg bg-neutral-sunk hover:bg-neutral-200 text-neutral-text font-bold text-center transition-colors min-h-[36px]"
              >
                Yesterday
              </button>
              <button
                type="button"
                onClick={() => handleQuickPreset('tomorrow')}
                className="flex-1 py-1.5 px-2 rounded-lg bg-neutral-sunk hover:bg-neutral-200 text-neutral-text font-bold text-center transition-colors min-h-[36px]"
              >
                Tomorrow
              </button>
            </div>

            {/* Month & Year Navigation Header */}
            <div className="flex items-center justify-between py-2">
              <span className="font-extrabold text-xs text-neutral-text">
                {monthNames[viewMonth]} {viewYear}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  className="p-1 rounded-lg hover:bg-neutral-sunk text-neutral-muted hover:text-neutral-text"
                  title="Previous month"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  className="p-1 rounded-lg hover:bg-neutral-sunk text-neutral-muted hover:text-neutral-text"
                  title="Next month"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Weekdays row */}
            <div className="grid grid-cols-7 gap-1 text-center text-3xs font-bold text-neutral-muted uppercase tracking-wider py-1">
              <span>Mo</span>
              <span>Tu</span>
              <span>We</span>
              <span>Th</span>
              <span>Fr</span>
              <span>Sa</span>
              <span>Su</span>
            </div>

            {/* Days grid */}
            <div className="grid grid-cols-7 gap-1 text-xs pt-1">
              {Array.from({ length: startDayOffset }).map((_, i) => (
                <div key={`empty-${i}`} className="h-8" />
              ))}

              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const m = (viewMonth + 1).toString().padStart(2, '0');
                const d = day.toString().padStart(2, '0');
                const dateKey = `${viewYear}-${m}-${d}`;
                const isSelected = dateKey === value;
                const isToday = dateKey === todayStr;

                return (
                  <button
                    key={dateKey}
                    type="button"
                    onClick={() => handleSelectDay(day)}
                    className={`h-8 w-8 rounded-xl font-bold flex items-center justify-center transition-all tabular-nums text-xs ${
                      isSelected
                        ? 'bg-blue-600 text-white font-extrabold shadow-sm'
                        : isToday
                        ? 'border border-blue-500 text-blue-700 bg-blue-50/50 hover:bg-blue-100'
                        : 'text-neutral-text hover:bg-neutral-sunk'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
