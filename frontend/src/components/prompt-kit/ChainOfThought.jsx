import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../ui/cn';
import {
  Brain,
  ChevronDown,
  ChevronRight,
  Sparkles,
  CheckCircle2,
  Loader2,
  Clock,
  Search,
  Database,
  Code2,
  Layers,
  ArrowRight
} from 'lucide-react';

export function ChainOfThought({
  children,
  defaultExpanded = false,
  isThinking = false,
  duration = null,
  title = null,
  className
}) {
  const [expanded, setExpanded] = useState(defaultExpanded || isThinking);

  return (
    <div
      className={cn(
        "my-2 rounded-xl border border-stone-200/80 dark:border-stone-800/80 bg-stone-50/50 dark:bg-stone-950/50 text-stone-900 dark:text-stone-100 overflow-hidden font-sans transition-colors",
        className
      )}
    >
      <div
        onClick={() => setExpanded(!expanded)}
        className="flex items-center justify-between gap-3 px-3.5 py-2.5 cursor-pointer hover:bg-stone-100/70 dark:hover:bg-stone-900/60 select-none transition-colors"
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1 rounded-md bg-stone-200/80 dark:bg-stone-800 text-stone-700 dark:text-stone-300 shrink-0">
            {isThinking ? (
              <Brain className="w-3.5 h-3.5 animate-pulse text-stone-900 dark:text-stone-100" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-stone-600 dark:text-stone-400" />
            )}
          </div>

          <div className="flex items-center gap-2 min-w-0 text-xs">
            <span className="font-semibold text-stone-900 dark:text-stone-100 truncate">
              {title || (isThinking ? "Reasoning & Analyzing..." : "Thought Process")}
            </span>

            {duration && (
              <span className="text-[10px] text-stone-400 dark:text-stone-500 font-mono flex items-center gap-0.5">
                <Clock className="w-2.5 h-2.5" /> {duration}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isThinking && (
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-stone-200 dark:bg-stone-800 text-stone-800 dark:text-stone-200 text-[10px] font-mono animate-pulse">
              <Loader2 className="w-2.5 h-2.5 animate-spin" /> Thinking
            </div>
          )}

          <div className="text-stone-400 p-0.5">
            <motion.div
              animate={{ rotate: expanded ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </motion.div>
          </div>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="px-3.5 pb-3.5 pt-1 space-y-2 border-t border-stone-200/60 dark:border-stone-800/60 bg-white/40 dark:bg-stone-900/30 text-xs">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ChainOfThoughtContent({ children, className }) {
  return (
    <div className={cn("space-y-2 pt-1", className)}>
      {children}
    </div>
  );
}

export function ChainOfThoughtStep({
  title,
  description,
  status = "completed", // 'completed' | 'running' | 'pending'
  icon: CustomIcon,
  duration,
  children,
  className
}) {
  const getIcon = () => {
    if (CustomIcon) return <CustomIcon className="w-3 h-3 text-stone-600 dark:text-stone-300" />;
    if (status === 'running') return <Loader2 className="w-3 h-3 animate-spin text-stone-900 dark:text-stone-100" />;
    if (status === 'completed') return <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />;
    return <span className="w-1.5 h-1.5 rounded-full bg-stone-400" />;
  };

  return (
    <div
      className={cn(
        "flex gap-2.5 p-2.5 rounded-lg border border-stone-200/70 dark:border-stone-800/70 bg-stone-100/60 dark:bg-stone-900/50 text-xs",
        className
      )}
    >
      <div className="shrink-0 mt-0.5">
        <div className="w-5 h-5 rounded-md bg-stone-200/80 dark:bg-stone-800 flex items-center justify-center">
          {getIcon()}
        </div>
      </div>

      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold text-stone-900 dark:text-stone-100 text-[11px] leading-tight">
            {title}
          </span>
          {duration && (
            <span className="text-[10px] text-stone-400 font-mono">{duration}</span>
          )}
        </div>

        {description && (
          <p className="text-[11px] text-stone-600 dark:text-stone-400 leading-relaxed">
            {description}
          </p>
        )}

        {children}
      </div>
    </div>
  );
}

export function ChainOfThoughtSummary({ text, className }) {
  return (
    <div className={cn("p-2.5 rounded-lg bg-muted text-foreground border border-border text-[11px] font-mono leading-relaxed", className)}>
      <span className="text-stone-400 dark:text-stone-500 font-semibold block mb-0.5">Summary & Conclusion:</span>
      {text}
    </div>
  );
}
