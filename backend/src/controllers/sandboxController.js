import { randomUUID } from 'crypto';
import db from '../config/database.js';
import { callOpenRouterStream } from '../services/openRouterService.js';
import { injectImagesIntoCode, injectImagesIntoMarkdown, IMAGE_CODE_INSTRUCTION } from '../services/imageService.js';
import { hardenAppJs } from '../utils/hardenAppJs.js';
import { accessDenied, getSandboxAccess, resolveProjectAccess } from '../utils/projectAccess.js';

// Default templates for instant on-the-fly prototypes (Magic Patterns React Runtime)
const DEFAULT_TEMPLATES = {
  app: `import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Cpu, 
  Zap, 
  ShieldCheck, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  Play, 
  RefreshCw,
  Layers,
  Sparkles,
  BarChart3,
  Sliders
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [isRunning, setIsRunning] = useState(false);
  const [threshold, setThreshold] = useState(85);
  const [nodes, setNodes] = useState([
    { id: 1, name: 'Edge Cluster Alpha', status: 'Optimal', latency: '12ms', load: 42 },
    { id: 2, name: 'Core Reasoner Beta', status: 'Active', latency: '24ms', load: 68 },
    { id: 3, name: 'Telemetry Bridge Gamma', status: 'Optimal', latency: '9ms', load: 29 },
  ]);
  const [logs, setLogs] = useState([
    { id: 1, time: '04:10:00', text: 'System initialized in autonomous mode.', type: 'info' }
  ]);

  const triggerBenchmark = () => {
    setIsRunning(true);
    setLogs(prev => [
      { id: Date.now(), time: new Date().toLocaleTimeString(), text: 'Executing multi-node throughput stress test...', type: 'warn' },
      ...prev
    ]);

    setTimeout(() => {
      setIsRunning(false);
      setNodes(prev => prev.map(n => ({ ...n, load: Math.floor(Math.random() * 40) + 30 })));
      setLogs(prev => [
        { id: Date.now(), time: new Date().toLocaleTimeString(), text: 'Benchmark completed: 99.98% reliability score achieved.', type: 'success' },
        ...prev
      ]);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 p-6 font-sans selection:bg-amber-500 selection:text-stone-950">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-stone-800">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-lg shadow-amber-500/10">
              <Cpu className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black text-white tracking-tight">Theta React Component Canvas</h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/40">
                  React 18 Live Runtime
                </span>
              </div>
              <p className="text-xs text-stone-400">Magic Patterns style sandbox with Virtual DOM execution</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={triggerBenchmark}
              disabled={isRunning}
              className="bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-stone-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 transition-all active:scale-95 shadow-md shadow-amber-950/30 cursor-pointer"
            >
              {isRunning ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isRunning ? 'Benchmarking...' : 'Simulate Workflow'}</span>
            </button>
          </div>
        </header>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-stone-900/90 border border-stone-800 p-5 rounded-2xl space-y-1 hover:border-amber-500/40 transition-colors">
            <div className="flex items-center justify-between text-xs text-stone-400">
              <span>Avg Latency</span>
              <Activity className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-emerald-400">14.8 ms</div>
            <div className="text-[11px] text-stone-500">Sub-second nodal sync</div>
          </div>

          <div className="bg-stone-900/90 border border-stone-800 p-5 rounded-2xl space-y-1 hover:border-amber-500/40 transition-colors">
            <div className="flex items-center justify-between text-xs text-stone-400">
              <span>Security Integrity</span>
              <ShieldCheck className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-black text-amber-400">100%</div>
            <div className="text-[11px] text-stone-500">Zero vulnerability flags</div>
          </div>

          <div className="bg-stone-900/90 border border-stone-800 p-5 rounded-2xl space-y-1 hover:border-amber-500/40 transition-colors">
            <div className="flex items-center justify-between text-xs text-stone-400">
              <span>Cluster Throughput</span>
              <TrendingUp className="w-4 h-4 text-orange-400" />
            </div>
            <div className="text-2xl font-black text-orange-400">1.48M ops</div>
            <div className="text-[11px] text-stone-500">+18% over baseline</div>
          </div>
        </div>

        {/* Threshold Slider Control */}
        <div className="bg-stone-900/80 border border-stone-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-stone-200">
              <Sliders className="w-4 h-4 text-amber-400" />
              <span>Dynamic Anomaly Sensitivity Threshold</span>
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

        {/* Active Nodes Table */}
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

        {/* Real-Time Event Log */}
        <div className="bg-stone-900/60 border border-stone-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-stone-400 font-bold">
            <span className="flex items-center gap-1.5 text-stone-300">
              <Zap className="w-3.5 h-3.5 text-amber-400" /> Live Virtual DOM Event Stream
            </span>
            <button onClick={() => setLogs([])} className="text-[11px] hover:text-stone-200 text-stone-500 cursor-pointer">
              Clear Logs
            </button>
          </div>

          <div className="bg-stone-950 border border-stone-800/80 rounded-xl p-3 h-32 overflow-y-auto space-y-1.5 font-mono text-xs">
            {logs.map(log => (
              <div key={log.id} className="flex items-start gap-2">
                <span className="text-stone-500 select-none">[{log.time}]</span>
                <span className={log.type === 'success' ? 'text-emerald-400' : log.type === 'warn' ? 'text-amber-400' : 'text-stone-300'}>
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

  slides: JSON.stringify({
    title: "Autonomous Solution Architecture",
    author: "Theta Engineering Team",
    slides: [
      {
        title: "Executive Problem & Strategic Vision",
        subtitle: "Solving high-scale bottlenecks through distributed intelligence",
        bullets: [
          "Identified core inefficiency in real-time telemetry pipelines",
          "Automated anomaly mitigation reducing downtime by 85%",
          "Target architectural baseline with seamless ministry integration"
        ],
        notes: "Present the core motivation and highlight direct stakeholder impact."
      },
      {
        title: "System Architecture & Tech Stack",
        subtitle: "High-throughput, fault-tolerant distributed pipeline",
        bullets: [
          "Frontend: React 18 + Tailwind CSS + ReUI / Bits UI components",
          "Backend: Node.js / Express microservices + SQLite / PostgreSQL WAL",
          "AI Inference: Multi-LLM reasoning engine with real-time web search",
          "Containerization: Alpine Docker runtime with sub-second cold starts"
        ],
        notes: "Emphasize architectural resilience and lightweight container footprint."
      },
      {
        title: "Novelty, Impact & Execution Roadmap",
        subtitle: "Key differentiation and milestone delivery",
        bullets: [
          "Phase 1: Dataset ingestion and edge preprocessing pipeline",
          "Phase 2: Real-time autonomous recommendation engine",
          "Phase 3: Security audits, rate-limiting & enterprise dashboard rollout"
        ],
        notes: "Conclude with confidence on execution velocity and measurable impact."
      }
    ]
  }, null, 2),

  doc: `# Technical Proposal & Architecture Blueprint

## 1. Executive Summary
This document provides a comprehensive technical blueprint designed to address the critical bottlenecks in distributed data processing. The proposed system combines autonomous AI reasoning with resilient edge microservices.

---

## 2. Problem Statement & Root Cause Analysis
- **Latency Overheads**: Legacy sequential pipelines incur significant queuing delay during peak telemetry spikes.
- **Data Heterogeneity**: Inconsistent payload schemas from multi-source nodal sensors lead to frequent ingestion exceptions.
- **Auditability**: Lack of tamper-evident logging hampers automated compliance verification.

---

## 3. Proposed Architecture
\`\`\`
[Edge Sensors / Users] ──> [API Gateway (Rate Limited)] ──> [Processing Cluster]
                                                                  │
                                   ┌──────────────────────────────┴──────────────────────────────┐
                                   ▼                                                             ▼
                        [Autonomous AI Reasoner]                                       [SQLite / Postgres WAL]
\`\`\`

### Core Components:
1. **API Gateway**: Provides JWT authentication, request validation, and DDoS throttling.
2. **Autonomous Reasoning Engine**: Parses problem vectors and generates actionable mitigations in real-time.
3. **Multi-Format Sandbox Engine**: Enables engineers to test on-the-fly prototypes, slides, and flowcharts collaboratively.

---

## 4. Key Metrics & Impact
| Metric | Baseline | Proposed Solution | Improvement |
| :--- | :--- | :--- | :--- |
| Ingestion Latency | 450 ms | 18 ms | **96% Reduction** |
| Fault Recovery | 12 mins | < 2 secs | **Autonomous Rollback** |
| Prototype Velocity | 3 days | < 5 mins | **Instant AI Sandbox** |
`,

  flowchart: `graph TD
    A[Client / Sensor Ingestion] -->|HTTPS / WSS| B[API Gateway]
    B --> C{Authentication & Authz}
    C -->|Valid Token| D[Theta Execution Core]
    C -->|Unauthorized| E[401 Access Denied]
    
    D --> F[AI Strategy Engine]
    D --> G[(SQLite WAL Database)]
    D --> H[Multi-Format Sandbox Sandbox]
    
    F -->|Inference Stream| I[Live Collaboration WebSocket]
    H -->|Hot Reload Preview| J[Interactive Iframe / Slides / Docs]
    
    style A fill:#f59e0b,stroke:#d97706,stroke-width:2px,color:#1c1917
    style D fill:#d97706,stroke:#b45309,stroke-width:2px,color:#ffffff
    style F fill:#ea580c,stroke:#c2410c,stroke-width:2px,color:#ffffff
    style H fill:#f59e0b,stroke:#d97706,stroke-width:2px,color:#1c1917
`
};

