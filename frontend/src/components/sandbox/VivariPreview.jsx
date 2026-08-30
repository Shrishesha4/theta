import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Vivari } from '@vivari/react';
import { buildVivariFileTree } from '../../utils/vivariFiles';
import { Button, Badge } from '../ui';
import { Terminal, RefreshCw, AlertCircle, Play, CheckCircle2, Loader2, Sparkles, AlertTriangle } from 'lucide-react';

export function VivariPreview({
  code,
  title = 'Theta Prototype',
  onFallback,
  showTerminal = false,
  onToggleTerminal
}) {
  const [outputLogs, setOutputLogs] = useState([]);
  const [serverUrl, setServerUrl] = useState(null);
  const [serverPort, setServerPort] = useState(null);
  const [bootPhase, setBootPhase] = useState('Initializing Vivari kernel…');
  const [isIsolated, setIsIsolated] = useState(() => typeof window !== 'undefined' && Boolean(window.crossOriginIsolated));
  const [bootTimedOut, setBootTimedOut] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    setIsIsolated(typeof window !== 'undefined' && Boolean(window.crossOriginIsolated));
  }, []);

  // Boot timeout watchdog (6.5 seconds)
  useEffect(() => {
    setBootTimedOut(false);
    if (serverUrl) return;

    const timer = setTimeout(() => {
      if (!serverUrl) {
        setBootTimedOut(true);
      }
    }, 6500);

    return () => clearTimeout(timer);
  }, [serverUrl, retryKey, code]);

  const files = useMemo(() => {
    return buildVivariFileTree(code, title);
  }, [code, title]);

  const handleOutput = (chunk) => {
    if (!chunk) return;
    setOutputLogs((prev) => {
      const next = [...prev, chunk];
      if (next.length > 500) return next.slice(-500);
      return next;
    });
    if (chunk.includes('active on port') || chunk.includes('listening on')) {
      setBootPhase('Dev server online');
      setBootTimedOut(false);
    } else if (chunk.includes('installing') || chunk.includes('npm')) {
      setBootPhase('Configuring environment…');
    }
  };

  const handleServerReady = (port, url) => {
    setServerPort(port);
    setServerUrl(url);
    setBootTimedOut(false);
    setBootPhase(`Live on port ${port}`);
  };

  const handleRetry = () => {
    setBootTimedOut(false);
    setServerUrl(null);
    setServerPort(null);
    setOutputLogs([]);
    setBootPhase('Restarting Vivari kernel…');
    setRetryKey((k) => k + 1);
  };

  if (!isIsolated) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center p-6 bg-[#0c0a09] text-stone-200 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center">
          <AlertCircle className="w-6 h-6" />
        </div>
        <div className="max-w-md space-y-2">
          <h3 className="text-base font-bold text-white">Cross-Origin Isolation Required</h3>
          <p className="text-xs text-stone-400 leading-relaxed">
            Vivari executes real Node.js and WebContainers via <code className="text-amber-300 font-mono text-[11px]">SharedArrayBuffer</code>, which requires browser isolation headers (<code className="text-stone-300 text-[10px]">COOP/COEP</code>).
          </p>
        </div>
        {onFallback && (
          <Button variant="accent" size="sm" onClick={onFallback} className="gap-2 font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> Switch to Sandpack Runner
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="relative h-full w-full flex flex-col bg-[#0c0a09] overflow-hidden">
      {/* Vivari Status Header */}
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-stone-800/80 bg-stone-950/90 text-xs font-mono text-stone-400 shrink-0">
        <div className="flex items-center gap-2">
          <span className={`inline-block w-2 h-2 rounded-full ${serverUrl ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
          <span className="font-semibold text-stone-200">Vivari WebContainer</span>
          <span className="text-stone-500 text-[10px]">({bootPhase})</span>
        </div>
        <div className="flex items-center gap-2">
          {serverPort && (
            <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-400 border-emerald-500/30 py-0">
              :{serverPort}
            </Badge>
          )}
          <Button
            variant="ghost"
            size="xs"
            onClick={handleRetry}
            className="gap-1 text-[11px] h-6 px-2 text-stone-400 hover:text-stone-200"
            title="Restart Vivari Instance"
          >
            <RefreshCw className="w-3 h-3" />
          </Button>
          {onToggleTerminal && (
            <Button
              variant={showTerminal ? 'default' : 'ghost'}
              size="xs"
              onClick={onToggleTerminal}
              className="gap-1 text-[11px] h-6 px-2"
            >
              <Terminal className="w-3 h-3" />
              Terminal ({outputLogs.length})
            </Button>
          )}
        </div>
      </div>

      {/* Main Preview Container */}
      <div className="flex-1 relative w-full h-full min-h-0 bg-[#0c0a09]">
        <Vivari
          key={retryKey}
          files={files}
          install={false}
          run="node server.js"
          onOutput={handleOutput}
          onServerReady={handleServerReady}
          className="w-full h-full border-0 bg-[#0c0a09]"
          style={{ width: '100%', height: '100%', border: 'none', background: '#0c0a09' }}
          fallback={
            <div className="h-full w-full flex flex-col items-center justify-center space-y-3 p-6 bg-[#0c0a09] text-stone-400 font-mono text-xs">
              <Loader2 className="w-6 h-6 animate-spin text-amber-500" />
              <div>Booting Vivari in-browser Node.js runtime…</div>
              <span className="text-stone-600 text-[11px]">{bootPhase}</span>
            </div>
          }
        />

        {/* Timeout / Boot Stalled Overlay */}
        {bootTimedOut && !serverUrl && (
          <div className="absolute inset-0 z-20 bg-stone-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center space-y-4">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="max-w-md space-y-1.5 font-sans">
              <h3 className="text-sm font-bold text-stone-100">Vivari Boot Taking Longer Than Expected</h3>
              <p className="text-xs text-stone-400 leading-relaxed">
                The in-browser WebContainer runtime is still initializing or proxying. You can retry or switch instantly to the Sandpack engine.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={handleRetry} className="gap-1.5 text-xs font-mono">
                <RefreshCw className="w-3.5 h-3.5" /> Retry Vivari
              </Button>
              {onFallback && (
                <Button variant="accent" size="sm" onClick={onFallback} className="gap-1.5 text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5" /> Switch to Sandpack Runner
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Slide-Up Terminal Drawer */}
        {showTerminal && (
          <div className="absolute bottom-0 left-0 right-0 h-48 bg-stone-950/95 backdrop-blur-md border-t border-stone-800 z-30 flex flex-col font-mono text-xs">
            <div className="flex items-center justify-between px-3 py-1.5 border-b border-stone-800 bg-stone-900/60 text-stone-400 text-[11px]">
              <span className="flex items-center gap-1.5 font-semibold text-stone-200">
                <Terminal className="w-3.5 h-3.5 text-amber-500" /> Vivari Node Process Logs
              </span>
              <Button variant="ghost" size="xs" onClick={() => setOutputLogs([])} className="h-5 text-[10px]">
                Clear
              </Button>
            </div>
            <div className="flex-1 p-3 overflow-y-auto space-y-1 select-text text-stone-300 text-[11px]">
              {outputLogs.length === 0 ? (
                <div className="text-stone-600 italic">No output yet…</div>
              ) : (
                outputLogs.map((log, idx) => (
                  <pre key={idx} className="whitespace-pre-wrap leading-relaxed">
                    {log}
                  </pre>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
