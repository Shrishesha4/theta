import React from 'react';
import { Button } from '../ui';
import { ArrowLeft } from 'lucide-react';

export function ToolPage({ title, onBack, children }) {
  return (
    <div className="flex-1 p-2 md:p-3 overflow-hidden flex flex-col">
      <div className="h-full w-full bg-white/90 dark:bg-stone-900/85 border border-stone-200/90 dark:border-stone-800/80 rounded-2xl shadow-sm overflow-hidden flex flex-col">
        <div className="h-11 shrink-0 px-3 border-b border-stone-200 dark:border-stone-800 flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="w-3.5 h-3.5" /> Dashboard
          </Button>
          <span className="text-xs font-bold text-stone-800 dark:text-stone-200">{title}</span>
        </div>
        <div className="flex-1 overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  );
}
