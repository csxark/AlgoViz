import { useState, useCallback, useRef, useEffect } from 'react';
import { SearchStep, ArrayElement, SearchAlgorithm } from '../types';
import { useSound } from '../../../shared/context/SoundContext';

const INITIAL_SIZE = 15;

export const useBinarySearch = () => {
  const [array, setArray] = useState<ArrayElement[]>([]);
  const [algorithm, setAlgorithm] = useState<SearchAlgorithm>('binary');
  const [steps, setSteps] = useState<SearchStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(800);

  const timerRef = useRef<number | null>(null);
  const { play } = useSound();

  const idleStep: SearchStep = {
    low: -1,
    high: -1,
    mid: null,
    message: 'Initialize a target to search.',
    found: false,
    notFound: false,
    comparisons: 0
  };

  const generateArray = useCallback((size: number = INITIAL_SIZE, allowDuplicates = false) => {
    if (timerRef.current) clearInterval(timerRef.current);
    const raw = Array.from({ length: size }, () => Math.floor(Math.random() * 90) + 5)
      .sort((a, b) => a - b);
    const vals = allowDuplicates ? raw : Array.from(new Set(raw)).sort((a, b) => a - b);

    setArray(vals.map((v, i) => ({ id: `el-${i}-${Date.now()}`, value: v })));
    setSteps([
      {
        low: -1,
        high: -1,
        mid: null,
        message: allowDuplicates ? 'Sorted array with duplicates generated.' : 'New sorted array generated.',
        found: false,
        notFound: false,
        comparisons: 0
      }
    ]);
    setCurrentStepIndex(0);
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    generateArray();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [generateArray]);

  const setCustomArray = useCallback((values: number[]) => {
    if (values.length === 0) return;
    if (timerRef.current) clearInterval(timerRef.current);
    const sorted = [...values].sort((a, b) => a - b).slice(0, 24);
    setArray(sorted.map((v, i) => ({ id: `el-${i}-${Date.now()}`, value: v })));
    setSteps([
      {
        low: -1,
        high: -1,
        mid: null,
        message: `Loaded custom sorted array (${sorted.length} items).`,
        found: false,
        notFound: false,
        comparisons: 0
      }
    ]);
    setCurrentStepIndex(0);
    setIsPlaying(false);
  }, []);

  const runSearch = useCallback((targetValue: number) => {
    if (array.length === 0) return;
    if (timerRef.current) clearInterval(timerRef.current);

    const frames: SearchStep[] = [];
    let comparisons = 0;

    if (algorithm === 'linear') {
      frames.push({ low: 0, high: array.length - 1, mid: null, message: `Linear Search for ${targetValue}...`, found: false, notFound: false, comparisons });
      let found = false;
      for (let i = 0; i < array.length; i++) {
        comparisons++;
        frames.push({ low: i, high: array.length - 1, mid: i, message: `Checking index ${i} (${array[i].value})...`, found: false, notFound: false, comparisons });
        if (array[i].value === targetValue) {
          frames.push({ low: i, high: i, mid: i, message: `Found ${targetValue} at index ${i} in ${comparisons} comparisons!`, found: true, notFound: false, comparisons });
          found = true;
          break;
        }
      }
      if (!found) {
        frames.push({ low: array.length - 1, high: array.length - 1, mid: null, message: `${targetValue} not found (${comparisons} comparisons).`, found: false, notFound: true, comparisons });
      }
    } else if (algorithm === 'jump') {
      const n = array.length;
      const blockSize = Math.max(1, Math.floor(Math.sqrt(n)));
      let prev = 0;
      let stepIdx = blockSize;
      frames.push({ low: 0, high: Math.min(stepIdx, n) - 1, mid: null, message: `Jump Search (block size √${n} = ${blockSize})`, found: false, notFound: false, comparisons });

      let outOfBounds = false;
      while (prev < n && array[Math.min(stepIdx, n) - 1].value < targetValue) {
        comparisons++;
        const probe = Math.min(stepIdx, n) - 1;
        frames.push({ low: prev, high: probe, mid: probe, message: `${array[probe].value} < ${targetValue}, jumping forward by ${blockSize}`, found: false, notFound: false, comparisons });
        prev = stepIdx;
        stepIdx += blockSize;
        if (prev >= n) {
          frames.push({ low: n - 1, high: n - 1, mid: null, message: `${targetValue} not found.`, found: false, notFound: true, comparisons });
          outOfBounds = true;
          break;
        }
      }

      if (!outOfBounds) {
        const end = Math.min(stepIdx, n) - 1;
        let found = false;
        for (let i = prev; i <= end; i++) {
          comparisons++;
          frames.push({ low: prev, high: end, mid: i, message: `Linear scan in block [${prev}, ${end}]: checking index ${i}`, found: false, notFound: false, comparisons });
          if (array[i].value === targetValue) {
            frames.push({ low: i, high: i, mid: i, message: `Found ${targetValue} at index ${i} in ${comparisons} comparisons!`, found: true, notFound: false, comparisons });
            found = true;
            break;
          }
        }
        if (!found) {
          frames.push({ low: prev, high: end, mid: null, message: `${targetValue} not found in block.`, found: false, notFound: true, comparisons });
        }
      }
    } else if (algorithm === 'lower_bound' || algorithm === 'upper_bound') {
      const isLower = algorithm === 'lower_bound';
      let low = 0;
      let high = array.length;
      let ans = array.length;

      frames.push({ low: 0, high: array.length - 1, mid: null, message: `${isLower ? 'Lower Bound (first ≥' : 'Upper Bound (first >'} ${targetValue})`, found: false, notFound: false, comparisons });
      while (low < high) {
        const mid = Math.floor((low + high) / 2);
        comparisons++;
        frames.push({ low, high: Math.min(high, array.length - 1), mid, message: `Checking mid=${mid} (${array[mid].value})`, found: false, notFound: false, comparisons });
        const cond = isLower ? array[mid].value >= targetValue : array[mid].value > targetValue;
        if (cond) {
          ans = mid;
          frames.push({ low, high: Math.min(high, array.length - 1), mid, message: `${array[mid].value} ${isLower ? '≥' : '>'} ${targetValue}. Candidate = ${mid}, searching left.`, found: false, notFound: false, comparisons });
          high = mid;
        } else {
          frames.push({ low, high: Math.min(high, array.length - 1), mid, message: `${array[mid].value} ${isLower ? '<' : '≤'} ${targetValue}. Searching right.`, found: false, notFound: false, comparisons });
          low = mid + 1;
        }
      }
      if (ans < array.length) {
        frames.push({ low: ans, high: ans, mid: ans, message: `${isLower ? 'Lower' : 'Upper'} Bound is index ${ans} (value ${array[ans].value})`, found: true, notFound: false, comparisons });
      } else {
        frames.push({ low: array.length - 1, high: array.length - 1, mid: null, message: `All elements are ${isLower ? '<' : '≤'} ${targetValue} (index = ${array.length}).`, found: false, notFound: true, comparisons });
      }
    } else {
      let low = 0;
      let high = array.length - 1;
      frames.push({ low, high, mid: null, message: `Searching for ${targetValue}. Range: [${low}, ${high}]`, found: false, notFound: false, comparisons });

      let found = false;
      while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        comparisons++;
        frames.push({ low, high, mid, message: `Checking middle element at index ${mid}...`, found: false, notFound: false, comparisons });

        if (array[mid].value === targetValue) {
          frames.push({ low, high, mid, message: `Found ${targetValue} at index ${mid} (${comparisons} comparisons)!`, found: true, notFound: false, comparisons });
          found = true;
          break;
        }

        if (array[mid].value < targetValue) {
          frames.push({ low, high, mid, message: `${array[mid].value} < ${targetValue}. Discarding left half.`, found: false, notFound: false, comparisons });
          low = mid + 1;
        } else {
          frames.push({ low, high, mid, message: `${array[mid].value} > ${targetValue}. Discarding right half.`, found: false, notFound: false, comparisons });
          high = mid - 1;
        }

        if (low <= high) {
          frames.push({ low, high, mid: null, message: `Updating range to [${low}, ${high}]`, found: false, notFound: false, comparisons });
        }
      }
      if (!found) {
        frames.push({ low, high, mid: null, message: `${targetValue} not found (${comparisons} comparisons).`, found: false, notFound: true, comparisons });
      }
    }

    setSteps(frames);
    setCurrentStepIndex(0);
    setIsPlaying(true);
  }, [array, algorithm]);

  useEffect(() => {
    if (isPlaying && steps.length > 0) {
      timerRef.current = window.setInterval(() => {
        setCurrentStepIndex(prev => {
          if (prev >= steps.length - 1) {
            setIsPlaying(false);
            const last = steps[steps.length - 1];
            if (last?.found) play('success');
            else if (last?.notFound) play('error');
            return prev;
          }
          play('click');
          return prev + 1;
        });
      }, speed);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, steps, speed, play]);

  const togglePlayPause = () => {
    if (steps.length <= 1) return;
    if (currentStepIndex >= steps.length - 1) setCurrentStepIndex(0);
    setIsPlaying(p => !p);
  };

  const stepForward = () => {
    setIsPlaying(false);
    setCurrentStepIndex(p => Math.min(p + 1, Math.max(0, steps.length - 1)));
  };

  const stepBackward = () => {
    setIsPlaying(false);
    setCurrentStepIndex(p => Math.max(p - 1, 0));
  };

  const reset = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsPlaying(false);
    setSteps([idleStep]);
    setCurrentStepIndex(0);
  };

  const step = steps[currentStepIndex] || idleStep;

  return {
    array,
    algorithm,
    setAlgorithm,
    step,
    isRunning: isPlaying,
    hasSteps: steps.length > 1,
    currentStepIndex,
    totalSteps: steps.length,
    togglePlayPause,
    stepForward,
    stepBackward,
    speed,
    setSpeed,
    generateArray,
    setCustomArray,
    runSearch,
    reset
  };
};
