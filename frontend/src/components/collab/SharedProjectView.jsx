import React, { useEffect, useState } from 'react';
import { ThetaLogo } from '../ui/ThetaLogo';
import { Button, Badge } from '../ui';
import { SharedBrainstormChat } from './SharedBrainstormChat';
import { SharedPrototypeStudio } from './SharedPrototypeStudio';
import { collabApi } from '../../services/api';
import { ArrowLeft, RefreshCw, MessageSquare, Code2, Trash2 } from 'lucide-react';

export function SharedProjectView({
  shareToken,
  project,
  owner,
  permission,
  sessions = [],
  messagesBySession = {},
  sandboxes = [],
  ps,
  onBackToApp,
  onRefresh
}) {
  const [phase, setPhase] = useState('brainstorm');
  const [sessionId, setSessionId] = useState(sessions[0]?.id || null);
  const [sandboxList, setSandboxList] = useState(sandboxes);
  const [sandboxId, setSandboxId] = useState(sandboxes[0]?.id || null);

  useEffect(() => {
    setSandboxList(sandboxes);
    if (sandboxes.length && !sandboxes.find((s) => s.id === sandboxId)) {
      setSandboxId(sandboxes[0].id);
    }
  }, [sandboxes]);

  const activeSession = sessions.find((s) => s.id === sessionId) || sessions[0];
  const messages = activeSession ? (messagesBySession[activeSession.id] || []) : [];
  const activeSandbox = sandboxList.find((s) => s.id === sandboxId) || sandboxList[0];
  const canEdit = permission === 'edit';

  const handleDeleteSandbox = async (e, id) => {
    e.stopPropagation();
    if (!canEdit) return;
    if (!window.confirm('Delete this prototype from the shared project?')) return;
    try {
      await collabApi.deleteSandbox(shareToken, id);
      const next = sandboxList.filter((s) => s.id !== id);
      setSandboxList(next);
      if (sandboxId === id) setSandboxId(next[0]?.id || null);
      if (onRefresh) onRefresh();
    } catch (err) {
      window.alert(err.response?.data?.error || err.message || 'Could not delete prototype.');
    }
  };

  return (
    <div className="min-h-screen h-screen bg-[#120f0e] text-stone-100 flex flex-col overflow-hidden font-sans">
      <header className="px-4 py-3 border-b border-stone-800 bg-stone-950/80 backdrop-blur-md flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button type="button" onClick={onBackToApp} className="hover:opacity-80">
            <ThetaLogo size="md" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm truncate">{project?.title || 'Shared project'}</span>
              <Badge variant="accent" className="text-[10px] py-0 px-2 shrink-0">
                {permission === 'edit' ? 'Collaborator' : 'Viewer'}
              </Badge>
            </div>
            <div className="text-[11px] text-stone-400 truncate">
              Shared by <span className="text-amber-400 font-semibold">{owner?.username || 'Team member'}</span>
              {ps ? ` · ${ps.ps_number || ps.id}` : ''}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <Button
            variant={phase === 'brainstorm' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setPhase('brainstorm')}
          >
            <MessageSquare className="w-3.5 h-3.5" /> Brainstorm
          </Button>
          <Button
            variant={phase === 'prototype' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setPhase('prototype')}
          >
            <Code2 className="w-3.5 h-3.5" /> Prototype
          </Button>
          <Button variant="ghost" size="xs" onClick={onRefresh} className="gap-1">
            <RefreshCw className="w-3 h-3" />
          </Button>
          <Button variant="accent" size="xs" onClick={onBackToApp} className="gap-1">
            <ArrowLeft className="w-3 h-3" /> Theta
          </Button>
        </div>
      </header>

      {phase === 'brainstorm' ? (
        <div className="flex-1 flex min-h-0">
          <aside className="w-64 shrink-0 border-r border-stone-800 overflow-y-auto p-2 space-y-1">
            {sessions.length === 0 && (
              <p className="text-xs text-stone-500 p-3">No brainstorm sessions yet.</p>
            )}
            {sessions.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSessionId(s.id)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs ${
                  s.id === activeSession?.id
                    ? 'bg-amber-950/60 border border-amber-800 text-amber-100'
                    : 'hover:bg-stone-900 text-stone-300 border border-transparent'
                }`}
              >
                {s.title}
              </button>
            ))}
          </aside>
          <main className="flex-1 min-w-0 flex flex-col overflow-hidden">
            <SharedBrainstormChat
              shareToken={shareToken}
              sessionId={activeSession?.id || null}
              initialMessages={messages}
              permission={permission}
              ownerName={owner?.username}
            />
          </main>
        </div>
      ) : (
        <div className="flex-1 flex min-h-0">
          <aside className="w-64 shrink-0 border-r border-stone-800 overflow-y-auto p-2 space-y-1">
            {sandboxList.length === 0 && (
              <p className="text-xs text-stone-500 p-3">No prototypes yet.</p>
            )}
            {sandboxList.map((sb) => (
              <div
                key={sb.id}
                className={`flex items-start gap-1 rounded-xl ${
                  sb.id === activeSandbox?.id
                    ? 'bg-amber-950/60 border border-amber-800'
                    : 'hover:bg-stone-900 border border-transparent'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSandboxId(sb.id)}
                  className="flex-1 min-w-0 text-left px-3 py-2 text-xs text-stone-200"
                >
                  <div className="font-semibold truncate">{sb.title}</div>
                  <div className="text-[10px] text-stone-500 uppercase">{sb.type}</div>
                </button>
                {canEdit && (
                  <button
                    type="button"
                    title="Delete prototype"
                    onClick={(e) => handleDeleteSandbox(e, sb.id)}
                    className="shrink-0 mt-1.5 mr-1.5 p-1 rounded-lg text-stone-500 hover:text-rose-400 hover:bg-rose-950/40"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </aside>
          <main className="flex-1 min-w-0 min-h-0">
            {activeSandbox ? (
              <SharedPrototypeStudio
                shareToken={shareToken}
                sandbox={activeSandbox}
                permission={permission}
                onSandboxPatched={(updated) => {
                  setSandboxList((prev) => prev.map((s) => (s.id === updated.id ? { ...s, ...updated } : s)));
                }}
              />
            ) : (
              <p className="text-xs text-stone-500 text-center py-12">No prototype selected.</p>
            )}
          </main>
        </div>
      )}
    </div>
  );
}
