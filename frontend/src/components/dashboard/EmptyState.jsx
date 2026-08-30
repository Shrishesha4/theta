import React from 'react';
import { Button } from '../ui';
import { ThetaLogo } from '../ui/ThetaLogo';
import { Plus } from 'lucide-react';

export function EmptyState({ onCreateProject }) {
  return (
    <div className="relative z-10 flex flex-col items-center justify-center text-center max-w-lg mx-auto px-6 py-16 space-y-6">
      <div className="w-16 h-16 rounded-3xl bg-white/70 dark:bg-stone-900/70 border border-stone-200/80 dark:border-stone-800/80 flex items-center justify-center shadow-sm backdrop-blur-md">
        <ThetaLogo size="lg" />
      </div>
      <div className="space-y-2">
        <h1 className="text-2xl md:text-3xl font-black tracking-tight text-stone-900 dark:text-stone-50">
          Nothing on the canvas yet
        </h1>
        <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
          Start a project to brainstorm with Copilot, then turn that idea into a live prototype.
        </p>
      </div>
      <Button variant="accent" size="lg" onClick={onCreateProject} className="shadow-md">
        <Plus className="w-4 h-4" />
        Create a project
      </Button>
    </div>
  );
}
