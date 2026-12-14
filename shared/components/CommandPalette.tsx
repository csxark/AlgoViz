import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, ArrowRight, FileText, Home, X, Command, Sparkles, Compass, LayoutGrid } from 'lucide-react';
import { DATA_STRUCTURES } from '../constants';
import { ViewType } from '../types';
import { useSound } from '../context/SoundContext';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: ViewType) => void;
  currentView: ViewType;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
  currentView,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const { play } = useSound();

  const items = useMemo(() => {
    const base = [
      {
        id: 'landing' as ViewType,
        title: 'Home',
        subtitle: 'Return to the AlgoViz landing page',
        icon: Home,
        keywords: 'home landing index',
      },
      {
        id: 'visualizers' as ViewType,
        title: 'All Visualizers Hub',
        subtitle: 'Browse all 23 interactive data structure & algorithm labs',
        icon: LayoutGrid,
        keywords: 'visualizers directory labs catalog all',
      },
      {
        id: 'learning-paths' as ViewType,
        title: 'Guided Learning Paths',
        subtitle: 'Structured roadmaps with progress tracking',
        icon: Compass,
        keywords: 'learning paths roadmap curriculum progress track',
      },
      {
        id: 'documentation' as ViewType,
        title: 'Documentation & Code Snippets',
        subtitle: 'C, C++, Java, and Python implementations',
        icon: FileText,
        keywords: 'docs documentation code snippets theory complexity',
      },
      {
        id: 'patterns' as ViewType,
        title: 'LeetCode Famous Patterns',
        subtitle: '22 patterns: Sliding Window, Cyclic Sort, Monotonic Stack/Deque, Shortest Path, K-Way Merge & more',
        icon: Sparkles,
        keywords: 'leetcode interview patterns sliding window two pointers monotonic stack cyclic sort k-way merge dp',
      },
      ...DATA_STRUCTURES.map((ds) => ({
        id: ds.id,
        title: ds.title,
        subtitle: ds.description,
        icon: ds.icon,
        keywords: `${ds.title} ${ds.description}`.toLowerCase(),
      })),
    ];

    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.includes(q)
    );
  }, [query]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (items.length ? (prev - 1 + items.length) % items.length : 0));
      } else if (e.key === 'Enter' && items[selectedIndex]) {
        e.preventDefault();
        play('click');
        onNavigate(items[selectedIndex].id);
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, items, selectedIndex, onClose, onNavigate, play]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-md flex items-start justify-center pt-20 sm:pt-28 px-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -12 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-[#0d0d0d] border border-[#00f5ff]/30 rounded-3xl shadow-[0_25px_100px_rgba(0,245,255,0.18)] overflow-hidden"
          >
            <div className="flex items-center px-5 py-4 border-b border-white/10 bg-white/[0.02] gap-3">
              <Search className="w-5 h-5 text-[#00f5ff] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to any algorithm, data structure, or docs..."
                className="flex-1 bg-transparent text-sm text-white placeholder-white/30 focus:outline-none font-medium"
              />
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-[10px] font-mono text-white/40">
                ESC
              </span>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Close quick switcher"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[55vh] overflow-y-auto custom-scrollbar p-2 space-y-1">
              {items.length === 0 ? (
                <div className="py-12 text-center text-xs uppercase tracking-widest text-white/30 font-bold">
                  No matching protocols found
                </div>
              ) : (
                items.map((item, idx) => {
                  const Icon = item.icon;
                  const isSelected = idx === selectedIndex;
                  const isActive = item.id === currentView;
                  return (
                    <button
                      key={item.id}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => {
                        play('click');
                        onNavigate(item.id);
                        onClose();
                      }}
                      className={`w-full text-left px-4 py-3 rounded-2xl flex items-center justify-between gap-4 transition-all ${
                        isSelected
                          ? 'bg-[#00f5ff]/15 border border-[#00f5ff]/40 text-white'
                          : 'border border-transparent hover:bg-white/5 text-white/70'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                            isSelected
                              ? 'bg-[#00f5ff]/20 border-[#00f5ff]/40 text-[#00f5ff]'
                              : 'bg-white/5 border-white/10 text-white/40'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black uppercase tracking-wider truncate">
                              {item.title}
                            </span>
                            {isActive && (
                              <span className="px-1.5 py-0.5 rounded bg-[#00f5ff]/20 text-[#00f5ff] text-[9px] font-black uppercase tracking-widest">
                                Active
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-white/40 truncate mt-0.5">{item.subtitle}</p>
                        </div>
                      </div>
                      <ArrowRight
                        className={`w-4 h-4 shrink-0 transition-transform ${
                          isSelected ? 'text-[#00f5ff] translate-x-0.5' : 'text-white/20'
                        }`}
                      />
                    </button>
                  );
                })
              )}
            </div>

            <div className="px-5 py-3 border-t border-white/5 bg-white/[0.02] flex items-center justify-between text-[10px] font-mono text-white/30">
              <div className="flex items-center gap-4">
                <span>↑↓ Navigate</span>
                <span>↵ Open</span>
              </div>
              <span className="flex items-center gap-1 text-[#00f5ff]/60">
                <Command className="w-3 h-3" /> Quick Switcher
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
