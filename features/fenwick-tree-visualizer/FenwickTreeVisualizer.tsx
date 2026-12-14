import React, { useState } from 'react';
import { ArrowLeft, BookOpen, Sliders, Binary, Plus, Search, Shuffle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useFenwickTree } from './hooks/useFenwickTree';
import { Button } from '../../shared/components/Button';
import { Header } from '../../shared/components/Header';
import { ConceptWindow } from '../../shared/components/ConceptWindow';
import { MobileLandscapeAlert } from '../../shared/components/MobileLandscapeAlert';
import { CONCEPTS } from '../../shared/constants';

interface FenwickTreeVisualizerProps {
  onBack: () => void;
}

export const FenwickTreeVisualizer: React.FC<FenwickTreeVisualizerProps> = ({ onBack }) => {
  const {
    arr,
    bit,
    activeIndices,
    isBusy,
    message,
    lastResult,
    speed,
    setSpeed,
    generateRandom,
    pointAdd,
    queryRange
  } = useFenwickTree();

  const [uIdx, setUIdx] = useState(2);
  const [uDelta, setUDelta] = useState(4);
  const [qL, setQL] = useState(1);
  const [qR, setQR] = useState(5);
  const [isConceptOpen, setIsConceptOpen] = useState(false);
  const conceptData = CONCEPTS['fenwick-tree'];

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
              <Binary className="w-5 h-5 text-[#00f5ff]" />
              <h1 className="text-xl sm:text-2xl font-black uppercase">
                Fenwick <span className="text-[#00f5ff]">Tree (BIT)</span>
              </h1>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Button size="sm" variant="secondary" onClick={() => generateRandom(8)} disabled={isBusy}>
              <Shuffle className="w-4 h-4 mr-2" /> Random Array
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

        <div className="max-w-7xl mx-auto w-full p-6 sm:p-8 space-y-8">
          {/* Controls */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2 bg-gray-800 p-5 rounded-2xl border border-gray-700 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-gray-400">Point Update (0-based idx + delta)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    max={arr.length - 1}
                    value={uIdx}
                    onChange={(e) => setUIdx(Number(e.target.value))}
                    className="w-16 bg-gray-900 border border-gray-600 rounded-lg px-2 py-2 text-sm text-center"
                    disabled={isBusy}
                  />
                  <span className="text-gray-400">+=</span>
                  <input
                    type="number"
                    value={uDelta}
                    onChange={(e) => setUDelta(Number(e.target.value))}
                    className="w-20 bg-gray-900 border border-gray-600 rounded-lg px-2 py-2 text-sm text-center"
                    disabled={isBusy}
                  />
                  <Button size="sm" onClick={() => pointAdd(uIdx, uDelta)} disabled={isBusy}>
                    <Plus className="w-4 h-4 mr-1" /> Update
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-gray-400">Range Sum Query [L .. R]</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    max={arr.length - 1}
                    value={qL}
                    onChange={(e) => setQL(Number(e.target.value))}
                    className="w-16 bg-gray-900 border border-gray-600 rounded-lg px-2 py-2 text-sm text-center"
                    disabled={isBusy}
                  />
                  <span className="text-gray-400">to</span>
                  <input
                    type="number"
                    min={0}
                    max={arr.length - 1}
                    value={qR}
                    onChange={(e) => setQR(Number(e.target.value))}
                    className="w-16 bg-gray-900 border border-gray-600 rounded-lg px-2 py-2 text-sm text-center"
                    disabled={isBusy}
                  />
                  <Button size="sm" variant="secondary" onClick={() => queryRange(qL, qR)} disabled={isBusy}>
                    <Search className="w-4 h-4 mr-1" /> Sum
                  </Button>
                </div>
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
                min="200"
                max="1500"
                step="50"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="w-full h-1.5 bg-brand-blue/30 rounded-lg appearance-none cursor-pointer accent-brand-teal"
              />
            </div>
          </div>

          {/* Narration & Result */}
          <div className="flex flex-wrap items-center justify-center gap-4">
            <motion.div key={message} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-5 py-2 rounded-full bg-brand-dark border border-white/10 text-xs text-brand-teal font-mono">
              {message}
            </motion.div>
            {lastResult && (
              <div className="px-5 py-2 rounded-full bg-green-500/20 border border-green-500/50 text-xs text-green-400 font-mono font-bold">
                {lastResult}
              </div>
            )}
          </div>

          {/* Base Array */}
          <div className="glass-card rounded-3xl p-6 border-white/5 space-y-4">
            <h2 className="text-xs font-black uppercase tracking-widest text-white/50">Input Array (0-Indexed)</h2>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
              {arr.map((val, idx) => (
                <div key={idx} className="bg-gray-900 border border-gray-800 rounded-xl p-3 text-center">
                  <div className="text-[10px] font-mono text-white/30 mb-1">arr[{idx}]</div>
                  <div className="text-lg font-black text-white font-mono">{val}</div>
                </div>
              ))}
            </div>
          </div>

          {/* BIT Array + Responsibility Ranges */}
          <div className="glass-card rounded-3xl p-6 border-white/5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-black uppercase tracking-widest text-[#00f5ff]">BIT Array (1-Indexed) & Responsibility Ranges</h2>
              <span className="text-[10px] font-mono text-white/40">Range length = i & -i</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
              {bit.slice(1).map((val, zeroBased) => {
                const idx = zeroBased + 1;
                const lsb = idx & -idx;
                const rangeStart = idx - lsb;
                const rangeEnd = idx - 1;
                const isActive = activeIndices.includes(idx);

                return (
                  <motion.div
                    key={idx}
                    animate={{ scale: isActive ? 1.06 : 1 }}
                    className={`rounded-2xl p-4 border-2 transition-all ${
                      isActive
                        ? 'bg-[#00f5ff]/15 border-[#00f5ff] shadow-[0_0_25px_rgba(0,245,255,0.3)]'
                        : 'bg-gray-900/90 border-gray-800'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono text-white/40 mb-1">
                      <span>bit[{idx}]</span>
                      <span className="text-[#00f5ff]/70">{idx.toString(2).padStart(4, '0')}</span>
                    </div>
                    <div className={`text-2xl font-black font-mono text-center my-2 ${isActive ? 'text-[#00f5ff]' : 'text-white'}`}>
                      {val}
                    </div>
                    <div className="text-[10px] font-mono text-center text-white/50 bg-black/40 rounded-lg py-1">
                      covers [{rangeStart}..{rangeEnd}]
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <ConceptWindow
        isOpen={isConceptOpen}
        onClose={() => setIsConceptOpen(false)}
        title="Fenwick Tree (BIT)"
        concept={conceptData.concept}
        pseudocode={conceptData.pseudocode}
      />
    </div>
  );
};
