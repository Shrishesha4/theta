import React, { useRef, useEffect } from 'react';
import { cn } from '../ui/cn';
import { ArrowUp, CornerDownLeft, Sparkles, X, Loader2 } from 'lucide-react';

export function PromptInput({
  children,
  className,
  onSubmit,
  ...props
}) {
  return (
    <div
      className={cn(
        "relative flex flex-col w-full rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-xs focus-within:border-stone-400 dark:focus-within:border-stone-600 focus-within:ring-2 focus-within:ring-stone-400/20 dark:focus-within:ring-stone-600/20 transition-all duration-200 overflow-hidden",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function PromptInputContextBar({ children, className }) {
  if (!children) return null;
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5 px-3.5 pt-3 pb-1", className)}>
      {children}
    </div>
  );
}

export function PromptInputContextChip({
  icon: Icon,
  label,
  value,
  onRemove,
  className
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted text-foreground border border-border text-[11px] font-mono shadow-2xs select-none",
        className
      )}
    >
      {Icon && <Icon className="w-3 h-3 text-stone-500 shrink-0" />}
      <span className="font-semibold text-foreground">{label}</span>
      {value && <span className="text-muted-foreground font-normal truncate max-w-[140px]">{value}</span>}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="ml-0.5 p-0.5 rounded hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors cursor-pointer"
          title="Remove context"
        >
          <X className="w-2.5 h-2.5" />
        </button>
      )}
    </div>
  );
}

export function PromptInputTextarea({
  value,
  onChange,
  onKeyDown,
  onSubmit,
  placeholder = "Ask anything or describe a solution...",
  minRows = 1,
  maxRows = 8,
  disabled = false,
  autoFocus = false,
  className,
  ...props
}) {
  const textareaRef = useRef(null);

  const adjustHeight = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, maxRows * 24)}px`;
  };

  useEffect(() => {
    adjustHeight();
  }, [value]);

  const handleKeyDownInternal = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (onSubmit && value?.trim() && !disabled) {
        onSubmit();
      }
    }
    if (onKeyDown) onKeyDown(e);
  };

  return (
    <textarea
      ref={textareaRef}
      value={value}
      onChange={(e) => {
        if (onChange) onChange(e);
        adjustHeight();
      }}
      onKeyDown={handleKeyDownInternal}
      placeholder={placeholder}
      rows={minRows}
      disabled={disabled}
      autoFocus={autoFocus}
      className={cn(
        "w-full resize-none bg-transparent px-4 py-3 text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none leading-relaxed transition-all font-sans",
        className
      )}
      {...props}
    />
  );
}

export function PromptInputActions({ children, className }) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-2 px-3 pb-2.5 pt-1",
        className
      )}
    >
      {children}
    </div>
  );
}

export function PromptInputAction({
  children,
  active = false,
  onClick,
  className,
  title,
  ...props
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all duration-150 select-none cursor-pointer",
        active
          ? "bg-primary text-primary-foreground shadow-2xs font-semibold"
          : "text-muted-foreground hover:text-foreground hover:bg-muted",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function PromptInputSubmit({
  disabled = false,
  loading = false,
  onClick,
  className
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center w-8 h-8 rounded-xl bg-primary text-primary-foreground font-bold transition-all duration-150 disabled:opacity-30 disabled:pointer-events-none hover:opacity-90 active:scale-95 shadow-xs cursor-pointer",
        className
      )}
      title="Send prompt (Enter)"
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <ArrowUp className="w-4 h-4 stroke-[2.5]" />
      )}
    </button>
  );
}
