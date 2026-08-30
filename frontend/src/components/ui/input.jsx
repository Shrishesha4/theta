import React, { forwardRef } from 'react';
import { cn } from './button';

export const Input = forwardRef(({
  className,
  type = "text",
  label,
  error,
  icon: Icon,
  ...props
}, ref) => {
  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {Icon && (
          <div className="absolute left-3 text-stone-400 dark:text-stone-500 pointer-events-none">
            <Icon className="w-4 h-4" />
          </div>
        )}
        <input
          type={type}
          ref={ref}
          className={cn(
            "flex h-9 w-full rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 px-3 py-1 text-xs text-stone-900 dark:text-stone-100 shadow-sm transition-colors file:border-0 file:bg-transparent file:text-xs file:font-medium placeholder:text-stone-400 dark:placeholder:text-stone-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/30 focus-visible:border-amber-500 disabled:cursor-not-allowed disabled:opacity-50",
            Icon && "pl-9",
            error && "border-rose-500 focus-visible:ring-rose-500/30 focus-visible:border-rose-500",
            className
          )}
          {...props}
        />
      </div>
      {error && <p className="text-[11px] text-rose-500 dark:text-rose-400">{error}</p>}
    </div>
  );
});
Input.displayName = "Input";

export const Textarea = forwardRef(({
  className,
  label,
  error,
  ...props
}, ref) => {
  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        className={cn(
          "flex min-h-[60px] w-full rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 px-3 py-2 text-xs text-stone-900 dark:text-stone-100 shadow-sm transition-colors placeholder:text-stone-400 dark:placeholder:text-stone-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/30 focus-visible:border-amber-500 disabled:cursor-not-allowed disabled:opacity-50 resize-none",
          error && "border-rose-500 focus-visible:ring-rose-500/30 focus-visible:border-rose-500",
          className
        )}
        {...props}
      />
      {error && <p className="text-[11px] text-rose-500 dark:text-rose-400">{error}</p>}
    </div>
  );
});
Textarea.displayName = "Textarea";
