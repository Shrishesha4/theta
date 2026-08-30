import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Button,
  Input
} from '../ui';
import { psApi } from '../../services/api';

export function CreateProjectModal({ open, onClose, onCreate }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [search, setSearch] = useState('');
  const [psList, setPsList] = useState([]);
  const [selectedPs, setSelectedPs] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setTitle('');
    setDescription('');
    setSearch('');
    setSelectedPs(null);
    setError('');
  }, [open]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await psApi.getAll({ search: search.trim() || undefined, limit: 12 });
        if (!cancelled) setPsList(res.data.problem_statements || []);
      } catch (err) {
        if (!cancelled) setPsList([]);
      }
    }, 220);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [open, search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await onCreate({
        title: title.trim() || undefined,
        description: description.trim(),
        active_ps_id: selectedPs?.id || null,
        create_initial_chat: true
      });
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <DialogContent maxWidth="max-w-lg">
        <DialogHeader>
          <DialogTitle>New project</DialogTitle>
          <DialogDescription>
            A project holds brainstorm chats and prototypes together. You can optionally attach a problem statement.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}
          <Input
            label="Project title"
            placeholder="e.g. Disaster early-warning mesh"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Input
            label="Short note (optional)"
            placeholder="What you want to explore"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="space-y-2">
            <Input
              label="Attach a problem statement (optional)"
              placeholder="Search by title, theme, or PS number"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="max-h-40 overflow-y-auto space-y-1 rounded-xl border border-stone-200 dark:border-stone-800 p-1.5 bg-stone-50/70 dark:bg-stone-950/40">
              {psList.map((ps) => {
                const selected = selectedPs?.id === ps.id;
                return (
                  <button
                    key={ps.id}
                    type="button"
                    onClick={() => setSelectedPs(selected ? null : ps)}
                    className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors ${
                      selected
                        ? 'bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800'
                        : 'hover:bg-white dark:hover:bg-stone-900 border border-transparent'
                    }`}
                  >
                    <div className="font-semibold text-stone-900 dark:text-stone-100 truncate">
                      {ps.ps_number || ps.id}: {ps.title}
                    </div>
                    <div className="text-[10px] text-stone-500 mt-0.5">
                      {ps.theme} · {ps.category}
                    </div>
                  </button>
                );
              })}
              {psList.length === 0 && (
                <div className="text-[11px] text-stone-400 text-center py-3">No matches</div>
              )}
            </div>
          </div>
          <DialogFooter className="px-0 pb-0">
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="accent" loading={loading}>Create project</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
