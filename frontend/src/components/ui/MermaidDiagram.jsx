import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { Network, Code2, Copy, Check, Eye, Loader2 } from 'lucide-react';
import { cn } from './cn';

let mermaidInitialized = false;

function initMermaid() {
  if (mermaidInitialized) return;
  try {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'loose',
      suppressErrorRendering: true,
      fontFamily: 'Inter, -apple-system, sans-serif',
      theme: 'base',
      themeVariables: {
        primaryColor: '#292524',
        primaryTextColor: '#fafaf9',
        primaryBorderColor: '#57534e',
        lineColor: '#a8a29e',
        secondaryColor: '#1c1917',
        tertiaryColor: '#292524',
        fontSize: '13px'
      }
    });
    mermaidInitialized = true;
  } catch {
    // Ignore init error
  }
}

function cleanupMermaidDOM() {
  if (typeof document === 'undefined') return;
  try {
    document.querySelectorAll('div[id^="dmermaid"], div[id^="mermaid-"]').forEach(el => {
      if (el && el.parentElement === document.body) {
        el.remove();
      }
    });
  } catch {
    // Ignore cleanup errors
  }
}

export function MermaidDiagram({ code, className }) {
  const [svgHtml, setSvgHtml] = useState('');
  const [error, setError] = useState(null);
  const [isParsing, setIsParsing] = useState(false);
  const [viewMode, setViewMode] = useState('diagram'); // 'diagram' | 'code'
  const [copied, setCopied] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    initMermaid();
    let isMounted = true;

    if (!code || typeof code !== 'string') {
      return;
    }

    const cleanCode = code.trim().replace(/^```mermaid\s*/i, '').replace(/```$/i, '').trim();
    if (!cleanCode) return;

    // Debounce render while streaming tokens
    const timer = setTimeout(async () => {
      try {
        // First check syntax with Mermaid parser
        const isValid = await mermaid.parse(cleanCode, { suppressErrors: true }).catch(() => false);

        if (!isValid) {
          cleanupMermaidDOM();
          if (isMounted && !svgHtml) {
            setIsParsing(true);
          }
          return;
        }

        const uniqueId = `mermaid-${Math.random().toString(36).substring(2, 9)}`;
        const { svg } = await mermaid.render(uniqueId, cleanCode);

        cleanupMermaidDOM();

        if (isMounted) {
          setSvgHtml(svg);
          setError(null);
          setIsParsing(false);
        }
      } catch {
        cleanupMermaidDOM();
        if (isMounted && !svgHtml) {
          setIsParsing(false);
        }
      }
    }, 180);

    return () => {
      isMounted = false;
      clearTimeout(timer);
      cleanupMermaidDOM();
    };
  }, [code, svgHtml]);

  const handleCopy = () => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn("my-3 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-950/70 overflow-hidden shadow-xs", className)}>
      {/* Header Bar */}
      <div className="flex items-center justify-between px-3.5 py-2 bg-stone-100/90 dark:bg-stone-900/90 border-b border-stone-200 dark:border-stone-800 text-xs select-none">
        <div className="flex items-center gap-2 font-mono text-[11px] text-stone-700 dark:text-stone-300">
          <Network className="w-3.5 h-3.5 text-stone-500" />
          <span className="font-semibold text-stone-900 dark:text-stone-100">Architecture Diagram</span>
          {isParsing && !svgHtml && (
            <span className="flex items-center gap-1 text-[10px] text-amber-500 animate-pulse">
              <Loader2 className="w-2.5 h-2.5 animate-spin" /> Rendering...
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {/* Switch Diagram / Code Mode */}
          <button
            type="button"
            onClick={() => setViewMode(viewMode === 'diagram' ? 'code' : 'diagram')}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-medium text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-200 dark:hover:bg-stone-800 transition-colors cursor-pointer"
          >
            {viewMode === 'diagram' ? (
              <>
                <Code2 className="w-3 h-3" /> View Code
              </>
            ) : (
              <>
                <Eye className="w-3 h-3" /> View Diagram
              </>
            )}
          </button>

          {/* Copy Button */}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-200 dark:hover:bg-stone-800 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-500" />
                <span className="text-emerald-500">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Body: Diagram SVG or Code fallback */}
      <div className="p-4 overflow-x-auto min-h-[120px] flex items-center justify-center">
        {viewMode === 'diagram' && svgHtml ? (
          <div
            ref={containerRef}
            className="w-full flex justify-center [&_svg]:max-w-full [&_svg]:h-auto [&_svg]:mx-auto select-none"
            dangerouslySetInnerHTML={{ __html: svgHtml }}
          />
        ) : viewMode === 'diagram' && isParsing ? (
          <div className="py-8 flex flex-col items-center justify-center gap-2 text-stone-400 dark:text-stone-500 text-xs font-mono">
            <Loader2 className="w-5 h-5 animate-spin text-amber-500" />
            <span>Building diagram visual...</span>
          </div>
        ) : (
          <pre className="w-full text-xs font-mono text-stone-800 dark:text-stone-200 p-3 rounded-xl bg-stone-100 dark:bg-stone-900/90 border border-stone-200 dark:border-stone-800 overflow-x-auto">
            {code}
          </pre>
        )}
      </div>
    </div>
  );
}