export function getSandboxes(req, res) {
  try {
    const { project_id, unlinked } = req.query;

    if (project_id) {
      const access = resolveProjectAccess(req.user.id, project_id);
      const denied = accessDenied(access);
      if (denied) return res.status(denied.status).json({ error: denied.message });

      const sandboxes = db.prepare(`
        SELECT s.*,
               (SELECT COUNT(*) FROM collaborations c WHERE c.resource_id = s.id) as collab_count
        FROM sandboxes s
        WHERE s.project_id = ?
        ORDER BY s.updated_at DESC
      `).all(project_id);
      return res.json({ sandboxes });
    }

    let query = `
      SELECT s.*,
             (SELECT COUNT(*) FROM collaborations c WHERE c.resource_id = s.id) as collab_count
      FROM sandboxes s
      WHERE s.user_id = ?
    `;
    const params = [req.user.id];

    if (unlinked === 'true' || unlinked === '1') {
      query += ' AND s.project_id IS NULL';
    }

    query += ' ORDER BY s.updated_at DESC';
    const sandboxes = db.prepare(query).all(...params);

    res.json({ sandboxes });
  } catch (err) {
    console.error('getSandboxes error:', err);
    res.status(500).json({ error: 'Failed to retrieve sandboxes.' });
  }
}

