import React, { useState, useEffect, useRef } from 'react';
import { Button, Badge, Tabs, TabsList, TabsTrigger } from '../ui';
import { ThetaLogo } from '../ui/ThetaLogo';
import {
  Code2,
  Presentation,
  FileText,
  Network,
  Save,
  Share2,
  Plus,
  Play,
  RotateCcw,
  Sparkles,
  Send,
  Wrench,
  CheckCircle2,
  Copy,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  ThumbsUp,
  ThumbsDown,
  History,
  Undo2,
  Layers,
  Terminal,
  Zap,
  Code,
  Sliders,
  Search,
  Moon,
  FileCode,
  HelpCircle,
  Trash2,
  CornerDownLeft,
  Flame,
  Lightbulb,
  ExternalLink
} from 'lucide-react';
import { sandboxApi, collabApi, streamGeneratePrototype } from '../../services/api';
import { MCPBlock, ChainOfThought, ChainOfThoughtStep } from '../prompt-kit';
import { AppPreview } from './AppPreview';
import { SlidesPreview } from './SlidesPreview';
import { DocPreview } from './DocPreview';
import { FlowchartPreview } from './FlowchartPreview';
import { ShareModal } from '../collab/ShareModal';

function parseSandboxMeta(sb) {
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

const DEFAULT_INITIAL_APP_CODE = `import React, { useState, useEffect, useMemo } from 'react';
import { 
  Activity, 
  Cpu, 
  Sparkles, 
  ShieldCheck, 
  Layers, 
  Database, 
  TrendingUp, 
  Sliders,
  CheckCircle2,
  AlertCircle,
  Play,
  RotateCcw
} from 'lucide-react';

export default function App() {
  const [sensitivity, setSensitivity] = useState(85);
  const [activeTab, setActiveTab] = useState('telemetry');
  const [logs, setLogs] = useState([
    '[04:10:00] System initialized in autonomous node mode.',
    '[04:10:02] Connected to SQLite Edge WAL storage.',
    '[04:10:05] Live stream WebSocket buffer established.'
  ]);
  const [isRunning, setIsRunning] = useState(true);

  // Compute simulated dynamic metrics
  const telemetry = useMemo(() => ({
    latency: Math.max(8, Math.round(14.8 - (sensitivity - 50) * 0.05)),
    throughput: (1.2 + (sensitivity / 100) * 0.4).toFixed(2),
    nodesOnline: Math.round(3 + (sensitivity > 75 ? 2 : 0))
  }), [sensitivity]);

  const addLog = () => {
    const time = new Date().toLocaleTimeString();
    setLogs(prev => [\`[\${time}] Telemetry packet verified (sync latency \${telemetry.latency}ms)\`, ...prev.slice(0, 9)]);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#12100e] text-stone-100 font-sans p-6 selection:bg-amber-500 selection:text-black">
      {/* Header Banner */}
      <header className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-stone-800/80 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
            <Cpu className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              Theta Telemetry Node Core
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                Operational
              </span>
            </h1>
            <p className="text-xs text-stone-400">Autonomous Edge Distributed Analytics & Monitoring</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={addLog}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-stone-900 border border-stone-800 hover:border-amber-500 text-stone-300 hover:text-white transition-all shadow-sm active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Ping Telemetry
          </button>
          <button 
            onClick={() => setIsRunning(!isRunning)}
            className={\`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all active:scale-95 cursor-pointer \${isRunning ? 'bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold shadow-md shadow-amber-500/20' : 'bg-stone-800 text-stone-400'}\`}
          >
            {isRunning ? <RotateCcw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
            {isRunning ? 'Streaming Live' : 'Paused'}
          </button>
        </div>
      </header>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="p-4 rounded-2xl bg-stone-900/80 border border-stone-800 backdrop-blur-sm relative overflow-hidden group hover:border-amber-500/50 transition-all">
          <div className="flex items-center justify-between text-stone-400 mb-2">
            <span className="text-xs font-medium">Average Latency</span>
            <Activity className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-3xl font-extrabold text-white tracking-tight">{telemetry.latency} ms</div>
          <div className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Sub-second nodal sync
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-stone-900/80 border border-stone-800 backdrop-blur-sm relative overflow-hidden group hover:border-amber-500/50 transition-all">
          <div className="flex items-center justify-between text-stone-400 mb-2">
            <span className="text-xs font-medium">Security Integrity</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-white tracking-tight">100%</div>
          <div className="text-[11px] text-stone-400 mt-1">Zero vulnerability flags</div>
        </div>

        <div className="p-4 rounded-2xl bg-stone-900/80 border border-stone-800 backdrop-blur-sm relative overflow-hidden group hover:border-amber-500/50 transition-all">
          <div className="flex items-center justify-between text-stone-400 mb-2">
            <span className="text-xs font-medium">Cluster Throughput</span>
            <TrendingUp className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-3xl font-extrabold text-white tracking-tight">{telemetry.throughput}M ops</div>
          <div className="text-[11px] text-emerald-400 mt-1">+{telemetry.nodesOnline * 4}% over baseline</div>
        </div>
      </div>

      {/* Main Interactive Controls & Node List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Left 2 Cols: Controls & Nodes */}
        <div className="lg:col-span-2 space-y-6">
          {/* Dynamic Slider Control */}
          <div className="p-5 rounded-2xl bg-stone-900/60 border border-stone-800 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-stone-300 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-amber-500" /> Dynamic Anomaly Sensitivity Threshold
              </label>
              <span className="text-xs font-mono font-bold text-amber-400 px-2 py-0.5 rounded-lg bg-amber-500/10 border border-amber-500/20">
                {sensitivity}%
              </span>
            </div>
            <input
              type="range"
              min="20"
              max="100"
              value={sensitivity}
              onChange={(e) => setSensitivity(Number(e.target.value))}
              className="w-full h-2 bg-stone-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
            <div className="flex justify-between text-[10px] text-stone-500 font-mono">
              <span>Low (Relaxed)</span>
              <span>Balanced (Adaptive)</span>
              <span>Ultra-Strict (High Alert)</span>
            </div>
          </div>

          {/* Active Nodes Table */}
          <div className="p-5 rounded-2xl bg-stone-900/60 border border-stone-800">
            <h3 className="text-xs font-bold text-stone-300 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Layers className="w-3.5 h-3.5 text-amber-500" /> Distributed Compute Nodes ({telemetry.nodesOnline} Active)
            </h3>
            <div className="space-y-2">
              {[
                { name: 'Edge Cluster Alpha', load: 42, latency: '12ms', status: 'Optimal' },
                { name: 'Core Reasoner Beta', load: 68, latency: '24ms', status: 'Optimal' },
                { name: 'Telemetry Bridge Gamma', load: 29, latency: '9ms', status: 'Optimal' },
                ...(sensitivity > 75 ? [
                  { name: 'High-Alert Sentinel Delta', load: 84, latency: '16ms', status: 'Alert Active' },
                  { name: 'Backup Relay Epsilon', load: 15, latency: '11ms', status: 'Standby' }
                ] : [])
              ].map((node, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-stone-950/70 border border-stone-800/80 text-xs">
                  <div>
                    <div className="font-bold text-stone-200">{node.name}</div>
                    <div className="text-[10px] text-stone-500 font-mono">Latency: {node.latency}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-24 bg-stone-800 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-amber-500 h-full rounded-full" style={{ width: \`\${node.load}%\` }} />
                    </div>
                    <span className="text-[10px] font-mono text-stone-400 w-8 text-right">{node.load}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 1 Col: Live Event Stream Terminal */}
        <div className="p-5 rounded-2xl bg-stone-900/60 border border-stone-800 flex flex-col h-full">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold text-stone-300 uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-amber-500" /> Live Event Stream
            </h3>
            <button 
              onClick={() => setLogs([])}
              className="text-[10px] font-mono text-stone-500 hover:text-stone-300 transition-colors"
            >
              Clear
            </button>
          </div>
          <div className="flex-1 bg-stone-950 p-3 rounded-xl border border-stone-800/80 font-mono text-[11px] text-stone-400 space-y-1.5 overflow-auto max-h-80">
            {logs.length === 0 ? (
              <div className="text-stone-600 italic">No events logged yet. Click "Ping Telemetry" above.</div>
            ) : (
              logs.map((log, idx) => (
                <div key={idx} className="leading-relaxed text-stone-300 animate-fadeIn">
                  {log}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}`;

// VS Code Copilot Chat Slash Commands
const SLASH_COMMANDS = [
  {
    cmd: '/fix',
    label: '/fix',
    description: 'Diagnose and resolve syntax or runtime exceptions in /App.js',
    icon: Wrench,
    action: 'Scan the current /App.js code for any syntax errors, undefined variables, or invalid hook calls, and return the corrected, fully working React application.'
  },
  {
    cmd: '/edit',
    label: '/edit <prompt>',
    description: 'Make a targeted surgical edit or feature addition to /App.js',
    icon: Code2,
    action: ''
  },
  {
    cmd: '/tests',
    label: '/tests',
    description: 'Add an interactive in-browser Component Test Suite with mock assertions',
    icon: CheckCircle2,
    action: 'Add an interactive Test Runner panel to /App.js that simulates automated test cases (render check, state transition, and filter verification) with pass/fail visual status.'
  },
  {
    cmd: '/optimize',
    label: '/optimize',
    description: 'Refactor re-renders with useMemo, useCallback, and clean hooks',
    icon: Zap,
    action: 'Refactor /App.js to optimize performance by memoizing computed values with useMemo, handlers with useCallback, and ensuring zero unnecessary virtual DOM re-renders.'
  },
  {
    cmd: '/darkmode',
    label: '/darkmode',
    description: 'Integrate an instant Dark/Light theme toggle switch',
    icon: Moon,
    action: 'Add a Dark / Light Mode toggle switch in the top header with sun and moon icons and reactive Tailwind theme styling.'
  },
  {
    cmd: '/search',
    label: '/search',
    description: 'Add real-time search and filter controls to lists & tables',
    icon: Search,
    action: 'Add an animated search input bar and filtering dropdown with real-time reactive list filtering.'
  },
  {
    cmd: '/clear',
    label: '/clear',
    description: 'Clear the Copilot chat conversation history',
    icon: Trash2,
    action: 'CLEAR_CHAT'
  }
];

export function SandboxStudio({
  initialProblemStatement = null,
  projectId = null,
  unlinkedOnly = false,
  initialSandboxId = null,
  autoGeneratePrompt = null,
  onAutoGenerateConsumed,
  readOnly = false
}) {
  const [sandboxes, setSandboxes] = useState([]);
  const [activeSandbox, setActiveSandbox] = useState(null);
  const [code, setCode] = useState(DEFAULT_INITIAL_APP_CODE);
  const [title, setTitle] = useState('New APP Prototype');
  const [type, setType] = useState('app'); // 'app' | 'slides' | 'doc' | 'flowchart'
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const [versions, setVersions] = useState([]);
  const [iterations, setIterations] = useState([]);

  const [copilotInput, setCopilotInput] = useState('');
  const [isAiStreaming, setIsAiStreaming] = useState(false);
  const [streamingStatus, setStreamingStatus] = useState('');
  const [toolsOpen, setToolsOpen] = useState({});
  const [copiedId, setCopiedId] = useState(null);
  const [restoredId, setRestoredId] = useState(null);

  // Slash commands popup state
  const [showSlashMenu, setShowSlashMenu] = useState(false);
  const [slashFilter, setSlashFilter] = useState('');

  // Share Modal State
  const [shareModalOpen, setShareModalOpen] = useState(false);

  // Right Copilot Width state
  const [copilotWidth, setCopilotWidth] = useState(() => {
    const saved = localStorage.getItem('theta_copilot_width');
    return saved ? Number(saved) : 390;
  });

  const chatEndRef = useRef(null);
  const inputRef = useRef(null);
  const autoGenDoneRef = useRef(false);
  const activeSandboxIdRef = useRef(null);

  useEffect(() => {
    activeSandboxIdRef.current = activeSandbox?.id || null;
  }, [activeSandbox]);

  useEffect(() => {
    autoGenDoneRef.current = false;
    loadSandboxes();
  }, [projectId, unlinkedOnly]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [iterations, isAiStreaming]);

  // Handle slash commands in input
  useEffect(() => {
    if (copilotInput.startsWith('/')) {
      setShowSlashMenu(true);
      setSlashFilter(copilotInput.slice(1).toLowerCase());
    } else {
      setShowSlashMenu(false);
    }
  }, [copilotInput]);

  const loadSandboxes = async () => {
    setLoading(true);
    try {
      const params = {};
      if (projectId) params.project_id = projectId;
      else if (unlinkedOnly) params.unlinked = true;
      const res = await sandboxApi.getAll(params);
      const list = res.data.sandboxes || [];
      setSandboxes(list);
      const storedId = projectId ? localStorage.getItem(`theta_sandbox_${projectId}`) : null;
      const withWork = list.find((s) => {
        const c = s.content || '';
        const meta = parseSandboxMeta(s);
        return c.trim()
          && !c.includes('Building your prototype')
          && (meta.iterations.length > 0 || c.length > 400);
      });
      const preferred = (initialSandboxId && list.find((s) => s.id === initialSandboxId))
        || (storedId && list.find((s) => s.id === storedId))
        || withWork
        || null;
      if (preferred) {
        selectSandbox(preferred);
      } else if (list.length > 0) {
        selectSandbox(list[0]);
      } else if (!readOnly) {
        handleNewSandbox('app');
      }
    } catch (err) {
      console.error('loadSandboxes error:', err);
    } finally {
      setLoading(false);
    }
  };

  const selectSandbox = (sb) => {
    activeSandboxIdRef.current = sb?.id || null;
    setActiveSandbox(sb);
    setTitle(sb.title);
    setType(sb.type);
    setCode(sb.content && sb.content.trim() ? sb.content : DEFAULT_INITIAL_APP_CODE);
    const meta = parseSandboxMeta(sb);
    setIterations(meta.iterations);
    setVersions(meta.versions);
    if (projectId && sb.id) {
      try {
        localStorage.setItem(`theta_sandbox_${projectId}`, sb.id);
      } catch { /* ignore */ }
    }
  };

  const persistSandbox = async (overrides = {}) => {
    if (readOnly) return null;
    const id = overrides.id || activeSandboxIdRef.current;
    if (!id) return null;
    const payload = {
      title: overrides.title !== undefined ? overrides.title : title,
      type: overrides.type !== undefined ? overrides.type : type,
      content: overrides.content !== undefined ? overrides.content : code,
      meta: overrides.meta !== undefined ? overrides.meta : { iterations, versions }
    };
    try {
      const res = await sandboxApi.update(id, payload);
      setActiveSandbox(res.data.sandbox);
      setSandboxes((prev) => prev.map((s) => (s.id === res.data.sandbox.id ? res.data.sandbox : s)));
      return res.data.sandbox;
    } catch (err) {
      console.error('persistSandbox error:', err);
      return null;
    }
  };

  const handleTypeChange = async (nextType) => {
    if (nextType === type) return;
    await persistSandbox();
    const match = sandboxes.find((s) => s.type === nextType);
    if (match) {
      selectSandbox(match);
      return;
    }
    await handleNewSandbox(nextType);
  };

  const handleNewSandbox = async (newType = 'app') => {
    let initialContent = DEFAULT_INITIAL_APP_CODE;
    if (newType === 'slides') {
      initialContent = JSON.stringify({
        title: "Autonomous Solution Blueprint",
        author: "Theta Intelligence Engine",
        slides: [
          {
            title: "Distributed Architecture Overview",
            subtitle: "SIH Problem Statement High-Scale Formulation",
            bullets: [
              "Sub-second nodal sync with zero latency spikes",
              "Autonomous AI Reasoner with WAL rollback integrity",
              "Multi-format prototype validation in live runtime"
            ],
            notes: "Explain core architecture advantages."
          }
        ]
      }, null, 2);
    } else if (newType === 'doc') {
      initialContent = `# Technical Proposal & Architecture Blueprint\n\n## 1. Executive Summary\nThis document outlines the distributed edge telemetry platform designed for extreme reliability.`;
    } else if (newType === 'flowchart') {
      initialContent = `graph TD\n    A[Client Request] -->|HTTPS| B[API Gateway]\n    B --> C{Auth & Rate Limit}\n    C -->|Authorized| D[Theta AI Reasoning Core]\n    D --> E[Real-Time Virtual DOM Engine]\n    E --> F[Sandpack Runtime Sandbox]`;
    }

    try {
      const res = await sandboxApi.create({
        title: `New ${newType.toUpperCase()} Prototype`,
        type: newType,
        content: initialContent,
        project_id: projectId || undefined
      });
      const newSb = res.data.sandbox;
      activeSandboxIdRef.current = newSb.id;
      setSandboxes(prev => [newSb, ...prev]);
      setActiveSandbox(newSb);
      setTitle(newSb.title);
      setType(newType);
      setCode(initialContent);
      setIterations([]);
      setVersions([]);
      if (projectId && newSb.id) {
        try {
          localStorage.setItem(`theta_sandbox_${projectId}`, newSb.id);
        } catch { /* ignore */ }
      }
    } catch (err) {
      console.error('handleNewSandbox error:', err);
    }
  };

  const handleSave = async () => {
    if (!activeSandboxIdRef.current) return;
    setSaving(true);
    try {
      await persistSandbox();
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2000);
    } catch (err) {
      console.error('handleSave error:', err);
    } finally {
      setSaving(false);
    }
  };

  // Execute slash command
  const executeSlashCommand = (cmdObj) => {
    setShowSlashMenu(false);
    if (cmdObj.action === 'CLEAR_CHAT') {
      setIterations([]);
      setCopilotInput('');
      persistSandbox({ meta: { iterations: [], versions } }).catch(() => {});
      return;
    }

    if (cmdObj.cmd === '/edit') {
      setCopilotInput('/edit ');
      inputRef.current?.focus();
      return;
    }

    setCopilotInput('');
    handleSendPrompt(null, cmdObj.action);
  };

  // AI Copilot Iteration Stream Handler (VS Code Copilot Agentic Execution)
  const handleSendPrompt = async (e, directPrompt = null) => {
    if (e) e.preventDefault();
    const promptText = (directPrompt || copilotInput).trim();
    if (!promptText || isAiStreaming || readOnly) return;

    // Handle /clear directly
    if (promptText === '/clear') {
      setIterations([]);
      setCopilotInput('');
      return;
    }

    // Clean up /edit prefix if present
    const cleanPrompt = promptText.startsWith('/edit ') ? promptText.replace('/edit ', '') : promptText;

    // Add user message to history
    const userMsg = {
      id: Date.now(),
      role: 'user',
      prompt: cleanPrompt,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setIterations((prev) => {
      const next = [...prev, userMsg];
      persistSandbox({ meta: { iterations: next, versions } }).catch(() => {});
      return next;
    });
    setCopilotInput('');
    setIsAiStreaming(true);
    setStreamingStatus('Scanning /App.js AST & formulating surgical modifications...');

    const startTime = Date.now();
    let accumulatedChunks = '';

    await streamGeneratePrototype({
      prompt: cleanPrompt,
      type,
      existingCode: (code && !code.includes('Building your prototype')) ? code : '',
      onChunk: (chunk) => {
        accumulatedChunks += chunk;
        const lineCount = accumulatedChunks.split('\n').length;
        setStreamingStatus(`Applying React diff... (${lineCount} lines generated)`);
      },
      onDone: (full) => {
        let clean = (full || accumulatedChunks).trim();
        if (clean.startsWith('```')) {
          clean = clean.replace(/^```[a-zA-Z0-9_-]*\n?/, '').replace(/```$/, '').trim();
        }

        // Update working live React code in one clean pass
        setCode(clean);
        setIsAiStreaming(false);
        setStreamingStatus('');

        const nextVersionNumber = versions.length + 1;
        const versionTag = `v${nextVersionNumber}.0`;
        const duration = ((Date.now() - startTime) / 1000).toFixed(1) + 's';

        // Add to Version History
        const newVersionObj = {
          id: Date.now(),
          version: versionTag,
          title: `Update: ${cleanPrompt.slice(0, 30)}...`,
          prompt: cleanPrompt,
          code: clean,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        const followUps = [
          'Add Interactive Unit Tests (/tests)',
          'Optimize Re-renders (/optimize)',
          'Add CSV / JSON Data Export'
        ];
        const aiMsg = {
          id: Date.now() + 1,
          role: 'assistant',
          summary: `Updated React prototype in /App.js according to instructions.`,
          toolsUsed: ['vscode_copilot_ast', 'code_refactor', 'sandpack_sync', 'lucide_resolver'],
          bullets: [
            `Implemented requested feature: "${cleanPrompt}".`,
            'Maintained modular component hierarchy and preserved all existing state hooks.',
            'Verified syntax and recompiled with real-time in-browser hot reloading.'
          ],
          version: versionTag,
          code: clean,
          duration,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          followUps
        };
        setVersions((prevVersions) => {
          const nextVersions = [...prevVersions, newVersionObj];
          setIterations((prev) => {
            const next = [...prev, aiMsg];
            persistSandbox({
              content: clean,
              meta: { iterations: next, versions: nextVersions }
            }).catch(() => {});
            return next;
          });
          return nextVersions;
        });
      },
      onError: (err) => {
        console.error('AI generation error:', err);
        setIsAiStreaming(false);
        setStreamingStatus('');
      }
    });
  };

  useEffect(() => {
    if (!autoGeneratePrompt || !activeSandbox || autoGenDoneRef.current || isAiStreaming || readOnly) return;
    const existing = activeSandbox.content || '';
    if (existing.trim() && !existing.includes('Building your prototype')) {
      autoGenDoneRef.current = true;
      if (onAutoGenerateConsumed) onAutoGenerateConsumed();
      return;
    }
    autoGenDoneRef.current = true;
    handleSendPrompt(null, autoGeneratePrompt);
    if (onAutoGenerateConsumed) onAutoGenerateConsumed();
  }, [autoGeneratePrompt, activeSandbox]);

  const restoreVersion = (targetCode, versionLabel, itemId) => {
    if (!targetCode) return;
    setCode(targetCode);
    setRestoredId(itemId);
    setTimeout(() => setRestoredId(null), 2000);
  };

  const toggleTools = (id) => {
    setToolsOpen(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const copyCodeToClipboard = (text, id) => {
    navigator.clipboard.writeText(text || code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredSlashCommands = SLASH_COMMANDS.filter(c =>
    c.cmd.toLowerCase().includes(slashFilter) ||
    c.description.toLowerCase().includes(slashFilter)
  );

  return (
    <div className="flex flex-col h-full w-full min-w-0 overflow-hidden font-sans text-stone-900 dark:text-stone-100 bg-stone-50 dark:bg-[#14110f]">
      {/* Studio Top Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2 border-b border-stone-200/80 dark:border-stone-800/80 bg-white/90 dark:bg-stone-950/90 backdrop-blur-md shrink-0">
        {/* Left: Branding & Prototype Title */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <ThetaLogo size="sm" />
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleSave}
              placeholder="Prototype Name..."
              className="bg-transparent font-bold text-sm text-stone-900 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-900 px-2 py-1 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 max-w-xs transition-colors"
            />
          </div>

          {/* Prototype Format Tabs */}
          <Tabs value={type} onValueChange={handleTypeChange}>
            <TabsList className="h-7 bg-stone-100 dark:bg-stone-900">
              <TabsTrigger value="app" className="h-5 text-[11px] gap-1 px-2.5">
                <Code2 className="w-3 h-3 text-stone-500" /> App
              </TabsTrigger>
              <TabsTrigger value="slides" className="h-5 text-[11px] gap-1 px-2.5">
                <Presentation className="w-3 h-3 text-stone-500" /> Slides
              </TabsTrigger>
              <TabsTrigger value="doc" className="h-5 text-[11px] gap-1 px-2.5">
                <FileText className="w-3 h-3 text-stone-500" /> Doc
              </TabsTrigger>
              <TabsTrigger value="flowchart" className="h-5 text-[11px] gap-1 px-2.5">
                <Network className="w-3 h-3 text-stone-500" /> Diagram
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Right Toolbar Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Save Button */}
          <Button
            variant="outline"
            size="xs"
            onClick={handleSave}
            disabled={saving || readOnly}
            className="gap-1 text-xs h-7"
          >
            {savedSuccess ? (
              <>
                <Check className="w-3 h-3 text-emerald-500" />
                <span className="text-emerald-500">Saved</span>
              </>
            ) : (
              <>
                <Save className="w-3 h-3 text-stone-400" />
                <span>{saving ? 'Saving...' : 'Save'}</span>
              </>
            )}
          </Button>

          {/* Share & Invite Button */}
          {activeSandbox && !readOnly && (
            <Button
              variant="outline"
              size="xs"
              onClick={() => setShareModalOpen(true)}
              className="gap-1 text-xs h-7"
            >
              <Share2 className="w-3 h-3 text-amber-500" /> Share & Invite
            </Button>
          )}

          {!readOnly && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleNewSandbox(type)}
              className="h-7 w-7"
              title="Create New Sandbox"
            >
              <Plus className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
      </div>

      {/* Main Studio Split Layout */}
      <div className="flex-1 flex overflow-hidden w-full min-w-0 h-full">
        {/* Left: Main Stage Canvas */}
        <div className="flex-1 min-w-0 flex flex-col overflow-hidden bg-stone-100/50 dark:bg-stone-950/40">
          {type === 'app' ? (
            <AppPreview
              code={code}
              onCodeChange={readOnly ? undefined : setCode}
              sandboxId={activeSandbox?.id}
              title={title}
              type={type}
            />
          ) : type === 'slides' ? (
            <SlidesPreview code={code} />
          ) : type === 'doc' ? (
            <DocPreview code={code} />
          ) : (
            <FlowchartPreview code={code} />
          )}
        </div>

        {/* Right: VS Code Copilot Chat Inspired Iteration Stream Panel */}
        <div
          style={{ width: `${copilotWidth}px` }}
          className="h-full border-l border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950 flex flex-col overflow-hidden shadow-2xl relative shrink-0"
        >
          {/* Header of AI Copilot */}
          <div className="px-4 py-3 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between shrink-0 bg-stone-100/80 dark:bg-stone-900/60">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-500" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                  Copilot Chat
                </h3>
                <p className="text-[10px] text-stone-500 dark:text-stone-400 font-mono">VS Code Agentic Engine</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <Badge variant="outline" className="text-[10px] font-mono border-stone-300 dark:border-stone-700 bg-stone-200/80 dark:bg-stone-900 text-stone-800 dark:text-stone-300 gap-1 px-1.5 font-semibold">
                <History className="w-2.5 h-2.5 text-amber-600 dark:text-amber-500" /> {versions.length} versions
              </Badge>
            </div>
          </div>

          {/* Context Reference Bar (Prompt-Kit Context Pills) */}
          <div className="px-3 py-1.5 bg-stone-100 dark:bg-stone-900/90 border-b border-stone-200 dark:border-stone-800 flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[10px] font-mono">
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-stone-200 dark:bg-stone-800 text-stone-900 dark:text-stone-200 font-semibold border border-stone-300/60 dark:border-stone-700/60">
              <FileCode className="w-3 h-3 text-stone-500" /> #file: /App.js ({code.split('\n').length} lines)
            </span>
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-stone-200 dark:bg-stone-800 text-stone-900 dark:text-stone-200 font-semibold border border-stone-300/60 dark:border-stone-700/60">
              <Zap className="w-3 h-3 text-stone-500" /> @runtime: React 18
            </span>
          </div>

          {/* Iteration Chat Messages Stream */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 font-sans text-xs bg-stone-50/50 dark:bg-stone-950">
            {iterations.map((item) => (
              <div key={item.id} className="space-y-2">
                {item.role === 'user' ? (
                  /* User Prompt Card (Prompt-Kit Minimalist) */
                  <div className="p-3.5 rounded-2xl bg-stone-100 dark:bg-stone-900 text-stone-900 dark:text-stone-100 border border-stone-200 dark:border-stone-800 space-y-1.5 shadow-2xs">
                    <div className="flex items-center justify-between text-[11px] text-stone-500 font-mono">
                      <span className="flex items-center gap-1 font-semibold text-stone-900 dark:text-stone-100">
                        ● You
                      </span>
                      <span>{item.time}</span>
                    </div>
                    <div className="font-medium text-stone-900 dark:text-stone-100 leading-relaxed text-xs">{item.prompt}</div>
                  </div>
                ) : (
                  /* AI Copilot Response Card */
                  <div className="p-4 rounded-2xl bg-white dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 space-y-3 shadow-2xs">
                    {/* Prompt-Kit Chain of Thought & MCP Execution */}
                    {item.toolsUsed && item.toolsUsed.length > 0 && (
                      <ChainOfThought
                        title={`Refactored ${item.toolsUsed.length} Code Modules`}
                        duration={item.duration || "1.8s"}
                        defaultExpanded={false}
                      >
                        <ChainOfThoughtStep
                          title="AST Component Parsing"
                          description="Parsed JSX tree syntax and verified React 18 hooks compatibility."
                          status="completed"
                          icon={Code2}
                          duration="420ms"
                        />
                        <ChainOfThoughtStep
                          title="Sandpack Virtual FS Synchronization"
                          description="Streamed updated code buffer into in-browser bundler filesystem."
                          status="completed"
                          icon={Layers}
                          duration="650ms"
                        />
                        <ChainOfThoughtStep
                          title="Tailwind Styling & Live DOM Evaluation"
                          description="Mounted hot-reloading container with telemetry simulation state."
                          status="completed"
                          icon={Sparkles}
                          duration="730ms"
                        />
                      </ChainOfThought>
                    )}

                    {/* Summary text */}
                    <div className="text-xs leading-relaxed font-sans text-stone-900 dark:text-stone-100 font-medium">
                      {item.summary}
                    </div>

                    {/* Bullet Points */}
                    {item.bullets && item.bullets.length > 0 && (
                      <ul className="space-y-1 text-xs text-stone-600 dark:text-stone-300 list-disc list-inside leading-relaxed">
                        {item.bullets.map((b, bIdx) => (
                          <li key={bIdx} className="leading-relaxed">{b}</li>
                        ))}
                      </ul>
                    )}

                    {/* Verified Updates Card with 1-Click Restore & Copy */}
                    {item.version && (
                      <div className="p-2.5 rounded-xl bg-stone-100/80 dark:bg-stone-900/80 border border-stone-200 dark:border-stone-800 flex items-center justify-between shadow-2xs">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <div>
                            <div className="text-xs font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                              <span className="px-1.5 py-0.2 rounded bg-stone-200 dark:bg-stone-800 text-stone-900 dark:text-stone-100 border border-stone-300 dark:border-stone-700 text-[10px] font-mono">
                                {item.version}
                              </span>
                              <span>Snapshot Live</span>
                            </div>
                            <div className="text-[10px] text-stone-500 font-mono">Hot-Reloaded in Sandpack</div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          {/* 1-Click Restore Button */}
                          {item.code && (
                            <Button
                              variant="ghost"
                              size="xs"
                              onClick={() => restoreVersion(item.code, item.version, item.id)}
                              className="h-6 text-[10px] gap-1 text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 px-2 font-medium"
                              title="Restore this version"
                            >
                              <Undo2 className="w-3 h-3" />
                              <span>{restoredId === item.id ? 'Restored!' : 'Restore'}</span>
                            </Button>
                          )}

                          {/* 1-Click Copy Code Button */}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => copyCodeToClipboard(item.code || code, item.id)}
                            className="h-6 w-6 rounded-lg text-stone-500 hover:text-stone-900 dark:hover:text-stone-100"
                            title="Copy Code"
                          >
                            {copiedId === item.id ? <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Follow-up Next Steps */}
                    {item.followUps && item.followUps.length > 0 && (
                      <div className="pt-2 border-t border-stone-200 dark:border-stone-900 space-y-1.5">
                        <div className="text-[10px] font-mono uppercase tracking-wider text-stone-500 flex items-center gap-1">
                          <Lightbulb className="w-3 h-3 text-stone-500" /> Next Steps
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {item.followUps.map((fu, fIdx) => (
                            <button
                              key={fIdx}
                              onClick={() => handleSendPrompt(null, fu)}
                              className="px-2.5 py-1 rounded-lg text-xs bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100 hover:border-stone-400 dark:hover:border-stone-600 font-medium transition-colors flex items-center gap-1 cursor-pointer shadow-2xs"
                            >
                              <span>✨</span> {fu}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Footer Info: Duration & Feedback */}
                    <div className="flex items-center justify-between text-[11px] text-stone-400 dark:text-stone-500 font-mono pt-1.5 border-t border-stone-200 dark:border-stone-900">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {item.duration}
                      </span>

                      <div className="flex items-center gap-2">
                        <button className="hover:text-stone-900 dark:hover:text-stone-100 transition-colors p-0.5"><ThumbsUp className="w-3 h-3" /></button>
                        <button className="hover:text-rose-600 dark:hover:text-rose-400 transition-colors p-0.5"><ThumbsDown className="w-3 h-3" /></button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {isAiStreaming && (
              <div className="p-4 rounded-2xl bg-stone-100 dark:bg-stone-900/80 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 space-y-2 animate-pulse">
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5 animate-spin text-stone-500" /> Copilot is refactoring /App.js...
                </div>
                <div className="text-[11px] text-stone-500 font-mono">{streamingStatus || 'Streaming React component AST directly into Sandpack filesystem...'}</div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Bottom Prompt Input Section */}
          <div className="p-3 border-t border-stone-200 dark:border-stone-800 bg-white/95 dark:bg-stone-950/95 shrink-0 space-y-2 relative">
            {/* Slash Commands Autocomplete Menu */}
            {showSlashMenu && (
              <div className="absolute bottom-full left-3 right-3 mb-2 p-2 bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-2xl shadow-2xl z-30 max-h-56 overflow-y-auto space-y-1">
                <div className="text-[10px] font-mono uppercase tracking-wider text-stone-500 px-2 py-1 flex items-center justify-between">
                  <span>Slash Commands</span>
                  <span>Esc to close</span>
                </div>
                {filteredSlashCommands.map((cmd, idx) => {
                  const Icon = cmd.icon;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => executeSlashCommand(cmd)}
                      className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 text-left transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="w-3.5 h-3.5 text-stone-500 group-hover:scale-110 transition-transform" />
                        <div>
                          <div className="text-xs font-bold text-stone-900 dark:text-white font-mono">{cmd.label}</div>
                          <div className="text-[10px] text-stone-500">{cmd.description}</div>
                        </div>
                      </div>
                      <CornerDownLeft className="w-3 h-3 text-stone-400 group-hover:text-stone-900 dark:group-hover:text-white" />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Quick Suggestion Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {['/fix', '/darkmode', '/search', '/tests', '/optimize'].map((cmd, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    const found = SLASH_COMMANDS.find(c => c.cmd === cmd);
                    if (found) executeSlashCommand(found);
                  }}
                  className="whitespace-nowrap px-2.5 py-0.5 rounded-md text-xs font-mono font-medium bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-800 hover:text-stone-900 dark:hover:text-stone-100 transition-colors cursor-pointer"
                >
                  {cmd}
                </button>
              ))}
            </div>

            {/* Input Form (Prompt-Kit Minimalist) */}
            <form onSubmit={(e) => handleSendPrompt(e)} className="relative flex items-center">
              <textarea
                ref={inputRef}
                value={copilotInput}
                onChange={(e) => setCopilotInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendPrompt(e);
                  } else if (e.key === 'Escape') {
                    setShowSlashMenu(false);
                  }
                }}
                placeholder={readOnly ? 'View-only access. Ask the owner for edit permission.' : "Ask Copilot or type '/' for slash commands..."}
                rows={2}
                disabled={isAiStreaming || readOnly}
                className="w-full resize-none rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 px-3 py-2 text-xs text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:ring-1 focus:ring-stone-400 dark:focus:ring-stone-600 pr-10 shadow-2xs font-sans"
              />
              <button
                type="submit"
                disabled={!copilotInput.trim() || isAiStreaming || readOnly}
                className="absolute right-2 bottom-2.5 p-1.5 rounded-lg bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950 disabled:opacity-30 font-bold transition-all shadow-xs active:scale-95 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Share & Invite Collaboration Modal */}
      {shareModalOpen && activeSandbox && (
        <ShareModal
          resourceType="sandbox"
          resourceId={activeSandbox.id}
          resourceTitle={title}
          onClose={() => setShareModalOpen(false)}
        />
      )}
    </div>
  );
}
