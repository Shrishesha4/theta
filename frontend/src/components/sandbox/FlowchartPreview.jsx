import React, { useState, useEffect, useRef } from 'react';
import mermaid from 'mermaid';
import { Button, Badge } from '../ui';
import { Network, Download, ZoomIn, ZoomOut, RotateCcw, Copy, Check } from 'lucide-react';

let flowchartMermaidInit = false;

function initFlowchartMermaid() {
  if (flowchartMermaidInit) return;
  try {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'loose',
      suppressErrorRendering: true,
      theme: 'dark',
      themeVariables: {
        primaryColor: '#d97706',
        primaryTextColor: '#fafaf9',
        primaryBorderColor: '#b45309',
        lineColor: '#f59e0b',
        secondaryColor: '#ea580c',
        tertiaryColor: '#26211d',
        fontSize: '13px'
      }
    });
    flowchartMermaidInit = true;
  } catch {
    // Ignore init error
  }
}

function cleanupFlowchartDOM() {
  if (typeof document === 'undefined') return;
  try {
    document.querySelectorAll('div[id^="dmermaid"], div[id^="mermaid-"]').forEach(el => {
      if (el && el.parentElement === document.body) {
        el.remove();
      }
    });
  } catch {
    // Ignore cleanup error
  }
}

export function FlowchartPreview({ code }) {
  const [svgContent, setSvgContent] = useState('');
  const [error, setError] = useState('');
  const [zoom, setZoom] = useState(1);
  const [copied, setCopied] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    initFlowchartMermaid();
    let isMounted = true;

    const timer = setTimeout(async () => {
      try {
        setError('');
        cleanupFlowchartDOM();

        let cleanCode = (code || '').trim().replace(/^```mermaid\s*/i, '').replace(/```$/, '').trim();
        const isMermaid = cleanCode.startsWith('graph ') ||
          cleanCode.startsWith('sequenceDiagram') ||
          cleanCode.startsWith('flowchart') ||
          cleanCode.startsWith('classDiagram') ||
          cleanCode.startsWith('stateDiagram') ||
          cleanCode.startsWith('erDiagram') ||
          cleanCode.startsWith('gantt') ||
          cleanCode.startsWith('pie') ||
          cleanCode.startsWith('mindmap');

        if (!isMermaid) {
          cleanCode = `graph TD
    A[Client Request] -->|HTTPS| B[API Gateway]
    B --> C{Auth & Rate Limit}
    C -->|Authorized| D[Theta AI Reasoning Core]
    D --> E[Real-Time Virtual DOM Engine]
    E --> F[Vivari Runtime Sandbox]`;
        }

        const isValid = await mermaid.parse(cleanCode, { suppressErrors: true }).catch(() => false);
        if (!isValid) {
          cleanupFlowchartDOM();
          return;
        }

        const id = `mermaid-flowchart-${Math.random().toString(36).substring(2, 9)}`;
        const { svg } = await mermaid.render(id, cleanCode);
        cleanupFlowchartDOM();

        if (isMounted) {
          setSvgContent(svg);
        }
      } catch {
        cleanupFlowchartDOM();
      }
    }, 150);

    return () => {
      isMounted = false;
      clearTimeout(timer);
      cleanupFlowchartDOM();
    };
  }, [code]);

  const handleDownloadSVG = () => {
    if (!svgContent) return;
    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `theta_flowchart_${Date.now()}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-full w-full bg-stone-900/40 relative overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-stone-200/80 dark:border-stone-800/80 bg-white/70 dark:bg-stone-950/60 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-2">
          <Badge variant="accent" className="text-xs font-bold gap-1">
            <Network className="w-3.5 h-3.5" /> Architecture Diagram
          </Badge>
          <span className="text-xs text-stone-500 font-mono">Mermaid.js Visualizer</span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Zoom controls */}
          <div className="flex items-center gap-1 bg-stone-100 dark:bg-stone-900 p-0.5 rounded-xl border border-stone-200 dark:border-stone-800">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setZoom(z => Math.max(0.4, z - 0.15))}
              className="h-6 w-6"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </Button>
            <span className="text-[11px] font-mono px-1 select-none text-stone-500">
              {Math.round(zoom * 100)}%
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setZoom(z => Math.min(2.5, z + 0.15))}
              className="h-6 w-6"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setZoom(1)}
              className="h-6 w-6"
              title="Reset Zoom"
            >
              <RotateCcw className="w-3 h-3" />
            </Button>
          </div>

          <Button
            variant="ghost"
            size="xs"
            onClick={handleCopyCode}
            className="gap-1 text-xs"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>Copy</span>
          </Button>

          <Button
            variant="outline"
            size="xs"
            onClick={handleDownloadSVG}
            disabled={!svgContent}
            className="gap-1.5 text-xs"
          >
            <Download className="w-3.5 h-3.5" /> Export SVG
          </Button>
        </div>
      </div>

      {/* SVG Canvas */}
      <div
        ref={containerRef}
        className="flex-1 overflow-auto p-8 flex items-center justify-center bg-stone-950/20"
      >
        {svgContent ? (
          <div
            style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
            className="transition-transform duration-100 max-w-full"
            dangerouslySetInnerHTML={{ __html: svgContent }}
          />
        ) : (
          <div className="text-xs text-stone-500 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
            <span>Rendering diagram...</span>
          </div>
        )}
      </div>
    </div>
  );
}
