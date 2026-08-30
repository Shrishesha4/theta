import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Button
} from '../ui';

const TYPES = [
  { id: 'app', label: 'App (Sandpack)' },
  { id: 'slides', label: 'Slides' },
  { id: 'doc', label: 'Document' },
  { id: 'flowchart', label: 'Flowchart' }
];

export function ProceedToPrototypeModal({
  open,
  onClose,
  sessions,
  activeSessionId,
  onConfirm,
  loading
}) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [type, setType] = useState('app');
  const [focusPrompt, setFocusPrompt] = useState('');

  useEffect(() => {
    if (!open) return;
    const withMessages = sessions.filter((s) => Number(s.message_count) > 0);
    const defaults = withMessages.some((s) => s.id === activeSessionId)
      ? [activeSessionId]
      : withMessages.map((s) => s.id);
    setSelectedIds(defaults);
    setType('app');
    setFocusPrompt('');
  }, [open, sessions, activeSessionId]);

  const toggle = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleConfirm = () => {
    onConfirm({
      session_ids: selectedIds,
      type,
      focus_prompt: focusPrompt.trim()
    });
  };

  const eligible = sessions.filter((s) => Number(s.message_count) > 0);

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <DialogContent maxWidth="max-w-lg">
        <DialogHeader>
          <DialogTitle>Proceed to prototype</DialogTitle>
          <DialogDescription>
            Theta will turn the selected brainstorm into a live {type === 'app' ? 'Sandpack' : type} prototype.
          </DialogDescription>
        </DialogHeader>
        <div className="px-6 py-4 space-y-4">
          <div>
            <div className="text-xs font-semibold text-stone-700 dark:text-stone-300 mb-2">
              Include chats
            </div>
            <div className="space-y-1 max-h-40 overflow-y-auto rounded-xl border border-stone-200 dark:border-stone-800 p-1.5">
              {eligible.length === 0 ? (
                <div className="text-[11px] text-stone-400 px-2 py-3">
                  Chat a bit first so there is an idea to prototype.
                </div>
              ) : (
                eligible.map((session) => (
                  <label
                    key={session.id}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-stone-50 dark:hover:bg-stone-900 text-xs cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(session.id)}
                      onChange={() => toggle(session.id)}
                    />
                    <span className="truncate text-stone-800 dark:text-stone-200">{session.title}</span>
                    <span className="ml-auto text-[10px] text-stone-400 font-mono">{session.message_count}</span>
                  </label>
                ))
              )}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-stone-700 dark:text-stone-300 mb-2">Format</div>
            <div className="flex flex-wrap gap-1.5">
              {TYPES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setType(t.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                    type === t.id
                      ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950 border-transparent'
                      : 'border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-stone-700 dark:text-stone-300">Focus (optional)</span>
            <textarea
              rows={2}
              value={focusPrompt}
              onChange={(e) => setFocusPrompt(e.target.value)}
              placeholder="e.g. Mobile-first dashboard with live map markers"
              className="w-full rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 px-3 py-2 text-xs"
            />
          </label>
        </div>
        <DialogFooter>
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button
            type="button"
            variant="accent"
            loading={loading}
            disabled={eligible.length === 0 || selectedIds.length === 0}
            onClick={handleConfirm}
          >
            Generate prototype
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
