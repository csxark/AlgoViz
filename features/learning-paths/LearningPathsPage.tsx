import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Compass, CheckCircle2, Circle, Play, FileText, Sparkles, Clock, Award, RotateCcw, ArrowRight } from 'lucide-react';
import { Header } from '../../shared/components/Header';
import { LEARNING_TRACKS } from './pathsData';
import { useNavigation } from '../../shared/context/NavigationContext';

const STORAGE_KEY = 'algoviz_learning_progress_v1';

export const LearningPathsPage: React.FC = () => {
  const { navigate } = useNavigation();
  const [activeTrackId, setActiveTrackId] = useState<string>(LEARNING_TRACKS[0].id);
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completedIds));
    } catch {}
  }, [completedIds]);

  const toggleComplete = (stepId: string) => {
    setCompletedIds(prev =>
      prev.includes(stepId) ? prev.filter(id => id !== stepId) : [...prev, stepId]
    );
  };

  const resetProgress = () => {
    setCompletedIds([]);
  };

  const activeTrack = LEARNING_TRACKS.find(t => t.id === activeTrackId) || LEARNING_TRACKS[0];
  const totalStepsCount = LEARNING_TRACKS.reduce((acc, t) => acc + t.steps.length, 0);
  const completedSet = new Set(completedIds);
  const overallPct = Math.round((completedSet.size / totalStepsCount) * 100);

  const trackDone = activeTrack.steps.filter(s => completedSet.has(s.id)).length;
  const trackPct = Math.round((trackDone / activeTrack.steps.length) * 100);
  const nextStep = activeTrack.steps.find(s => !completedSet.has(s.id)) || activeTrack.steps[0];

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#FEFCFB] flex flex-col">
      <Header />

      <main className="flex-1 pt-28 pb-20 px-4 sm:px-8 max-w-7xl mx-auto w-full space-y-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-white/5 pb-8">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[#00f5ff]">
              <Compass className="w-4 h-4" />
              <span className="text-[10px] font-black uppercase tracking-[0.35em]">Structured Curriculum</span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-black uppercase tracking-tighter leading-none">
              Learning <span className="text-[#00f5ff]">Paths</span>
            </h1>
            <p className="text-sm sm:text-base text-white/50">
              Follow step-by-step tracks linking interactive visualizers, C/C++/Java/Python code references, and LeetCode interview patterns. Progress is saved locally.
            </p>
          </div>

          <div className="glass-card rounded-2xl p-5 border-[#00f5ff]/20 bg-[#00f5ff]/[0.03] min-w-[260px] space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 font-black uppercase tracking-wider text-white/70">
                <Award className="w-4 h-4 text-[#00f5ff]" /> Overall Mastery
              </span>
              <span className="font-mono font-black text-[#00f5ff]">{overallPct}%</span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-[#00f5ff]"
                initial={false}
                animate={{ width: `${overallPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] font-mono text-white/40">
              <span>{completedSet.size} / {totalStepsCount} modules done</span>
              {completedSet.size > 0 && (
                <button onClick={resetProgress} className="inline-flex items-center gap-1 text-red-400/80 hover:text-red-400">
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Track Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {LEARNING_TRACKS.map(track => {
            const done = track.steps.filter(s => completedSet.has(s.id)).length;
            const pct = Math.round((done / track.steps.length) * 100);
            const isSelected = track.id === activeTrack.id;
            return (
              <button
                key={track.id}
                onClick={() => setActiveTrackId(track.id)}
                className={`text-left p-5 rounded-2xl border transition-all flex flex-col justify-between gap-4 ${
                  isSelected
                    ? 'bg-[#00f5ff]/10 border-[#00f5ff] shadow-[0_0_25px_rgba(0,245,255,0.15)]'
                    : 'bg-white/[0.02] border-white/10 hover:border-[#00f5ff]/40'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-widest text-[#00f5ff]">
                      {track.difficulty}
                    </span>
                    <span className="text-[10px] font-mono text-white/40 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {track.estimatedHours}
                    </span>
                  </div>
                  <h2 className="text-base font-black uppercase tracking-tight text-white">{track.title}</h2>
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[10px] font-mono text-white/50">
                    <span>{done}/{track.steps.length} complete</span>
                    <span className="text-[#00f5ff]">{pct}%</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-[#00f5ff] transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Track Details & Timeline */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 border-white/10 bg-white/[0.02] space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div className="space-y-1">
              <div className="text-[10px] font-black uppercase tracking-widest text-[#00f5ff]">
                Track Progress: {trackPct}% ({trackDone}/{activeTrack.steps.length})
              </div>
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">{activeTrack.title}</h2>
              <p className="text-sm text-white/55 max-w-2xl">{activeTrack.subtitle}</p>
            </div>
            <button
              onClick={() => navigate(nextStep.view)}
              className="px-6 py-3 rounded-full bg-[#00f5ff] text-black text-xs font-black uppercase tracking-widest hover:bg-white transition-all inline-flex items-center gap-2 shrink-0 self-start md:self-auto"
            >
              Continue: {nextStep.title} <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4">
            {activeTrack.steps.map((step, idx) => {
              const isDone = completedSet.has(step.id);
              return (
                <div
                  key={step.id}
                  className={`rounded-2xl p-5 border transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                    isDone
                      ? 'bg-green-500/[0.06] border-green-500/30'
                      : 'bg-black/40 border-white/10 hover:border-[#00f5ff]/30'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <button
                      onClick={() => toggleComplete(step.id)}
                      className="mt-1 shrink-0 text-[#00f5ff] hover:scale-110 transition-transform"
                      title={isDone ? 'Mark incomplete' : 'Mark complete'}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-6 h-6 text-green-400" />
                      ) : (
                        <Circle className="w-6 h-6 text-white/30 hover:text-[#00f5ff]" />
                      )}
                    </button>
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="text-[10px] font-mono text-[#00f5ff]/70 font-black">
                          STEP {String(idx + 1).padStart(2, '0')}
                        </span>
                        <h3 className={`text-base font-bold ${isDone ? 'text-green-300' : 'text-white'}`}>
                          {step.title}
                        </h3>
                      </div>
                      <p className="text-xs sm:text-sm text-white/50 mt-1">{step.summary}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pl-10 lg:pl-0 shrink-0">
                    <button
                      onClick={() => navigate(step.view)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00f5ff] text-black text-[10px] font-black uppercase tracking-wider hover:bg-white transition-all"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" /> Launch Lab
                    </button>
                    {step.docId && (
                      <button
                        onClick={() => navigate('documentation', { id: step.docId })}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-black uppercase tracking-wider text-white/80 hover:text-[#00f5ff] transition-all"
                      >
                        <FileText className="w-3.5 h-3.5" /> Docs
                      </button>
                    )}
                    {step.patternId && (
                      <button
                        onClick={() => navigate('patterns', { id: step.patternId })}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-black uppercase tracking-wider text-white/80 hover:text-[#00f5ff] transition-all"
                      >
                        <Sparkles className="w-3.5 h-3.5" /> Pattern
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
};

export default LearningPathsPage;
