import React, { useState } from 'react';
import { Button } from '../../../shared/components/Button';
import { Search, RefreshCw, Shuffle, Sliders, ListPlus, Play, Pause, SkipBack, FastForward } from 'lucide-react';
import { SearchAlgorithm } from '../types';

interface ControlPanelProps {
  onSearch: (val: number) => void;
  onGenerate: (allowDuplicates?: boolean) => void;
  onCustomArray: (values: number[]) => void;
  onReset: () => void;
  algorithm: SearchAlgorithm;
  onAlgorithmChange: (alg: SearchAlgorithm) => void;
  isRunning: boolean;
  hasSteps: boolean;
  currentStepIndex: number;
  totalSteps: number;
  onTogglePlayPause: () => void;
  onStepForward: () => void;
  onStepBackward: () => void;
  speed: number;
  onSpeedChange: (s: number) => void;
}

const ALGORITHMS: { id: SearchAlgorithm; label: string }[] = [
  { id: 'binary', label: 'Binary Search' },
  { id: 'lower_bound', label: 'Lower Bound' },
  { id: 'upper_bound', label: 'Upper Bound' },
  { id: 'jump', label: 'Jump Search' },
  { id: 'linear', label: 'Linear Search' },
];

export const ControlPanel: React.FC<ControlPanelProps> = ({
  onSearch,
  onGenerate,
  onCustomArray,
  onReset,
  algorithm,
  onAlgorithmChange,
  isRunning,
  hasSteps,
  currentStepIndex,
  totalSteps,
  onTogglePlayPause,
  onStepForward,
  onStepBackward,
  speed,
  onSpeedChange
}) => {
  const [input, setInput] = useState('');
  const [customInput, setCustomInput] = useState('');

  const handleSearch = () => {
    const val = parseInt(input);
    if (!isNaN(val)) {
      onSearch(val);
    }
  };

  const handleApplyCustom = () => {
    const nums = customInput
      .split(/[\s,]+/)
      .map(s => parseInt(s.trim(), 10))
      .filter(n => !isNaN(n));
    if (nums.length > 0) {
      onCustomArray(nums);
      setCustomInput('');
    }
  };

  return (
    <div className="bg-brand-dark p-6 rounded-2xl border border-brand-blue/30 shadow-2xl space-y-5">
      {/* Algorithm Selector */}
      <div className="flex flex-wrap gap-1.5 bg-brand-darkest p-1.5 rounded-xl border border-white/5">
        {ALGORITHMS.map((alg) => (
          <button
            key={alg.id}
            onClick={() => !isRunning && onAlgorithmChange(alg.id)}
            disabled={isRunning}
            className={`flex-1 min-w-[96px] px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
              algorithm === alg.id
                ? 'bg-brand-teal text-brand-darkest shadow-[0_0_15px_rgba(0,245,255,0.3)]'
                : 'text-white/40 hover:text-white/80'
            } ${isRunning ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {alg.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-teal/50" />
            <input
              type="number"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Target value"
              className="w-full pl-10 pr-4 py-3 bg-brand-darkest border border-brand-blue/50 rounded-xl text-brand-light focus:ring-2 focus:ring-brand-teal outline-none transition-all placeholder:text-brand-teal/30"
              disabled={isRunning}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <Button onClick={handleSearch} disabled={isRunning || !input} className="shrink-0">
            Find
          </Button>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={() => onGenerate(false)} disabled={isRunning} title="Unique sorted array">
            <Shuffle className="w-4 h-4 mr-2" /> Shuffle
          </Button>
          <Button variant="outline" onClick={() => onGenerate(true)} disabled={isRunning} title="Sorted array with duplicates for Lower/Upper Bound">
            Dups
          </Button>
          <Button variant="outline" onClick={onReset} disabled={isRunning} className="text-red-400 border-red-900/30">
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Custom Dataset Input */}
      <div className="flex gap-2 pt-3 border-t border-brand-blue/20">
        <input
          type="text"
          value={customInput}
          onChange={(e) => setCustomInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleApplyCustom()}
          placeholder="Custom values (e.g. 2, 5, 5, 9, 14, 21)"
          className="flex-1 px-3 py-2 bg-brand-darkest border border-white/10 rounded-xl text-xs text-brand-light placeholder:text-white/25 focus:ring-1 focus:ring-brand-teal outline-none"
          disabled={isRunning}
        />
        <Button variant="secondary" size="sm" onClick={handleApplyCustom} disabled={isRunning || !customInput.trim()}>
          <ListPlus className="w-3.5 h-3.5 mr-1.5" /> Load
        </Button>
      </div>

      <div className="pt-3 border-t border-brand-blue/20 space-y-4">
        {hasSteps && (
          <div className="flex items-center justify-between gap-3 bg-brand-darkest px-4 py-2.5 rounded-xl border border-white/10">
            <div className="flex items-center gap-2">
              <button onClick={onStepBackward} disabled={currentStepIndex <= 0} className="p-1.5 rounded hover:bg-white/10 disabled:opacity-30">
                <SkipBack className="w-4 h-4 text-brand-teal" />
              </button>
              <button onClick={onTogglePlayPause} className="p-2 rounded-full bg-brand-teal text-black hover:bg-white transition-colors">
                {isRunning ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
              </button>
              <button onClick={onStepForward} disabled={currentStepIndex >= totalSteps - 1} className="p-1.5 rounded hover:bg-white/10 disabled:opacity-30">
                <FastForward className="w-4 h-4 text-brand-teal" />
              </button>
            </div>
            <span className="text-[11px] font-mono text-white/60">Step {currentStepIndex + 1} / {totalSteps}</span>
          </div>
        )}

        <div className="flex items-center gap-4">
          <div className="p-2 bg-brand-teal/10 rounded-lg">
            <Sliders className="w-4 h-4 text-brand-teal" />
          </div>
          <span className="text-xs font-bold uppercase tracking-widest text-brand-teal">Delay</span>
          <input
            type="range"
            min="200"
            max="2000"
            step="100"
            value={speed}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
            className="flex-1 h-1.5 bg-brand-blue/30 rounded-lg appearance-none cursor-pointer accent-brand-teal"
          />
          <span className="text-xs font-mono text-brand-teal w-12 text-right">{speed}ms</span>
        </div>
      </div>
    </div>
  );
};
