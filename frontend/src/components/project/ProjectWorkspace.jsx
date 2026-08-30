import React, { useEffect, useState } from 'react';
import { useProjects } from '../../context/ProjectContext';
import { useChat } from '../../context/ChatContext';
import { BrainstormPhase } from './BrainstormPhase';
import { PrototypePhase } from './PrototypePhase';
import { Button, Badge } from '../ui';
import { ProceedToPrototypeModal } from './ProceedToPrototypeModal';
import { ArrowLeft, MessageSquare, Code2, Trash2, Sparkles, Share2, Settings } from 'lucide-react';
import { ShareModal } from '../collab/ShareModal';
import { ProjectSettings } from './ProjectSettings';

export function ProjectWorkspace({
  onBack,
  onNavigateArchive,
  initialPhase,
  initialSandboxId,
  initialGeneratePrompt
}) {
  const { activeProject, proceedToPrototype, deleteProject, updateProject } = useProjects();
  const { setScopedProjectId, sessions, activeSessionId } = useChat();
  const [phase, setPhase] = useState(() => {
    if (initialPhase) return initialPhase;
    try {
      const pid = activeProject?.id;
      const saved = pid ? localStorage.getItem(`theta_project_phase_${pid}`) : null;
      if (saved === 'prototype' || saved === 'brainstorm') return saved;
    } catch { /* ignore */ }
    return activeProject?.status === 'prototyping' ? 'prototype' : 'brainstorm';
  });
  const [sandboxId, setSandboxId] = useState(initialSandboxId || null);
  const [generatePrompt, setGeneratePrompt] = useState(initialGeneratePrompt || null);
  const [proceeding, setProceeding] = useState(false);
  const [proceedModalOpen, setProceedModalOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    if (activeProject?.id) {
      setScopedProjectId(activeProject.id);
      try {
        const saved = localStorage.getItem(`theta_project_phase_${activeProject.id}`);
        if (saved === 'prototype' || saved === 'brainstorm') setPhase(saved);
      } catch { /* ignore */ }
    }
    return () => setScopedProjectId(null);
  }, [activeProject?.id, setScopedProjectId]);

  useEffect(() => {
    if (!activeProject?.id) return;
    if (phase !== 'brainstorm' && phase !== 'prototype') return;
    try {
      localStorage.setItem(`theta_project_phase_${activeProject.id}`, phase);
    } catch { /* ignore */ }
  }, [phase, activeProject?.id]);

  if (!activeProject) return null;

  const canEdit = activeProject.my_permission !== 'view';
  const isOwner = Boolean(activeProject.is_owner);

  const handleProceed = async (opts) => {
    setProceeding(true);
    try {
      const data = await proceedToPrototype(activeProject.id, opts);
      setSandboxId(data.sandbox.id);
      setGeneratePrompt(data.prompt);
      setPhase('prototype');
    } finally {
      setProceeding(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete “${activeProject.title}” and its chats/prototypes?`)) return;
    await deleteProject(activeProject.id);
    onBack();
  };

  return (
    <div className="flex flex-col h-full w-full min-w-0 flex-1 overflow-hidden">
      <div className="h-12 shrink-0 px-3 md:px-4 border-b border-stone-200/90 dark:border-stone-800/80 bg-white/70 dark:bg-stone-950/70 backdrop-blur-md flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Button variant="ghost" size="sm" onClick={onBack} className="shrink-0">
            <ArrowLeft className="w-3.5 h-3.5" /> Dashboard
          </Button>
          <div className="min-w-0">
            <div className="text-xs font-bold truncate text-stone-900 dark:text-stone-100">{activeProject.title}</div>
            {activeProject.ps && (
              <div className="text-[10px] text-amber-700 dark:text-amber-400 font-mono truncate">
                {activeProject.ps.ps_number || activeProject.ps.id}
              </div>
            )}
          </div>
          <Badge variant="secondary" className="capitalize hidden sm:inline-flex text-foreground">
            {activeProject.status}
          </Badge>
        </div>

        <div className="flex items-center gap-1.5">
          {isOwner && (
            <Button variant="outline" size="sm" onClick={() => setShareOpen(true)} className="gap-1.5">
              <Share2 className="w-3.5 h-3.5 text-amber-500" /> Share
            </Button>
          )}
          {phase === 'brainstorm' && canEdit && (
            <Button variant="accent" size="sm" onClick={() => setProceedModalOpen(true)} disabled={proceeding}>
              <Sparkles className="w-3.5 h-3.5" /> Proceed to prototype
            </Button>
          )}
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
            onClick={() => {
              setPhase('prototype');
              if (activeProject.status === 'brainstorming' && canEdit) {
                updateProject(activeProject.id, { status: 'prototyping' }).catch(() => {});
              }
            }}
          >
            <Code2 className="w-3.5 h-3.5" /> Prototype
          </Button>
          <Button
            variant={phase === 'settings' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setPhase('settings')}
          >
            <Settings className="w-3.5 h-3.5" /> Settings
          </Button>
          {isOwner && (
            <Button variant="ghost" size="icon" className="h-8 w-8 text-stone-400 hover:text-rose-500" onClick={handleDelete} title="Delete project">
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
      </div>

      {phase === 'settings' ? (
        <ProjectSettings project={activeProject} isOwner={isOwner} />
      ) : phase === 'brainstorm' ? (
        <BrainstormPhase onNavigateArchive={onNavigateArchive} />
      ) : (
        <PrototypePhase
          projectId={activeProject.id}
          readOnly={!canEdit}
          initialSandboxId={sandboxId}
          autoGeneratePrompt={generatePrompt}
          onAutoGenerateConsumed={() => setGeneratePrompt(null)}
        />
      )}

      {shareOpen && (
        <ShareModal
          isOpen
          resourceType="project"
          resourceId={activeProject.id}
          resourceTitle={activeProject.title}
          onClose={() => setShareOpen(false)}
        />
      )}

      <ProceedToPrototypeModal
        open={proceedModalOpen}
        onClose={() => setProceedModalOpen(false)}
        sessions={sessions}
        activeSessionId={activeSessionId}
        loading={proceeding}
        onConfirm={async (opts) => {
          try {
            await handleProceed(opts);
            setProceedModalOpen(false);
          } catch {
            /* keep modal open on failure */
          }
        }}
      />
    </div>
  );
}
