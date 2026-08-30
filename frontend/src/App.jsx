import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { useChat } from './context/ChatContext';
import { useProjects } from './context/ProjectContext';

import { PSExplorer } from './components/explorer/PSExplorer';
import { StrategyStudio } from './components/plans/StrategyStudio';
import { SandboxStudio } from './components/sandbox/SandboxStudio';
import { SharedPublicView } from './components/collab/SharedPublicView';
import { PrivateStandaloneView } from './components/sandbox/PrivateStandaloneView';
import { AdminPortal } from './components/admin/AdminPortal';
import { LoginGate } from './components/auth/LoginGate';
import { UserContextMenu } from './components/profile/UserContextMenu';
import { ProfileModal } from './components/profile/ProfileModal';
import { ThetaLogo } from './components/ui/ThetaLogo';
import { Dashboard } from './components/dashboard/Dashboard';
import { ToolPage } from './components/dashboard/ToolPage';
import { ProjectWorkspace } from './components/project/ProjectWorkspace';

export function App() {
  const { user, isAdmin, loading } = useAuth();
  const { attachProblemStatement, setScopedProjectId, setActiveSessionId, sendMessage } = useChat();
  const { openProject, createProject, activeProject } = useProjects();

  const [appView, setAppView] = useState(() => {
    try {
      return localStorage.getItem('theta_app_view') || 'dashboard';
    } catch {
      return 'dashboard';
    }
  });
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('theta_app_view', appView);
    } catch { /* ignore */ }
  }, [appView]);

  useEffect(() => {
    if (!user) return;
    const pid = localStorage.getItem('theta_active_project_id');
    if (appView === 'project' && pid && !activeProject) {
      openProject(pid).catch(() => {
        localStorage.removeItem('theta_active_project_id');
        setAppView('dashboard');
      });
    }
  }, [user]);

  const [shareToken, setShareToken] = useState(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#share=')) {
      return hash.replace('#share=', '').trim();
    }
    return null;
  });

  const [previewSandboxId, setPreviewSandboxId] = useState(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#preview=')) {
      return hash.replace('#preview=', '').trim();
    }
    return null;
  });

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#share=')) {
        setShareToken(hash.replace('#share=', '').trim());
      } else {
        setShareToken(null);
      }

      if (hash.startsWith('#preview=')) {
        setPreviewSandboxId(hash.replace('#preview=', '').trim());
      } else {
        setPreviewSandboxId(null);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  if (shareToken) {
    return (
      <SharedPublicView
        shareToken={shareToken}
        onBackToApp={() => {
          window.location.hash = '';
          setShareToken(null);
        }}
      />
    );
  }

  if (previewSandboxId) {
    return (
      <PrivateStandaloneView
        sandboxId={previewSandboxId}
        onBackToApp={() => {
          window.location.hash = '';
          setPreviewSandboxId(null);
        }}
      />
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center space-y-4">
        <ThetaLogo size="lg" className="animate-pulse" />
        <div className="text-xs text-muted-foreground font-mono tracking-wider">Initializing Theta Engine...</div>
      </div>
    );
  }

  if (!user) {
    return <LoginGate />;
  }

  const goDashboard = () => {
    setScopedProjectId(null);
    try {
      localStorage.removeItem('theta_active_project_id');
    } catch { /* ignore */ }
    setAppView('dashboard');
  };

  const handleOpenProject = async (project) => {
    await openProject(project.id);
    setScopedProjectId(project.id);
    try {
      localStorage.setItem('theta_active_project_id', project.id);
    } catch { /* ignore */ }
    setAppView('project');
  };

  const handleLaunchChatWithPs = async (ps, initialPrompt = null, customTitle = null) => {
    const data = await createProject({
      title: customTitle || (ps ? `${ps.ps_number || `PS-${ps.id}`}: ${ps.title.slice(0, 40)}` : 'Strategy Session'),
      active_ps_id: ps?.id || null,
      create_initial_chat: true
    });
    setScopedProjectId(data.project.id);
    try {
      localStorage.setItem('theta_active_project_id', data.project.id);
    } catch { /* ignore */ }
    if (data.session?.id) setActiveSessionId(data.session.id);
    if (ps) attachProblemStatement(ps);
    setAppView('project');
    if (initialPrompt && data.session?.id) {
      await sendMessage(initialPrompt, { sessionId: data.session.id, psId: ps?.id });
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-stone-100/70 dark:bg-[#120f0e] text-foreground transition-colors duration-150">
      <header className="h-16 border-b border-stone-200/90 dark:border-stone-800/80 bg-white/85 dark:bg-stone-950/90 backdrop-blur-md px-4 md:px-6 flex items-center justify-between shrink-0 z-40">
        <button type="button" onClick={goDashboard} className="flex items-center gap-3 text-left">
          <ThetaLogo size="md" />
          <div>
            <div className="flex items-center gap-2 font-black text-base text-stone-900 dark:text-stone-100 tracking-tight">
              <span className="uppercase tracking-wider">Theta</span>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-orange-500 text-xs font-semibold">
                Intelligence
              </span>
            </div>
            <div className="text-[11px] text-stone-500 dark:text-stone-400 hidden sm:block">
              Autonomous Problem Solving & Strategy Engine
            </div>
          </div>
        </button>

        <UserContextMenu
          onOpenProfile={() => setProfileModalOpen(true)}
          onNavigateTab={(tab) => {
            if (tab === 'dashboard' || tab === 'chat') goDashboard();
            else setAppView(tab);
          }}
        />
      </header>

      <div className="flex-1 flex flex-col overflow-hidden relative min-w-0 w-full">
        {appView === 'dashboard' && (
          <Dashboard
            onOpenProject={handleOpenProject}
            onNavigate={(view) => setAppView(view)}
          />
        )}

        {appView === 'project' && (
          <ProjectWorkspace
            onBack={goDashboard}
            onNavigateArchive={() => setAppView('archive')}
          />
        )}

        {appView === 'archive' && (
          <ToolPage title="Problem Archive" onBack={goDashboard}>
            <div className="h-full overflow-y-auto p-4 md:p-6 lg:p-8">
              <PSExplorer onLaunchChat={handleLaunchChatWithPs} />
            </div>
          </ToolPage>
        )}

        {appView === 'strategy' && (
          <ToolPage title="Strategy Studio" onBack={goDashboard}>
            <div className="h-full overflow-y-auto p-4 md:p-6 lg:p-8">
              <StrategyStudio onLaunchChat={handleLaunchChatWithPs} />
            </div>
          </ToolPage>
        )}

        {appView === 'sandbox' && (
          <ToolPage title="Sandbox library" onBack={goDashboard}>
            <SandboxStudio unlinkedOnly />
          </ToolPage>
        )}

        {appView === 'admin' && isAdmin && (
          <ToolPage title="Admin" onBack={goDashboard}>
            <div className="h-full overflow-y-auto p-4 md:p-6 lg:p-8">
              <AdminPortal />
            </div>
          </ToolPage>
        )}
      </div>

      <ProfileModal
        open={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
      />
    </div>
  );
}

export default App;
