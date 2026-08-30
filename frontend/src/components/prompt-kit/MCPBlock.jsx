import React, { useState } from 'react';
import { cn } from '../ui/cn';
import {
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Terminal,
  Globe,
  Database,
  Code2,
  Cpu,
  Copy,
  Check
} from 'lucide-react';

const ICON_MAP = {
  web_search: Globe,
  database: Database,
  sqlite: Database,
  code: Code2,
  ast: Code2,
  tts: Cpu,
  default: Terminal
};

export function MCPBlock({
  toolName = "mcp_tool",
  serverName = "mcp_server",
  status = "success", // 'running' | 'success' | 'error'
  durationMs = null,
  parameters = null,
  result = null,
  defaultExpanded = false,
  className
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [copied, setCopied] = useState(false);

  const IconComp = ICON_MAP[toolName.toLowerCase()] || ICON_MAP[serverName.toLowerCase()] || ICON_MAP.default;

  const handleCopy = (e) => {
    e.stopPropagation();
    const dataToCopy = typeof result === 'object' ? JSON.stringify(result, null, 2) : String(result || '');
    navigator.clipboard.writeText(dataToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={cn(
        "my-2 rounded-xl border border-stone-200/80 dark:border-stone-800/80 bg-stone-50/60 dark:bg-stone-950/60 transition-all overflow-hidden text-xs font-sans",
        expanded ? "shadow-xs" : "",
        className
      )}
    >
      {/* Header Bar */}
      <div
        onClick={() => setExpanded(!expanded)}
        className="flex items-center justify-between gap-3 px-3.5 py-2.5 cursor-pointer hover:bg-stone-100/70 dark:hover:bg-stone-900/60 select-none transition-colors"
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1 rounded-md bg-stone-200/70 dark:bg-stone-800 text-stone-600 dark:text-stone-300 shrink-0">
            <IconComp className="w-3.5 h-3.5" />
          </div>

          <div className="flex items-center gap-1.5 min-w-0 font-mono text-[11px]">
            <span className="text-stone-400 dark:text-stone-500 font-normal">{serverName}/</span>
            <span className="font-semibold text-stone-900 dark:text-stone-100 truncate">{toolName}</span>
          </div>

          {durationMs && (
            <span className="text-[10px] text-stone-400 font-mono hidden sm:inline">
              {durationMs}ms
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {status === 'running' && (
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-muted text-foreground text-[10px] font-mono animate-pulse">
              <Loader2 className="w-2.5 h-2.5 animate-spin" /> Running
            </div>
          )}

          {status === 'success' && (
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-950/60 border border-emerald-800/60 text-emerald-300 text-[10px] font-mono">
              <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" /> Done
            </div>
          )}

          {status === 'error' && (
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-950/60 border border-rose-800/60 text-rose-300 text-[10px] font-mono">
              <AlertCircle className="w-2.5 h-2.5 text-rose-600 dark:text-rose-400" /> Failed
            </div>
          )}

          <div className="text-stone-400 p-0.5">
            {expanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </div>
        </div>
      </div>

      {/* Collapsible Inspector Body */}
      {expanded && (
        <div className="px-3.5 pb-3.5 pt-1 space-y-2.5 border-t border-stone-200/60 dark:border-stone-800/60 bg-white/60 dark:bg-stone-900/40">
          {parameters && (
            <div className="space-y-1">
              <div className="text-[10px] font-mono uppercase tracking-wider text-stone-400 dark:text-stone-500 font-semibold">
                Parameters
              </div>
              <pre className="p-2.5 rounded-lg bg-muted text-foreground border border-border text-[11px] font-mono overflow-x-auto">
                {typeof parameters === 'object' ? JSON.stringify(parameters, null, 2) : String(parameters)}
              </pre>
            </div>
          )}

          {result && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-stone-400 dark:text-stone-500 font-semibold">
                <span>Output Result</span>
                <button
                  onClick={handleCopy}
                  className="hover:text-stone-700 dark:hover:text-stone-200 flex items-center gap-1 cursor-pointer transition-colors"
                >
                  {copied ? <Check className="w-2.5 h-2.5 text-emerald-500" /> : <Copy className="w-2.5 h-2.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="p-2.5 rounded-lg bg-muted text-foreground border border-border text-[11px] font-mono overflow-x-auto max-h-64 whitespace-pre-wrap">
                {Array.isArray(result?.citations)
                  ? result.citations.map((c, i) => `${i + 1}. ${c.title || c.url}\n   ${c.url}${c.snippet ? `\n   ${c.snippet}` : ''}`).join('\n\n')
                  : typeof result === 'object'
                    ? JSON.stringify(result, null, 2)
                    : String(result)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
