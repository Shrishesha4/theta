import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useProjects } from '../../context/ProjectContext';
import { AuroraField } from './AuroraField';
import { EmptyState } from './EmptyState';
import { CreateProjectModal } from './CreateProjectModal';
import { Button, Badge } from '../ui';
import {
  Plus,
  Layers,
  Target,
  Code2,
  ShieldAlert,
  MessageSquare,
  Boxes,
  ArrowRight
} from 'lucide-react';

function formatActivity(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function Dashboard({ onOpenProject, onNavigate }) {
  const { isAdmin } = useAuth();
  const { projects, loadingProjects, createProject } = useProjects();
  const [modalOpen, setModalOpen] = useState(false);

  const handleCreate = async (payload) => {
    const data = await createProject(payload);
    onOpenProject(data.project, data.session);
  };

  const tools = [
    { id: 'archive', label: 'Problem Archive', hint: '229 SIH statements', icon: Layers },
    { id: 'strategy', label: 'Strategy Studio', hint: 'Team-fit and PPT plans', icon: Target },
    { id: 'sandbox', label: 'Sandbox library', hint: 'Unlinked prototypes', icon: Code2 },
    ...(isAdmin ? [{ id: 'admin', label: 'Admin', hint: 'Users, models, invites', icon: ShieldAlert }] : [])
  ];

  return (
    <div className="relative h-full w-full flex-1 min-w-0 overflow-y-auto">
      <AuroraField />
      <div className="relative z-10 max-w-6xl mx-auto px-4 md:px-8 py-8 md:py-12 space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-amber-700 dark:text-amber-400 font-semibold mb-1">
              Workspace
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-stone-900 dark:text-stone-50">
              Dashboard
            </h1>
            <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
              Brainstorm in a project, then proceed to a live prototype.
            </p>
          </div>
          {projects.length > 0 && (
            <Button variant="accent" onClick={() => setModalOpen(true)}>
              <Plus className="w-4 h-4" /> New project
            </Button>
          )}
        </div>

        {loadingProjects && projects.length === 0 ? (
          <div className="text-xs text-stone-500 font-mono">Loading projects…</div>
        ) : projects.length === 0 ? (
          <EmptyState onCreateProject={() => setModalOpen(true)} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => onOpenProject(project)}
                className="group text-left rounded-2xl border border-stone-200/90 dark:border-stone-800/80 bg-white/75 dark:bg-stone-950/55 backdrop-blur-md p-4 shadow-sm hover:border-amber-400/70 dark:hover:border-amber-700/60 hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-bold text-sm text-stone-900 dark:text-stone-100 leading-snug line-clamp-2">
                    {project.title}
                  </h2>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {!project.is_owner && (
                      <Badge variant="accent" className="capitalize text-[10px]">
                        {project.my_permission === 'edit' ? 'Collaborator' : 'Viewer'}
                      </Badge>
                    )}
                    <Badge variant="secondary" className="capitalize text-[10px]">
                      {project.status}
                    </Badge>
                  </div>
                </div>
                {project.ps && (
                  <div className="mt-2 text-[11px] text-amber-700 dark:text-amber-400 font-mono truncate">
                    {project.ps.ps_number || project.ps.id} · {project.ps.title}
                  </div>
                )}
                {project.description && (
                  <p className="mt-2 text-xs text-stone-500 line-clamp-2">{project.description}</p>
                )}
                <div className="mt-4 flex items-center justify-between text-[11px] text-stone-500">
                  <span className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" /> {project.chat_count || 0}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Boxes className="w-3 h-3" /> {project.sandbox_count || 0}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 group-hover:text-amber-600 dark:group-hover:text-amber-400">
                    {formatActivity(project.last_activity)}
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}

        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">Tools</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {tools.map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => onNavigate(tool.id)}
                  className="flex items-start gap-3 rounded-2xl border border-stone-200/80 dark:border-stone-800/70 bg-white/60 dark:bg-stone-950/40 backdrop-blur-md p-3.5 text-left hover:border-stone-400 dark:hover:border-stone-600 transition-colors"
                >
                  <div className="w-9 h-9 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-stone-600 dark:text-stone-300" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-stone-900 dark:text-stone-100">{tool.label}</div>
                    <div className="text-[11px] text-stone-500 mt-0.5">{tool.hint}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <CreateProjectModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreate={handleCreate}
      />
    </div>
  );
}
