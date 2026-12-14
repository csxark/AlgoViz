import React, { useState } from 'react';
import { ArrowLeft, BookOpen, Sliders, Plus, Search, Trash2, ArrowUpRight, PlayCircle, GitBranch } from 'lucide-react';
import { motion } from 'framer-motion';
import { useRedBlackTree } from './hooks/useRedBlackTree';
import { RBCanvas } from './components/RBCanvas';
import { Button } from '../../shared/components/Button';
import { Header } from '../../shared/components/Header';
import { ConceptWindow } from '../../shared/components/ConceptWindow';
import { MobileLandscapeAlert } from '../../shared/components/MobileLandscapeAlert';
import { CONCEPTS } from '../../shared/constants';

interface RedBlackTreeVisualizerProps {
  onBack: () => void;
}

export const RedBlackTreeVisualizer: React.FC<RedBlackTreeVisualizerProps> = ({ onBack }) => {
  const {
    visualNodes,
    visualEdges,
    operation,
    message,
    stats,
    speed,
    setSpeed,
    insert,
    search,
    remove,
    insertWorstCase,
    insertRandom,
    reset
  } = useRedBlackTree();

  const [input, setInput] = useState('');
  const [isConceptOpen, setIsConceptOpen] = useState(false);
  const conceptData = CONCEPTS['red-black-tree'];
  const isBusy = operation !== 'idle';

  const handleInsert = () => {
    const val = parseInt(input, 10);
    if (!isNaN(val)) {
      insert(val);
      setInput('');
    }
  };

  const handleSearch = () => {
    const val = parseInt(input, 10);
    if (!isNaN(val)) search(val);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-100 flex flex-col">
      <Header />
      <MobileLandscapeAlert />

      <div className="flex-1 flex flex-col lg:flex-row pt-20 lg:h-screen lg:overflow-hidden relative">
        <main className="flex-1 flex flex-col relative min-h-[calc(100vh-4rem)] lg:min-h-0 lg:h-auto overflow-y-auto">
          <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/5 bg-black/20 backdrop-blur gap-4 shrink-0 z-10">
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" onClick={onBack} className="rounded-full w-10 h-10 p-0 flex items-center justify-center shrink-0 border-white/10">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="flex items-center space-x-3">
                <GitBranch className="w-5 h-5 text-[#00f5ff]" />
                <h1 className="text-xl sm:text-2xl font-black uppercase">
                  Red-Black <span className="text-[#00f5ff]">Tree</span>
                </h1>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="hidden md:flex items-center gap-4 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono uppercase">
                <span>BH: <strong className="text-[#00f5ff]">{stats.blackHeight}</strong></span>
                <span>Rot: <strong className="text-[#00f5ff]">{stats.rotations}</strong></span>
                <span>Recolor: <strong className="text-[#00f5ff]">{stats.recolors}</strong></span>
              </div>
              <button
                onClick={() => setIsConceptOpen(!isConceptOpen)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-full border transition-all ${
                  isConceptOpen ? 'bg-brand-teal text-black border-brand-teal' : 'bg-white/5 border-white/10 text-brand-teal/70 hover:bg-white/10'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span className="text-[10px] font-black uppercase tracking-widest">Logic Docs</span>
              </button>
            </div>
          </div>

          <div className="flex-1 flex flex-col bg-[#0a0a0a] relative p-6 sm:p-8 overflow-y-auto">
            <div className="max-w-7xl mx-auto w-full space-y-6">
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2 bg-gray-800 p-4 rounded-xl border border-gray-700 shadow-xl space-y-4">
                  <div className="flex flex-col md:flex-row gap-2">
                    <div className="flex-1 flex gap-2">
                      <input
                        type="number"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleInsert()}
                        placeholder="Value (e.g. 42)"
                        disabled={isBusy}
                        className="flex-1 min-w-0 bg-gray-900 border border-gray-600 rounded-lg px-3 py-2 text-sm text-white focus:ring-2 focus:ring-primary-500 outline-none"
                      />
                      <Button onClick={handleInsert} disabled={isBusy || !input} size="sm">
                        <Plus className="w-4 h-4 mr-1" /> Insert
                      </Button>
                      <Button onClick={handleSearch} disabled={isBusy || !input} variant="secondary" size="sm">
                        <Search className="w-4 h-4 mr-1" /> Find
                      </Button>
                      <Button
                        onClick={() => { const v = parseInt(input, 10); if (!isNaN(v)) { remove(v); setInput(''); } }}
                        disabled={isBusy || !input}
                        variant="outline"
                        size="sm"
                        className="text-orange-400 border-orange-500/30"
                      >
                        Del
                      </Button>
                    </div>
                    <Button onClick={reset} disabled={isBusy} variant="outline" size="sm" className="text-red-400">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="flex gap-2 border-t border-gray-700 pt-3">
                    <Button onClick={insertWorstCase} disabled={isBusy} variant="secondary" size="sm" className="flex-1">
                      <ArrowUpRight className="w-4 h-4 mr-2" /> Sorted (10..80)
                    </Button>
                    <Button onClick={insertRandom} disabled={isBusy} variant="secondary" size="sm" className="flex-1">
                      <PlayCircle className="w-4 h-4 mr-2" /> Random 8
                    </Button>
                  </div>
                </div>

                <div className="bg-brand-dark p-6 rounded-2xl border border-brand-blue/30 shadow-2xl flex flex-col justify-center">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <Sliders className="w-4 h-4 text-brand-teal" />
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-teal/70">System Hz</span>
                    </div>
                    <span className="text-xs font-mono text-brand-teal font-bold">{speed}ms</span>
                  </div>
                  <input
                    type="range"
                    min="150"
                    max="1500"
                    step="50"
                    value={speed}
                    onChange={(e) => setSpeed(Number(e.target.value))}
                    className="w-full h-1.5 bg-brand-blue/30 rounded-lg appearance-none cursor-pointer accent-brand-teal"
                  />
                </div>
              </div>

              <div className="text-center h-8">
                <motion.div key={message} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="inline-block px-4 py-1.5 rounded-full bg-brand-dark border border-white/5 text-xs text-brand-teal font-bold">
                  {message}
                </motion.div>
              </div>

              <RBCanvas nodes={visualNodes} edges={visualEdges} />
            </div>
          </div>
        </main>

        <ConceptWindow
          isOpen={isConceptOpen}
          onClose={() => setIsConceptOpen(false)}
          title="Red-Black Tree"
          concept={conceptData.concept}
          pseudocode={conceptData.pseudocode}
        />
      </div>
    </div>
  );
};
