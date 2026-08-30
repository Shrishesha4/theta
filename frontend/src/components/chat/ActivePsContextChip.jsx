import React, { useState } from 'react';
import { useChat } from '../../context/ChatContext';
import { Badge, Button } from '../ui/UIComponents';
import { PSDetailModal } from '../explorer/PSDetailModal';
import { Layers, X, Eye, Sparkles } from 'lucide-react';

export function ActivePsContextChip() {
  const { activePs, attachProblemStatement } = useChat();
  const [modalOpen, setModalOpen] = useState(false);

  if (!activePs) return null;

  return (
    <>
      <div className="flex items-center gap-2 bg-amber-950/40 border border-amber-800/50 px-3 py-1.5 rounded-xl text-xs text-amber-200 animate-fade-in">
        <div className="flex items-center gap-1.5 font-semibold text-amber-300">
          <Layers className="w-3.5 h-3.5 text-amber-400" />
          <span>Active Context:</span>
        </div>

        <span className="font-mono bg-amber-900/60 px-1.5 py-0.5 rounded text-[11px] font-bold text-amber-200">
          {activePs.ps_number || `PS-${activePs.id}`}
        </span>

        <span className="truncate max-w-[200px] md:max-w-[320px] text-stone-300 font-medium">
          {activePs.title}
        </span>

        <button
          onClick={() => setModalOpen(true)}
          className="text-amber-400 hover:text-amber-200 p-1 rounded hover:bg-amber-900/40 transition-colors ml-1"
          title="View Full Problem Statement"
        >
          <Eye className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={() => attachProblemStatement(null)}
          className="text-stone-400 hover:text-rose-300 p-1 rounded hover:bg-rose-950/40 transition-colors"
          title="Detach from Context"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <PSDetailModal
        ps={activePs}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onLaunchChat={() => setModalOpen(false)}
        onToggleBookmark={() => {}}
      />
    </>
  );
}
