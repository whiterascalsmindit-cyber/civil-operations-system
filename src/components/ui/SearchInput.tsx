import React, { useRef } from 'react';
import { Search, X } from 'lucide-react';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  placeholder = 'Search...',
  className = '',
  autoFocus = false,
  size = 'md',
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClear = () => {
    onChange('');
    inputRef.current?.focus();
  };

  const sizeClasses = {
    sm: 'text-2xs py-1.5 pl-8 pr-7 min-h-[32px] rounded-lg',
    md: 'text-xs py-2 pl-9 pr-8 min-h-[38px] rounded-xl',
    lg: 'text-sm py-2.5 pl-10 pr-9 min-h-[44px] rounded-xl',
  };

  const iconSizes = {
    sm: 'w-3.5 h-3.5 left-2.5',
    md: 'w-4 h-4 left-3',
    lg: 'w-4 h-4 left-3.5',
  };

  return (
    <div className={`relative flex items-center ${className}`}>
      <Search
        className={`text-neutral-muted absolute top-1/2 -translate-y-1/2 pointer-events-none ${iconSizes[size]}`}
      />
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        enterKeyHint="search"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck="false"
        className={`w-full bg-neutral-sunk border border-neutral-border text-neutral-text font-medium placeholder:text-neutral-muted transition-all focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-rest ${sizeClasses[size]}`}
      />
      {value && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-muted hover:text-neutral-text p-0.5 rounded-full hover:bg-neutral-200"
          title="Clear search"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
