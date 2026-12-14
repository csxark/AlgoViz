import React from 'react';
import { Button } from '../../../shared/components/Button';
import { Play, RotateCcw, FastForward, SkipBack } from 'lucide-react';
import { DPProblemType } from '../types';

interface ControlPanelProps {
  problem: DPProblemType;
  onProblemChange: (p: DPProblemType) => void;
  inputs: Record<string, any>;
  onInputChange: (key: string, val: any) => void;
  onStart: () => void;
  onReset: () => void;
  hasHistory?: boolean;
  historyIdx?: number;
  totalHistory?: number;
  onStepBackward?: () => void;
  onStepForward?: () => void;
  isPlaying: boolean;
  message: string;
  result: string | null;
  speed: number;
  onSpeedChange: (s: number) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  problem,
  onProblemChange,
  inputs,
  onInputChange,
  onStart,
  onReset,
  hasHistory,
  historyIdx = 0,
  totalHistory = 0,
  onStepBackward,
  onStepForward,
  isPlaying,
  message,
  result,
  speed,
  onSpeedChange
}) => {
  return (
    <div className="bg-gray-800 p-4 rounded-xl border border-gray-700 shadow-xl space-y-4">
      {/* Problem Select */}
      <div className="flex flex-wrap bg-gray-900 rounded-lg p-1 gap-1">
        {([
          { id: 'lcs', label: 'LCS' },
          { id: 'knapsack', label: 'Knapsack' },
          { id: 'edit_distance', label: 'Edit Dist' },
          { id: 'coin_change', label: 'Coins' },
          { id: 'fibonacci', label: 'Fibonacci' },
        ] as { id: DPProblemType; label: string }[]).map(p => (
          <button
            key={p.id}
            onClick={() => !isPlaying && onProblemChange(p.id)}
            className={`flex-1 min-w-[70px] px-2.5 py-1.5 text-[11px] font-bold rounded-md uppercase transition-all ${
              problem === p.id ? 'bg-primary-600 text-white shadow' : 'text-gray-400 hover:text-gray-200'
            } ${isPlaying ? 'opacity-50 cursor-not-allowed' : ''}`}
            disabled={isPlaying}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-2 gap-2">
        {(problem === 'lcs' || problem === 'edit_distance') && (
          <>
            <input 
              className="bg-gray-900 border border-gray-600 rounded px-2 py-1.5 text-sm text-white"
              value={inputs.str1 || ''}
              onChange={(e) => onInputChange('str1', e.target.value)}
              placeholder="String 1"
              maxLength={8}
              disabled={isPlaying}
            />
            <input 
              className="bg-gray-900 border border-gray-600 rounded px-2 py-1.5 text-sm text-white"
              value={inputs.str2 || ''}
              onChange={(e) => onInputChange('str2', e.target.value)}
              placeholder="String 2"
              maxLength={8}
              disabled={isPlaying}
            />
          </>
        )}
        {problem === 'fibonacci' && (
          <input 
            type="number"
            className="col-span-2 bg-gray-900 border border-gray-600 rounded px-2 py-1.5 text-sm text-white w-full"
            value={inputs.n ?? 6}
            onChange={(e) => onInputChange('n', parseInt(e.target.value, 10) || 1)}
            placeholder="N (max 20)"
            min={1}
            max={20}
            disabled={isPlaying}
          />
        )}
        {problem === 'knapsack' && (
          <div className="col-span-2 flex items-center justify-between gap-3 bg-gray-900/70 px-3 py-2 rounded border border-gray-700">
            <span className="text-xs text-gray-400 uppercase font-bold">Capacity (1-12)</span>
            <input
              type="number"
              min={1}
              max={12}
              value={inputs.capacity ?? 7}
              onChange={(e) => onInputChange('capacity', Math.max(1, Math.min(12, parseInt(e.target.value, 10) || 1)))}
              disabled={isPlaying}
              className="w-20 bg-gray-950 border border-gray-600 rounded px-2 py-1 text-sm text-white text-center"
            />
          </div>
        )}
        {problem === 'coin_change' && (
          <>
            <input 
              className="bg-gray-900 border border-gray-600 rounded px-2 py-1.5 text-sm text-white"
              value={inputs.coinsStr || ''}
              onChange={(e) => onInputChange('coinsStr', e.target.value)}
              placeholder="Coins (e.g. 1,3,4)"
              disabled={isPlaying}
            />
            <input 
              type="number"
              min={1}
              max={15}
              className="bg-gray-900 border border-gray-600 rounded px-2 py-1.5 text-sm text-white"
              value={inputs.amount ?? 6}
              onChange={(e) => onInputChange('amount', Math.max(1, Math.min(15, parseInt(e.target.value, 10) || 1)))}
              placeholder="Amount (1-15)"
              disabled={isPlaying}
            />
          </>
        )}
      </div>

      {/* Controls */}
      <div className="flex gap-2">
        <Button onClick={onStart} disabled={isPlaying} className="flex-1" size="sm">
          <Play className="w-3 h-3 mr-2" /> Start
        </Button>
        {hasHistory && onStepBackward && onStepForward && (
          <>
            <Button onClick={onStepBackward} disabled={historyIdx <= 0} variant="outline" size="sm" title="Step Backward">
              <SkipBack className="w-3 h-3" />
            </Button>
            <Button onClick={onStepForward} disabled={historyIdx >= totalHistory - 1} variant="outline" size="sm" title="Step Forward">
              <FastForward className="w-3 h-3" />
            </Button>
          </>
        )}
        <Button onClick={onReset} variant="outline" size="sm" className="text-red-400">
          <RotateCcw className="w-3 h-3" />
        </Button>
      </div>
      {hasHistory && (
        <div className="text-[10px] font-mono text-gray-400 text-right">
          Review Step {historyIdx + 1} / {totalHistory}
        </div>
      )}

      {/* Status */}
      <div className="bg-black/30 rounded p-3 text-center min-h-[60px] flex items-center justify-center">
        <p className={`text-sm font-mono ${result ? 'text-green-400 font-bold' : 'text-gray-300'}`}>
          {result || message}
        </p>
      </div>

      {/* Speed */}
      <div className="flex items-center space-x-2">
        <span className="text-xs text-gray-500 uppercase">Speed</span>
        <input 
          type="range" min="0.5" max="3" step="0.5"
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          className="flex-1 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
        />
      </div>
    </div>
  );
};