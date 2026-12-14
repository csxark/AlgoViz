
import React, { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen, Layers, Sliders, Brain } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAVLTree } from './hooks/useAVLTree';
import { AVLCanvas } from './components/AVLCanvas';
import { ControlPanel } from './components/ControlPanel';
import { ComparisonMode } from './components/ComparisonMode';
import { Button } from '../../shared/components/Button';
import { Header } from '../../shared/components/Header';
// import { ChatPanel } from '../ai-tutor/ChatPanel';
import { ConceptWindow } from '../../shared/components/ConceptWindow';
import { CONCEPTS } from '../../shared/constants';
import { MobileLandscapeAlert } from '../../shared/components/MobileLandscapeAlert';

interface AVLVisualizerProps {
  onBack: () => void;
}

export const AVLVisualizer: React.FC<AVLVisualizerProps> = ({ onBack }) => {
  const { 
    visualNodes, visualEdges, bstNodes, bstEdges, insert, search, remove, insertWorstCase, insertRandom, reset, operation, message, comparisonStats, speed, setSpeed
  } = useAVLTree();

  const [showComparison, setShowComparison] = useState(false);
  const [isConceptOpen, setIsConceptOpen] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizAnswer, setQuizAnswer] = useState<string | null>(null);
  const conceptData = CONCEPTS['avl-tree'] || { concept: '', pseudocode: '' };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-100 flex flex-col">
      <Header />
      <MobileLandscapeAlert />
      
      <div className="flex-1 flex flex-col lg:flex-row pt-20 lg:h-screen lg:overflow-hidden relative">
        <main className="flex-1 flex flex-col relative min-h-[calc(100vh-4rem)] lg:min-h-0 lg:h-auto overflow-y-auto lg:overflow-hidden">
          
          <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/5 bg-black/20 backdrop-blur gap-4 shrink-0 z-10">
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" onClick={onBack} className="rounded-full w-10 h-10 p-0 flex items-center justify-center shrink-0 border-white/10">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <h1 className="text-xl sm:text-2xl font-black uppercase">AVL <span className="text-[#00f5ff]">Tree</span></h1>
            </div>
            
            <div className="flex items-center space-x-3">
              <button onClick={() => setIsConceptOpen(!isConceptOpen)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-full border transition-all ${
                  isConceptOpen ? 'bg-brand-teal text-black border-brand-teal' : 'bg-white/5 border-white/10 text-brand-teal/70 hover:bg-white/10'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span className="text-[10px] font-black uppercase tracking-widest">Logic Docs</span>
              </button>
              <Button size="sm" variant={showComparison ? 'primary' : 'outline'} onClick={() => setShowComparison(!showComparison)} className="rounded-full">
                <Layers className="w-4 h-4 mr-2" /> {showComparison ? 'Hide Comp' : 'Compare BST'}
              </Button>
              <Button size="sm" variant={showQuiz ? 'primary' : 'outline'} onClick={() => { setShowQuiz(!showQuiz); setQuizAnswer(null); }} className="rounded-full">
                <Brain className="w-4 h-4 mr-2" /> Quiz
              </Button>
            </div>
          </div>

          <div className="flex-1 flex flex-col bg-[#0a0a0a] relative p-8 overflow-y-auto">
             <div className="max-w-7xl mx-auto w-full space-y-8">
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                  <div className="xl:col-span-2">
                    <ControlPanel onInsert={insert} onSearch={search} onDelete={remove} onReset={reset} onWorstCase={insertWorstCase} onRandom={insertRandom} operation={operation} />
                  </div>
                  
                  <div className="bg-brand-dark p-6 rounded-2xl border border-brand-blue/30 shadow-2xl flex flex-col justify-center">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-2">
                        <Sliders className="w-4 h-4 text-brand-teal" />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-teal/70">System Hz</span>
                      </div>
                      <span className="text-xs font-mono text-brand-teal font-bold">{speed}ms</span>
                    </div>
                    <input type="range" min="100" max="1500" step="50" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-full h-1.5 bg-brand-blue/30 rounded-lg appearance-none cursor-pointer accent-brand-teal" />
                  </div>
                </div>

                <div className="text-center h-8">
                  <motion.div key={message} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="inline-block px-4 py-1.5 rounded-full bg-brand-dark border border-white/5 text-xs text-brand-teal font-bold">
                    {message}
                  </motion.div>
                </div>

                {showQuiz && (
                  <div className="bg-black/80 border border-[#00f5ff]/30 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="text-[10px] font-black uppercase tracking-widest text-[#00f5ff]">Rotation Quiz</span>
                      <p className="text-xs text-white/80">
                        You insert <strong>30 → 10 → 20</strong> into an empty AVL Tree. Which rotation case fixes the imbalance at 30?
                      </p>
                      {quizAnswer && (
                        <p className="text-[11px] font-mono text-[#00f5ff]">
                          {quizAnswer === 'LR' ? 'Correct! Left child (10) -> Right child (20) triggers LR Dual Rotation.' : 'Not quite — trace the path from 30: Left to 10, then Right to 20.'}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2 shrink-0">
                      {['LL', 'RR', 'LR', 'RL'].map(opt => (
                        <button
                          key={opt}
                          onClick={() => setQuizAnswer(opt)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-black border ${
                            quizAnswer === opt
                              ? opt === 'LR'
                                ? 'bg-green-500/20 border-green-500 text-green-400'
                                : 'bg-red-500/20 border-red-500 text-red-400'
                              : 'bg-white/5 border-white/10 text-white/70 hover:border-[#00f5ff]/40'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {!showComparison ? (
                  <AVLCanvas nodes={visualNodes} edges={visualEdges} height={500} />
                ) : (
                  <ComparisonMode avlNodes={visualNodes} avlEdges={visualEdges} bstNodes={bstNodes} bstEdges={bstEdges} stats={comparisonStats} />
                )}
             </div>
          </div>
        </main>

        <ConceptWindow isOpen={isConceptOpen} onClose={() => setIsConceptOpen(false)} title="AVL Tree" concept={conceptData.concept} pseudocode={conceptData.pseudocode} />
        {/* <ChatPanel context="AVL Tree balancing logic." /> */}
      </div>
    </div>
  );
};
