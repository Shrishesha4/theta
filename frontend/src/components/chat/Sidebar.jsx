import React, { useState } from 'react';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';
import { useProjects } from '../../context/ProjectContext';
import { Button, Input, Badge, Separator } from '../ui';
import { Plus, MessageSquare, Trash2, Search, Sparkles, Layers } from 'lucide-react';

export function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();
  const { sessions, activeSessionId, setActiveSessionId, createNewSession, deleteSession } = useChat();
  const { activeProject } = useProjects();
  const canEdit = activeProject?.my_permission !== 'view';
  const [filterText, setFilterText] = useState('');

  const handleNewChat = () => {
    createNewSession();
    if (onClose) onClose();
  };

  const filteredSessions = sessions.filter(s =>
    s.title.toLowerCase().includes(filterText.toLowerCase()) ||
    (s.active_ps_number && s.active_ps_number.toLowerCase().includes(filterText.toLowerCase()))
  );

  return (
    <div className="flex flex-col h-full w-full select-none bg-transparent">
      {/* Top action: New Session */}
      <div className="p-3 space-y-2.5">
        <Button
          variant="accent"
          size="sm"
          onClick={handleNewChat}
          disabled={!canEdit}
          className="w-full py-2.5 font-bold text-xs shadow-sm shadow-amber-950/20"
        >
          <Plus className="w-4 h-4" /> New Session
        </Button>

        {/* Filter input */}
        <Input
          placeholder="Search sessions..."
          icon={Search}
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
        />
      </div>

      <Separator />

      {/* Sessions List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {filteredSessions.length > 0 ? (
          filteredSessions.map((session) => {
            const isActive = session.id === activeSessionId;
            return (
              <div
                key={session.id}
                onClick={() => {
                  setActiveSessionId(session.id);
                  if (onClose) onClose();
                }}
                className={`group relative flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-all ${
                  isActive
                    ? 'bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800/60 text-amber-950 dark:text-amber-100 font-semibold shadow-xs'
                    : 'hover:bg-stone-100 dark:hover:bg-stone-800/60 text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100 border border-transparent'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0 pr-6">
                  <MessageSquare className={`w-4 h-4 mt-0.5 shrink-0 ${isActive ? 'text-amber-600 dark:text-amber-400' : 'text-stone-400 dark:text-stone-500'}`} />
                  <div className="min-w-0">
                    <div className="text-xs truncate leading-tight">
                      {session.title}
                    </div>
                    {session.active_ps_number && (
                      <div className="text-[10px] text-amber-600 dark:text-amber-400 font-mono flex items-center gap-1 mt-0.5">
                        <Layers className="w-2.5 h-2.5" /> {session.active_ps_number}
                      </div>
                    )}
                  </div>
                </div>

                {/* Delete action button */}
                {canEdit && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteSession(session.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 h-6 w-6 text-stone-400 hover:text-rose-600 dark:hover:text-rose-400"
                  title="Delete Session"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
                )}
              </div>
            );
          })
        ) : (
          <div className="text-center py-8 px-4 text-xs text-stone-400 dark:text-stone-500">
            {sessions.length === 0 ? 'No sessions yet. Click New Session above!' : 'No matching sessions.'}
          </div>
        )}
      </div>

      <Separator />

      {/* Footer Info */}
      <div className="p-2.5 bg-stone-50/50 dark:bg-stone-950/40 text-[11px] text-stone-500 dark:text-stone-400 flex items-center justify-between">
        <span className="flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-500" /> Theta AI
        </span>
        <Badge variant="secondary" className="font-mono text-[10px] px-2 py-0">
          {sessions.length} Threads
        </Badge>
      </div>
    </div>
  );
}
