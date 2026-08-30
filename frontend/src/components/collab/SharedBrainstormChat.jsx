import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { streamSharedChatMessage } from '../../services/api';
import { MessageItem } from '../chat/MessageItem';
import { ThetaLogo } from '../ui/ThetaLogo';
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputActions,
  PromptInputSubmit
} from '../prompt-kit/PromptInput';
import { MarkdownRenderer } from '../prompt-kit/MarkdownRenderer';

function guestNameKey(shareToken) {
  return `theta_collab_name_${shareToken}`;
}

export function SharedBrainstormChat({
  shareToken,
  sessionId,
  initialMessages = [],
  permission,
  ownerName
}) {
  const { user } = useAuth();
  const [thread, setThread] = useState(initialMessages);
  const [inputPrompt, setInputPrompt] = useState('');
  const [guestName, setGuestName] = useState(() => {
    try {
      return localStorage.getItem(guestNameKey(shareToken)) || '';
    } catch {
      return '';
    }
  });
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const scrollRef = useRef(null);
  const canEdit = permission === 'edit';
  const viewerName = user?.username || guestName.trim();

  useEffect(() => {
    setThread(initialMessages);
  }, [sessionId, initialMessages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [thread, streamingText]);

  const handleSend = async () => {
    if (!canEdit || !inputPrompt.trim() || isStreaming || !sessionId) return;
    if (!user && !guestName.trim()) return;

    const content = inputPrompt.trim();
    setInputPrompt('');
    const authorName = user?.username || guestName.trim();
    try {
      localStorage.setItem(guestNameKey(shareToken), authorName);
    } catch { /* ignore */ }

    const tempUserMsg = {
      id: 'temp-' + Date.now(),
      role: 'user',
      content,
      author_name: authorName,
      author_user_id: user?.id || null,
      created_at: new Date().toISOString()
    };
    setThread((prev) => [...prev, tempUserMsg]);
    setIsStreaming(true);
    setStreamingText('');

    let accumulated = '';
    await streamSharedChatMessage({
      shareToken,
      sessionId,
      content,
      authorName,
      onChunk: (chunk) => {
        accumulated += chunk;
        setStreamingText(accumulated);
      },
      onStatus: (statusText) => {
        setStreamingText((prev) => prev || statusText);
      },
      onDone: (fullText) => {
        setThread((prev) => [
          ...prev,
          {
            id: 'ai-' + Date.now(),
            role: 'assistant',
            content: fullText || accumulated,
            created_at: new Date().toISOString()
          }
        ]);
        setIsStreaming(false);
        setStreamingText('');
      },
      onError: (err) => {
        setThread((prev) => [
          ...prev,
          {
            id: 'err-' + Date.now(),
            role: 'assistant',
            content: `⚠️ **Could not send message:** ${err.message}`,
            created_at: new Date().toISOString()
          }
        ]);
        setIsStreaming(false);
        setStreamingText('');
      }
    });
  };

  return (
    <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-3">
        {thread.map((m) => (
          <MessageItem
            key={m.id}
            message={m}
            shared
            viewerUserId={user?.id}
            viewerName={viewerName}
          />
        ))}
        {thread.length === 0 && (
          <p className="text-xs text-stone-500 text-center py-12">This session has no messages yet.</p>
        )}
        {isStreaming && (
          <div className="flex gap-3.5 py-4 px-3.5 rounded-2xl bg-stone-950/60 border border-stone-800/80">
            <div className="w-7 h-7 rounded-lg bg-stone-900 border border-stone-800 flex items-center justify-center shrink-0">
              <ThetaLogo size="xs" />
            </div>
            <div className="flex-1 min-w-0 space-y-2">
              <span className="text-xs font-semibold">Theta</span>
              {streamingText ? (
                <MarkdownRenderer content={streamingText} isStreaming />
              ) : (
                <p className="text-[11px] text-stone-500 font-mono">Connecting to intelligence model...</p>
              )}
            </div>
          </div>
        )}
      </div>

      {canEdit ? (
        <div className="p-3 md:p-4 border-t border-stone-800 bg-stone-950/80 space-y-2 shrink-0">
          {!user && (
            <input
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Your name (shown to the team)"
              className="w-full text-xs px-3 py-2 rounded-xl bg-stone-900 border border-stone-800 text-stone-100 placeholder:text-stone-500"
            />
          )}
          {!sessionId ? (
            <p className="text-xs text-stone-500 text-center py-2">Select a brainstorm session to chat.</p>
          ) : (
            <PromptInput onSubmit={handleSend}>
              <PromptInputTextarea
                value={inputPrompt}
                onChange={(e) => setInputPrompt(e.target.value)}
                onSubmit={handleSend}
                disabled={isStreaming || (!user && !guestName.trim())}
                placeholder={`Reply in this shared brainstorm${ownerName ? ` with ${ownerName}` : ''}…`}
              />
              <PromptInputActions>
                <span className="text-[10px] text-stone-500 font-mono">
                  {user ? `Chatting as ${user.username}` : 'Enter your name, then send'}
                </span>
                <PromptInputSubmit
                  loading={isStreaming}
                  disabled={!inputPrompt.trim() || isStreaming || (!user && !guestName.trim())}
                  onClick={handleSend}
                />
              </PromptInputActions>
            </PromptInput>
          )}
        </div>
      ) : (
        <div className="px-4 py-2.5 border-t border-stone-800 text-[11px] text-stone-500 shrink-0">
          View-only link. Ask the owner for a collaborator invite to chat.
        </div>
      )}
    </div>
  );
}
