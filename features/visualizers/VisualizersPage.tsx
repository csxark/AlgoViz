import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, ChevronRight, FileText, Sparkles, Compass, LayoutGrid, ArrowRight } from 'lucide-react';
import { Header } from '../../shared/components/Header';
import { DATA_STRUCTURES, VIEW_TO_PATTERN_MAP } from '../../shared/constants';
import { ViewType } from '../../shared/types';
import { useNavigation } from '../../shared/context/NavigationContext';

const CATEGORIES: { id: string; label: string; ids?: ViewType[] }[] = [
  { id: 'all', label: 'All Labs' },
  { id: 'search-sort', label: 'Sorting & Search', ids: ['sorting', 'binary-search', 'sliding-window'] },
  { id: 'trees', label: 'Trees & Heaps', ids: ['binary-tree', 'avl-tree', 'red-black-tree', 'b-tree', 'splay-tree', 'heap', 'trie', 'segment-tree', 'fenwick-tree'] },
  { id: 'graphs', label: 'Graphs & Grid', ids: ['graph', 'pathfinding', 'union-find', 'matrix'] },
  { id: 'linear', label: 'Linear & Caching', ids: ['linked-list', 'stack', 'queue', 'hash-table', 'lru-cache'] },
  { id: 'dp-geo', label: 'DP & Geometry', ids: ['dp', 'convex-hull'] },
];

export const VisualizersPage: React.FC<{ onNavigate?: (view: ViewType) => void }> = ({ onNavigate }) => {
  const { navigate } = useNavigation();
  const go = (view: ViewType, id?: string) => {
    if (onNavigate && !id) onNavigate(view);
    else navigate(view, id ? { id } : undefined);
  };

  const [activeCategory, setActiveCategory] = useState('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const cat = CATEGORIES.find(c => c.id === activeCategory);
    const q = query.trim().toLowerCase();
    return DATA_STRUCTURES.filter(ds => {
      const matchesCat = !cat?.ids || cat.ids.includes(ds.id);
      const matchesQ = !q || ds.title.toLowerCase().includes(q) || ds.description.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [activeCategory, query]);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#FEFCFB] flex flex-col">
      <Header />

      <main className="flex-1 pt-28 pb-20 px-4 sm:px-8 max-w-7xl mx-auto w-full space-y-10">
        {/* Top Hero Banner */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-white/5 pb-8">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[#00f5ff]">
              <LayoutGrid className="w-4 h-4" />
              <span className="text-[10px] font-black uppercase tracking-[0.35em]">Interactive Lab Directory</span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-black uppercase tracking-tighter leading-none">
              All <span className="text-[#00f5ff]">Visualizers</span>
            </h1>
            <p className="text-sm sm:text-base text-white/50">
              Launch any of our {DATA_STRUCTURES.length} interactive algorithm environments, jump directly to its multi-language docs, or pair it with a LeetCode interview pattern.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              onClick={() => go('learning-paths')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#00f5ff]/10 hover:bg-[#00f5ff]/20 border border-[#00f5ff]/30 text-xs font-black uppercase tracking-wider text-[#00f5ff] transition-all"
            >
              <Compass className="w-4 h-4" /> Guided Learning Paths <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => go('patterns')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-black uppercase tracking-wider text-white/80 hover:text-[#00f5ff] transition-all"
            >
              <Sparkles className="w-4 h-4" /> LeetCode Patterns
            </button>
          </div>
        </div>

        {/* Category Tabs & Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all border ${
                  activeCategory === cat.id
                    ? 'bg-[#00f5ff] text-black border-[#00f5ff] shadow-[0_0_20px_rgba(0,245,255,0.25)]'
                    : 'bg-white/[0.03] text-white/50 border-white/10 hover:border-[#00f5ff]/40 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-[#00f5ff]/50 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search algorithms, trees, caches..."
              className="w-full pl-11 pr-4 py-2.5 rounded-full bg-white/[0.03] border border-white/10 text-xs font-medium text-white placeholder-white/30 focus:outline-none focus:border-[#00f5ff]/50 transition-all"
            />
          </div>
        </div>

        {/* Cards Grid */}
        {filtered.length === 0 ? (
          <div className="glass-card rounded-2xl p-12 text-center border-white/5">
            <p className="text-xs font-black uppercase tracking-widest text-white/40">No labs match "{query}"</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((ds, idx) => {
              const patternId = VIEW_TO_PATTERN_MAP[ds.id];
              return (
                <motion.div
                  key={ds.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(idx * 0.025, 0.3) }}
                  className="group glass-card rounded-2xl p-6 border-white/5 bg-white/[0.02] hover:border-[#00f5ff]/40 hover:bg-[#00f5ff]/[0.04] transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between mb-5">
                      <div className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-[#00f5ff]/20 group-hover:border-[#00f5ff]/30 transition-all">
                        <ds.icon className="w-5 h-5 text-white/50 group-hover:text-[#00f5ff] transition-colors" />
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => go('documentation', ds.id)}
                          title="View Documentation"
                          className="p-2 rounded-lg bg-white/5 hover:bg-[#00f5ff]/15 text-white/40 hover:text-[#00f5ff] border border-white/5 transition-all"
                        >
                          <FileText className="w-3.5 h-3.5" />
                        </button>
                        {patternId && (
                          <button
                            onClick={() => go('patterns', patternId)}
                            title="Related LeetCode Pattern"
                            className="p-2 rounded-lg bg-white/5 hover:bg-[#00f5ff]/15 text-white/40 hover:text-[#00f5ff] border border-white/5 transition-all"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <h3 className="text-lg font-black uppercase tracking-tighter mb-2 group-hover:text-[#00f5ff] transition-colors">
                      {ds.title}
                    </h3>
                    <p className="text-xs text-white/45 leading-relaxed mb-6">
                      {ds.description}
                    </p>
                  </div>

                  <button
                    onClick={() => go(ds.id)}
                    className="w-full py-2.5 px-4 rounded-xl bg-white/5 group-hover:bg-[#00f5ff] text-[#00f5ff] group-hover:text-black text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all"
                  >
                    Initialize Lab <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default VisualizersPage;
