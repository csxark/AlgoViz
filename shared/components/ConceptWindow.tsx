import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Code2, X, ChevronRight, FileText, Sparkles, LayoutGrid } from 'lucide-react';
import { useNavigation } from '../context/NavigationContext';
import { DATA_STRUCTURES, VIEW_TO_PATTERN_MAP } from '../constants';

interface ConceptWindowProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  concept: string;
  pseudocode: string;
  activeLine?: number;
}

export const ConceptWindow: React.FC<ConceptWindowProps> = ({
  isOpen,
  onClose,
  title,
  concept,
  pseudocode,
  activeLine
}) => {
  const { currentView, navigate } = useNavigation();
  const isVisualizer = DATA_STRUCTURES.some(d => d.id === currentView);
  const relatedPattern = VIEW_TO_PATTERN_MAP[currentView];
  const lines = pseudocode.split('\n');

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, x: 300 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 300 }}
          className="fixed top-24 right-6 bottom-28 w-full max-w-[400px] z-40"
        >
          <div className="h-full glass-card rounded-[2rem] border-white/10 overflow-hidden flex flex-col bg-black/80 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            {/* Header */}
            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/5">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-brand-teal/10 rounded-xl border border-brand-teal/20">
                  <BookOpen className="w-4 h-4 text-brand-teal" />
                </div>
                <h3 className="text-sm font-black uppercase tracking-widest text-brand-light">
                  {title} <span className="text-brand-teal/50">Module</span>
                </h3>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/40 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
              {/* Concept Section */}
              <section>
                <div className="flex items-center space-x-2 text-brand-teal/70 mb-3">
                  <ChevronRight className="w-3 h-3" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Theoretical Logic</span>
                </div>
                <p className="text-sm text-brand-light/70 leading-relaxed font-medium italic">
                  "{concept}"
                </p>
              </section>

              {/* Pseudocode Section */}
              <section className="space-y-3">
                <div className="flex items-center space-x-2 text-brand-teal/70">
                  <Code2 className="w-4 h-4" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Logic Script (Pseudocode)</span>
                </div>
                <div className="relative group">
                  <div className="absolute inset-0 bg-brand-teal/5 rounded-2xl blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
                  <pre className="relative p-4 bg-black/50 border border-white/5 rounded-2xl font-mono text-[11px] leading-relaxed overflow-x-auto custom-scrollbar">
                    {lines.map((line, idx) => {
                      const isActive = activeLine !== undefined && activeLine === idx;
                      return (
                        <div
                          key={idx}
                          className={`px-2 py-0.5 rounded transition-colors ${
                            isActive
                              ? 'bg-[#00f5ff]/20 text-[#00f5ff] font-bold border-l-2 border-[#00f5ff]'
                              : 'text-brand-teal/85'
                          }`}
                        >
                          <span className="inline-block w-5 text-white/20 select-none mr-2">{idx + 1}</span>
                          {line || ' '}
                        </div>
                      );
                    })}
                  </pre>
                </div>
              </section>

              {/* Cross-Page Links */}
              {isVisualizer && (
                <section className="space-y-2.5 pt-2 border-t border-white/10">
                  <span className="text-[10px] font-black uppercase tracking-widest text-white/40 block">
                    Connected Resources
                  </span>
                  <div className="grid grid-cols-1 gap-2">
                    <button
                      onClick={() => { onClose(); navigate('documentation', { id: currentView }); }}
                      className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/5 hover:bg-[#00f5ff]/15 border border-white/10 hover:border-[#00f5ff]/40 text-xs font-bold text-white transition-all"
                    >
                      <span className="flex items-center gap-2"><FileText className="w-3.5 h-3.5 text-[#00f5ff]" /> Full Docs & C/C++/Java/Py</span>
                      <ChevronRight className="w-3.5 h-3.5 text-white/40" />
                    </button>
                    {relatedPattern && (
                      <button
                        onClick={() => { onClose(); navigate('patterns', { id: relatedPattern }); }}
                        className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/5 hover:bg-[#00f5ff]/15 border border-white/10 hover:border-[#00f5ff]/40 text-xs font-bold text-white transition-all"
                      >
                        <span className="flex items-center gap-2"><Sparkles className="w-3.5 h-3.5 text-[#00f5ff]" /> Related LeetCode Pattern</span>
                        <ChevronRight className="w-3.5 h-3.5 text-white/40" />
                      </button>
                    )}
                    <button
                      onClick={() => { onClose(); navigate('visualizers'); }}
                      className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/5 hover:bg-[#00f5ff]/15 border border-white/10 hover:border-[#00f5ff]/40 text-xs font-bold text-white transition-all"
                    >
                      <span className="flex items-center gap-2"><LayoutGrid className="w-3.5 h-3.5 text-[#00f5ff]" /> Browse All Visualizers</span>
                      <ChevronRight className="w-3.5 h-3.5 text-white/40" />
                    </button>
                  </div>
                </section>
              )}
            </div>

            {/* Footer Tip */}
            <div className="p-4 bg-brand-teal/5 border-t border-white/5">
              <p className="text-[9px] font-bold text-center uppercase tracking-widest text-brand-teal/40">
                Reference Code: ISO-702-ALGO-2025
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
