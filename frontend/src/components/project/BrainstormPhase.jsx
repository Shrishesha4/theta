import React, { useState } from 'react';
import { ChatView } from '../chat/ChatView';
import { Sidebar } from '../chat/Sidebar';
import { Button, ResizablePanelGroup, ResizablePanel, ResizableHandle } from '../ui';
import { X } from 'lucide-react';

export function BrainstormPhase({ onNavigateArchive }) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(260);

  return (
    <div className="flex-1 min-w-0 w-full flex overflow-hidden relative">
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel size={sidebarWidth} minSize={200} maxSize={420} className="hidden md:flex">
          <Sidebar />
        </ResizablePanel>
        <ResizableHandle
          direction="horizontal"
          onDrag={(delta) => setSidebarWidth((w) => Math.min(420, Math.max(200, w + delta)))}
          className="hidden md:flex"
        />
        <ResizablePanel className="flex-1 relative">
          <ChatView
            onOpenSidebar={() => setMobileSidebarOpen(true)}
            onNavigateExplorer={onNavigateArchive}
          />
        </ResizablePanel>
      </ResizablePanelGroup>

      {mobileSidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex bg-black/60 backdrop-blur-sm">
          <div className="w-72 bg-white dark:bg-stone-900 h-full shadow-2xl flex flex-col p-2">
            <div className="flex items-center justify-between p-3 border-b border-stone-200 dark:border-stone-800">
              <span className="font-bold text-xs">Sessions</span>
              <Button variant="ghost" size="icon" onClick={() => setMobileSidebarOpen(false)} className="h-7 w-7">
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex-1 overflow-hidden">
              <Sidebar onClose={() => setMobileSidebarOpen(false)} />
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileSidebarOpen(false)} />
        </div>
      )}

    </div>
  );
}
