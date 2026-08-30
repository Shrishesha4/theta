import React, { useState, useEffect, useRef } from 'react';
import { sandpackIndexHtml, patchSandpackIframes } from '../../utils/sandpackRuntime';
import {
  SandpackProvider,
  SandpackLayout,
  SandpackFileExplorer,
  SandpackCodeEditor,
  SandpackPreview,
  SandpackConsole
} from '@codesandbox/sandpack-react';
import { Button, Badge } from '../ui';
import { OpenInNewTabModal } from './OpenInNewTabModal';
import { hardenAppJs } from '../../utils/hardenAppJs';
import { VivariPreview } from './VivariPreview';
import {
  Eye,
  LayoutGrid,
  Code2,
  Monitor,
  Tablet,
  Smartphone,
  Maximize2,
  Minimize2,
  RefreshCw,
  Terminal,
  FolderTree,
  ZoomIn,
  ZoomOut,
  ChevronDown,
  Check,
  Sparkles,
  Layers,
  ExternalLink,
  X
} from 'lucide-react';

const DEFAULT_PROJECT_FILES = {
  "/App.js": `import React, { useState } from "react";
import { 
  Activity, 
  Cpu, 
  Zap, 
  ShieldCheck, 
  TrendingUp, 
  Play, 
  RefreshCw,
  Layers,
  Sliders,
  Bell,
  Search,
  Users,
  Calendar,
  CheckCircle2,
  ArrowUpRight
} from "lucide-react";
import { Header } from "./components/Header";
import { MetricCard } from "./components/MetricCard";
import { NodeTable } from "./components/NodeTable";

export default function App() {
  const [isRunning, setIsRunning] = useState(false);
  const [threshold, setThreshold] = useState(85);
  const [activeNav, setActiveNav] = useState("overview");
  const [nodes, setNodes] = useState([
    { id: 1, name: "Edge Cluster Alpha", status: "Optimal", latency: "12ms", load: 42 },
    { id: 2, name: "Core Reasoner Beta", status: "Active", latency: "24ms", load: 68 },
    { id: 3, name: "Telemetry Bridge Gamma", status: "Optimal", latency: "9ms", load: 29 },
  ]);
  const [logs, setLogs] = useState([
    { id: 1, time: "04:20:00", text: "Magic Patterns prototype environment live.", type: "info" }
  ]);

  const triggerBenchmark = () => {
    setIsRunning(true);
    setLogs(prev => [
      { id: Date.now(), time: new Date().toLocaleTimeString(), text: "Executing real-time nodal benchmark...", type: "warn" },
      ...prev
    ]);

    setTimeout(() => {
      setIsRunning(false);
      setNodes(prev => prev.map(n => ({ ...n, load: Math.floor(Math.random() * 40) + 30 })));
      setLogs(prev => [
        { id: Date.now(), time: new Date().toLocaleTimeString(), text: "Benchmark complete: 100% telemetry verified.", type: "success" },
        ...prev
      ]);
    }, 900);
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 p-6 font-sans selection:bg-amber-500 selection:text-stone-950">
      <div className="max-w-5xl mx-auto space-y-6">
        <Header isRunning={isRunning} onTrigger={triggerBenchmark} />

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <MetricCard title="Avg Latency" value="14.8 ms" subtitle="Sub-second nodal sync" icon={Activity} color="text-emerald-400" />
          <MetricCard title="Security Score" value="100%" subtitle="Zero vulnerability flags" icon={ShieldCheck} color="text-amber-400" />
          <MetricCard title="Cluster Throughput" value="1.48M ops" subtitle="+18% over baseline" icon={TrendingUp} color="text-orange-400" />
        </div>

        {/* Interactive Threshold Slider */}
        <div className="bg-stone-900/80 border border-stone-800 rounded-2xl p-5 space-y-3 shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-stone-200">
              <Sliders className="w-4 h-4 text-amber-400" />
              <span>Dynamic Sensitivity Threshold</span>
            </div>
            <span className="font-mono text-xs font-bold text-amber-400">{threshold}%</span>
          </div>
          <input
            type="range"
            min="10"
            max="100"
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="w-full h-2 bg-stone-950 rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
        </div>

        {/* Compute Nodes Table */}
        <NodeTable nodes={nodes} />

        {/* Live System Log Drawer */}
        <div className="bg-stone-900/60 border border-stone-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-stone-400 font-bold">
            <span className="flex items-center gap-1.5 text-stone-300">
              <Zap className="w-3.5 h-3.5 text-amber-400" /> Live Event Stream
            </span>
            <button onClick={() => setLogs([])} className="text-[11px] hover:text-stone-200 text-stone-500 cursor-pointer">
              Clear Logs
            </button>
          </div>

          <div className="bg-stone-950 border border-stone-800/80 rounded-xl p-3 h-32 overflow-y-auto space-y-1.5 font-mono text-xs">
            {logs.map(log => (
              <div key={log.id} className="flex items-start gap-2">
                <span className="text-stone-500 select-none">[{log.time}]</span>
                <span className={log.type === "success" ? "text-emerald-400" : log.type === "warn" ? "text-amber-400" : "text-stone-300"}>
                  {log.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}`,

  "/components/Header.js": `import React from "react";
import { Cpu, Play, RefreshCw } from "lucide-react";

export function Header({ isRunning, onTrigger }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-stone-800">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-lg shadow-amber-500/10">
          <Cpu className="w-6 h-6" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-black text-white tracking-tight">Theta Prototype Studio</h1>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/40">
              Real React Filesystem
            </span>
          </div>
          <p className="text-xs text-stone-400">Modular component architecture with live NPM bundling</p>
        </div>
      </div>

      <button
        onClick={onTrigger}
        disabled={isRunning}
        className="bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-stone-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 transition-all active:scale-95 shadow-md shadow-amber-950/30 cursor-pointer"
      >
        {isRunning ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
        <span>{isRunning ? "Benchmarking..." : "Simulate Workflow"}</span>
      </button>
    </header>
  );
}`,

  "/components/MetricCard.js": `import React from "react";

export function MetricCard({ title, value, subtitle, icon: Icon, color = "text-amber-400" }) {
  return (
    <div className="bg-stone-900/90 border border-stone-800 p-5 rounded-2xl space-y-1 hover:border-amber-500/40 transition-colors">
      <div className="flex items-center justify-between text-xs text-stone-400">
        <span>{title}</span>
        {Icon && <Icon className={\`w-4 h-4 \${color}\`} />}
      </div>
      <div className={\`text-2xl font-black \${color}\`}>{value}</div>
      <div className="text-[11px] text-stone-500">{subtitle}</div>
    </div>
  );
}`,

  "/components/NodeTable.js": `import React from "react";
import { Layers } from "lucide-react";

export function NodeTable({ nodes }) {
  return (
    <div className="bg-stone-900/80 border border-stone-800 rounded-2xl overflow-hidden">
      <div className="px-6 py-4 border-b border-stone-800 flex items-center justify-between">
        <h2 className="text-sm font-bold text-white flex items-center gap-2">
          <Layers className="w-4 h-4 text-amber-400" /> Distributed Compute Nodes
        </h2>
        <span className="text-xs text-stone-400 font-mono">{nodes.length} Nodes Active</span>
      </div>

      <div className="divide-y divide-stone-800/60">
        {nodes.map(node => (
          <div key={node.id} className="px-6 py-3.5 flex items-center justify-between hover:bg-stone-800/40 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <div>
                <div className="text-xs font-bold text-stone-200">{node.name}</div>
                <div className="text-[11px] text-stone-500">Latency: {node.latency}</div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-32 bg-stone-950 rounded-full h-2 overflow-hidden border border-stone-800">
                <div className="bg-amber-500 h-full rounded-full transition-all duration-500" style={{ width: \`\${node.load}%\` }} />
              </div>
              <span className="text-xs font-mono text-stone-400 w-10 text-right">{node.load}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}`,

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

  "/public/index.html": sandpackIndexHtml('Theta Sandpack React')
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

  // Match ES module import syntax: import ... from "pkg" or import "pkg"
  const importRegex = /(?:import\s+(?:[\w*\s{},]*\s+from\s+)?['"]([^'".\/][^'"]*)['"])|(?:require\(['"]([^'".\/][^'"]*)['"]\))/g;
  let match;
  while ((match = importRegex.exec(codeString)) !== null) {
    const rawPkg = match[1] || match[2];
    if (!rawPkg) continue;

    const parts = rawPkg.split('/');
    const rootPkg = rawPkg.startsWith('@') ? `${parts[0]}/${parts[1]}` : parts[0];

    // Don't override pinned core react packages
    if (rootPkg && !['react', 'react-dom', 'react-scripts'].includes(rootPkg)) {
      dynamicDeps[rootPkg] = 'latest';
    }
  }
  return dynamicDeps;
}

export function AppPreview({ code, onCodeChange, sandboxId = null, title = 'New Prototype', type = 'app' }) {
  const [engine, setEngine] = useState(() => (typeof window !== 'undefined' && window.crossOriginIsolated) ? 'vivari' : 'vivari');
  const [viewMode, setViewMode] = useState('preview'); // 'preview' | 'screens' | 'code'
  const [viewport, setViewport] = useState('responsive'); // 'responsive' | 'desktop' | 'tablet' | 'mobile'
  const [zoom, setZoom] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showFileTree, setShowFileTree] = useState(true);
  const [showConsole, setShowConsole] = useState(false);
  const [openTabModal, setOpenTabModal] = useState(false);
  const [key, setKey] = useState(0);

  // Viewport container sizing
  const getViewportClass = () => {
    switch (viewport) {
      case 'desktop':
        return 'w-[1024px] h-[680px] shadow-2xl rounded-2xl border border-stone-300 dark:border-stone-800';
      case 'tablet':
        return 'w-[768px] h-[720px] shadow-2xl rounded-2xl border border-stone-300 dark:border-stone-800';
      case 'mobile':
        return 'w-[375px] h-[667px] shadow-2xl rounded-3xl border border-stone-300 dark:border-stone-800';
      case 'responsive':
      default:
        return 'w-full h-full';
    }
  };

  const customTheme = {
    colors: {
      surface1: '#12100e',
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

  const projectFiles = React.useMemo(() => {
    if (!code || !code.trim()) return DEFAULT_PROJECT_FILES;
    const trimmed = code.trim();
    if (
      trimmed.startsWith('graph ') ||
      trimmed.startsWith('sequenceDiagram') ||
      trimmed.startsWith('flowchart') ||
      trimmed.startsWith('classDiagram') ||
      trimmed.startsWith('# ') ||
      trimmed.startsWith('{"title"') ||
      trimmed.startsWith('{"slides"')
    ) {
      return DEFAULT_PROJECT_FILES;
    }
    return {
      ...DEFAULT_PROJECT_FILES,
      "/App.js": hardenAppJs(code)
    };
  }, [code]);

  const dynamicDependencies = React.useMemo(() => {
    const extracted = extractDynamicDependencies(code);
    return {
      ...DEFAULT_DEPENDENCIES,
      ...extracted
    };
  }, [code]);

  const depKey = React.useMemo(() => {
    return Object.keys(dynamicDependencies).sort().join('-');
  }, [dynamicDependencies]);

  // Code version hash to ensure Sandpack updates the preview iframe whenever code changes
  const codeHash = React.useMemo(() => {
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

  return (
    <div ref={frameHostRef} className={`flex flex-col h-full w-full bg-stone-100/70 dark:bg-[#100d0b] relative overflow-hidden ${isFullscreen ? 'fixed inset-0 z-50 p-4 bg-stone-950' : ''}`}>
      <SandpackProvider
        key={`${key}-${depKey}-${codeHash}`}
        template="react"
        theme={customTheme}
        files={projectFiles}
        customSetup={{
          dependencies: dynamicDependencies
        }}
        className="flex-1 min-w-0 h-full w-full"
        style={{ height: '100%', width: '100%', flex: 1, minWidth: 0 }}
        options={{
          recompileMode: "delayed",
          recompileDelay: 300,
          autorun: true,
          autoReload: true,
          activeFile: "/App.js",
          visibleFiles: ["/App.js", "/components/Header.js", "/components/MetricCard.js", "/components/NodeTable.js", "/styles.css"],
          externalResources: ["/vendor/tailwind.js"]
        }}
      >
        {/* Magic Patterns Inspired Canvas Header Toolbar */}
        <div className="flex items-center justify-between px-3 py-2 border-b border-stone-200/90 dark:border-stone-800/80 bg-white/90 dark:bg-stone-950/80 backdrop-blur-md shrink-0">
          {/* Left: View Mode Pills (Preview | Screens | Code) & Active File */}
          <div className="flex items-center gap-2.5">
            <div className="flex items-center bg-stone-100 dark:bg-stone-900 p-0.5 rounded-xl border border-stone-200/80 dark:border-stone-800 text-xs">
              <button
                type="button"
                onClick={() => setViewMode('preview')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                  viewMode === 'preview'
                    ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-white shadow-sm font-bold'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                <Eye className="w-3.5 h-3.5" /> Preview
              </button>
              <button
                type="button"
                onClick={() => setViewMode('screens')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                  viewMode === 'screens'
                    ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-white shadow-sm font-bold'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" /> Screens
              </button>
              <button
                type="button"
                onClick={() => setViewMode('code')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                  viewMode === 'code'
                    ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-white shadow-sm font-bold'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" /> Code
              </button>
            </div>

            {/* Active File indicator */}
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-[11px] font-mono text-stone-600 dark:text-stone-400">
              <span>/App.js</span>
            </div>

            {/* Engine Selector */}
            <button
              type="button"
              onClick={() => setEngine(e => e === 'vivari' ? 'sandpack' : 'vivari')}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-stone-200/80 dark:border-stone-800 bg-stone-100 dark:bg-stone-900 text-[11px] font-mono text-stone-700 dark:text-stone-300 hover:border-amber-500/50 transition-colors cursor-pointer"
              title="Click to toggle sandbox execution engine (Vivari vs Sandpack)"
            >
              <span className={`w-1.5 h-1.5 rounded-full ${engine === 'vivari' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              <span className="font-semibold">{engine === 'vivari' ? '⚡ Vivari' : 'Sandpack'}</span>
            </button>
          </div>

          {/* Right: Viewport Sizing, Zoom, and Tools */}
          <div className="flex items-center gap-2">
            {/* Viewport dropdown / toggle */}
            {viewMode !== 'code' && (
              <div className="flex items-center bg-stone-100 dark:bg-stone-900 p-0.5 rounded-xl border border-stone-200 dark:border-stone-800">
                <button
                  type="button"
                  onClick={() => setViewport('responsive')}
                  className={`px-2.5 py-1 text-[11px] rounded-lg font-medium cursor-pointer ${viewport === 'responsive' ? 'bg-white dark:bg-stone-800 text-amber-500 font-bold shadow-sm' : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'}`}
                >
                  Responsive
                </button>
                <button
                  type="button"
                  onClick={() => setViewport('desktop')}
                  className={`p-1 rounded-lg cursor-pointer ${viewport === 'desktop' ? 'bg-white dark:bg-stone-800 text-amber-500 shadow-sm' : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'}`}
                  title="Desktop (1024px)"
                >
                  <Monitor className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewport('tablet')}
                  className={`p-1 rounded-lg cursor-pointer ${viewport === 'tablet' ? 'bg-white dark:bg-stone-800 text-amber-500 shadow-sm' : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'}`}
                  title="Tablet (768px)"
                >
                  <Tablet className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewport('mobile')}
                  className={`p-1 rounded-lg cursor-pointer ${viewport === 'mobile' ? 'bg-white dark:bg-stone-800 text-amber-500 shadow-sm' : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'}`}
                  title="Mobile (375px)"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Toggle Console */}
            <Button
              variant={showConsole ? 'default' : 'ghost'}
              size="xs"
              onClick={() => setShowConsole(prev => !prev)}
              className={`gap-1.5 text-xs h-7 px-2.5 font-mono ${
                showConsole
                  ? 'bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold shadow-md'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
              }`}
              title={showConsole ? "Hide DevTools Console" : "Show DevTools Console"}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline text-[11px]">Console</span>
            </Button>

            {/* Reload Sandbox */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setKey(k => k + 1)}
              className="h-7 w-7 rounded-lg"
              title="Hot-Reload Sandbox"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </Button>

            {/* Open in New Tab Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setOpenTabModal(true)}
              className="h-7 w-7 rounded-lg text-stone-400 hover:text-amber-400 hover:bg-stone-200 dark:hover:bg-stone-800 transition-colors"
              title="Open in New Tab (Public or Private)"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        {/* Canvas Body + Bottom Docked Console */}
        <div className="flex-1 flex flex-col overflow-hidden w-full h-full relative">
          {/* Main Stage Viewports */}
          <div className="flex-1 flex overflow-hidden w-full h-full relative">
            {viewMode === 'code' ? (
              /* Multi-File Code Editor View */
              <SandpackLayout style={{ border: 'none', borderRadius: 0, height: '100%', width: '100%' }}>
                <SandpackFileExplorer
                  style={{
                    height: '100%',
                    width: '210px',
                    borderRight: '1px solid #26211d',
                    backgroundColor: '#0c0a09'
                  }}
                />
                <SandpackCodeEditor
                  showTabs={true}
                  showLineNumbers={true}
                  showInlineErrors={true}
                  wrapContent={true}
                  closableTabs={false}
                  style={{
                    height: '100%',
                    flex: 1,
                    minWidth: '320px',
                    borderRight: '1px solid #26211d',
                    backgroundColor: '#120f0e'
                  }}
                />
                <div className="flex-1 flex flex-col h-full bg-stone-950 p-3 overflow-hidden">
                  <div className="w-full h-full rounded-2xl overflow-hidden shadow-2xl border border-stone-800 bg-stone-950 flex flex-col">
                    <SandpackPreview
                      showNavigator={false}
                      showOpenInCodeSandbox={false}
                      showRefreshButton={true}
                      style={{ height: '100%', width: '100%', flex: 1 }}
                    />
                  </div>
                </div>
              </SandpackLayout>
            ) : viewMode === 'screens' ? (
              /* Multi-Device Screen QA Grid */
              <div className="flex-1 overflow-auto p-6 flex items-start justify-center gap-8 bg-stone-200/50 dark:bg-stone-950/60">
                {/* Mobile Screen Card */}
                <div className="flex flex-col items-center gap-2 shrink-0">
                  <span className="text-xs font-bold text-stone-500 flex items-center gap-1">
                    <Smartphone className="w-3.5 h-3.5" /> Mobile (375px)
                  </span>
                  <div className="w-[375px] h-[667px] rounded-3xl overflow-hidden shadow-2xl border-4 border-stone-800 bg-stone-950">
                    <SandpackPreview
                      showNavigator={false}
                      showOpenInCodeSandbox={false}
                      showRefreshButton={false}
                      showRestartButton={false}
                      style={{ height: '100%', width: '100%' }}
                    />
                  </div>
                </div>

                {/* Tablet Screen Card */}
                <div className="flex flex-col items-center gap-2 shrink-0">
                  <span className="text-xs font-bold text-stone-500 flex items-center gap-1">
                    <Tablet className="w-3.5 h-3.5" /> Tablet (768px)
                  </span>
                  <div className="w-[768px] h-[667px] rounded-2xl overflow-hidden shadow-2xl border-4 border-stone-800 bg-stone-950">
                    <SandpackPreview
                      showNavigator={false}
                      showOpenInCodeSandbox={false}
                      showRefreshButton={false}
                      showRestartButton={false}
                      style={{ height: '100%', width: '100%' }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              /* Magic Patterns Center Stage Preview */
              <div className="flex-1 overflow-auto p-4 md:p-8 flex items-center justify-center bg-stone-200/40 dark:bg-stone-900/40">
                <div className={`transition-all duration-300 overflow-hidden flex flex-col bg-stone-950 ${getViewportClass()}`}>
                  <div className="w-full h-full flex flex-col overflow-hidden bg-stone-950">
                    {engine === 'vivari' ? (
                      <VivariPreview
                        code={code}
                        title={title}
                        onFallback={() => setEngine('sandpack')}
                        showTerminal={showConsole}
                        onToggleTerminal={() => setShowConsole(prev => !prev)}
                      />
                    ) : (
                      <SandpackPreview
                        showNavigator={false}
                        showOpenInCodeSandbox={false}
                        showRefreshButton={true}
                        showRestartButton={true}
                        style={{ height: '100%', width: '100%', flex: 1 }}
                      />
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Docked DevTools Console Drawer */}
          {showConsole && (
            <div className="h-52 border-t border-stone-200 dark:border-stone-800 bg-stone-900 dark:bg-stone-950 flex flex-col shrink-0 z-20 shadow-2xl animate-fadeIn">
              {/* Console Header Bar */}
              <div className="px-3 py-1.5 bg-stone-100 dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between shrink-0 text-xs">
                <div className="flex items-center gap-2">
                  <Terminal className="w-3.5 h-3.5 text-amber-500" />
                  <span className="font-bold text-stone-900 dark:text-stone-100 font-mono text-[11px]">Sandpack DevTools Console</span>
                  <Badge variant="outline" className="text-[9px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 py-0 font-mono">
                    Live Stream
                  </Badge>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowConsole(false)}
                    className="text-stone-500 hover:text-stone-900 dark:hover:text-white p-1 rounded-lg hover:bg-stone-200 dark:hover:bg-stone-800 transition-colors cursor-pointer"
                    title="Close Console"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Console Log Stream */}
              <div className="flex-1 overflow-hidden relative bg-[#0c0a09]">
                <SandpackConsole
                  resetOnPreviewRestart={false}
                  showHeader={false}
                  maxHeight={170}
                  style={{ height: '100%', width: '100%', backgroundColor: '#0c0a09' }}
                />
              </div>
            </div>
          )}
        </div>
      </SandpackProvider>

      {/* Open In New Tab Modal (Public vs Private) */}
      <OpenInNewTabModal
        isOpen={openTabModal}
        onClose={() => setOpenTabModal(false)}
        sandboxId={sandboxId}
        title={title}
        code={code}
        type={type}
      />
    </div>
  );
}
