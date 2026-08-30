import React, { useState, useEffect } from 'react';
import { planApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  Input,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Separator
} from '../ui';
import { ThetaLogo } from '../ui/ThetaLogo';
import { PSCard } from '../explorer/PSCard';
import { PSDetailModal } from '../explorer/PSDetailModal';
import { Sparkles, Target, Bookmark, FileText, CheckCircle2, Bot, ArrowRight, Award, Shield } from 'lucide-react';
import confetti from 'canvas-confetti';

export function StrategyStudio({ onLaunchChat }) {
  const { user } = useAuth();
  const [bookmarks, setBookmarks] = useState([]);
  const [loadingBookmarks, setLoadingBookmarks] = useState(false);
  const [activeTab, setActiveTab] = useState('matchmaker');
  const [activeModalPs, setActiveModalPs] = useState(null);

  // Matchmaker form state
  const [teamSkills, setTeamSkills] = useState(['React / Web', 'Python / AI / ML']);
  const [preferredDomain, setPreferredDomain] = useState('Smart Automation');
  const [experienceLevel, setExperienceLevel] = useState('Intermediate');
  const [riskPreference, setRiskPreference] = useState('Balanced (Feasible + High Novelty)');
  const [customSkillInput, setCustomSkillInput] = useState('');

  const availableSkillTags = [
    'React / Web', 'Python / AI / ML', 'Node.js / Backend', 'FastAPI / Flask',
    'Computer Vision / OCR', 'NLP / LLM Agents', 'GIS & Satellite Imagery',
    'Blockchain & Web3', 'Mobile (Flutter/React Native)', 'IoT & Edge Computing',
    'Docker / Cloud / DevOps', 'Cybersecurity & Threat Intel'
  ];

  const domainsList = [
    'Smart Automation', 'Blockchain & Cybersecurity', 'Disaster Management',
    'MedTech / BioTech / HealthTech', 'Agriculture & FoodTech', 'Space Technology',
    'Smart Education', 'Transportation & Logistics', 'Clean & Green Technology'
  ];

  useEffect(() => {
    if (activeTab === 'bookmarks') {
      loadBookmarks();
    }
  }, [activeTab]);

  const loadBookmarks = async () => {
    setLoadingBookmarks(true);
    try {
      const res = await planApi.getBookmarks();
      setBookmarks(res.data.bookmarks || []);
    } catch (err) {
      console.error('Failed to load bookmarks:', err);
    } finally {
      setLoadingBookmarks(false);
    }
  };

  const handleToggleSkill = (skill) => {
    if (teamSkills.includes(skill)) {
      setTeamSkills(teamSkills.filter(s => s !== skill));
    } else {
      setTeamSkills([...teamSkills, skill]);
    }
  };

  const handleAddCustomSkill = (e) => {
    e.preventDefault();
    if (customSkillInput.trim() && !teamSkills.includes(customSkillInput.trim())) {
      setTeamSkills([...teamSkills, customSkillInput.trim()]);
      setCustomSkillInput('');
    }
  };

  const handleRunMatchmaker = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#f59e0b', '#d97706', '#ea580c', '#fbbf24']
      });
    } catch (e) {}

    const matchPrompt = `Please act as an elite Solution Architect & Technical Strategy Mentor.
Evaluate our engineering team profile against the problem directory dataset:

--- TEAM PROFILE ---
• Core Skills & Technologies: ${teamSkills.join(', ')}
• Preferred Domain: ${preferredDomain}
• Experience Level: ${experienceLevel}
• Innovation Strategy: ${riskPreference}
--------------------

Please recommend the TOP 3 most optimal Problem Statements for our team to build.
For each recommendation, provide:
1. ID & Official Title
2. Why this is a 95%+ Fit for our skillset
3. Proposed High-Impact Architecture & Innovation (USP)
4. Key Feasibility Risks and mitigation strategies
5. Next steps to begin technical formulation`;

    onLaunchChat(null, matchPrompt, '🎯 Team-Fit Strategy Report');
  };

  const handleToggleBookmark = async (ps) => {
    try {
      await planApi.toggleBookmark(ps.id);
      loadBookmarks();
    } catch (err) {
      console.error('Failed to toggle bookmark:', err);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Studio Header */}
      <Card className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <Badge variant="accent" className="text-xs font-bold py-0.5 px-2.5">
            <ThetaLogo size="xs" /> Strategy & Evaluation Studio
          </Badge>
          <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-100">Problem Matchmaker & Solution Frameworks</h1>
          <p className="text-xs text-stone-600 dark:text-stone-400">
            Tailor problem recommendations to your team's skillset, access bookmarked statements, and view structured architecture frameworks.
          </p>
        </div>

        {/* Tab switcher */}
        <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val)}>
          <TabsList>
            <TabsTrigger value="matchmaker" className="gap-1.5">
              <Target className="w-3.5 h-3.5" /> AI Matchmaker
            </TabsTrigger>
            <TabsTrigger value="bookmarks" className="gap-1.5">
              <Bookmark className="w-3.5 h-3.5" /> Bookmarks ({bookmarks.length})
            </TabsTrigger>
            <TabsTrigger value="guidelines" className="gap-1.5">
              <FileText className="w-3.5 h-3.5" /> Framework
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </Card>

      {/* TAB 1: AI MATCHMAKER WIZARD */}
      {activeTab === 'matchmaker' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Form Wizard */}
          <Card className="lg:col-span-2 space-y-5 p-6">
            {/* Step 1: Skills */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-stone-800 dark:text-stone-200 uppercase tracking-wider flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950 font-bold inline-flex items-center justify-center text-[10px]">1</span>
                Select Your Core Skillset & Strengths
              </label>
              <div className="flex flex-wrap gap-2">
                {availableSkillTags.map((skill) => {
                  const isSelected = teamSkills.includes(skill);
                  return (
                    <Button
                      key={skill}
                      variant={isSelected ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handleToggleSkill(skill)}
                      className="rounded-xl font-medium"
                    >
                      {skill}
                    </Button>
                  );
                })}
              </div>

              {/* Custom skill add */}
              <form onSubmit={handleAddCustomSkill} className="flex gap-2 pt-1 max-w-sm">
                <Input
                  placeholder="Add custom skill (e.g. PyTorch, WebGL)..."
                  value={customSkillInput}
                  onChange={(e) => setCustomSkillInput(e.target.value)}
                />
                <Button type="submit" variant="outline" size="sm">Add</Button>
              </form>
            </div>

            <Separator />

            {/* Step 2: Preferred Domain */}
            <div className="space-y-2 pt-1">
              <label className="text-xs font-bold text-stone-800 dark:text-stone-200 uppercase tracking-wider flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950 font-bold inline-flex items-center justify-center text-[10px]">2</span>
                Preferred Domain
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {domainsList.map((d) => (
                  <Button
                    key={d}
                    variant={preferredDomain === d ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPreferredDomain(d)}
                    className="justify-start text-left h-auto py-2.5 px-3 font-medium"
                  >
                    {d}
                  </Button>
                ))}
              </div>
            </div>

            <Separator />

            {/* Step 3: Experience & Strategy Profile */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="space-y-2">
                <label className="text-xs font-bold text-stone-800 dark:text-stone-200 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950 font-bold inline-flex items-center justify-center text-[10px]">3</span>
                  Experience Level
                </label>
                <select
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="w-full bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-xl px-3.5 py-2 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-1 focus:ring-stone-400"
                >
                  <option value="Foundational / Fast Prototype">Foundational (Fast Execution & Clean MVP)</option>
                  <option value="Intermediate / Full Stack + AI">Intermediate (Full Stack + Machine Learning)</option>
                  <option value="Advanced / High Scale & Systems">Advanced (Distributed Systems & Deep Reasoning)</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-stone-800 dark:text-stone-200 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950 font-bold inline-flex items-center justify-center text-[10px]">4</span>
                  Innovation Strategy
                </label>
                <select
                  value={riskPreference}
                  onChange={(e) => setRiskPreference(e.target.value)}
                  className="w-full bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-xl px-3.5 py-2 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-1 focus:ring-stone-400"
                >
                  <option value="Balanced (Feasible + High Novelty)">Balanced (Solid Feasibility + High Novelty)</option>
                  <option value="High Feasibility (Guaranteed Prototype)">High Feasibility (Guaranteed Complete Prototype)</option>
                  <option value="Maximum Innovation (Moonshot Architecture)">Maximum Innovation (Breakthrough Architecture)</option>
                </select>
              </div>
            </div>

            <Separator />

            {/* Launch Action */}
            <div className="pt-2">
              <Button
                variant="accent"
                onClick={handleRunMatchmaker}
                className="w-full py-3 text-sm font-black"
              >
                <Bot className="w-4 h-4" /> Run AI Matchmaker on Problem Directory <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </Card>

          {/* Right: Info card */}
          <div className="space-y-4">
            <Card className="p-5 space-y-4">
              <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-bold text-sm">
                <Award className="w-4 h-4 text-amber-500" /> Evaluation Principles
              </div>
              <ul className="space-y-3 text-xs text-stone-700 dark:text-stone-300">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>Novelty & Innovation (25%):</strong> Technical differentiation compared to existing industry baselines.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>Technical Feasibility (25%):</strong> Architecture soundness, API contracts, and deployability.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>Operational Impact (25%):</strong> Directly solves the primary bottleneck described in the problem.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span><strong>Clarity & Resilience (25%):</strong> Robust fault-tolerance and clear documentation.</span>
                </li>
              </ul>
            </Card>

            <Card className="p-4 text-xs text-stone-600 dark:text-stone-400 space-y-2">
              <div className="font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-amber-500" /> Architecture Pro-Tip
              </div>
              <p>
                Prioritize solutions that combine fast client responsiveness with resilient offline fallback and automated verification tests.
              </p>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 2: BOOKMARKS */}
      {activeTab === 'bookmarks' && (
        <div>
          {loadingBookmarks ? (
            <div className="text-center py-12 text-stone-400 text-xs">Loading bookmarks...</div>
          ) : bookmarks.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {bookmarks.map((ps) => (
                <PSCard
                  key={ps.id}
                  ps={{ ...ps, is_bookmarked: true }}
                  onViewDetails={(item) => setActiveModalPs(item)}
                  onLaunchChat={(item) => onLaunchChat(item)}
                  onToggleBookmark={(item) => handleToggleBookmark(item)}
                />
              ))}
            </div>
          ) : (
            <Card className="text-center py-16 p-8 space-y-3">
              <Bookmark className="w-10 h-10 text-stone-300 dark:text-stone-600 mx-auto" />
              <h3 className="text-base font-bold text-stone-900 dark:text-stone-200">No Bookmarked Problem Statements</h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 max-w-sm mx-auto">
                Explore the problem archive and bookmark statements to build your team focus list.
              </p>
            </Card>
          )}
        </div>
      )}

      {/* TAB 3: SOLUTION FRAMEWORK */}
      {activeTab === 'guidelines' && (
        <Card className="space-y-6 p-6 md:p-8">
          <div className="space-y-2 max-w-3xl">
            <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <FileText className="w-5 h-5 text-amber-500" /> Technical Proposal Framework
            </h2>
            <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
              Recommended 7-step blueprint for engineering proposals and architecture reviews.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="p-4 space-y-2 bg-stone-50 dark:bg-stone-950">
              <div className="text-xs font-bold text-amber-700 dark:text-amber-400 font-mono">1. Executive Overview</div>
              <p className="text-xs text-stone-700 dark:text-stone-300">
                Core mission, stakeholders, problem classification, and team role distribution.
              </p>
            </Card>

            <Card className="p-4 space-y-2 bg-stone-50 dark:bg-stone-950">
              <div className="text-xs font-bold text-amber-700 dark:text-amber-400 font-mono">2. Problem & Root Cause Analysis</div>
              <p className="text-xs text-stone-700 dark:text-stone-300">
                Deep analysis of workflow bottlenecks, data latency, and user friction points.
              </p>
            </Card>

            <Card className="p-4 space-y-2 bg-stone-50 dark:bg-stone-950">
              <div className="text-xs font-bold text-amber-700 dark:text-amber-400 font-mono">3. System Architecture & Workflow</div>
              <p className="text-xs text-stone-700 dark:text-stone-300">
                End-to-end data pipeline, microservices / API gateway, authentication, and state management.
              </p>
            </Card>

            <Card className="p-4 space-y-2 bg-stone-50 dark:bg-stone-950">
              <div className="text-xs font-bold text-amber-700 dark:text-amber-400 font-mono">4. Tech Stack & ML Engine</div>
              <p className="text-xs text-stone-700 dark:text-stone-300">
                Rationale for chosen frontend, backend runtime, database models, and LLM inference engine.
              </p>
            </Card>

            <Card className="p-4 space-y-2 bg-stone-50 dark:bg-stone-950">
              <div className="text-xs font-bold text-amber-700 dark:text-amber-400 font-mono">5. Innovation & USP Differentiation</div>
              <p className="text-xs text-stone-700 dark:text-stone-300">
                Key competitive advantages and algorithmic novelty compared to legacy platforms.
              </p>
            </Card>

            <Card className="p-4 space-y-2 bg-stone-50 dark:bg-stone-950">
              <div className="text-xs font-bold text-amber-700 dark:text-amber-400 font-mono">6. Scalability & Security</div>
              <p className="text-xs text-stone-700 dark:text-stone-300">
                Data privacy, rate limiting, encryption at rest/transit, and edge caching mechanisms.
              </p>
            </Card>

            <Card className="p-4 space-y-2 bg-stone-50 dark:bg-stone-950 col-span-full">
              <div className="text-xs font-bold text-amber-700 dark:text-amber-400 font-mono">7. Sprint Execution Roadmap</div>
              <p className="text-xs text-stone-700 dark:text-stone-300">
                Milestone breakdown, automated testing gates, and deployment strategy.
              </p>
            </Card>
          </div>
        </Card>
      )}

      {/* Modal */}
      <PSDetailModal
        ps={activeModalPs}
        isOpen={Boolean(activeModalPs)}
        onClose={() => setActiveModalPs(null)}
        onLaunchChat={(item) => onLaunchChat(item)}
        onToggleBookmark={(item) => handleToggleBookmark(item)}
      />
    </div>
  );
}
