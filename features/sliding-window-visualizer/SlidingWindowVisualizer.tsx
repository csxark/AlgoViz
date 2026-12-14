import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ArrowLeft, BookOpen, PanelsLeftRight, Play, Pause, SkipBack, FastForward, RotateCcw, Shuffle } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '../../shared/components/Button';
import { Header } from '../../shared/components/Header';
import { ConceptWindow } from '../../shared/components/ConceptWindow';
import { MobileLandscapeAlert } from '../../shared/components/MobileLandscapeAlert';
import { CONCEPTS } from '../../shared/constants';

type Mode = 'variable_window' | 'fixed_window' | 'monotonic_stack';

interface StepFrame {
  left: number;
  right: number;
  currentIdx: number;
  stack: number[];
  output: (number | string)[];
  highlightIndices: number[];
  metricLabel: string;
  message: string;
}

export const SlidingWindowVisualizer: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [mode, setMode] = useState<Mode>('variable_window');
  const [arr, setArr] = useState<number[]>([2, 1, 5, 1, 3, 2, 4, 1]);
  const [kVal, setKVal] = useState<number>(7);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [isConceptOpen, setIsConceptOpen] = useState(false);
  const timerRef = useRef<number | null>(null);
  const conceptData = CONCEPTS['sliding-window'];

  const steps: StepFrame[] = useMemo(() => {
    const frames: StepFrame[] = [];
    const n = arr.length;

    if (mode === 'variable_window') {
      const targetSum = Math.max(1, kVal);
      let left = 0;
      let sum = 0;
      let best = 0;
      frames.push({
        left: 0,
        right: -1,
        currentIdx: -1,
        stack: [],
        output: [],
        highlightIndices: [],
        metricLabel: `Best Len: 0 | Target Sum ≤ ${targetSum}`,
        message: `Variable Sliding Window: Find longest subarray with sum ≤ ${targetSum}`
      });

      for (let right = 0; right < n; right++) {
        sum += arr[right];
        frames.push({
          left,
          right,
          currentIdx: right,
          stack: [],
          output: [],
          highlightIndices: [right],
          metricLabel: `Sum: ${sum} | Best Len: ${best}`,
          message: `Expand right=${right} (+${arr[right]}) -> window sum = ${sum}`
        });

        while (sum > targetSum && left <= right) {
          sum -= arr[left];
          left++;
          frames.push({
            left,
            right,
            currentIdx: left,
            stack: [],
            output: [],
            highlightIndices: [left],
            metricLabel: `Sum: ${sum} | Best Len: ${best}`,
            message: `Sum exceeded ${targetSum}! Shrink left -> ${left}, sum = ${sum}`
          });
        }

        const len = right - left + 1;
        if (len > best) best = len;
        frames.push({
          left,
          right,
          currentIdx: right,
          stack: [],
          output: [],
          highlightIndices: Array.from({ length: Math.max(0, right - left + 1) }, (_, x) => left + x),
          metricLabel: `Sum: ${sum} | Best Len: ${best}`,
          message: `Valid window [${left}..${right}] (len ${len}), best = ${best}`
        });
      }
    } else if (mode === 'fixed_window') {
      const winSize = Math.max(1, Math.min(kVal, n));
      let sum = 0;
      let bestSum = -Infinity;
      let bestRange: [number, number] = [0, winSize - 1];

      for (let right = 0; right < n; right++) {
        sum += arr[right];
        const left = Math.max(0, right - winSize + 1);
        if (right >= winSize) {
          sum -= arr[right - winSize];
        }
        const valid = right >= winSize - 1;
        if (valid && sum > bestSum) {
          bestSum = sum;
          bestRange = [left, right];
        }
        frames.push({
          left,
          right,
          currentIdx: right,
          stack: [],
          output: [],
          highlightIndices: valid ? Array.from({ length: winSize }, (_, x) => left + x) : [right],
          metricLabel: `Window Sum: ${sum} | Max Sum (k=${winSize}): ${bestSum === -Infinity ? '-' : bestSum}`,
          message: valid
            ? `Window [${left}..${right}] sum = ${sum} (Best: [${bestRange[0]}..${bestRange[1]}] = ${bestSum})`
            : `Building initial window of size ${winSize}...`
        });
      }
    } else {
      // Monotonic Stack: Next Greater Element
      const res: (number | string)[] = Array(n).fill('-1');
      const st: number[] = [];
      frames.push({
        left: -1,
        right: -1,
        currentIdx: -1,
        stack: [],
        output: [...res],
        highlightIndices: [],
        metricLabel: `Stack Size: 0`,
        message: 'Monotonic Decreasing Stack: Find Next Greater Element for each index'
      });

      for (let i = 0; i < n; i++) {
        frames.push({
          left: -1,
          right: -1,
          currentIdx: i,
          stack: [...st],
          output: [...res],
          highlightIndices: [i],
          metricLabel: `Checking arr[${i}] = ${arr[i]}`,
          message: `Inspecting arr[${i}] = ${arr[i]}`
        });

        while (st.length > 0 && arr[st[st.length - 1]] < arr[i]) {
          const prev = st.pop()!;
          res[prev] = arr[i];
          frames.push({
            left: -1,
            right: -1,
            currentIdx: i,
            stack: [...st],
            output: [...res],
            highlightIndices: [prev, i],
            metricLabel: `Resolved NGE[${prev}] = ${arr[i]}`,
            message: `${arr[i]} > ${arr[prev]}: popped index ${prev}, Next Greater = ${arr[i]}`
          });
        }

        st.push(i);
        frames.push({
          left: -1,
          right: -1,
          currentIdx: i,
          stack: [...st],
          output: [...res],
          highlightIndices: [i],
          metricLabel: `Stack Size: ${st.length}`,
          message: `Pushed index ${i} (${arr[i]}) onto monotonic stack`
        });
      }
    }

    return frames;
  }, [arr, mode, kVal]);

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [mode, arr, kVal]);

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = window.setInterval(() => {
        setStepIdx(prev => {
          if (prev >= steps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 900 / speed);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isPlaying, steps.length, speed]);

  const current = steps[stepIdx] || steps[0];

  const randomize = () => {
    setArr(Array.from({ length: 8 }, () => Math.floor(Math.random() * 12) + 1));
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-100 flex flex-col">
      <Header />
      <MobileLandscapeAlert />

      <div className="flex-1 flex flex-col pt-24 overflow-y-auto">
        <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/5 bg-black/20 backdrop-blur gap-4">
          <div className="flex items-center space-x-4">
            <Button variant="outline" size="sm" onClick={onBack} className="rounded-full w-10 h-10 p-0 flex items-center justify-center shrink-0 border-white/10">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center space-x-3">
              <PanelsLeftRight className="w-5 h-5 text-[#00f5ff]" />
              <h1 className="text-xl sm:text-2xl font-black uppercase">
                Sliding Window <span className="text-[#00f5ff]">& Monotonic Stack</span>
              </h1>
            </div>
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

        <div className="max-w-6xl mx-auto w-full p-6 sm:p-8 space-y-6">
          {/* Controls */}
          <div className="bg-gray-800 p-5 rounded-2xl border border-gray-700 flex flex-col lg:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap bg-gray-900 rounded-xl p-1 gap-1">
              {([
                { id: 'variable_window', label: 'Variable Window' },
                { id: 'fixed_window', label: 'Fixed Window' },
                { id: 'monotonic_stack', label: 'Monotonic Stack' },
              ] as { id: Mode; label: string }[]).map(m => (
                <button
                  key={m.id}
                  onClick={() => {
                    setMode(m.id);
                    if (m.id === 'fixed_window') setKVal(3);
                    else if (m.id === 'variable_window') setKVal(7);
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-black uppercase transition-all ${
                    mode === m.id ? 'bg-[#00f5ff] text-black' : 'text-white/50 hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {mode !== 'monotonic_stack' && (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase text-gray-400">
                    {mode === 'variable_window' ? 'Max Sum:' : 'Window K:'}
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={mode === 'fixed_window' ? arr.length : 30}
                    value={kVal}
                    onChange={(e) => setKVal(Number(e.target.value) || 1)}
                    className="w-16 bg-gray-900 border border-gray-600 rounded-lg px-2 py-1.5 text-sm text-center"
                  />
                </div>
              )}

              <Button size="sm" variant="outline" onClick={randomize}>
                <Shuffle className="w-4 h-4 mr-1.5" /> Random
              </Button>

              <div className="flex items-center gap-1.5 bg-gray-900 px-3 py-1.5 rounded-xl border border-white/10">
                <button onClick={() => { setIsPlaying(false); setStepIdx(p => Math.max(0, p - 1)); }} className="p-1.5 hover:bg-white/10 rounded">
                  <SkipBack className="w-4 h-4" />
                </button>
                <button onClick={() => { if (stepIdx >= steps.length - 1) setStepIdx(0); setIsPlaying(!isPlaying); }} className="p-2 bg-[#00f5ff] text-black rounded-full">
                  {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                </button>
                <button onClick={() => { setIsPlaying(false); setStepIdx(p => Math.min(steps.length - 1, p + 1)); }} className="p-1.5 hover:bg-white/10 rounded">
                  <FastForward className="w-4 h-4" />
                </button>
                <button onClick={() => { setIsPlaying(false); setStepIdx(0); }} className="p-1.5 hover:bg-white/10 rounded text-red-400">
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Status */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-white/[0.03] border border-white/10">
            <span className="text-xs font-mono text-[#00f5ff]">{current?.message}</span>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="text-white/70">{current?.metricLabel}</span>
              <span className="text-white/40">Step {stepIdx + 1}/{steps.length}</span>
            </div>
          </div>

          {/* Array Visualization */}
          <div className="glass-card rounded-3xl p-8 border-white/10 space-y-8">
            <div className="flex flex-wrap justify-center gap-3 pt-6">
              {arr.map((val, idx) => {
                const inWindow =
                  mode !== 'monotonic_stack' &&
                  current.right >= 0 &&
                  idx >= current.left &&
                  idx <= current.right;
                const isActive = current.currentIdx === idx;
                const isLeft = mode !== 'monotonic_stack' && current.left === idx && current.right >= 0;
                const isRight = mode !== 'monotonic_stack' && current.right === idx;

                return (
                  <div key={idx} className="relative flex flex-col items-center">
                    <div className="h-7 flex items-center gap-1 mb-1">
                      {isLeft && <span className="px-1.5 py-0.5 rounded bg-yellow-500 text-black text-[9px] font-black">L</span>}
                      {isRight && <span className="px-1.5 py-0.5 rounded bg-[#00f5ff] text-black text-[9px] font-black">R</span>}
                      {mode === 'monotonic_stack' && isActive && (
                        <span className="px-1.5 py-0.5 rounded bg-[#00f5ff] text-black text-[9px] font-black">i</span>
                      )}
                    </div>
                    <motion.div
                      animate={{ scale: isActive ? 1.08 : 1 }}
                      className={`w-14 h-16 rounded-2xl border-2 flex items-center justify-center font-mono text-xl font-black transition-all ${
                        isActive
                          ? 'bg-[#00f5ff]/20 border-[#00f5ff] text-[#00f5ff]'
                          : inWindow
                            ? 'bg-emerald-500/15 border-emerald-400 text-emerald-300'
                            : 'bg-gray-900 border-gray-700 text-white'
                      }`}
                    >
                      {val}
                    </motion.div>
                    <span className="mt-1.5 text-[10px] font-mono text-white/30">[{idx}]</span>
                    {mode === 'monotonic_stack' && current.output[idx] !== undefined && (
                      <span className="mt-1 px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-mono text-[#00f5ff]">
                        NGE: {current.output[idx]}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Monotonic Stack View */}
            {mode === 'monotonic_stack' && (
              <div className="border-t border-white/10 pt-6">
                <div className="text-xs font-black uppercase tracking-widest text-white/50 mb-3">
                  Monotonic Stack (Bottom → Top)
                </div>
                <div className="flex flex-wrap gap-2">
                  {current.stack.length === 0 ? (
                    <span className="text-xs text-white/30 italic">Stack empty</span>
                  ) : (
                    current.stack.map((sIdx) => (
                      <div key={sIdx} className="px-4 py-2 rounded-xl bg-[#00f5ff]/10 border border-[#00f5ff]/30 font-mono text-xs text-[#00f5ff]">
                        idx {sIdx} ({arr[sIdx]})
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <ConceptWindow
        isOpen={isConceptOpen}
        onClose={() => setIsConceptOpen(false)}
        title="Sliding Window & Monotonic Stack"
        concept={conceptData.concept}
        pseudocode={conceptData.pseudocode}
      />
    </div>
  );
};
