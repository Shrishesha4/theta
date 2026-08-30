import React from 'react';
import { cn } from '../ui/cn';
import { Sparkles, ArrowUpRight } from 'lucide-react';

export function PromptSuggestions({
  suggestions = [],
  onSelect,
  className
}) {
  if (!suggestions || suggestions.length === 0) return null;

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {suggestions.map((item, idx) => {
        const text = typeof item === 'string' ? item : item.text || item.label;
        const icon = typeof item === 'object' && item.icon ? item.icon : null;

        return (
          <button
            key={idx}
            type="button"
            onClick={() => onSelect && onSelect(text)}
            className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-card text-foreground hover:bg-muted hover:border-border text-xs transition-all duration-150 shadow-2xs text-left cursor-pointer active:scale-95"
          >
            {icon ? (
              <span className="text-stone-400 group-hover:text-stone-600 dark:group-hover:text-stone-200 transition-colors">
                {icon}
              </span>
            ) : (
              <Sparkles className="w-3 h-3 text-stone-400 group-hover:text-stone-600 dark:group-hover:text-stone-200 transition-colors" />
            )}
            <span>{text}</span>
            <ArrowUpRight className="w-3 h-3 opacity-0 -ml-1 group-hover:opacity-100 group-hover:ml-0 transition-all text-stone-400" />
          </button>
        );
      })}
    </div>
  );
}
