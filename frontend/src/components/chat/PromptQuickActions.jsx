import React from 'react';
import { Sparkles, FileText, Cpu, Search, Calendar, Zap } from 'lucide-react';
import { useChat } from '../../context/ChatContext';

export function PromptQuickActions({ onSelectPrompt }) {
  const { activePs } = useChat();

  const prompts = [
    {
      id: 'proposal',
      title: 'Technical Proposal Outline',
      icon: FileText,
      color: 'from-amber-500/20 to-orange-500/20 text-amber-300 border-amber-800/40',
      prompt: activePs
        ? `Please generate a complete, rigorous technical proposal outline for "${activePs.ps_number || activePs.id}: ${activePs.title}". Include: 1) Problem Understanding & Root Causes, 2) Proposed Solution Overview, 3) Technical Architecture & Dataflow, 4) Feasibility & Benchmarks, 5) Novelty / USP & Innovation, 6) Expected Impact, 7) Implementation Sprint Roadmap.`
        : `Please provide a winning technical proposal outline template, with section-by-section breakdown for system architects.`
    },
    {
      id: 'tech_stack',
      title: 'Architecture & Tech Stack',
      icon: Cpu,
      color: 'from-orange-500/20 to-amber-500/20 text-orange-300 border-orange-800/40',
      prompt: activePs
        ? `Formulate a comprehensive technical architecture and recommended tech stack for "${activePs.ps_number || activePs.id}: ${activePs.title}". Specify Frontend, Backend, AI/ML models (with rationale), Database, Cloud/Edge infrastructure, and APIs. Explain why this stack is scalable and resilient.`
        : `What are the best modern tech stacks and AI architectures recommended for building scalable software systems?`
    },
    {
      id: 'usp',
      title: 'Novelty & USP Matrix',
      icon: Sparkles,
      color: 'from-yellow-500/20 to-amber-500/20 text-yellow-300 border-yellow-800/40',
      prompt: activePs
        ? `Analyze the Novelty & Unique Selling Proposition (USP) for "${activePs.ps_number || activePs.id}: ${activePs.title}". What existing solutions exist for this problem, what are their flaws, and what 3 distinct innovative features will make our solution stand out?`
        : `How can our engineering team maximize novelty and technical differentiation in our solution?`
    },
    {
      id: 'web_research',
      title: 'Web & Existing Solutions',
      icon: Search,
      color: 'from-emerald-500/20 to-teal-500/20 text-emerald-300 border-emerald-800/40',
      prompt: activePs
        ? `Perform a competitive web search and market analysis on existing research papers, open-source repositories, and digital initiatives related to "${activePs.title}". What proven algorithms or datasets can we leverage?`
        : `Search the web for the latest tech innovations and open-source models being deployed in enterprise digital infrastructure.`
    },
    {
      id: 'roadmap',
      title: 'Execution Roadmap',
      icon: Calendar,
      color: 'from-rose-500/20 to-orange-500/20 text-rose-300 border-rose-800/40',
      prompt: activePs
        ? `Create a detailed Sprint Execution Roadmap for building a working prototype of "${activePs.ps_number || activePs.id}: ${activePs.title}". Break it down into: Phase 1 (Setup & Architecture), Phase 2 (Core Engine & Backend), Phase 3 (Frontend & Integration), Phase 4 (Testing & Edge Cases), Phase 5 (Demo Polish & Benchmarks).`
        : `Give me an optimal sprint timetable for a 6-member engineering team.`
    },
    {
      id: 'prompt_crafter',
      title: 'Export Prompt for Claude/GPT',
      icon: Zap,
      color: 'from-amber-600/20 to-yellow-600/20 text-amber-200 border-amber-800/40',
      prompt: activePs
        ? `Create a master prompt that I can copy-paste into Claude / ChatGPT to start coding the boilerplate and implementation for "${activePs.ps_number || activePs.id}: ${activePs.title}". Include full system specifications, data models, and API definitions.`
        : `Craft an elite system prompt for coding an end-to-end full-stack software project.`
    }
  ];

  return (
    <div className="flex items-center gap-2 overflow-x-auto py-1 px-1 no-scrollbar">
      <div className="text-[11px] font-semibold text-stone-400 shrink-0 flex items-center gap-1">
        <Sparkles className="w-3 h-3 text-amber-400" /> Strategy Actions:
      </div>
      {prompts.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectPrompt(item.prompt)}
            className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold border bg-gradient-to-r ${item.color} hover:brightness-125 transition-all shadow-sm active:scale-95`}
          >
            <Icon className="w-3 h-3" />
            <span>{item.title}</span>
          </button>
        );
      })}
    </div>
  );
}
