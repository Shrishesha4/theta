import React, { useEffect, useState } from 'react';
import { collabApi, streamSharedGeneratePrototype } from '../../services/api';
import { AppPreview } from '../sandbox/AppPreview';
import { SlidesPreview } from '../sandbox/SlidesPreview';
import { DocPreview } from '../sandbox/DocPreview';
import { FlowchartPreview } from '../sandbox/FlowchartPreview';
import { Button } from '../ui';
import { Sparkles, Send, History } from 'lucide-react';
import { hardenAppJs } from '../../utils/hardenAppJs';

function parseMeta(sb) {
  if (!sb?.meta) return { iterations: [], versions: [] };
  try {
    const parsed = typeof sb.meta === 'string' ? JSON.parse(sb.meta) : sb.meta;
    return {
      iterations: Array.isArray(parsed.iterations) ? parsed.iterations : [],
      versions: Array.isArray(parsed.versions) ? parsed.versions : []
    };
  } catch {
    return { iterations: [], versions: [] };
  }
}

export function SharedPrototypeStudio({
  shareToken,
  sandbox,
  permission,
  onSandboxPatched
}) {
  const canEdit = permission === 'edit';
  const [code, setCode] = useState(sandbox?.content || '');
  const [iterations, setIterations] = useState([]);
  const [prompt, setPrompt] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (!sandbox) return;
    setCode(sandbox.content || '');
    const meta = parseMeta(sandbox);
    setIterations(meta.iterations);
  }, [sandbox?.id, sandbox?.content, sandbox?.meta]);

  const persist = async (nextCode, nextIterations) => {
    if (!canEdit || !sandbox?.id) return;
    try {
      const res = await collabApi.updateSandbox(shareToken, sandbox.id, {
        content: nextCode,
        meta: { iterations: nextIterations, versions: parseMeta(sandbox).versions }
      });
      if (onSandboxPatched) onSandboxPatched(res.data.sandbox);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSend = async () => {
    if (!canEdit || !prompt.trim() || streaming || !sandbox?.id) return;
    const text = prompt.trim();
    setPrompt('');
    const userMsg = {
      id: Date.now(),
      role: 'user',
      prompt: text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    const withUser = [...iterations, userMsg];
    setIterations(withUser);
    setStreaming(true);
    setStatus('Updating prototype…');

    let accumulated = '';
    await streamSharedGeneratePrototype({
      shareToken,
      sandboxId: sandbox.id,
      prompt: text,
      type: sandbox.type || 'app',
      existingCode: (code && !code.includes('Building your prototype')) ? code : '',
      onChunk: (chunk) => {
        accumulated += chunk;
        setStatus(`Generating… (${accumulated.split('\n').length} lines)`);
      },
      onDone: (full) => {
        let clean = (full || accumulated).trim();
        if (clean.startsWith('```')) {
          clean = clean.replace(/^```[a-zA-Z0-9_-]*\n?/, '').replace(/```$/, '').trim();
        }
        if ((sandbox.type || 'app') === 'app') clean = hardenAppJs(clean);
        setCode(clean);
        const aiMsg = {
          id: Date.now() + 1,
          role: 'assistant',
          summary: `Updated prototype: "${text}".`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        const next = [...withUser, aiMsg];
        setIterations(next);
        setStreaming(false);
        setStatus('');
        persist(clean, next);
      },
      onError: (err) => {
        setStreaming(false);
        setStatus('');
        setIterations((prev) => [
          ...prev,
          { id: Date.now() + 2, role: 'assistant', summary: `Could not update: ${err.message}` }
        ]);
      }
    });
  };

  if (!sandbox) {
    return <p className="text-xs text-stone-500 text-center py-12">No prototype selected.</p>;
  }

  const type = sandbox.type || 'app';

  return (
    <div className="flex h-full min-w-0 min-h-0 w-full">
      <div className="flex-1 min-w-0 min-h-0 overflow-hidden">
        {type === 'app' ? (
          <AppPreview code={code} onCodeChange={canEdit ? setCode : undefined} title={sandbox.title} type={type} />
        ) : type === 'slides' ? (
          <SlidesPreview code={code} />
        ) : type === 'doc' ? (
          <DocPreview code={code} />
        ) : (
          <FlowchartPreview code={code} />
        )}
      </div>

      <div className="w-[360px] shrink-0 border-l border-stone-800 bg-stone-950 flex flex-col min-h-0">
        <div className="px-3 py-2.5 border-b border-stone-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span className="text-xs font-bold">Copilot Chat</span>
          </div>
          <span className="text-[10px] font-mono text-stone-500 flex items-center gap-1">
            <History className="w-3 h-3" /> {iterations.length}
          </span>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {iterations.length === 0 && (
            <p className="text-[11px] text-stone-500">
              {canEdit
                ? 'Ask Copilot to change this prototype. Edits save to the shared project.'
                : 'View-only link. Ask the owner for a collaborator invite to edit.'}
            </p>
          )}
          {iterations.map((item) => (
            <div
              key={item.id}
              className={`rounded-xl px-3 py-2 text-xs border ${
                item.role === 'user'
                  ? 'bg-stone-900 border-stone-800 text-stone-100'
                  : 'bg-stone-950 border-stone-800 text-stone-300'
              }`}
            >
              <div className="text-[10px] font-semibold text-stone-400 mb-1">
                {item.role === 'user' ? 'You' : 'Theta'} {item.time ? `· ${item.time}` : ''}
              </div>
              <div>{item.prompt || item.summary}</div>
            </div>
          ))}
          {streaming && (
            <div className="text-[11px] font-mono text-amber-400">{status || 'Generating…'}</div>
          )}
        </div>
        {canEdit ? (
          <div className="p-3 border-t border-stone-800 shrink-0 space-y-2">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              disabled={streaming}
              placeholder="Ask Copilot to edit this prototype…"
              rows={3}
              className="w-full text-xs rounded-xl bg-stone-900 border border-stone-800 px-3 py-2 text-stone-100 placeholder:text-stone-500 resize-none"
            />
            <Button
              variant="accent"
              size="sm"
              className="w-full gap-1.5"
              disabled={streaming || !prompt.trim()}
              onClick={handleSend}
            >
              <Send className="w-3.5 h-3.5" /> Send
            </Button>
          </div>
        ) : (
          <div className="px-3 py-2 border-t border-stone-800 text-[11px] text-stone-500">
            View-only — no Copilot on this link.
          </div>
        )}
      </div>
    </div>
  );
}
