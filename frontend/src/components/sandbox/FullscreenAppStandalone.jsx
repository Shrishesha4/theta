import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  SandpackProvider,
  SandpackPreview
} from '@codesandbox/sandpack-react';
import { ThetaLogo } from '../ui/ThetaLogo';
import { Button, Badge } from '../ui';
import { SlidesPreview } from './SlidesPreview';
import { DocPreview } from './DocPreview';
import { FlowchartPreview } from './FlowchartPreview';
import { ArrowLeft, RefreshCw, Sparkles, ExternalLink, Globe, Lock } from 'lucide-react';
import { hardenAppJs } from '../../utils/hardenAppJs';
import { sandpackIndexHtml, patchSandpackIframes } from '../../utils/sandpackRuntime';
import { VivariPreview } from './VivariPreview';

const DEFAULT_PROJECT_FILES = {
  "/index.js": `import React, { StrictMode, Component } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import App from "./App";

class PreviewBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ minHeight: "100vh", padding: 24, background: "#141210", color: "#fafaf9", fontFamily: "system-ui" }}>
          <h1 style={{ color: "#f87171", fontSize: 18 }}>Preview error</h1>
          <pre style={{ whiteSpace: "pre-wrap", fontSize: 12, color: "#d6d3d1" }}>{String(this.state.error && this.state.error.message ? this.state.error.message : this.state.error)}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

const rootElement = document.getElementById("root");
const root = createRoot(rootElement);

root.render(
  <StrictMode>
    <PreviewBoundary>
      <App />
    </PreviewBoundary>
  </StrictMode>
);`,

  "/styles.css": `html, body, #root {
  min-height: 100%;
  margin: 0;
  padding: 0;
  background-color: #0c0a09;
  color: #f5f5f4;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
}`,

  "/public/index.html": sandpackIndexHtml('Theta Fullscreen Prototype')
};

const DEFAULT_DEPENDENCIES = {
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-scripts": "^5.0.1",
  "lucide-react": "^0.344.0",
  "clsx": "^2.1.1",
  "tailwind-merge": "^2.3.0",
  "framer-motion": "^11.2.10",
  "recharts": "^2.12.0",
  "chart.js": "^4.4.1",
  "react-chartjs-2": "^5.2.0",
  "canvas-confetti": "^1.9.2",
  "date-fns": "^3.3.1"
};

