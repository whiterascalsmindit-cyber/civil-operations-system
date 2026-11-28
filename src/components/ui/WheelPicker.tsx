/**
 * Kokonut UI Inspired Wheel Picker Component
 * Smooth cylindrical 3D vertical scroll wheel with snap points,
 * tactile center glass highlight, and top/bottom gradient masks.
 */

import React, { useRef, useEffect, useState, useCallback } from 'react';

export interface WheelPickerColumn<T extends string | number> {
  id: string;
  options: { label: string; value: T }[];
  value: T;
  onChange: (value: T) => void;
  width?: string;
}

interface WheelPickerProps {
  columns: WheelPickerColumn<any>[];
  itemHeight?: number;
  visibleItems?: number;
  className?: string;
}

export const WheelPicker: React.FC<WheelPickerProps> = ({
  columns,
  itemHeight = 44,
  visibleItems = 5,
  className = '',
}) => {
  const containerHeight = itemHeight * visibleItems;

  return (
    <div
      className={`relative flex items-center justify-center select-none overflow-hidden rounded-2xl bg-white/60 border border-cream-200/90 shadow-inner backdrop-blur-md ${className}`}
      style={{ height: `${containerHeight}px` }}
    >
      {/* Top & Bottom Gradient Fade Masks */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white/95 via-white/70 to-transparent z-10" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white/95 via-white/70 to-transparent z-10" />

      {/* Center Translucent Glass Highlight Ribbon */}
      <div
        className="pointer-events-none absolute inset-x-2 z-0 rounded-xl bg-brand-500/10 border-y border-brand-500/30 shadow-xs backdrop-blur-sm"
        style={{
          top: `${(containerHeight - itemHeight) / 2}px`,
          height: `${itemHeight}px`,
        }}
      />

      {/* Columns */}
      <div className="flex items-center justify-center w-full z-10 px-2 divide-x divide-cream-200/60">
        {columns.map((col) => (
          <WheelColumn
            key={col.id}
            column={col}
            itemHeight={itemHeight}
            visibleItems={visibleItems}
          />
        ))}
      </div>
    </div>
  );
};

interface WheelColumnProps {
  column: WheelPickerColumn<any>;
  itemHeight: number;
  visibleItems: number;
}

const WheelColumn: React.FC<WheelColumnProps> = ({ column, itemHeight, visibleItems }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isScrolling, setIsScrolling] = useState(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { options, value, onChange, width = 'w-20' } = column;
  const selectedIndex = options.findIndex((opt) => opt.value === value);
  const offsetPadding = Math.floor(visibleItems / 2) * itemHeight;

  // Scroll to selected value on mount or value change
  useEffect(() => {
    if (scrollRef.current && selectedIndex >= 0 && !isScrolling) {
      scrollRef.current.scrollTop = selectedIndex * itemHeight;
    }
  }, [selectedIndex, itemHeight, isScrolling]);

  const handleScroll = useCallback(() => {
    setIsScrolling(true);
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }

    scrollTimeoutRef.current = setTimeout(() => {
      if (scrollRef.current) {
        const scrollTop = scrollRef.current.scrollTop;
        const newIndex = Math.round(scrollTop / itemHeight);
        const clampedIndex = Math.max(0, Math.min(options.length - 1, newIndex));

        // Snap precisely
        scrollRef.current.scrollTo({
          top: clampedIndex * itemHeight,
          behavior: 'smooth',
        });

        if (options[clampedIndex] && options[clampedIndex].value !== value) {
          onChange(options[clampedIndex].value);
        }
      }
      setIsScrolling(false);
    }, 120);
  }, [itemHeight, options, onChange, value]);

  const handleItemClick = (index: number) => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: index * itemHeight,
        behavior: 'smooth',
      });
      onChange(options[index].value);
    }
  };

  return (
    <div
      ref={scrollRef}
      onScroll={handleScroll}
      className={`${width} overflow-y-auto no-scrollbar scroll-smooth snap-y snap-mandatory relative`}
      style={{
        height: `${itemHeight * visibleItems}px`,
        scrollbarWidth: 'none',
        msOverflowStyle: 'none',
      }}
    >
      <div style={{ height: `${offsetPadding}px` }} />
      {options.map((opt, idx) => {
        const isSelected = opt.value === value;
        return (
          <div
            key={`${opt.value}-${idx}`}
            onClick={() => handleItemClick(idx)}
            className={`flex items-center justify-center snap-center cursor-pointer transition-all duration-150 select-none ${
              isSelected
                ? 'font-serif text-xl sm:text-2xl font-bold text-brand-800 scale-105'
                : 'text-sm sm:text-base font-medium text-ink-muted/60 hover:text-ink hover:scale-100'
            }`}
            style={{ height: `${itemHeight}px` }}
          >
            <span className="tabular-nums tracking-tight">{opt.label}</span>
          </div>
        );
      })}
      <div style={{ height: `${offsetPadding}px` }} />
    </div>
  );
};