export function createSandbox(req, res) {
  const { title, type = 'app', content, meta, project_id } = req.body;
  const id = randomUUID();
  const share_token = randomUUID().replace(/-/g, '').slice(0, 16);

  const initialContent = content || DEFAULT_TEMPLATES[type] || DEFAULT_TEMPLATES.app;
  const initialTitle = title || `New ${type.toUpperCase()} Prototype`;

  try {
    if (project_id) {
      const access = resolveProjectAccess(req.user.id, project_id);
      const denied = accessDenied(access, { minPermission: 'edit' });
      if (denied) return res.status(denied.status).json({ error: denied.message });
      db.prepare('UPDATE projects SET updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(project_id);
    }

    db.prepare(`
      INSERT INTO sandboxes (id, user_id, title, type, content, meta, is_public, share_token, project_id)
      VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)
    `).run(id, req.user.id, initialTitle, type, initialContent, meta ? JSON.stringify(meta) : null, share_token, project_id || null);

    const sandbox = db.prepare('SELECT * FROM sandboxes WHERE id = ?').get(id);
    res.status(201).json({ sandbox });
  } catch (err) {
    console.error('createSandbox error:', err);
    res.status(500).json({ error: 'Failed to create sandbox.' });
  }
}

export function getSandbox(req, res) {
  const { id } = req.params;
  try {
    const gate = getSandboxAccess(req.user.id, id);
    if (gate.error) return res.status(gate.error.status).json({ error: gate.error.message });
    const sandbox = gate.sandbox;

    res.json({ sandbox });
  } catch (err) {
    console.error('getSandbox error:', err);
    res.status(500).json({ error: 'Failed to retrieve sandbox.' });
  }
}

export function updateSandbox(req, res) {
  const { id } = req.params;
  const { title, content, meta, is_public, type } = req.body;

  try {
    const gate = getSandboxAccess(req.user.id, id);
    if (gate.error) return res.status(gate.error.status).json({ error: gate.error.message });
    if (gate.permission !== 'edit') {
      return res.status(403).json({ error: 'You have view-only access to this project.' });
    }
    const existing = gate.sandbox;

    const updatedTitle = title !== undefined ? title : existing.title;
    const updatedContent = content !== undefined ? content : existing.content;
    const updatedMeta = meta !== undefined ? (typeof meta === 'string' ? meta : JSON.stringify(meta)) : existing.meta;
    const updatedPublic = is_public !== undefined ? (is_public ? 1 : 0) : existing.is_public;
    const updatedType = type !== undefined ? type : existing.type;

    db.prepare(`
      UPDATE sandboxes
      SET title = ?, content = ?, meta = ?, is_public = ?, type = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(updatedTitle, updatedContent, updatedMeta, updatedPublic, updatedType, id);

    const updated = db.prepare('SELECT * FROM sandboxes WHERE id = ?').get(id);
    res.json({ sandbox: updated });
  } catch (err) {
    console.error('updateSandbox error:', err);
    res.status(500).json({ error: 'Failed to update sandbox.' });
  }
}

export function deleteSandbox(req, res) {
  const { id } = req.params;
  try {
    const gate = getSandboxAccess(req.user.id, id);
    if (gate.error) return res.status(gate.error.status).json({ error: gate.error.message });
    if (gate.permission !== 'edit') {
      return res.status(403).json({ error: 'You have view-only access to this project.' });
    }
    const result = db.prepare('DELETE FROM sandboxes WHERE id = ?').run(id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Sandbox not found.' });
    }
    res.json({ message: 'Sandbox removed successfully.' });
  } catch (err) {
    console.error('deleteSandbox error:', err);
    res.status(500).json({ error: 'Failed to delete sandbox.' });
  }
}

// Stream AI Prototype generation directly into the sandbox (Magic Patterns React engine)
export async function streamPrototypeGeneration({
  apiKey,
  billingUserId,
  prompt,
  type = 'app',
  existingCode = '',
  model = 'openai/gpt-4o',
  session_ids,
  chat_context,
  persistSandboxId,
  sessionOwnerId,
  res
}) {
  if (!prompt || !prompt.trim()) {
    if (!res.headersSent) res.status(400).json({ error: 'Prompt is required for AI prototype generation.' });
    return;
  }

  let extraContext = (chat_context || '').trim();
  if (Array.isArray(session_ids) && session_ids.length > 0) {
    const chunks = [];
    for (const sessionId of session_ids) {
      let session;
      if (sessionOwnerId) {
        session = db.prepare('SELECT id, title FROM chat_sessions WHERE id = ? AND user_id = ?').get(sessionId, sessionOwnerId);
      } else {
        session = db.prepare('SELECT id, title FROM chat_sessions WHERE id = ?').get(sessionId);
      }
      if (!session) continue;
      const messages = db.prepare('SELECT role, content FROM chat_messages WHERE session_id = ? ORDER BY created_at ASC').all(sessionId);
      if (messages.length === 0) continue;
      chunks.push(`--- ${session.title} ---\n` + messages.map((m) => `${m.role}: ${m.content}`).join('\n'));
    }
    extraContext = [extraContext, chunks.join('\n\n')].filter(Boolean).join('\n\n').slice(0, 14000);
  }
  const contextBlock = extraContext ? `<brainstorm_context>\n${extraContext}\n</brainstorm_context>\n\n` : '';

  let systemPrompt = '';
  let userMessage = '';

  if (type === 'app') {
    systemPrompt = `You are an elite Autonomous AI Frontend Software Engineer (like Cursor / Cline / Magic Patterns).
You are editing a live React 18 application in /App.js with real-time in-browser compilation.

YOUR CORE OBJECTIVE:
Given the current /App.js file and the user's change request, produce the complete, updated /App.js file that accurately implements the user's instructions while preserving all existing functionality, layouts, state, and styling.

RULES:
1. OUTPUT RAW CODE ONLY. Zero conversational filler, zero explanations, zero greetings or summaries.
2. DO NOT use markdown code blocks (\`\`\`jsx or \`\`\`). Start immediately with the first import line.
3. Import React and all needed hooks: \`import React, { useState, useEffect, useMemo, useRef } from "react";\`.
4. Import Lucide React icons cleanly: \`import { Sun, Moon, Search, Activity, Cpu, Sparkles, Filter, Plus, Trash2, CheckCircle2, AlertCircle, RefreshCw, BarChart2, Shield } from "lucide-react";\`.
5. Export a single default React component: \`export default function App() { ... }\`.
6. Style with Tailwind CSS classes using modern stone/amber/emerald dark mode aesthetics (bg-[#12100e], bg-stone-900, border-stone-800, text-white, text-stone-300, accent-amber-500).
7. Ensure all variables, handlers, state, and props are fully defined so the code runs without runtime errors.
8. Never call .join, .map, or .filter on a value unless it is initialized as an array (use \`Array.isArray(x) ? x : []\`). Provide default mock data objects so nested fields like analyticsData.upcomingSkills always exist.
${IMAGE_CODE_INSTRUCTION}`;

    if (existingCode && existingCode.trim().length > 30) {
      userMessage = `${contextBlock}<current_file path="/App.js">\n${existingCode}\n</current_file>\n\n<user_instruction>\n${prompt.trim()}\n</user_instruction>\n\nApply the user instruction directly into /App.js and return the complete updated file content:`;
    } else {
      userMessage = `${contextBlock}<user_instruction>\n${prompt.trim()}\n</user_instruction>\n\nGenerate the complete, functional React 18 /App.js component:`;
    }
  } else if (type === 'slides') {
    systemPrompt = `You are an expert presentation designer. Output a raw, valid JSON presentation object matching:
{"title": "Title", "author": "Team", "slides": [{"title": "Slide 1", "subtitle": "Subtitle", "bullets": ["Key Point 1", "Key Point 2"], "notes": "Speaker notes", "image": "theta-image:optional visual prompt"}]}
If a slide needs a visual, put a theta-image prompt in the image field. Output ONLY the raw JSON without markdown code fences or conversational text.`;
    userMessage = extraContext ? `${extraContext}\n\n${prompt.trim()}` : prompt.trim();
  } else if (type === 'doc') {
    systemPrompt = `You are a technical proposal architect. Output pure, rich Markdown with bold headings, tables, bullet points, and code snippets. Output ONLY markdown text.
If the document needs a figure or illustration, include {{IMAGE: detailed visual prompt}} on its own line.`;
    userMessage = extraContext ? `${extraContext}\n\n${prompt.trim()}` : prompt.trim();
  } else {
    systemPrompt = `You are a systems diagram architect. Output pure Mermaid.js markup (e.g. starting with "graph TD" or "sequenceDiagram"). Output ONLY the raw Mermaid diagram syntax.`;
    userMessage = extraContext ? `${extraContext}\n\n${prompt.trim()}` : prompt.trim();
  }

  await callOpenRouterStream({
    apiKey,
    model,
    systemPrompt,
    messages: [{ role: 'user', content: userMessage }],
    webSearch: false,
    res,
    onComplete: async ({ fullText, usage, writeStatus }) => {
      let contentOut = fullText;
      try {
        if (type === 'app' || type === 'slides') {
          contentOut = await injectImagesIntoCode({
            code: fullText,
            userPrompt: prompt,
            apiKey,
            writeStatus
          });
        } else if (type === 'doc') {
          contentOut = await injectImagesIntoMarkdown({
            text: fullText,
            userMessage: prompt,
            apiKey,
            writeStatus
          });
        }
      } catch (imgErr) {
        console.error('Sandbox image inject error:', imgErr.message);
      }
      if (type === 'app') {
        contentOut = hardenAppJs(contentOut);
      }

      if (billingUserId) {
        db.prepare(`
          UPDATE users
          SET prompt_tokens = prompt_tokens + ?,
              completion_tokens = completion_tokens + ?,
              total_tokens = total_tokens + ?
          WHERE id = ?
        `).run(usage.prompt_tokens, usage.completion_tokens, usage.total_tokens, billingUserId);

        const logId = randomUUID();
        db.prepare(`
          INSERT INTO token_logs (id, user_id, model, prompt_tokens, completion_tokens, total_tokens)
          VALUES (?, ?, ?, ?, ?, ?)
        `).run(logId, billingUserId, model, usage.prompt_tokens, usage.completion_tokens, usage.total_tokens);
      }

      if (persistSandboxId) {
        db.prepare(`
          UPDATE sandboxes SET content = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
        `).run(contentOut, persistSandboxId);
      }

      return { fullText: contentOut };
    }
  });
}

export async function generateWithAI(req, res) {
  const { prompt, type = 'app', existingCode = '', model = 'openai/gpt-4o', session_ids, chat_context } = req.body;

  if (!prompt || !prompt.trim()) {
    return res.status(400).json({ error: 'Prompt is required for AI prototype generation.' });
  }

  const user = db.prepare('SELECT openrouter_api_key FROM users WHERE id = ?').get(req.user.id);

  try {
    await streamPrototypeGeneration({
      apiKey: user?.openrouter_api_key,
      billingUserId: req.user.id,
      prompt,
      type,
      existingCode,
      model,
      session_ids,
      chat_context,
      sessionOwnerId: req.user.id,
      res
    });
  } catch (err) {
    console.error('generateWithAI error:', err.message);
    if (!res.headersSent) {
      res.status(500).json({ error: err.message });
    }
  }
}
