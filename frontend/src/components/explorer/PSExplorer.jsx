import React, { useState, useEffect, useMemo } from 'react';
import { psApi, planApi } from '../../services/api';
import { PSCard } from './PSCard';
import { PSDetailModal } from './PSDetailModal';
import {
  Input,
  Button,
  Badge,
  Card,
  Tabs,
  TabsList,
  TabsTrigger,
  Separator
} from '../ui';
import { ThetaLogo } from '../ui/ThetaLogo';
import { Search, Filter, Sparkles, Cpu, Code2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function PSExplorer({ onLaunchChat }) {
  const { user } = useAuth();
  const [statements, setStatements] = useState([]);
  const [themes, setThemes] = useState([]);
  const [stats, setStats] = useState({ total: 229, software: 175, hardware: 54 });
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Software');
  const [selectedTheme, setSelectedTheme] = useState('All');
  const [sortOrder, setSortOrder] = useState('id_asc');

  // Modal detail view
  const [activeModalPs, setActiveModalPs] = useState(null);

  useEffect(() => {
    loadData();
  }, [categoryFilter, selectedTheme, sortOrder]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [psRes, statsRes, themesRes] = await Promise.all([
        psApi.getAll({
          category: categoryFilter,
          theme: selectedTheme === 'All' ? undefined : selectedTheme,
          sort: sortOrder,
          limit: 250
        }),
        psApi.getStats(),
        psApi.getThemes()
      ]);

      setStatements(psRes.data.problem_statements || []);
      setStats(statsRes.data);
      setThemes(themesRes.data.themes || []);
    } catch (err) {
      console.error('Failed to load problem statements:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleBookmark = async (ps) => {
    try {
      const res = await planApi.toggleBookmark(ps.id);
      setStatements(prev => prev.map(item => {
        if (item.id === ps.id) {
          return { ...item, is_bookmarked: res.data.bookmarked };
        }
        return item;
      }));

      if (activeModalPs && activeModalPs.id === ps.id) {
        setActiveModalPs(prev => ({ ...prev, is_bookmarked: res.data.bookmarked }));
      }
    } catch (err) {
      console.error('Failed to toggle bookmark:', err);
    }
  };

  const filteredStatements = useMemo(() => {
    if (!searchQuery.trim()) return statements;
    const q = searchQuery.toLowerCase().trim();
    return statements.filter(s => 
      s.title.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q) ||
      s.id.toLowerCase().includes(q) ||
      (s.ps_number && s.ps_number.toLowerCase().includes(q)) ||
      (s.organization && s.organization.toLowerCase().includes(q)) ||
      (s.theme && s.theme.toLowerCase().includes(q))
    );
  }, [statements, searchQuery]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Banner */}
      <Card className="relative overflow-hidden p-6 md:p-8">
        <div className="relative z-10 max-w-3xl space-y-3">
          <Badge variant="accent" className="text-xs font-bold py-1 px-3">
            <ThetaLogo size="xs" /> Problem Intelligence Directory
          </Badge>
          <h1 className="text-2xl md:text-3xl font-black text-stone-900 dark:text-stone-100 tracking-tight">
            Explore 229 Verified Problem Statements
          </h1>
          <p className="text-xs md:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
            Index of 175 Software and 54 Hardware problem statements with complete ministry requirements, expected outcomes, and direct AI Copilot solution formulation.
          </p>

          {/* Quick Counter Stats */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Badge variant="default" className="text-xs py-1.5 px-3">
              <span className="text-stone-500 dark:text-stone-400 mr-1">Total:</span>
              <span className="font-bold text-stone-900 dark:text-stone-100">{stats.total}</span>
            </Badge>
            <Badge variant="software" className="text-xs py-1.5 px-3 gap-1.5">
              <Code2 className="w-3.5 h-3.5 text-orange-500" />
              <span>Software: {stats.software}</span>
            </Badge>
            <Badge variant="hardware" className="text-xs py-1.5 px-3 gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-amber-500" />
              <span>Hardware: {stats.hardware}</span>
            </Badge>
          </div>
        </div>

        <div className="absolute right-0 top-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
      </Card>

      {/* Filter and Search Bar */}
      <Card className="space-y-4 p-5">
        {/* Row 1: Category Tabs + Live Search */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <Tabs value={categoryFilter} onValueChange={(val) => setCategoryFilter(val)} className="w-full md:w-auto">
            <TabsList>
              <TabsTrigger value="Software" className="gap-1.5">
                <Code2 className="w-3.5 h-3.5" /> Software ({stats.software})
              </TabsTrigger>
              <TabsTrigger value="Hardware" className="gap-1.5">
                <Cpu className="w-3.5 h-3.5" /> Hardware ({stats.hardware})
              </TabsTrigger>
              <TabsTrigger value="All">
                All ({stats.total})
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="w-full md:w-96">
            <Input
              placeholder="Search by keyword, title, theme, ID..."
              icon={Search}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <Separator />

        {/* Row 2: Theme Filter Pills */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400 px-1">
            <span className="font-semibold text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-amber-500" /> Filter by Theme:
            </span>
            <span>Showing {filteredStatements.length} statements</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 max-h-24 overflow-y-auto py-1">
            <Button
              variant={selectedTheme === 'All' ? 'default' : 'outline'}
              size="xs"
              onClick={() => setSelectedTheme('All')}
              className="rounded-xl"
            >
              All Themes ({categoryFilter === 'Software' ? stats.software : categoryFilter === 'Hardware' ? stats.hardware : stats.total})
            </Button>

            {themes.map((t) => {
              const count = categoryFilter === 'Software' ? t.software_count : categoryFilter === 'Hardware' ? t.hardware_count : t.total_count;
              if (count === 0 && categoryFilter !== 'All') return null;

              const isSelected = selectedTheme === t.theme;
              return (
                <Button
                  key={t.theme}
                  variant={isSelected ? 'default' : 'secondary'}
                  size="xs"
                  onClick={() => setSelectedTheme(isSelected ? 'All' : t.theme)}
                  className="rounded-xl gap-1.5"
                >
                  <span>{t.theme}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    isSelected ? 'bg-amber-800 text-amber-100' : 'bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-400'
                  }`}>
                    {count}
                  </span>
                </Button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <Card key={n} className="h-64 animate-pulse p-5 space-y-4">
              <div className="h-4 bg-stone-200 dark:bg-stone-800 rounded w-1/3" />
              <div className="h-6 bg-stone-200 dark:bg-stone-800 rounded w-4/5" />
              <div className="space-y-2">
                <div className="h-3 bg-stone-200 dark:bg-stone-800 rounded" />
                <div className="h-3 bg-stone-200 dark:bg-stone-800 rounded w-5/6" />
                <div className="h-3 bg-stone-200 dark:bg-stone-800 rounded w-2/3" />
              </div>
            </Card>
          ))}
        </div>
      ) : filteredStatements.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredStatements.map((ps) => (
            <PSCard
              key={ps.id}
              ps={ps}
              onViewDetails={(item) => setActiveModalPs(item)}
              onLaunchChat={(item) => onLaunchChat(item)}
              onToggleBookmark={(item) => handleToggleBookmark(item)}
            />
          ))}
        </div>
      ) : (
        <Card className="text-center py-16 p-8 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-stone-100 dark:bg-stone-800/60 flex items-center justify-center mx-auto text-stone-400">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-stone-900 dark:text-stone-200">No Problem Statements Found</h3>
          <p className="text-xs text-stone-500 dark:text-stone-400 max-w-sm mx-auto">
            Try adjusting your search keywords or resetting the category and theme filters.
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setSearchQuery('');
              setSelectedTheme('All');
            }}
          >
            Reset Filters
          </Button>
        </Card>
      )}

      {/* Detail Modal */}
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
