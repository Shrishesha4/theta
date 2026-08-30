import React, { useState, useEffect } from 'react';
import { collabApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { ThetaLogo } from '../ui/ThetaLogo';
import { Button, Badge, Card } from '../ui';
import { FullscreenAppStandalone } from '../sandbox/FullscreenAppStandalone';
import { SharedProjectView } from './SharedProjectView';
import { SharedBrainstormChat } from './SharedBrainstormChat';
import { Globe, Lock, ArrowLeft, RefreshCw } from 'lucide-react';

export function SharedPublicView({ shareToken, onBackToApp, onOpenInWorkspace }) {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [joinState, setJoinState] = useState(null);

  useEffect(() => {
    loadSharedData();
  }, [shareToken]);

  useEffect(() => {
    if (!user || !shareToken || !data || data.resource_type !== 'project') return;
    let cancelled = false;
    (async () => {
      try {
        const res = await collabApi.joinShare(shareToken);
        if (!cancelled) setJoinState(res.data);
      } catch {
        if (!cancelled) setJoinState(null);
      }
    })();
    return () => { cancelled = true; };
  }, [user, shareToken, data]);

  const loadSharedData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await collabApi.getSharedResource(shareToken);
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to load shared collaboration resource.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#120f0e] text-stone-100 flex flex-col items-center justify-center space-y-4 font-sans">
        <ThetaLogo size="lg" className="animate-pulse" />
        <div className="text-xs text-stone-400 font-mono">Loading Shared Workspace...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#120f0e] text-stone-100 flex flex-col items-center justify-center p-6 space-y-4 font-sans">
        <Card className="max-w-md p-6 text-center space-y-3 bg-stone-900 border-stone-800 rounded-3xl">
          <div className="w-12 h-12 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-white">Access Link Invalid or Expired</h2>
          <p className="text-xs text-stone-400">{error || 'This collaboration invite is no longer active.'}</p>
          <Button variant="accent" size="sm" onClick={onBackToApp}>
            Return to Theta
          </Button>
        </Card>
      </div>
    );
  }

  const { resource, resource_type, permission, owner, messages, active_ps, sessions, messages_by_session, sandboxes, ps } = data;

  const workspaceProjectId = joinState?.project_id || (data?.resource_type === 'project' ? data.resource?.id : null);
  const showOpenWorkspace = Boolean(user && workspaceProjectId && onOpenInWorkspace);

  if (resource_type === 'project' && resource) {
    return (
      <SharedProjectView
        shareToken={shareToken}
        project={resource}
        owner={owner}
        permission={permission}
        sessions={sessions || []}
        messagesBySession={messages_by_session || {}}
        sandboxes={sandboxes || []}
        ps={ps}
        onBackToApp={onBackToApp}
        onRefresh={loadSharedData}
        joinState={joinState}
        onOpenInWorkspace={showOpenWorkspace ? () => onOpenInWorkspace(workspaceProjectId) : null}
      />
    );
  }

  // If viewing a sandbox prototype, render 100% full-screen with slide-down top bar
  if (resource_type === 'sandbox' && resource) {
    return (
      <FullscreenAppStandalone
        code={resource.content}
        type={resource.type || 'app'}
        title={resource.title || 'Shared Prototype'}
        badgeText={permission === 'edit' ? 'Collaborator Access' : 'Public Live View'}
        badgeIcon={Globe}
        ownerName={owner?.username}
        onBackToApp={onBackToApp}
        onRefresh={loadSharedData}
      />
    );
  }

  // If viewing a shared chat session
  return (
    <div className="min-h-screen bg-[#120f0e] text-stone-100 flex flex-col justify-between overflow-hidden font-sans">
      {/* Top Header */}
      <header className="px-6 py-3.5 border-b border-stone-800 bg-stone-950/80 backdrop-blur-md flex items-center justify-between z-20">
        <div className="flex items-center gap-3">
          <button onClick={onBackToApp} className="hover:opacity-80 transition-opacity">
            <ThetaLogo size="md" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-stone-100">{resource?.title || 'Shared Resource'}</span>
              <Badge variant="accent" className="text-[10px] py-0 px-2">
                {permission === 'edit' ? 'Collaborator Access' : 'Viewer Preview'}
              </Badge>
            </div>
            <div className="text-[11px] text-stone-400">
              Shared by <span className="text-amber-400 font-semibold">{owner?.username || 'Team Member'}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="xs" onClick={loadSharedData} className="gap-1 text-xs">
            <RefreshCw className="w-3 h-3" /> Refresh
          </Button>
          <Button variant="accent" size="xs" onClick={onBackToApp} className="gap-1 text-xs font-bold">
            <ArrowLeft className="w-3 h-3" /> Open Theta Studio
          </Button>
        </div>
      </header>

      {/* Main Shared Content Area */}
      <main className="flex-1 min-h-0 overflow-hidden w-full flex flex-col">
        <SharedBrainstormChat
          shareToken={shareToken}
          sessionId={resource?.id}
          initialMessages={messages || []}
          permission={permission}
          ownerName={owner?.username}
        />
      </main>

      {/* Footer */}
      <footer className="px-6 py-2.5 border-t border-stone-800 bg-stone-950/60 text-[11px] text-stone-500 flex items-center justify-between z-10">
        <span className="flex items-center gap-1.5 font-medium">
          <ThetaLogo size="xs" /> Theta Live Collaboration
        </span>
        <span>Secure Sandbox Runtime</span>
      </footer>
    </div>
  );
}
