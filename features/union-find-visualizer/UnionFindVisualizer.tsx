import React, { useState } from 'react';
import { ArrowLeft, BookOpen, Sliders, Workflow, Link2, Search, CheckCircle2, PlayCircle, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUnionFind } from './hooks/useUnionFind';
import { Button } from '../../shared/components/Button';
import { Header } from '../../shared/components/Header';
import { ConceptWindow } from '../../shared/components/ConceptWindow';
import { MobileLandscapeAlert } from '../../shared/components/MobileLandscapeAlert';
import { CONCEPTS } from '../../shared/constants';

interface UnionFindVisualizerProps {
  onBack: () => void;
}

export const UnionFindVisualizer: React.FC<UnionFindVisualizerProps> = ({ onBack }) => {
  const {
    count,
    nodes,
    edges,
    components,
    isBusy,
    message,
    speed,
    setSpeed,
    union,
    find,
    connected,
    runDemo,
    reset
  } = useUnionFind();

  const [nodeA, setNodeA] = useState(0);
  const [nodeB, setNodeB] = useState(1);
  const [isConceptOpen, setIsConceptOpen] = useState(false);
  const conceptData = CONCEPTS['union-find'];

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-100 flex flex-col">
      <Header />
      <MobileLandscapeAlert />

      <div className="flex-1 flex flex-col pt-20 overflow-y-auto">
        <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/5 bg-black/20 backdrop-blur gap-4 shrink-0">
          <div className="flex items-center space-x-4">
            <Button variant="outline" size="sm" onClick={onBack} className="rounded-full w-10 h-10 p-0 flex items-center justify-center shrink-0 border-white/10">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center space-x-3">
              <Workflow className="w-5 h-5 text-[#00f5ff]" />
              <h1 className="text-xl sm:text-2xl font-black uppercase">
                Disjoint Set <span className="text-[#00f5ff]">(Union-Find)</span>
              </h1>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="hidden sm:flex items-center px-4 py-2 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono uppercase">
              Sets: <strong className="text-[#00f5ff] ml-1.5">{components}</strong>
            </div>
            <Button size="sm" variant="secondary" onClick={runDemo} disabled={isBusy}>
              <PlayCircle className="w-4 h-4 mr-2" /> Demo Forest
            </Button>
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

        <div className="max-w-7xl mx-auto w-full p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2 bg-gray-800 p-5 rounded-2xl border border-gray-700 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold uppercase text-gray-400">Nodes (0–{count - 1}):</span>
                <input
                  type="number"
                  min={0}
                  max={count - 1}
                  value={nodeA}
                  onChange={(e) => setNodeA(Math.max(0, Math.min(count - 1, Number(e.target.value))))}
                  className="w-16 bg-gray-900 border border-gray-600 rounded-lg px-2 py-2 text-sm text-center"
                  disabled={isBusy}
                />
                <input
                  type="number"
                  min={0}
                  max={count - 1}
                  value={nodeB}
                  onChange={(e) => setNodeB(Math.max(0, Math.min(count - 1, Number(e.target.value))))}
                  className="w-16 bg-gray-900 border border-gray-600 rounded-lg px-2 py-2 text-sm text-center"
                  disabled={isBusy}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => union(nodeA, nodeB)} disabled={isBusy}>
                  <Link2 className="w-4 h-4 mr-1.5" /> Union({nodeA}, {nodeB})
                </Button>
                <Button size="sm" variant="secondary" onClick={() => find(nodeA)} disabled={isBusy}>
                  <Search className="w-4 h-4 mr-1.5" /> Find({nodeA})
                </Button>
                <Button size="sm" variant="outline" onClick={() => connected(nodeA, nodeB)} disabled={isBusy}>
                  <CheckCircle2 className="w-4 h-4 mr-1.5" /> Connected?
                </Button>
                <Button size="sm" variant="outline" onClick={reset} disabled={isBusy} className="text-red-400">
                  <RotateCcw className="w-4 h-4" />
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

          <div className="text-center">
            <motion.div key={message} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="inline-block px-5 py-2 rounded-full bg-brand-dark border border-white/10 text-xs text-brand-teal font-mono">
              {message}
            </motion.div>
          </div>

          {/* Forest Canvas */}
          <div className="w-full h-[460px] bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden shadow-inner relative">
            <div
              className="absolute inset-0 opacity-10 pointer-events-none"
              style={{
                backgroundImage: 'radial-gradient(#4b5563 1px, transparent 1px)',
                backgroundSize: '20px 20px'
              }}
            />
            <svg className="w-full h-full" viewBox="0 0 1000 440" preserveAspectRatio="xMidYMin meet">
              <AnimatePresence>
                {edges.map(edge => (
                  <motion.line
                    key={edge.id}
                    initial={{ opacity: 0 }}
                    animate={{ x1: edge.x1, y1: edge.y1, x2: edge.x2, y2: edge.y2, opacity: 1 }}
                    exit={{ opacity: 0 }}
                    stroke={edge.highlighted ? '#00f5ff' : '#4b5563'}
                    strokeWidth={edge.highlighted ? 3 : 2}
                  />
                ))}
              </AnimatePresence>

              <AnimatePresence>
                {nodes.map(node => {
                  const isRoot = node.parent === node.id;
                  const stroke =
                    node.state === 'compressed'
                      ? '#22c55e'
                      : node.state === 'root'
                        ? '#facc15'
                        : node.state === 'active'
                          ? '#00f5ff'
                          : isRoot
                            ? '#00f5ff'
                            : '#475569';

                  return (
                    <motion.g
                      key={node.id}
                      animate={{ x: node.x, y: node.y }}
                      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                    >
                      <circle r={23} fill={isRoot ? '#083344' : '#0f172a'} stroke={stroke} strokeWidth={2.5} />
                      <text textAnchor="middle" dy=".35em" fill="#fff" fontSize="14" fontWeight="800">
                        {node.id}
                      </text>
                      {isRoot && (
                        <text y={-31} textAnchor="middle" fill="#00f5ff" fontSize="9" fontWeight="800">
                          rank:{node.rank}
                        </text>
                      )}
                    </motion.g>
                  );
                })}
              </AnimatePresence>
            </svg>
          </div>
        </div>
      </div>

      <ConceptWindow
        isOpen={isConceptOpen}
        onClose={() => setIsConceptOpen(false)}
        title="Disjoint Set Union"
        concept={conceptData.concept}
        pseudocode={conceptData.pseudocode}
      />
    </div>
  );
};
