import React, { useState, useRef, useEffect } from 'react';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';
import { useProjects } from '../../context/ProjectContext';
import { MessageItem } from './MessageItem';
import { ModelSelector } from './ModelSelector';
import { ActivePsContextChip } from './ActivePsContextChip';
import { ThetaLogo } from '../ui/ThetaLogo';
import { Button, Card, Badge } from '../ui';
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputActions,
  PromptInputAction,
  PromptInputContextBar,
  PromptInputContextChip,
  PromptInputSubmit
} from '../prompt-kit/PromptInput';
import { PromptSuggestions } from '../prompt-kit/PromptSuggestions';
import { MarkdownRenderer } from '../prompt-kit/MarkdownRenderer';
import { Globe, Download, Menu, Sparkles, Layers, Cpu, Compass } from 'lucide-react';

export function ChatView({ onOpenSidebar, onNavigateExplorer }) {
  const { user } = useAuth();
  const { activeProject } = useProjects();
  const canEdit = activeProject?.my_permission !== 'view';
  const {
    activeSessionId,
    activeSession,
    messages,
    isStreaming,
    streamingText,
    webSearchEnabled,
    setWebSearchEnabled,
    updateSessionSettings,
    activePs,
    sendMessage,
    createNewSession
  } = useChat();

  const [inputPrompt, setInputPrompt] = useState('');
  const scrollContainerRef = useRef(null);

  const scrollToBottom = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingText]);

  const handleSend = async () => {
    if (!inputPrompt.trim() || isStreaming || !canEdit) return;

    const content = inputPrompt.trim();
    setInputPrompt('');

    if (!activeSessionId) {
      await createNewSession({ initialMessage: content, activePsId: activePs?.id });
    } else {
      await sendMessage(content);
    }
  };

  const handleSelectQuickPrompt = (promptText) => {
    setInputPrompt(promptText);
  };

  const handleWebSearchToggle = (val) => {
    setWebSearchEnabled(val);
    updateSessionSettings({ web_search_enabled: val });
  };

  const handleExportChat = () => {
    if (messages.length === 0) return;
    let exportContent = `# Theta Strategy Session\n\n`;
    if (activePs) {
      exportContent += `**Target Problem:** ${activePs.ps_number || `PS-${activePs.id}`} - ${activePs.title}\n`;
      exportContent += `**Theme:** ${activePs.theme} | **Category:** ${activePs.category}\n\n---\n\n`;
    }

    messages.forEach((m) => {
      exportContent += `### ${m.role === 'user' ? '👤 Member' : '🤖 Theta Copilot'}\n\n${m.content}\n\n---\n\n`;
    });

    const blob = new Blob([exportContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `theta_session_${activePs ? (activePs.ps_number || `PS-${activePs.id}`) : 'chat'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const suggestions = activePs ? [
    { text: `Generate full technical architecture for ${activePs.ps_number || `PS-${activePs.id}`}`, icon: <Layers className="w-3 h-3" /> },
    { text: `Formulate winning novelty & unique selling points`, icon: <Sparkles className="w-3 h-3" /> },
    { text: `Search live web for competitive benchmarks & dataset links`, icon: <Globe className="w-3 h-3" /> },
    { text: `Build distributed backend schema & API specs`, icon: <Cpu className="w-3 h-3" /> }
  ] : [
    { text: `Analyze problem statements for AI & distributed systems fit`, icon: <Compass className="w-3 h-3" /> },
    { text: `Recommend top 3 high-impact Smart India Hackathon problem statements`, icon: <Sparkles className="w-3 h-3" /> },
    { text: `Search papers & open source frameworks for autonomous agents`, icon: <Globe className="w-3 h-3" /> }
  ];

  return (
    <div className="flex flex-col h-full w-full bg-transparent relative overflow-hidden font-sans">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-stone-200 dark:border-stone-800 bg-white/70 dark:bg-stone-950/70 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-2.5">
          <Button
            variant="ghost"
            size="icon"
            onClick={onOpenSidebar}
            className="md:hidden h-8 w-8"
          >
            <Menu className="w-4 h-4" />
          </Button>
          <ActivePsContextChip />
        </div>

        {/* Model & Web Search Controls */}
        <div className="flex items-center gap-2">
          <Button
            variant={webSearchEnabled ? 'default' : 'outline'}
            size="sm"
            onClick={() => handleWebSearchToggle(!webSearchEnabled)}
            className="gap-1.5 h-8 text-xs font-mono"
            title="Toggle live Google web search grounding"
          >
            <Globe className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Web:</span>
            <span>{webSearchEnabled ? 'ON' : 'OFF'}</span>
          </Button>

          <ModelSelector />

          {messages.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportChat}
              title="Download Session as Markdown"
              className="h-8 text-xs hidden sm:inline-flex gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Export
            </Button>
          )}
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
        {messages.length === 0 && !isStreaming ? (
          <div className="flex flex-col items-center justify-center min-h-[55vh] text-center max-w-2xl mx-auto space-y-6 py-8">
            <div className="w-12 h-12 rounded-2xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex items-center justify-center shadow-xs">
              <ThetaLogo size="md" />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-xl md:text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
                Theta Strategic Engine
              </h2>
              <p className="text-xs md:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                {activePs ? (
                  <span>
                    Ready to architect a solution for <strong className="text-stone-900 dark:text-stone-100 font-mono">{activePs.ps_number || `PS-${activePs.id}`}: {activePs.title}</strong>.
                  </span>
                ) : (
                  <span>
                    Formulate technical architectures, analyze problem constraints, perform live web grounding, and draft high-scoring execution blueprints.
                  </span>
                )}
              </p>
            </div>

            {!activePs && (
              <Button
                variant="outline"
                size="sm"
                onClick={onNavigateExplorer}
                className="gap-2 text-xs"
              >
                <Layers className="w-3.5 h-3.5 text-stone-500" /> Browse Problem Archive
              </Button>
            )}

            {/* Prompt-Kit Starter Suggestions */}
            <div className="pt-2 w-full flex justify-center">
              <PromptSuggestions
                suggestions={suggestions}
                onSelect={handleSelectQuickPrompt}
                className="justify-center max-w-xl"
              />
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <MessageItem key={msg.id} message={msg} />
          ))
        )}

        {/* Active Streaming message chunk with Markdown rendering and glowing pulse */}
        {isStreaming && (
          <div className="flex gap-3.5 py-4 px-3.5 md:px-5 rounded-2xl bg-white dark:bg-stone-950/60 border border-stone-200/90 dark:border-stone-800/80 shadow-xs transition-all">
            <div className="shrink-0 mt-0.5">
              <div className="w-7 h-7 rounded-lg bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex items-center justify-center shadow-2xs">
                <ThetaLogo size="xs" />
              </div>
            </div>
            <div className="flex-1 space-y-2 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-stone-900 dark:text-stone-100">Theta</span>
                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-muted text-foreground border border-border text-[10px] font-mono shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 -ml-2.5" />
                  <span>Streaming response...</span>
                </div>
              </div>

              {streamingText ? (
                <MarkdownRenderer content={streamingText} isStreaming={true} />
              ) : (
                <div className="space-y-2 py-2">
                  <div className="flex items-center gap-2 text-stone-500 text-xs font-mono">
                    <span className="w-2 h-2 rounded-full bg-stone-400 dark:bg-stone-600 animate-bounce" />
                    <span className="w-2 h-2 rounded-full bg-stone-400 dark:bg-stone-600 animate-bounce delay-100" />
                    <span className="w-2 h-2 rounded-full bg-stone-400 dark:bg-stone-600 animate-bounce delay-200" />
                    <span className="ml-1 text-[11px]">Connecting to intelligence model...</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Prompt-Kit Input Area */}
      <div className="p-3 md:p-4 bg-white/80 dark:bg-stone-950/80 border-t border-stone-200 dark:border-stone-800 backdrop-blur-md space-y-2.5 shrink-0">
        {/* Follow-up Suggestions if conversation in progress */}
        {messages.length > 0 && !isStreaming && (
          <div className="overflow-x-auto pb-1">
            <PromptSuggestions
              suggestions={suggestions.slice(0, 3)}
              onSelect={handleSelectQuickPrompt}
              className="flex-nowrap"
            />
          </div>
        )}

        {/* Prompt-Kit Input Container */}
        <PromptInput onSubmit={handleSend}>
          {activePs && (
            <PromptInputContextBar>
              <PromptInputContextChip
                icon={Layers}
                label={activePs.ps_number || `PS-${activePs.id}`}
                value={activePs.title}
              />
            </PromptInputContextBar>
          )}

          <PromptInputTextarea
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            onSubmit={handleSend}
            disabled={isStreaming || !canEdit}
            placeholder={
              !canEdit
                ? 'View-only access. Ask the owner for collaborator permission to chat.'
                : activePs
                ? `Ask anything about ${activePs.ps_number || `PS-${activePs.id}`}, request system design, or tech stack...`
                : "Ask about any problem statements, analyze requirements, formulate architectures..."
            }
          />

          <PromptInputActions>
            <div className="flex items-center gap-1.5">
              <PromptInputAction
                active={webSearchEnabled}
                onClick={() => handleWebSearchToggle(!webSearchEnabled)}
                title="Search live Google web grounding"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Web Grounding</span>
              </PromptInputAction>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] text-stone-400 font-mono hidden sm:inline select-none">
                ↵ to send
              </span>
              <PromptInputSubmit
                disabled={!inputPrompt.trim() || isStreaming || !canEdit}
                loading={isStreaming}
                onClick={handleSend}
              />
            </div>
          </PromptInputActions>
        </PromptInput>
      </div>
    </div>
  );
}