function extractDynamicDependencies(codeString) {
  const dynamicDeps = {};
  if (!codeString) return dynamicDeps;

  const importRegex = /(?:import\s+(?:[\w*\s{},]*\s+from\s+)?['"]([^'".\/][^'"]*)['"])|(?:require\(['"]([^'".\/][^'"]*)['"]\))/g;
  let match;
  while ((match = importRegex.exec(codeString)) !== null) {
    const rawPkg = match[1] || match[2];
    if (!rawPkg) continue;

    const parts = rawPkg.split('/');
    const rootPkg = rawPkg.startsWith('@') ? `${parts[0]}/${parts[1]}` : parts[0];

    if (rootPkg && !['react', 'react-dom', 'react-scripts'].includes(rootPkg)) {
      dynamicDeps[rootPkg] = 'latest';
    }
  }
  return dynamicDeps;
}

export function FullscreenAppStandalone({
  code,
  type = 'app',
  title = 'Prototype Preview',
  badgeText = 'Live Preview',
  badgeIcon: BadgeIcon = Globe,
  ownerName = null,
  onBackToApp,
  onRefresh,
  embedded = false
}) {
  const [engine, setEngine] = useState(() => (typeof window !== 'undefined' && window.crossOriginIsolated) ? 'vivari' : 'vivari');
  const [showTopBar, setShowTopBar] = useState(false);
  const [key, setKey] = useState(0);

  const dynamicDependencies = useMemo(() => {
    const extracted = extractDynamicDependencies(code);
    return {
      ...DEFAULT_DEPENDENCIES,
      ...extracted
    };
  }, [code]);

  const depKey = useMemo(() => {
    return Object.keys(dynamicDependencies).sort().join('-');
  }, [dynamicDependencies]);

  const codeHash = useMemo(() => {
    let hash = 0;
    for (let i = 0; i < (code || '').length; i++) {
      hash = ((hash << 5) - hash) + code.charCodeAt(i);
      hash |= 0;
    }
    return `${(code || '').length}_${hash}`;
  }, [code]);

  const frameHostRef = useRef(null);
  useEffect(() => {
    const host = frameHostRef.current;
    if (!host) return;
    patchSandpackIframes(host);
    const observer = new MutationObserver(() => patchSandpackIframes(host));
    observer.observe(host, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [codeHash]);

  const customTheme = {
    colors: {
      surface1: '#0c0a09',
      surface2: '#1c1917',
      surface3: '#292524',
      clickable: '#a8a29e',
      base: '#f5f5f4',
      disabled: '#57534e',
      hover: '#f59e0b',
      accent: '#f59e0b',
      error: '#f87171',
      errorSurface: '#450a0a',
      warning: '#fbbf24',
      warningSurface: '#451a03'
    },
    syntax: {
      plain: '#f5f5f4',
      comment: '#78716c',
      keyword: '#f59e0b',
      tag: '#ea580c',
      punctuation: '#a8a29e',
      definition: '#38bdf8',
      property: '#fbbf24',
      static: '#a78bfa',
      string: '#4ade80'
    },
    font: {
      body: 'system-ui, -apple-system, sans-serif',
      mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
      size: '12px',
      lineHeight: '18px'
    }
  };

  return (
    <div ref={frameHostRef} className={embedded ? "relative w-full h-full overflow-hidden bg-stone-950 text-stone-100 font-sans" : "relative w-screen h-screen overflow-hidden bg-stone-950 text-stone-100 font-sans select-none"}>
      {!embedded && (
      <div
        onMouseEnter={() => setShowTopBar(true)}
        onMouseLeave={() => setShowTopBar(false)}
        className="fixed top-0 left-0 right-0 z-50 flex flex-col items-center pointer-events-none"
      >
        {/* Invisible 16px hover trigger zone */}
        <div className="w-full h-8 pointer-events-auto cursor-default" />

        {/* Floating Slide-Down Header Bar */}
        <div
          className={`transition-all duration-300 ease-out transform pointer-events-auto ${
            showTopBar
              ? 'translate-y-0 opacity-100 shadow-2xl scale-100'
              : '-translate-y-full opacity-0 scale-95'
          } px-5 py-2.5 rounded-2xl bg-stone-950/90 dark:bg-stone-950/95 backdrop-blur-xl border border-stone-800/90 shadow-2xl flex items-center justify-between gap-6 max-w-2xl w-[92%] -mt-4`}
        >
          {/* Left: Branding & Title */}
          <div className="flex items-center gap-3">
            <div className="hover:opacity-80 transition-opacity">
              <ThetaLogo size="sm" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-xs text-white tracking-tight">{title}</span>
                <Badge variant="outline" className="text-[10px] bg-amber-500/10 text-amber-400 border-amber-500/30 py-0 font-mono flex items-center gap-1">
                  <BadgeIcon className="w-2.5 h-2.5" /> {badgeText}
                </Badge>
              </div>
              {ownerName && (
                <div className="text-[10px] text-stone-400">
                  Shared by <span className="text-amber-400 font-medium">{ownerName}</span>
                </div>
              )}
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            {type === 'app' && (
              <button
                type="button"
                onClick={() => setEngine(e => e === 'vivari' ? 'sandpack' : 'vivari')}
                className="px-2.5 py-1 rounded-xl bg-stone-900 border border-stone-800 hover:border-amber-500/50 text-[11px] font-mono text-stone-300 flex items-center gap-1.5 cursor-pointer transition-colors"
                title="Toggle runner engine"
              >
                <span className={`w-1.5 h-1.5 rounded-full ${engine === 'vivari' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                <span>{engine === 'vivari' ? '⚡ Vivari' : 'Sandpack'}</span>
              </button>
            )}

            <button
              onClick={() => {
                setKey(k => k + 1);
                if (onRefresh) onRefresh();
              }}
              className="p-1.5 rounded-xl bg-stone-900 border border-stone-800 hover:border-stone-700 text-stone-400 hover:text-white transition-colors cursor-pointer"
              title="Refresh Preview"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={onBackToApp}
              className="bg-amber-500 hover:bg-amber-600 active:scale-95 text-stone-950 font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Open in Theta Studio
            </button>
          </div>
        </div>
      </div>
      )}

      {/* Main Full-Bleed 100vw x 100vh Application Canvas */}
      <div className="w-full h-full overflow-hidden flex flex-col bg-stone-950">
        {type === 'app' ? (
          engine === 'vivari' ? (
            <VivariPreview
              code={code}
              title={title}
              onFallback={() => setEngine('sandpack')}
            />
          ) : (
            <SandpackProvider
              key={`${key}-${depKey}-${codeHash}`}
              template="react"
              theme={customTheme}
              files={{
                ...DEFAULT_PROJECT_FILES,
                "/App.js": type === 'app' ? hardenAppJs(code) : code
              }}
              customSetup={{
                dependencies: dynamicDependencies
              }}
              options={{
                autorun: true,
                autoReload: true,
                activeFile: "/App.js",
                externalResources: ["/vendor/tailwind.js"]
              }}
              style={{ width: '100%', height: '100%' }}
            >
              <SandpackPreview
                showNavigator={false}
                showOpenInCodeSandbox={false}
                showRefreshButton={false}
                showRestartButton={false}
                style={{ width: '100%', height: '100%', border: 'none', background: '#0c0a09' }}
              />
            </SandpackProvider>
          )
        ) : type === 'slides' ? (
          <div className="w-full h-full overflow-hidden">
            <SlidesPreview code={code} />
          </div>
        ) : type === 'doc' ? (
          <div className="w-full h-full overflow-auto">
            <DocPreview code={code} />
          </div>
        ) : (
          <div className="w-full h-full overflow-hidden">
            <FlowchartPreview code={code} />
          </div>
        )}
      </div>
    </div>
  );
}
