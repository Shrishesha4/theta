import React, { useState, useEffect } from 'react';
import { ThetaLogo } from '../ui/ThetaLogo';
import { Badge, Button } from '../ui';
import { MCPBlock, ChainOfThought, ChainOfThoughtStep, MarkdownRenderer } from '../prompt-kit';
import { User, Copy, Check, Globe, Layers, Volume2, VolumeX, Loader2, Bot, Brain, Database, CheckCircle2 } from 'lucide-react';
import { ttsPlayer } from '../../services/ttsClient';

function parseWebSearchPayload(raw) {
  if (!raw) return null;
  if (typeof raw === 'object') return raw;
  if (raw === 'enabled') {
    return { query: null, citations: [], legacy: true };
  }
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function MessageItem({ message, viewerUserId, viewerName, shared = false }) {
  const [copied, setCopied] = useState(false);
  const [speechState, setSpeechState] = useState('stopped'); // 'stopped' | 'loading' | 'playing'
  const isUser = message.role === 'user';
  const isMine = !shared || (
    (viewerUserId && message.author_user_id && message.author_user_id === viewerUserId)
    || (!viewerUserId && viewerName && message.author_name === viewerName)
  );
  const userLabel = isUser
    ? (isMine ? 'You' : (message.author_name || 'Teammate'))
    : 'Theta';
  const messageId = message.id || `msg-${message.created_at || Math.random()}`;
  const webSearch = parseWebSearchPayload(message.web_search_results);

  useEffect(() => {
    const unsubscribe = ttsPlayer.subscribe((playingId, state) => {
      if (playingId === messageId) {
        setSpeechState(state);
      } else if (speechState !== 'stopped') {
        setSpeechState('stopped');
      }
    });
    return () => unsubscribe();
  }, [messageId, speechState]);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToggleSpeech = () => {
    ttsPlayer.speak(message.content, messageId);
  };

  return (
    <div
      className={`group flex gap-3.5 py-4 px-3.5 md:px-5 rounded-2xl transition-all duration-200 ${
        isUser
          ? 'bg-stone-100 dark:bg-stone-900/90 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 ml-auto max-w-[90%] md:max-w-[85%]'
          : 'bg-white dark:bg-stone-950/40 border border-stone-200/80 dark:border-stone-800/60 text-stone-900 dark:text-stone-100 w-full shadow-2xs'
      }`}
    >
      {/* Avatar */}
      <div className="shrink-0 mt-0.5 select-none">
        {isUser ? (
          <div className="w-7 h-7 rounded-lg bg-primary text-primary-foreground font-bold flex items-center justify-center text-xs shadow-2xs">
            <User className="w-3.5 h-3.5" />
          </div>
        ) : (
          <div className="w-7 h-7 rounded-lg bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex items-center justify-center shadow-2xs">
            <ThetaLogo size="xs" />
          </div>
        )}
      </div>

      {/* Message Body */}
      <div className="flex-1 min-w-0 space-y-2">
        {/* Header line */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-stone-900 dark:text-stone-100">
              {userLabel}
            </span>

            {message.context_ps_id && (
              <Badge variant="accent" className="text-[10px] py-0 px-2 font-mono">
                <Layers className="w-2.5 h-2.5" /> Context {message.context_ps_id}
              </Badge>
            )}

            {message.tokens > 0 && (
              <span className="text-[10px] text-stone-400 dark:text-stone-500 font-mono">
                {message.tokens} tokens
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
            {/* Audio Voice Player Button for Assistant */}
            {!isUser && (
              <button
                type="button"
                onClick={handleToggleSpeech}
                className={`inline-flex items-center gap-1 text-xs h-6 px-1.5 rounded-md transition-colors cursor-pointer ${
                  speechState === 'playing'
                    ? 'text-stone-900 dark:text-stone-100 bg-stone-200 dark:bg-stone-800 font-medium'
                    : speechState === 'loading'
                    ? 'text-stone-400'
                    : 'text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800/80'
                }`}
                title={speechState === 'playing' ? "Stop Audio Playback" : "Listen to Voice (TTS)"}
              >
                {speechState === 'loading' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : speechState === 'playing' ? (
                  <>
                    <Volume2 className="w-3.5 h-3.5 animate-pulse text-stone-900 dark:text-stone-100" />
                    <span className="text-[10px] font-mono hidden sm:inline">Playing</span>
                  </>
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 p-1 rounded-md hover:bg-stone-100 dark:hover:bg-stone-800/80 transition-colors cursor-pointer"
              title="Copy Message"
            >
              {copied ? (
                <span className="text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1 text-[11px]">
                  <Check className="w-3.5 h-3.5" />
                </span>
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Prompt-Kit Chain of Thought Reasoning Block */}
        {!isUser && (message.reasoning || (message.web_search_results && message.context_ps_id)) && (
          <ChainOfThought
            title="Strategic Architecture Reasoning"
            duration="1.2s"
            defaultExpanded={false}
          >
            <ChainOfThoughtStep
              title="Constraint Decomposition & Feasibility"
              description="Evaluated problem statement constraints, domain novelty, real-time latency thresholds, and hackathon evaluation criteria."
              status="completed"
              icon={Brain}
              duration="320ms"
            />
            {message.web_search_results && (
              <ChainOfThoughtStep
                title="Grounding & Literature Synthesis"
                description="Queried live web benchmarks, benchmark datasets, and open source repository references."
                status="completed"
                icon={Globe}
                duration="450ms"
              />
            )}
            <ChainOfThoughtStep
              title="System Design & Technical Architecture"
              description="Synthesized multi-tier microservices, vector search indexing, and front-end interactive mockups."
              status="completed"
              icon={Layers}
              duration="430ms"
            />
          </ChainOfThought>
        )}

        {/* MCP Tool Block for Web Search or Tools */}
        {!isUser && webSearch && (webSearch.queries?.length ? webSearch.queries : (webSearch.query ? [webSearch.query] : [null])).map((query, idx, list) => (
          <MCPBlock
            key={`web-search-${idx}`}
            serverName="openrouter"
            toolName="web_search"
            status="success"
            parameters={
              webSearch.legacy
                ? { note: 'Web grounding was on; citations were not stored for this older message.' }
                : {
                    query: query || undefined,
                    search: list.length > 1 ? `${idx + 1} of ${list.length}` : undefined
                  }
            }
            result={
              webSearch.legacy
                ? 'No citation payload was saved for this message. Toggle Web Grounding and send a new prompt to see sources.'
                : (idx === list.length - 1
                    ? { search_requests: webSearch.search_requests, citations: webSearch.citations || [] }
                    : { status: 'completed' })
            }
            defaultExpanded={list.length === 1 && idx === 0}
          />
        ))}

        {/* Content */}
        <div className="overflow-x-auto">
          {isUser ? (
            <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
          ) : (
            <MarkdownRenderer content={message.content} />
          )}
        </div>
      </div>
    </div>
  );
}
