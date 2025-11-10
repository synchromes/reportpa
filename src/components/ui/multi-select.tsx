'use client';

import * as React from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MultiSelectProps {
  options: string[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  className?: string;
}

export function MultiSelect({
  options,
  value,
  onChange,
  placeholder = 'Pilih...',
  className,
}: MultiSelectProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleOption = (option: string) => {
    if (value.includes(option)) {
      onChange(value.filter((v) => v !== option));
    } else {
      onChange([...value, option]);
    }
  };

  const removeOption = (option: string) => {
    onChange(value.filter((v) => v !== option));
  };

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="min-h-10 rounded-md border px-3 py-2 text-sm bg-white/10 backdrop-blur-sm border-white/30 text-white cursor-pointer hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        {value.length === 0 ? (
          <span className="text-white/50">{placeholder}</span>
        ) : (
          <div className="flex flex-wrap gap-1">
            {value.map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1 px-2 py-1 bg-blue-500/30 text-white text-xs rounded border border-blue-500/50"
              >
                {item}
                <X
                  className="w-3 h-3 cursor-pointer hover:text-red-300"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeOption(item);
                  }}
                />
              </span>
            ))}
          </div>
        )}
      </div>

      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-slate-800 border border-white/30 rounded-md shadow-lg max-h-60 overflow-auto">
          {options.map((option) => (
            <div
              key={option}
              onClick={() => toggleOption(option)}
              className={cn(
                'px-3 py-2 cursor-pointer hover:bg-white/10 text-white text-sm',
                value.includes(option) && 'bg-blue-500/20'
              )}
            >
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={value.includes(option)}
                  onChange={() => {}}
                  className="w-4 h-4 rounded border-white/30 bg-white/10 text-blue-500 focus:ring-2 focus:ring-blue-500"
                />
                {option}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
